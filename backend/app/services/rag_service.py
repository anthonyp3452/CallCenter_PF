import json
import os
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from app.config import OPENAI_API_KEY, EMBEDDING_MODEL, CHROMA_PERSIST_DIR, MENU_DATA_PATH

_embeddings = OpenAIEmbeddings(model=EMBEDDING_MODEL, api_key=OPENAI_API_KEY)
_vector_store = None

def _load_menu_documents() -> list[Document]:
    with open(MENU_DATA_PATH, "r", encoding="utf-8") as f:
        menu = json.load(f)

    docs = []
    for categoria in menu["categorias"]:
        for item in categoria["items"]:
            content = f"{item['nombre']}: {item['descripcion']}. Precio: Q{item['precio']:.2f}. Categoría: {categoria['nombre']}."
            metadata = {
                "id": item["id"],
                "nombre": item["nombre"],
                "categoria": categoria["nombre"],
                "precio": item["precio"],
                "disponible": item["disponible"]
            }
            docs.append(Document(page_content=content, metadata=metadata))
    return docs

def get_vector_store() -> Chroma:
    global _vector_store
    if _vector_store is not None:
        return _vector_store

    if os.path.exists(CHROMA_PERSIST_DIR) and os.listdir(CHROMA_PERSIST_DIR):
        _vector_store = Chroma(
            persist_directory=CHROMA_PERSIST_DIR,
            embedding_function=_embeddings
        )
    else:
        docs = _load_menu_documents()
        _vector_store = Chroma.from_documents(
            documents=docs,
            embedding=_embeddings,
            persist_directory=CHROMA_PERSIST_DIR
        )
        _vector_store.persist()
    return _vector_store

def search_menu(query: str, k: int = 5) -> list[Document]:
    store = get_vector_store()
    return store.similarity_search(query, k=k)

def rebuild_vector_store():
    global _vector_store
    docs = _load_menu_documents()
    _vector_store = Chroma.from_documents(
        documents=docs,
        embedding=_embeddings,
        persist_directory=CHROMA_PERSIST_DIR
    )
    _vector_store.persist()
    return _vector_store
