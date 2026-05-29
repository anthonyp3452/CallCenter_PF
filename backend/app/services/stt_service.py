import base64
from openai import OpenAI
from app.config import OPENAI_API_KEY, STT_MODEL

client = OpenAI(api_key=OPENAI_API_KEY)

def transcribe_audio(audio_data: bytes) -> str:
    transcript = client.audio.transcriptions.create(
        model=STT_MODEL,
        file=("audio.webm", audio_data, "audio/webm"),
        language="es"
    )
    return transcript.text

def transcribe_from_base64(audio_b64: str) -> str:
    audio_data = base64.b64decode(audio_b64)
    return transcribe_audio(audio_data)
