import json
import uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.workflows.call_workflow import call_graph, WorkflowState
from app.websocket.manager import manager
from app.models.order import Order
from app.services.tts_service import synthesize_speech
from app.services.rag_service import rebuild_vector_store

app = FastAPI(title="Call Center Inteligente", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orders_db: dict[str, dict] = {}

@app.get("/health")
async def health():
    return {"status": "ok", "service": "call-center-inteligente"}

@app.get("/api/orders")
async def get_orders(status: str = None):
    if status:
        return [o for o in orders_db.values() if o.get("status") == status]
    return list(orders_db.values())

@app.get("/api/orders/{order_id}")
async def get_order(order_id: str):
    order = orders_db.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return order

@app.post("/api/orders/{order_id}/status")
async def update_order_status(order_id: str, status_data: dict):
    order = orders_db.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    new_status = status_data.get("status")
    if new_status not in ["recibido", "preparando", "listo", "entregado", "cancelado"]:
        raise HTTPException(status_code=400, detail="Estado inválido")
    order["status"] = new_status
    orders_db[order_id] = order
    await manager.broadcast({
        "type": "order_update",
        "order": order
    })
    return order

@app.post("/api/seed-menu")
async def seed_menu():
    try:
        rebuild_vector_store()
        return {"message": "Vector store reconstruido exitosamente"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.websocket("/ws/{call_id}")
async def websocket_endpoint(websocket: WebSocket, call_id: str):
    await manager.connect(call_id, websocket)
    try:
        state: WorkflowState = {
            "call_id": call_id,
            "status": "iniciando",
            "transcription_history": [],
            "transcript": "",
            "audio_b64": "",
            "order": {},
            "pending_clarifications": [],
            "error_count": 0,
            "messages": [],
            "system_response": "",
            "audio_response_b64": "",
            "structured_order": {}
        }

        for step in call_graph.stream(state):
            node_name = list(step.keys())[0]
            node_output = step[node_name]

            if node_output.get("system_response"):
                await manager.send_message(call_id, {
                    "type": "assistant_message",
                    "content": node_output["system_response"],
                    "audio_b64": node_output.get("audio_response_b64", "")
                })

            if node_output.get("structured_order") and node_output["structured_order"].get("items"):
                order = node_output["structured_order"]
                orders_db[order["order_id"]] = order
                await manager.send_message(call_id, {
                    "type": "order_created",
                    "order": order
                })
                await manager.broadcast({
                    "type": "order_update",
                    "order": order
                })

            await manager.send_message(call_id, {
                "type": "status_update",
                "status": node_output.get("status", state.get("status", ""))
            })

            state.update(node_output)

            if node_output.get("status") == "terminado":
                break

        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            msg_type = msg.get("type", "")

            if msg_type == "audio":
                state["audio_b64"] = msg.get("data", "")
                state["transcript"] = ""
            elif msg_type == "transcript":
                state["transcript"] = msg.get("data", "")
                state["audio_b64"] = ""
            elif msg_type == "process":
                state["transcript"] = msg.get("data", "")
                state["audio_b64"] = ""

                for step in call_graph.stream(state):
                    node_name = list(step.keys())[0]
                    node_output = step[node_name]

                    if node_output.get("system_response"):
                        await manager.send_message(call_id, {
                            "type": "assistant_message",
                            "content": node_output["system_response"],
                            "audio_b64": node_output.get("audio_response_b64", "")
                        })

                    if node_output.get("structured_order") and node_output["structured_order"].get("items"):
                        order = node_output["structured_order"]
                        orders_db[order["order_id"]] = order
                        await manager.send_message(call_id, {
                            "type": "order_created",
                            "order": order
                        })
                        await manager.broadcast({
                            "type": "order_update",
                            "order": order
                        })

                    await manager.send_message(call_id, {
                        "type": "status_update",
                        "status": node_output.get("status", state.get("status", ""))
                    })

                    state.update(node_output)

                    if node_output.get("status") == "terminado":
                        break

    except WebSocketDisconnect:
        manager.disconnect(call_id)
    except Exception as e:
        try:
            await manager.send_message(call_id, {
                "type": "error",
                "content": f"Error: {str(e)}"
            })
        except Exception:
            pass
        manager.disconnect(call_id)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
