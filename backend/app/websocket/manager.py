from fastapi import WebSocket
from typing import Any
import json

class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, WebSocket] = {}

    async def connect(self, call_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[call_id] = websocket

    def disconnect(self, call_id: str):
        self.active_connections.pop(call_id, None)

    async def send_message(self, call_id: str, message: dict):
        websocket = self.active_connections.get(call_id)
        if websocket:
            await websocket.send_json(message)

    async def broadcast(self, message: dict):
        disconnected = []
        for call_id, ws in self.active_connections.items():
            try:
                await ws.send_json(message)
            except Exception:
                disconnected.append(call_id)
        for call_id in disconnected:
            self.disconnect(call_id)

    def has_connection(self, call_id: str) -> bool:
        return call_id in self.active_connections

manager = ConnectionManager()
