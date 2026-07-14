import logging
from typing import List, Dict, Any, Optional

from sqlmodel import Session, select

from models.district import District
from models.charging_stations import ChargingStation
from services.decision_engine.recommendation_service import RecommendationService
from services.prediction_service import PredictionService

logger = logging.getLogger(__name__)


class DatabaseRetriever:
    def __init__(self, session: Session):
        self.session = session

    def get_all_districts(self) -> List[District]:
        return self.session.exec(select(District)).all()

    def get_district_by_name(self, name: str) -> Optional[District]:
        return self.session.exec(
            select(District).where(District.district_name == name)
        ).first()

    def get_charging_stations(self, district_id: int) -> List[ChargingStation]:
        return self.session.exec(
            select(ChargingStation).where(ChargingStation.district_id == district_id)
        ).all()


class PredictionRetriever:
    def __init__(self, session: Session):
        self.session = session
        self.prediction_service = PredictionService(session)

    def get_latest_predictions(self) -> List[Dict[str, Any]]:
        try:
            predictions = self.prediction_service.get_latest_predictions()
            return [
                {
                    "district_id": p.district_id,
                    "predicted_demand": p.predicted_demand,
                    "forecast_period": p.forecast_period
                }
                for p in predictions
            ]
        except Exception as e:
            logger.error(f"Error fetching predictions: {e}")
            return []


class RecommendationRetriever:
    def __init__(self, session: Session):
        self.session = session

    def get_recommendations(self, district_name: Optional[str] = None) -> List[Dict[str, Any]]:
        try:
            return RecommendationService.get_recommendations(self.session, district_name)
        except Exception as e:
            logger.warning(f"Recommendations unavailable: {e}")
            return []
