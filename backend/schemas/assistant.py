from typing import List, Optional, Dict, Any

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., description="The user's question or message")
    conversation_id: Optional[str] = Field(None, description="Optional conversation ID for tracking session context")


class SourceReference(BaseModel):
    type: str = Field(..., description="The type of data source (e.g., 'database', 'prediction', 'recommendation', 'analytics')")
    description: str = Field(..., description="Description of the source data used")


class ChatResponse(BaseModel):
    answer: str = Field(..., description="The AI's response to the user's question")
    sources: List[SourceReference] = Field(default_factory=list, description="Sources used to construct the answer")
    districts: List[str] = Field(default_factory=list, description="List of district names mentioned or relevant to the answer")
    recommendations: List[Dict[str, Any]] = Field(default_factory=list, description="Recommendations included in the context")
    predictions: List[Dict[str, Any]] = Field(default_factory=list, description="Predictions included in the context")
