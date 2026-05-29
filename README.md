# Call Center Inteligente

Sistema de gestión de pedidos por llamada con IA. Utiliza **LangChain**, **LangGraph**, **STT/TTS**, **RAG** y **WebSockets** para simular un call center que toma pedidos de restaurante.

## Arquitectura

- **Backend**: FastAPI + LangChain + LangGraph + ChromaDB + OpenAI
- **Frontend**: React 18 + Vite + WebSockets
- **STT**: OpenAI Whisper (audio a texto)
- **TTS**: OpenAI TTS (texto a audio)
- **LLM**: GPT-4o-mini con tool calling
- **Workflow**: LangGraph con state graph, nodos y transiciones
- **RAG**: ChromaDB + embeddings para búsqueda semántica del menú

## Requisitos

- Python 3.11+
- Node.js 18+
- OpenAI API Key

## Instalación y Ejecución

### 1. Backend

\\\ash
cd backend
python -m venv venv
venv\Scripts\activate    # Windows
pip install -r requirements.txt
\\\

Configurar clave API en \.env\:
\\\
OPENAI_API_KEY=sk-tu-api-key
\\\

Poblar la base vectorial semántica:
\\\ash
python -m app.data.seed
\\\

Iniciar servidor:
\\\ash
python run.py
\\\

### 2. Frontend

\\\ash
cd frontend
npm install
npm run dev
\\\

Abrir http://localhost:5173

## Funcionalidades

### Módulo Agente
- Simular llamada (conectar/colgar)
- Enviar texto simulando la voz del cliente
- Recibir respuestas del asistente con TTS
- Ver transcripción en vivo
- Ver resumen estructurado del pedido
- Cambiar estado del pedido (a cocina)

### Módulo Cocina
- Ver pedidos en preparación
- Marcar pedidos como listos

### Módulo Caja
- Ver pedidos completados
- Resumen de ingresos del día

## Flujo del Workflow LangGraph

\\\
[INICIO] ? listen ? transcribe ? process_order ? confirm ? [FIN]
                          ?________________________|
\\\

1. **start_call**: Inicializa sesión, saluda al cliente
2. **listen**: Recibe audio o texto
3. **process_order**: STT ? LLM + RAG + Tools ? respuesta
4. **confirm_order**: Estructura pedido vía structured output
5. **end_call**: Finaliza llamada

## Estructura del Proyecto

\\\
proyecto-call-center/
+-- backend/
¦   +-- app/
¦   ¦   +-- main.py              # FastAPI + WebSockets
¦   ¦   +-- config.py            # Configuración
¦   ¦   +-- models/
¦   ¦   ¦   +-- order.py         # Structured Output (Pydantic)
¦   ¦   ¦   +-- state.py         # Estado del workflow
¦   ¦   +-- services/
¦   ¦   ¦   +-- stt_service.py   # Speech-to-Text
¦   ¦   ¦   +-- tts_service.py   # Text-to-Speech
¦   ¦   ¦   +-- llm_service.py   # LLM wrapper
¦   ¦   ¦   +-- rag_service.py   # RAG + ChromaDB
¦   ¦   +-- workflows/
¦   ¦   ¦   +-- call_workflow.py # LangGraph workflow
¦   ¦   +-- tools/
¦   ¦   ¦   +-- menu_tools.py    # Tools de menú
¦   ¦   ¦   +-- order_tools.py   # Tools de pedido
¦   ¦   +-- websocket/
¦   ¦   ¦   +-- manager.py       # WS manager
¦   ¦   +-- data/
¦   ¦       +-- menu.json        # Catálogo de productos
¦   ¦       +-- seed.py          # Script de seed
¦   +-- requirements.txt
¦   +-- .env
+-- frontend/
¦   +-- src/
¦   ¦   +-- components/          # Componentes React
¦   ¦   +-- hooks/               # Custom hooks
¦   ¦   +-- App.jsx
¦   ¦   +-- index.jsx
¦   +-- package.json
+-- README.md
\\\

## API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /health | Health check |
| GET | /api/orders | Listar órdenes |
| GET | /api/orders/{id} | Detalle de orden |
| POST | /api/orders/{id}/status | Actualizar estado |
| POST | /api/seed-menu | Reconstruir vector store |
| WS | /ws/{call_id} | WebSocket para llamada |

## Tecnologías

- **LangChain**: Tools, LLM, embeddings
- **LangGraph**: Workflow con estado y checkpoints
- **ChromaDB**: Vector store para RAG
- **OpenAI**: STT, TTS, LLM, embeddings
- **FastAPI**: Backend + WebSockets
- **React**: Frontend con WebSocket hook
