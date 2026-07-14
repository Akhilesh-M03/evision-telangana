from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict


class DistrictPredictionResponse(BaseModel):
    """Response schema for a single district's prediction."""
    
    id: int
    district_id: int
    district_name: Optional[str] = None
    predicted_demand: float
    forecast_period: str
    model_version: Optional[str] = None
    generated_at: datetime
    confidence: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None

    model_config = ConfigDict(from_attributes=True)


class PredictionSummaryResponse(BaseModel):
    """Response schema for a batch prediction run."""
    
    timestamp: datetime
    model_version: Optional[str]
    algorithm: Optional[str] = None
    training_timestamp: Optional[datetime] = None
    districts_processed: int
    successful_predictions: int
    failed_predictions: int
