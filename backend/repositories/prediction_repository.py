from typing import List, Optional

from sqlmodel import Session, select, func

from models.district import District
from models.district_prediction import DistrictPrediction


class PredictionRepository:
    """Repository for managing DistrictPrediction entities in the database."""

    def __init__(self, session: Session):
        self.session = session

    def save_predictions(self, predictions: List[DistrictPrediction]) -> List[DistrictPrediction]:
        """Save a batch of predictions to the database."""
        for prediction in predictions:
            self.session.add(prediction)
        self.session.commit()
        for prediction in predictions:
            self.session.refresh(prediction)
        return predictions

    def get_latest_predictions(self) -> List[DistrictPrediction]:
        """Retrieve the latest prediction for every district."""
        # Using a subquery to find the max generated_at for each district_id
        subquery = (
            select(
                DistrictPrediction.district_id,
                func.max(DistrictPrediction.generated_at).label("max_generated_at")
            )
            .group_by(DistrictPrediction.district_id)
            .subquery()
        )

        statement = (
            select(DistrictPrediction)
            .join(
                subquery,
                (DistrictPrediction.district_id == subquery.c.district_id) &
                (DistrictPrediction.generated_at == subquery.c.max_generated_at)
            )
        )
        
        results = self.session.exec(statement).all()
        return list(results)

    def get_prediction_by_district(self, district_name: str) -> Optional[DistrictPrediction]:
        """Retrieve the latest prediction for a specific district by its name."""
        statement = (
            select(DistrictPrediction)
            .join(District)
            .where(District.district_name == district_name)
            .order_by(DistrictPrediction.generated_at.desc())
        )
        
        result = self.session.exec(statement).first()
        return result

    def get_all_districts(self) -> List[District]:
        """Retrieve all districts to iterate over for predictions."""
        statement = select(District)
        return list(self.session.exec(statement).all())
