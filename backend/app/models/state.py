from typing import Literal, Optional
from app.models.order import Order

class CallState:
    def __init__(self, call_id: str):
        self.call_id: str = call_id
        self.status: Literal["iniciando", "escuchando", "procesando", "confirmando", "finalizado", "terminado"] = "iniciando"
        self.transcription_history: list[dict] = []
        self.current_order: Optional[Order] = None
        self.pending_clarifications: list[str] = []
        self.error_count: int = 0
        self.messages: list[dict] = []
