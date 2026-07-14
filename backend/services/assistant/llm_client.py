import logging
from google import genai

from core.settings import settings

logger = logging.getLogger(__name__)


class ConfigurationError(Exception):
    pass


class LLMClient:
    def __init__(self):
        if not settings.gemini_api_key:
            logger.error("Gemini API key is not configured.")
            raise ConfigurationError("Gemini API key is missing. Please configure GEMINI_API_KEY.")
            
        try:
            self.client = genai.Client(api_key=settings.gemini_api_key)
        except Exception as e:
            logger.error(f"Failed to initialize Gemini client: {e}")
            raise ConfigurationError(f"Failed to initialize Gemini client: {e}")
            
        self.model_name = settings.gemini_model
        
    def generate_content(self, prompt: str) -> str:
        """
        Calls the Gemini API with the given prompt.
        Raises an exception if the API call fails.
        """
        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
            )
            return response.text
        except Exception as e:
            logger.error(f"Error calling Gemini API: {e}")
            raise
