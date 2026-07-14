import pytest
from unittest.mock import MagicMock, patch

from backend.services.prediction_service import PredictionService, ModelNotTrainedError
from backend.models.district_prediction import DistrictPrediction


@pytest.fixture
def mock_session():
    return MagicMock()


@pytest.fixture
def prediction_service(mock_session):
    return PredictionService(session=mock_session)


def test_get_district_prediction(prediction_service):
    """Test getting a prediction by district name."""
    with patch.object(prediction_service.repository, 'get_prediction_by_district') as mock_get:
        mock_pred = DistrictPrediction(
            id=1, district_id=1, forecast_period="Next Month", predicted_demand=150.0, generated_at="2024-01-01"
        )
        mock_get.return_value = mock_pred
        
        result = prediction_service.get_district_prediction("Adilabad")
        assert result == mock_pred
        mock_get.assert_called_once_with("Adilabad")


def test_get_latest_predictions(prediction_service):
    """Test getting latest predictions."""
    with patch.object(prediction_service.repository, 'get_latest_predictions') as mock_get:
        mock_preds = [
            DistrictPrediction(id=1, district_id=1, forecast_period="Next Month", predicted_demand=150.0),
            DistrictPrediction(id=2, district_id=2, forecast_period="Next Month", predicted_demand=250.0),
        ]
        mock_get.return_value = mock_preds
        
        result = prediction_service.get_latest_predictions()
        assert result == mock_preds
        mock_get.assert_called_once()


@patch("backend.services.prediction_service.DEFAULT_TRAINED_MODELS_DIR")
def test_generate_predictions_model_not_found(mock_model_dir, prediction_service):
    """Test error raised when generating predictions without a trained model."""
    mock_model_dir.exists.return_value = False
    
    with pytest.raises(ModelNotTrainedError):
        prediction_service.generate_predictions()
