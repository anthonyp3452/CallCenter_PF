from langchain_openai import ChatOpenAI
from app.config import OPENAI_API_KEY, LLM_MODEL

def get_llm(temperature: float = 0.3):
    return ChatOpenAI(
        model=LLM_MODEL,
        temperature=temperature,
        api_key=OPENAI_API_KEY
    )
