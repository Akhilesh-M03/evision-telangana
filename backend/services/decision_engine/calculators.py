from typing import List, Dict, Any

from core.scoring_config import scoring_config


class PriorityCalculator:
    """
    Calculates priority scores based on modular metrics and configured weights.
    """

    @staticmethod
    def calculate_infrastructure_gap(current_demand: float, station_count: int) -> float:
        """
        Calculate infrastructure gap based on demand and existing stations.
        Higher value indicates a larger gap (higher priority).
        """
        # Simple heuristic: demand per station. Add 1 to avoid division by zero.
        return current_demand / (station_count + 1.0)

    @staticmethod
    def calculate_historical_growth(historical_demands: List[float]) -> float:
        """
        Calculate historical demand growth.
        """
        if len(historical_demands) < 2:
            return 0.0
        
        # Simple growth: (latest - oldest) / oldest
        oldest = historical_demands[0]
        latest = historical_demands[-1]
        
        if oldest == 0:
            return latest  # If it grew from 0 to something, treat the raw value as growth

        return (latest - oldest) / oldest

    @staticmethod
    def normalize_metrics(districts_data: Dict[int, Dict[str, float]], metric_name: str):
        """
        Normalizes a specific metric across all districts to a 0-1 scale.
        """
        values = [data[metric_name] for data in districts_data.values() if data.get(metric_name) is not None]
        if not values:
            return

        min_val = min(values)
        max_val = max(values)
        range_val = max_val - min_val

        for district_id, data in districts_data.items():
            val = data.get(metric_name)
            if val is not None:
                if range_val == 0:
                    data[f"normalized_{metric_name}"] = 1.0 if val > 0 else 0.0
                else:
                    data[f"normalized_{metric_name}"] = (val - min_val) / range_val
            else:
                data[f"normalized_{metric_name}"] = 0.0

    @staticmethod
    def calculate_priority_score(normalized_predicted_demand: float, 
                                 normalized_gap: float, 
                                 normalized_growth: float) -> float:
        """
        Calculates the final priority score using configured weights.
        """
        score = (
            normalized_predicted_demand * scoring_config.weight_predicted_demand +
            normalized_gap * scoring_config.weight_infrastructure_gap +
            normalized_growth * scoring_config.weight_historical_demand_growth
        )
        # We can cap it at 1.0 or scale it to 100
        return round(score * 100, 2)

    @staticmethod
    def determine_priority_level(score: float) -> str:
        if score >= 75:
            return "High"
        elif score >= 40:
            return "Medium"
        else:
            return "Low"


class RankingCalculator:
    """
    Ranks districts based on their priority scores.
    """

    @staticmethod
    def rank_districts(scores: Dict[int, float]) -> Dict[int, int]:
        """
        Takes a dictionary of {district_id: score} and returns {district_id: rank}.
        Rank 1 is the highest score.
        """
        # Sort by score descending
        sorted_districts = sorted(scores.items(), key=lambda item: item[1], reverse=True)
        
        rankings = {}
        current_rank = 1
        for idx, (district_id, score) in enumerate(sorted_districts):
            # Handle ties if necessary, but simple ranking is fine for now
            rankings[district_id] = current_rank
            current_rank += 1
            
        return rankings
