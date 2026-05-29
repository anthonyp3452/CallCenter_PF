import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
LANGCHAIN_API_KEY = os.getenv("LANGCHAIN_API_KEY", "")
LANGCHAIN_TRACING_V2 = os.getenv("LANGCHAIN_TRACING_V2", "false").lower() == "true"

LLM_MODEL = "gpt-4o-mini"
STT_MODEL = "whisper-1"
TTS_MODEL = "tts-1"
TTS_VOICE = "alloy"
EMBEDDING_MODEL = "text-embedding-3-small"

CHROMA_PERSIST_DIR = os.path.join(os.path.dirname(__file__), "data", "vectores")
MENU_DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "menu.json")
