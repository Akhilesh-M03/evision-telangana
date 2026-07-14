from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session

from database.session import get_session
from schemas.assistant import ChatRequest, ChatResponse
from services.assistant.assistant_service import AssistantService

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
def chat_with_assistant(
    request: ChatRequest,
    session: Session = Depends(get_session)
) -> ChatResponse:
    """
    Interact with the AI Assistant.
    Provides answers grounded in database context, predictions, and recommendations.
    """
    service = AssistantService(session)
    return service.process_chat(request)
