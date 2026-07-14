from typing import List, Dict, Any, Optional

from fastapi import HTTPException, status
from sqlmodel import Session, select

from models.charging_stations import ChargingStation
from models.district import District
from models.district_prediction import DistrictPrediction
from models.historical_demand import HistoricalDemand
from services.decision_engine.decision_service import DecisionService


class RecommendationService:
    """
    Interfaces with the database to gather data for the Decision Engine,
    handles business logic for data availability, and returns recommendations.
    """
    
    @staticmethod
    def get_recommendations(session: Session, district_name: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        Retrieves recommendations for all districts or a specific district.
        Raises 503 if prediction data is missing.
        """
        # Fetch all districts to calculate relative rankings and normalized scores
        districts = session.exec(select(District)).all()
        
        # Check if prediction data exists for the state
        # (Assuming if the table is empty or missing predictions for the current period, it's not ready)
        predictions = session.exec(select(DistrictPrediction)).all()
        if not predictions:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail={
                    "status": "predictions_not_available",
                    "message": "Recommendations cannot be generated until ML predictions have been produced."
                }
            )
            
        prediction_map = {p.district_id: p.predicted_demand for p in predictions}
        
        # Build district data map
        districts_data = {}
        for d in districts:
            if d.id not in prediction_map:
                # If a specific district is missing prediction data but others have it,
                # we might still want to fail or just assume 0. Let's fail as per requirements.
                raise HTTPException(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    detail={
                        "status": "predictions_not_available",
                        "message": f"Recommendations cannot be generated until ML predictions have been produced for district {d.district_name}."
                    }
                )
                
            # Fetch charging stations
            stations = session.exec(
                select(ChargingStation).where(ChargingStation.district_id == d.id)
            ).all()
            
            # Fetch historical demand, sort by month (string sort might need care, assuming YYYY-MM format)
            historical = session.exec(
                select(HistoricalDemand)
                .where(HistoricalDemand.district_id == d.id)
                .order_by(HistoricalDemand.reporting_month)
            ).all()
            
            demands = [h.demand_kwh for h in historical]
            current_demand = demands[-1] if demands else 0.0
            
            districts_data[d.id] = {
                "district_id": d.id,
                "district_name": d.district_name,
                "station_count": len(stations),
                "historical_demands": demands,
                "current_demand": current_demand,
                "predicted_demand": prediction_map[d.id]
            }
            
        # Generate recommendations via DecisionService
        processed_data = DecisionService.generate_recommendations(districts_data)
        
        # Filter for a specific district if requested
        result_list = list(processed_data.values())
        if district_name:
            result_list = [r for r in result_list if r["district_name"].lower() == district_name.lower()]
            if not result_list:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="District not found")
                
        # Sort by rank
        result_list.sort(key=lambda x: x.get("district_rank", 999))
        
        return result_list
