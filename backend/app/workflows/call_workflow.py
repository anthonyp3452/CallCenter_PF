import json
import uuid
from typing import Literal
from langgraph.graph import StateGraph, END
from typing_extensions import TypedDict
from app.models.order import Order, OrderItem
from app.models.state import CallState
from app.services.stt_service import transcribe_from_base64
from app.services.tts_service import synthesize_speech
from app.services.llm_service import get_llm
from app.services.rag_service import search_menu
from app.tools.menu_tools import buscar_producto, obtener_detalle, listar_categorias
from app.tools.order_tools import calcular_total, verificar_disponibilidad, registrar_pedido
from app.websocket.manager import manager
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from langchain_openai import ChatOpenAI
from app.config import OPENAI_API_KEY, LLM_MODEL

tools_list = [buscar_producto, obtener_detalle, listar_categorias, calcular_total, verificar_disponibilidad, registrar_pedido]

class WorkflowState(TypedDict):
    call_id: str
    status: str
    transcription_history: list
    transcript: str
    audio_b64: str
    order: dict
    pending_clarifications: list
    error_count: int
    messages: list
    system_response: str
    audio_response_b64: str
    structured_order: dict

def start_call_node(state: WorkflowState) -> dict:
    call_id = state.get("call_id", f"CALL-{uuid.uuid4().hex[:8].upper()}")
    greeting = "¡Bienvenido al sistema de pedidos por llamada! Soy su asistente virtual. ¿En qué puedo ayudarle hoy?"
    audio_b64 = synthesize_speech(greeting)
    return {
        "call_id": call_id,
        "status": "escuchando",
        "transcription_history": [],
        "transcript": "",
        "audio_b64": state.get("audio_b64", ""),
        "order": {},
        "pending_clarifications": [],
        "error_count": 0,
        "messages": [{"role": "system", "content": greeting}],
        "system_response": greeting,
        "audio_response_b64": audio_b64,
        "structured_order": {}
    }

def listen_node(state: WorkflowState) -> dict:
    if state.get("audio_b64"):
        transcript = transcribe_from_base64(state["audio_b64"])
    else:
        transcript = state.get("transcript", "")
    history = list(state.get("transcription_history", []))
    history.append({"role": "user", "content": transcript})
    return {
        "transcript": transcript,
        "transcription_history": history,
        "status": "procesando"
    }

def process_order_node(state: WorkflowState) -> dict:
    llm = get_llm(temperature=0.3)
    llm_with_tools = llm.bind_tools(tools_list)

    menu_context = _get_menu_context(state.get("transcript", ""))

    system_prompt = f"""Eres un asistente de call center para tomar pedidos de restaurante.
Tienes acceso a las siguientes herramientas para ayudar al cliente:
- buscar_producto: busca productos en el menú
- obtener_detalle: obtén detalles de un producto
- listar_categorias: lista categorías del menú
- calcular_total: calcula el total del pedido
- verificar_disponibilidad: verifica si un producto está disponible
- registrar_pedido: registra el pedido final

Menú disponible:
{menu_context}

Instrucciones:
1. Escucha al cliente y ayuda a armar su pedido.
2. Usa las herramientas para buscar productos y calcular totales.
3. Una vez que el pedido esté completo, PRESENTA el resumen al cliente.
4. Solo cuando el cliente CONFIRME, usa registrar_pedido.
5. Responde SIEMPRE en español.
6. Si algo no está claro, pide confirmación antes de continuar."""

    messages = [SystemMessage(content=system_prompt)]

    for msg in state.get("transcription_history", []):
        if msg["role"] == "user":
            messages.append(HumanMessage(content=msg["content"]))
        elif msg["role"] == "assistant":
            messages.append(AIMessage(content=msg.get("content", "")))

    messages.append(HumanMessage(content=state.get("transcript", "")))

    result = llm_with_tools.invoke(messages)

    history = list(state.get("transcription_history", []))
    history.append({"role": "assistant", "content": result.content})

    return {
        "transcription_history": history,
        "system_response": result.content,
        "messages": [{"role": "assistant", "content": result.content}],
        "status": "confirmando"
    }

def confirm_order_node(state: WorkflowState) -> dict:
    response = state.get("system_response", "")
    audio_b64 = synthesize_speech(response)

    llm = ChatOpenAI(model=LLM_MODEL, temperature=0, api_key=OPENAI_API_KEY)
    structured_llm = llm.with_structured_output(Order)

    history_text = "\n".join(
        f"{m['role']}: {m['content']}"
        for m in state.get("transcription_history", [])
    )

    prompt = f"""Basado en la siguiente conversación, extrae el pedido estructurado.
Si el pedido no está completo o no hay suficiente información, devuelve items vacío.
Conversación:
{history_text}"""

    try:
        order = structured_llm.invoke(prompt)
        order_dict = order.model_dump()
    except Exception:
        order_dict = {
            "order_id": f"ORD-{uuid.uuid4().hex[:8].upper()}",
            "customer_name": "",
            "items": [],
            "total": 0.0,
            "status": "recibido",
            "created_at": "",
            "notes": "Error al estructurar pedido"
        }

    return {
        "structured_order": order_dict,
        "audio_response_b64": audio_b64,
        "status": "finalizado"
    }

def end_call_node(state: WorkflowState) -> dict:
    farewell = "Gracias por su llamada. Su pedido ha sido registrado. ¡Que tenga buen día!"
    audio_b64 = synthesize_speech(farewell)
    return {
        "system_response": farewell,
        "audio_response_b64": audio_b64,
        "status": "terminado"
    }

def _get_menu_context(query: str) -> str:
    try:
        results = search_menu(query, k=10)
        if results:
            return "\n".join(doc.page_content for doc in results)
    except Exception:
        pass
    return "(Menú completo disponible vía herramientas)"

def route_after_listen(state: WorkflowState) -> Literal["process_order", "end_call"]:
    return "process_order" if state.get("transcript", "").strip() else "end_call"

def route_after_confirm(state: WorkflowState) -> Literal["end_call", "listen"]:
    transcript = state.get("transcript", "").lower()
    response = state.get("system_response", "").lower()
    confirmation_words = ["si", "sí", "confirmo", "correcto", "adelante", "de acuerdo"]
    if any(word in transcript for word in confirmation_words) or any(word in response for word in confirmation_words):
        return "end_call"
    return "listen"

workflow = StateGraph(WorkflowState)

workflow.add_node("start_call", start_call_node)
workflow.add_node("listen", listen_node)
workflow.add_node("process_order", process_order_node)
workflow.add_node("confirm_order", confirm_order_node)
workflow.add_node("end_call", end_call_node)

workflow.set_entry_point("start_call")
workflow.add_conditional_edges("start_call", lambda s: "listen")
workflow.add_edge("listen", "process_order")
workflow.add_edge("process_order", "confirm_order")
workflow.add_conditional_edges(
    "confirm_order",
    route_after_confirm,
    {"end_call": "end_call", "listen": "listen"}
)
workflow.add_edge("end_call", END)

call_graph = workflow.compile()
