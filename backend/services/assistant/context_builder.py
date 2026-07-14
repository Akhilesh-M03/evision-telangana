import json
from typing import Dict, Any, List

from sqlmodel import Session

from services.assistant.retrievers import DatabaseRetriever, PredictionRetriever, RecommendationRetriever


class ContextBuilder:
    def __init__(self, session: Session):
        self.session = session
        self.db_retriever = DatabaseRetriever(session)
        self.pred_retriever = PredictionRetriever(session)
        self.rec_retriever = RecommendationRetriever(session)

    def build_context(self) -> Dict[str, Any]:
        """
        Gathers all available context for the AI Assistant.
        """
        districts = self.db_retriever.get_all_districts()
        predictions = self.pred_retriever.get_latest_predictions()
        recommendations = self.rec_retriever.get_recommendations()

        # Map predictions by district id
        pred_map = {p["district_id"]: p for p in predictions}

        # Build a structured text overview
        district_data = []
        for d in districts:
            stations = self.db_retriever.get_charging_stations(d.id)
            pred = pred_map.get(d.id, {})
            
            d_info = {
                "district_name": d.district_name,
                "charging_stations_count": len(stations),
                "predicted_demand_kwh": pred.get("predicted_demand", "Unavailable"),
                "forecast_period": pred.get("forecast_period", "Unavailable"),
            }
            district_data.append(d_info)

        # Simplify recommendations for LLM context to avoid exceeding token limits
        simplified_recs = []
        for r in recommendations:
            simplified_recs.append({
                "district_name": r.get("district_name"),
                "priority_score": r.get("priority_score", 0),
                "district_rank": r.get("district_rank"),
                "recommended_action": r.get("recommended_action")
            })

        context_string = (
            f"DISTRICT DATA:\n{json.dumps(district_data, indent=2)}\n\n"
            f"RECOMMENDATIONS AND RANKINGS:\n{json.dumps(simplified_recs, indent=2)}\n"
        )
        
        # Track sources for the API response
        sources = []
        if district_data:
            sources.append({"type": "database", "description": "District and charging station data"})
        if predictions:
            sources.append({"type": "prediction", "description": "ML demand predictions"})
        if recommendations:
            sources.append({"type": "recommendation", "description": "Decision engine priority rankings"})

        return {
            "context_string": context_string,
            "sources": sources,
            "districts": [d.district_name for d in districts],
            "recommendations": simplified_recs,
            "predictions": predictions
        }
