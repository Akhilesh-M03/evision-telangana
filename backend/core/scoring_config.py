from pydantic_settings import BaseSettings


class ScoringConfig(BaseSettings):
    """
    Configuration for the Decision Engine scoring weights.
    Weights should ideally sum to 1.0.
    """
    weight_predicted_demand: float = 0.50
    weight_infrastructure_gap: float = 0.30
    weight_historical_demand_growth: float = 0.20

    # Future metrics placeholders
    weight_population: float = 0.0
    weight_ev_registrations: float = 0.0
    weight_traffic: float = 0.0
    weight_road_network: float = 0.0
    weight_income: float = 0.0
    weight_urbanization: float = 0.0

    class Config:
        env_prefix = "SCORING_"


scoring_config = ScoringConfig()
