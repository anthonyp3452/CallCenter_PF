import base64
from openai import OpenAI
from app.config import OPENAI_API_KEY, TTS_MODEL, TTS_VOICE

client = OpenAI(api_key=OPENAI_API_KEY)

def synthesize_speech(text: str) -> str:
    response = client.audio.speech.create(
        model=TTS_MODEL,
        voice=TTS_VOICE,
        input=text,
        response_format="mp3"
    )
    audio_bytes = response.content
    return base64.b64encode(audio_bytes).decode("utf-8")
