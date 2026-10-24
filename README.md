# WorkPilot AI

WorkPilot AI is a local-first multi-purpose engineering assistant that combines a FastAPI backend with a React + TypeScript + Vite frontend. It routes requests through six specialist tools, grounds answers in your indexed project documents with citations, persists conversations locally, and falls back to a clearly labelled **demo mode** when no Gemini key is present.

## Features

- **Task modes**: Auto Assist, Project Documentation, Code Assistant, Incident Investigation, Test Generation, Documentation Generator, Engineering Reports.
- **Grounded retrieval**: Upload TXT, Markdown, PDF or DOCX files to build a local ChromaDB index. Answers include citations with file names, sections/pages and similarity.
- **Tool execution**: LangGraph orchestrates deterministic tool runs with visible execution badges and durations.
- **Local persistence**: SQLite (default) for conversations/messages. Swappable to SQL Server via `DATABASE_URL`.
- **Demo-safe by default**: Without `GEMINI_API_KEY` the app runs in labelled demo mode with deterministic logic and hash embeddings. No fake success is implied.
- **Engineering reports**: Generate and download a Markdown engineering report from any conversation.
- **Modern UI**: Dark slate/indigo interface with sidebar, citations, follow-ups, knowledge panel, settings and toasts.

## Architecture

```text
WorkPilot_Capstone/
├── backend/        # FastAPI app, LangGraph workflow, tools, RAG, persistence
│   ├── app/        # API routes, schemas, services, workflows, tools, rag
│   ├── data/       # Created at runtime (SQLite/Chroma)
│   └── tests/      # pytest suite (46 tests)
└── frontend/       # React 19 + Vite 7 + Tailwind 3 + Vitest
```

## Prerequisites

- **Windows 10/11** with PowerShell
- **Python 3.12** (recommended for ChromaDB compatibility). The backend uses `backend\.venv`.
- **Node.js 24+ / npm 11+**

## Quick start (Windows PowerShell)

### 1) Configure environment

Copy the template and adjust as needed (API keys are never committed):

```powershell
Copy-Item .env.example .env
```

For **demo mode** (no external LLM required) leave `GEMINI_API_KEY` empty and keep `LLM_MODE=auto`. For live mode see [Using Gemini](#using-gemini).

### 2) Run the backend

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Or use the helper script:

```powershell
.\.venv\Scripts\python.exe run.py
```

The API will be available at `http://127.0.0.1:8000` (Swagger UI: `http://127.0.0.1:8000/docs`).

### 3) Run the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Using Gemini

1. Copy the template: `Copy-Item .env.example .env` (or create `backend\.env`)
2. Edit `.env` and set:

```env
GEMINI_API_KEY=your-api-key-here
LLM_MODE=live
LLM_MODEL=gemini-2.5-flash
EMBEDDING_MODEL=gemini-embedding-001
EMBEDDING_DIMENSIONS=768
```

3. Restart the backend. When configured, documents use Gemini embeddings and the UI shows **Live** instead of **Demo mode**.

## API summary

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health, mode, DB/vector store status |
| `POST` | `/api/chat` | Send a message (`message`, `conversation_id?`, `task_mode`, `workspace`) |
| `GET/POST/PATCH/DELETE` | `/api/conversations[...]` | List/search/get/rename/delete conversations |
| `POST` | `/api/documents/upload` | Upload TXT/MD/PDF/DOCX (multipart) |
| `GET/DELETE` | `/api/documents[...]` | List/remove indexed documents |
| `GET` | `/api/tools` | List registered tools and schemas |
| `POST` | `/api/reports/generate` | Generate a Markdown engineering report for a conversation |

CORS is configured for `http://localhost:5173` and `http://127.0.0.1:5173`.

## Testing

### Backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
.\.venv\Scripts\python.exe -m pytest -q
```

All backend tests pass in demo/mock mode (46 passed).

### Frontend

```powershell
cd frontend
npm run test
npm run build
```

## Configuration notes

- **Storage**: SQLite files are written under `backend/data/`. ChromaDB data under `backend/data/chroma/`.
- **Upload limit**: `MAX_UPLOAD_MB=20` (default). Duplicate uploads reuse existing documents.
- **Embedding isolation**: Chroma collection names are scoped by backend and dimensions (e.g. `project_docs_hash_768` in demo).
- **SQL Server**: Set `DATABASE_URL=mssql+pyodbc://...` and install the appropriate ODBC driver.
- **Environment precedence**: Settings load `.env` from repo root or `backend/`. Never commit secrets.

## Demo mode behaviour

- Clearly labelled as **Demo mode** in the UI and responses.
- Uses deterministic hash embeddings and local deterministic tool outputs.
- Documentation/report content is produced deterministically; tests are composed without external execution.
- Live Gemini calls are disabled unless a key is provided and `LLM_MODE=live`.

## Troubleshooting

- **Backend fails to import ChromaDB**: Use Python 3.12 in `backend\.venv`. Newer Python versions can have compatibility issues with some pinned dependencies.
- **Pip installs slow/hang**: Some environments throttle; installing packages individually can work as a fallback, but the provided `requirements.txt` is the expected set.
- **Frontend cannot reach backend**: Ensure FastAPI is on `http://127.0.0.1:8000`. CORS allows both `localhost` and `127.0.0.1`. Check Settings → Connection in the UI.
- **esbuild permission issues after `npm install`**: If Vite build/dev fails due to missing esbuild binaries, your npm policy may block postinstall scripts. If necessary, allow scripts or reinstall with an account that permits postinstall execution.
- **Upload rejected**: Only `.txt`, `.md`, `.markdown`, `.pdf`, `.docx` up to 20 MB are accepted.

## Limitations (MVP)

- SQL Server support is configured but not validated in this environment.
- Incident/test generation use structured evidence but do not execute code or network calls.
- Large documents are chunked locally; retrieval quality varies in demo mode.
- Authentication/authorisation is not implemented (single local workspace model).

## License

For demonstration and evaluation purposes as part of the WorkPilot Capstone project.
