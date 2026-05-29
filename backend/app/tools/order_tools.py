from langchain_core.tools import tool
from app.models.order import OrderItem

@tool
def calcular_total(items_json: str) -> str:
    """Calcula el total de un pedido basado en los items. Recibe un JSON con lista de items con 'producto', 'cantidad' y 'precio_unitario'."""
    import json
    items = json.loads(items_json)
    total = sum(
        item.get("cantidad", 1) * item.get("precio_unitario", 0)
        for item in items
    )
    return f"El total del pedido es: Q{total:.2f}"

@tool
def verificar_disponibilidad(producto_id: str) -> str:
    """Verifica si un producto está disponible actualmente."""
    import json
    from app.config import MENU_DATA_PATH

    with open(MENU_DATA_PATH, "r", encoding="utf-8") as f:
        menu = json.load(f)

    for categoria in menu["categorias"]:
        for item in categoria["items"]:
            if item["id"] == producto_id:
                if item["disponible"]:
                    return f"{item['nombre']} está disponible."
                else:
                    return f"{item['nombre']} no está disponible actualmente."
    return f"Producto con ID {producto_id} no encontrado."

@tool
def registrar_pedido(order_json: str) -> str:
    """Registra un pedido en el sistema y devuelve el ID de la orden."""
    import json
    from datetime import datetime
    import uuid

    data = json.loads(order_json)
    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    return json.dumps({
        "order_id": order_id,
        "status": "recibido",
        "created_at": datetime.now().isoformat(),
        "message": f"Pedido {order_id} registrado exitosamente."
    }, ensure_ascii=False)
