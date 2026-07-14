from typing import Dict, Any

from services.decision_engine.calculators import PriorityCalculator, RankingCalculator

class DecisionService:
    """
    Orchestrates the calculation of priority scores and rankings
    for districts based on provided data.
    """
    
    @staticmethod
    def generate_recommendations(districts_data: Dict[int, Dict[str, Any]]) -> Dict[int, Dict[str, Any]]:
        """
        Takes raw district data and generates scores and rankings.
        districts_data should have:
        - current_demand (latest historical)
        - historical_demands (list of floats)
        - station_count
        - predicted_demand
        """
        # 1. Calculate raw gap and growth
        for district_id, data in districts_data.items():
            gap = PriorityCalculator.calculate_infrastructure_gap(
                data.get("current_demand", 0.0), 
                data.get("station_count", 0)
            )
            data["infrastructure_gap"] = gap
            
            growth = PriorityCalculator.calculate_historical_growth(
                data.get("historical_demands", [])
            )
            data["historical_growth"] = growth
            
        # 2. Normalize metrics
        PriorityCalculator.normalize_metrics(districts_data, "predicted_demand")
        PriorityCalculator.normalize_metrics(districts_data, "infrastructure_gap")
        PriorityCalculator.normalize_metrics(districts_data, "historical_growth")
        
        # 3. Calculate Priority Scores
        scores_for_ranking = {}
        for district_id, data in districts_data.items():
            score = PriorityCalculator.calculate_priority_score(
                data.get("normalized_predicted_demand", 0.0),
                data.get("normalized_infrastructure_gap", 0.0),
                data.get("normalized_historical_growth", 0.0)
            )
            data["priority_score"] = score
            data["priority_level"] = PriorityCalculator.determine_priority_level(score)
            scores_for_ranking[district_id] = score
            
        # 4. Calculate Rankings
        rankings = RankingCalculator.rank_districts(scores_for_ranking)
        for district_id, rank in rankings.items():
            districts_data[district_id]["district_rank"] = rank
            
        return districts_data
