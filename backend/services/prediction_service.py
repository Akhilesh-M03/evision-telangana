import logging
from datetime import datetime
from pathlib import Path
from typing import List, Optional, Any

import pandas as pd
from sqlmodel import Session

from ml.constants import DEFAULT_DATA_DIR, DEFAULT_TRAINED_MODELS_DIR, LOGGER_NAME
from ml.inference.batch import BatchPredictor
from ml.inference.loader import ModelLoader
from ml.inference.predictor import Predictor
from models.district_prediction import DistrictPrediction
from repositories.prediction_repository import PredictionRepository
from schemas.predictions import PredictionSummaryResponse

logger = logging.getLogger(LOGGER_NAME)


class ModelNotTrainedError(Exception):
    """Raised when a trained model is not found on disk."""
    pass


class PredictionService:
    """Service to orchestrate model loading, inference, and persistence."""

    def __init__(self, session: Session):
        self.session = session
        self.repository = PredictionRepository(session)
        self.master_data_path = DEFAULT_DATA_DIR / "processed" / "master_dataset.csv"
        self.ml_data_path = DEFAULT_DATA_DIR / "processed" / "ml_training_dataset.csv"

    def _get_latest_model_path(self) -> Path:
        """Find the most recently modified model checkpoint."""
        # The model is saved as .joblib in the models directory, not .pkl in trained/
        model_dir = DEFAULT_TRAINED_MODELS_DIR.parent
        if not model_dir.exists():
            raise ModelNotTrainedError("Models directory does not exist.")

        models = list(model_dir.glob("*.joblib"))
        if not models:
            raise ModelNotTrainedError(
                "No trained model found. Please complete model training before generating predictions."
            )

        latest_model = max(models, key=lambda p: p.stat().st_mtime)
        return latest_model

    def _prepare_features(self, district_id: Optional[int] = None) -> tuple[pd.DataFrame, List[str]]:
        """Load and prepare latest feature data from CSVs."""
        if not self.master_data_path.exists() or not self.ml_data_path.exists():
            raise FileNotFoundError("Processed datasets are missing. Run data pipelines first.")

        # Read master to resolve district names/latest months
        df_master = pd.read_csv(self.master_data_path)
        df_master = df_master.sort_values(by=["year", "month"], ascending=[False, False])
        
        # We need the exact column layout the model expects, minus the target variable
        df_ml_sample = pd.read_csv(self.ml_data_path, nrows=0)
        feature_cols = [c for c in df_ml_sample.columns if c != "units"] # units is target

        latest_records = df_master.drop_duplicates(subset=["district"]).copy()
        
        if district_id is not None:
            # We must map district_id to district name.
            # We can use the repository to fetch the district object.
            db_district = next((d for d in self.repository.get_all_districts() if d.id == district_id), None)
            if not db_district:
                raise ValueError(f"District ID {district_id} not found.")
            latest_records = latest_records[latest_records["district"] == db_district.district_name]

        # Extract names for mapping results
        district_names = latest_records["district"].tolist()

        # Build feature dataframe
        # Fallback missing cols to 0 in case master_dataset is missing some engineered features
        features = pd.DataFrame()
        for col in feature_cols:
            if col in latest_records.columns:
                features[col] = latest_records[col]
            else:
                # If feature is not in master dataset, try to merge from ml dataset?
                # For simplicity, we just use columns present in master dataset.
                features[col] = 0

        # Replace NaNs with 0
        features = features.fillna(0)
        
        return features, district_names

    def _validate_features(self, features_df: pd.DataFrame, model_wrapper: Any) -> None:
        """Validate feature schema against the trained model's expectations."""
        expected_features = None
        
        # Scikit-learn models use feature_names_in_
        if hasattr(model_wrapper.model, "feature_names_in_"):
            expected_features = list(model_wrapper.model.feature_names_in_)
        # XGBoost models might use feature_names
        elif hasattr(model_wrapper.model, "feature_names"):
            expected_features = list(model_wrapper.model.feature_names)
            
        if expected_features is not None:
            actual_features = features_df.columns.tolist()
            
            if len(actual_features) != len(expected_features):
                raise ValueError(f"Feature count mismatch. Model expects {len(expected_features)} features, but got {len(actual_features)}.")
                
            for i, (expected, actual) in enumerate(zip(expected_features, actual_features)):
                if expected != actual:
                    raise ValueError(f"Feature schema mismatch at index {i}. Model expects '{expected}', but got '{actual}'.")

    def generate_predictions(self, district_id: Optional[int] = None) -> PredictionSummaryResponse:
        """Run batch prediction and persist results to the database."""
        logger.info("Starting prediction generation...")
        start_time = datetime.utcnow()

        model_path = self._get_latest_model_path()
        logger.info(f"Loading model from {model_path}")
        model_wrapper = ModelLoader.load(model_path)
        model_version = getattr(model_wrapper, "version", "unknown")
        algorithm = getattr(model_wrapper, "model_type", getattr(model_wrapper, "model_name", "unknown"))
        training_timestamp = datetime.fromtimestamp(model_path.stat().st_mtime)

        features_df, district_names = self._prepare_features(district_id)
        
        if features_df.empty:
            return PredictionSummaryResponse(
                timestamp=start_time,
                model_version=model_version,
                algorithm=algorithm,
                training_timestamp=training_timestamp,
                districts_processed=0,
                successful_predictions=0,
                failed_predictions=0
            )

        # Validate feature schema before prediction
        self._validate_features(features_df, model_wrapper)

        logger.info(f"Generating predictions for {len(district_names)} districts...")
        predictor = Predictor(model_wrapper)
        batch_predictor = BatchPredictor(predictor)
        
        predictions = batch_predictor.predict_batch(features_df)

        db_districts = {d.district_name: d.id for d in self.repository.get_all_districts()}

        district_predictions = []
        success_count = 0
        fail_count = 0

        for district_name, pred_val in zip(district_names, predictions):
            d_id = db_districts.get(district_name)
            if d_id is None:
                logger.warning(f"District {district_name} from dataset not found in database.")
                fail_count += 1
                continue
                
            district_predictions.append(
                DistrictPrediction(
                    district_id=d_id,
                    forecast_period="Next Month",  # default
                    predicted_demand=float(pred_val),
                    model_version=model_version,
                    generated_at=start_time
                )
            )
            success_count += 1

        if district_predictions:
            self.repository.save_predictions(district_predictions)

        return PredictionSummaryResponse(
            timestamp=start_time,
            model_version=model_version,
            algorithm=algorithm,
            training_timestamp=training_timestamp,
            districts_processed=len(district_names),
            successful_predictions=success_count,
            failed_predictions=fail_count
        )

    def get_district_prediction(self, district_name: str) -> Optional[DistrictPrediction]:
        """Fetch the most recent prediction for a given district."""
        return self.repository.get_prediction_by_district(district_name)

    def get_latest_predictions(self) -> List[DistrictPrediction]:
        """Fetch the most recent prediction for every district."""
        return self.repository.get_latest_predictions()
