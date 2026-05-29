import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from app.services.rag_service import rebuild_vector_store

if __name__ == "__main__":
    print("Reconstruyendo vector store...")
    rebuild_vector_store()
    print("Vector store listo.")
