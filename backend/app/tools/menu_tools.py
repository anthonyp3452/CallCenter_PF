from langchain_core.tools import tool
from app.services.rag_service import search_menu
import json

@tool
def buscar_producto(query: str) -> str:
    """Busca productos en el menú usando búsqueda semántica. Útil cuando el cliente menciona un producto."""
    results = search_menu(query, k=5)
    if not results:
        return "No se encontraron productos relacionados."
    output = []
    for doc in results:
        m = doc.metadata
        output.append(f"{m['nombre']} (ID: {m['id']}) - Q{m['precio']:.2f} - {doc.page_content}")
    return "\n".join(output)

@tool
def obtener_detalle(producto_id: str) -> str:
    """Obtiene el detalle completo de un producto por su ID."""
    import json
    from app.config import MENU_DATA_PATH

    with open(MENU_DATA_PATH, "r", encoding="utf-8") as f:
        menu = json.load(f)

    for categoria in menu["categorias"]:
        for item in categoria["items"]:
            if item["id"] == producto_id:
                return json.dumps(item, ensure_ascii=False, indent=2)
    return f"Producto con ID {producto_id} no encontrado."

@tool
def listar_categorias() -> str:
    """Lista todas las categorías disponibles en el menú."""
    import json
    from app.config import MENU_DATA_PATH

    with open(MENU_DATA_PATH, "r", encoding="utf-8") as f:
        menu = json.load(f)

    categorias = [c["nombre"] for c in menu["categorias"]]
    return "Categorías disponibles: " + ", ".join(categorias)
