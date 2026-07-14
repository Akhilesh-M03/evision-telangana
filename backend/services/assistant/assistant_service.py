import logging
import uuid
import time
from typing import Dict, List, Any

from sqlmodel import Session

from schemas.assistant import ChatRequest, ChatResponse, SourceReference
from services.assistant.context_builder import ContextBuilder
from services.assistant.prompt_builder import PromptBuilder
from services.assistant.llm_client import LLMClient, ConfigurationError

logger = logging.getLogger(__name__)

# In-memory store for conversation memory (MVP implementation)
_conversation_memory: Dict[str, List[Dict[str, str]]] = {}


class AssistantService:
    def __init__(self, session: Session):
        self.session = session
        self.context_builder = ContextBuilder(session)
        self.llm_client = LLMClient()

    def process_chat(self, request: ChatRequest) -> ChatResponse:
        """
        Process a chat request, retrieving context and calling the LLM.
        """
        start_time = time.time()
        conversation_id = request.conversation_id or str(uuid.uuid4())
        
        # 1. Manage Conversation Memory
        if conversation_id not in _conversation_memory:
            _conversation_memory[conversation_id] = []
        
        # 2. Retrieve Context
        try:
            context_data = self.context_builder.build_context()
        except Exception as e:
            logger.error(f"Error building context: {e}")
            # Graceful degradation: still try to answer but with empty context
            context_data = {
                "context_string": "No context available due to system error.",
                "sources": [],
                "districts": [],
                "recommendations": [],
                "predictions": []
            }
            
        # 3. Assemble Prompt
        # In a full memory implementation, we'd include history in the prompt.
        # For this MVP, we append the user message to history, but the LLMClient just generates content 
        # from the constructed prompt (which could be enhanced to include recent history if needed).
        history = _conversation_memory[conversation_id]
        
        # To make it simple but effective, let's include the last few turns if any
        history_str = ""
        if history:
            history_str = "PREVIOUS CONVERSATION HISTORY:\n"
            for turn in history[-5:]: # Keep last 5 turns to save tokens
                history_str += f"User: {turn.get('user')}\nAssistant: {turn.get('assistant')}\n"
            history_str += "\n"
            
        full_context_string = history_str + context_data["context_string"]
        prompt = PromptBuilder.build_prompt(request.message, full_context_string)
        
        # 4. Call LLM
        try:
            # We assume LLMClient might take some time, in production this should be async
            # Token usage could be tracked here if LLMClient supports it
            answer = self.llm_client.generate_content(prompt)
        except ConfigurationError as ce:
            logger.error(f"Configuration error: {ce}")
            answer = "I'm sorry, I am currently unconfigured. The administrator needs to set up the AI API credentials."
        except Exception as e:
            logger.error(f"LLM generation failed: {e}")
            answer = "I'm sorry, I encountered an error while trying to process your request."

        # 5. Update Memory
        history.append({"user": request.message, "assistant": answer})
        
        # 6. Logging
        elapsed = time.time() - start_time
        logger.info(
            f"Processed chat request in {elapsed:.2f}s "
            f"| ConvID: {conversation_id} | Message Length: {len(request.message)}"
        )
        
        # Construct and return response
        sources = [
            SourceReference(type=s["type"], description=s["description"])
            for s in context_data["sources"]
        ]
        
        return ChatResponse(
            answer=answer,
            sources=sources,
            districts=context_data["districts"],
            recommendations=context_data["recommendations"],
            predictions=context_data["predictions"]
        )
