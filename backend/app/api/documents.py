import asyncio
from pathlib import Path

from fastapi import APIRouter, Depends, File, UploadFile

from app.api.deps import get_app_settings, get_workflow
from app.core.config import Settings
from app.core.errors import AppError, ValidationAppError
from app.rag.chunking import is_supported, SUPPORTED_EXTENSIONS
from app.rag.vectorstore import delete_document, ingest_document, list_documents
from app.schemas.documents import DocumentListResponse, IngestResponse
from app.workflows.graph import WorkflowRunner

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.get("", response_model=DocumentListResponse)
def get_documents(settings: Settings = Depends(get_app_settings)) -> DocumentListResponse:
    documents = list_documents(settings)
    return DocumentListResponse(
        items=documents,
        total=len(documents),
        embedding_backend=settings.embedding_backend,
        demo_mode=settings.is_mock,
    )


@router.post("/upload", response_model=IngestResponse)
async def upload_document(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_app_settings),
    workflow: WorkflowRunner = Depends(get_workflow),
) -> IngestResponse:
    filename = Path(file.filename or "").name
    if not filename:
        raise ValidationAppError("A filename is required.")
    if not is_supported(filename):
        allowed = ", ".join(sorted(extension.lstrip(".").upper() for extension in SUPPORTED_EXTENSIONS))
        raise AppError(
            f"Unsupported file type. Allowed types: {allowed}.",
            status_code=415,
            code="unsupported_file_type",
        )

    content = await file.read()
    if not content:
        raise ValidationAppError("The uploaded file is empty.")
    if len(content) > settings.max_upload_bytes:
        raise AppError(
            f"File exceeds the {settings.max_upload_mb} MB upload limit.",
            status_code=413,
            code="file_too_large",
        )

    document, duplicate = await asyncio.to_thread(
        ingest_document,
        filename=filename,
        content=content,
        settings=settings,
        embeddings=workflow.embeddings,
    )
    return IngestResponse(
        document=document,
        duplicate=duplicate,
        message=(
            "This exact file is already indexed; the existing document was reused."
            if duplicate
            else f"Indexed {document.chunks} chunk(s) from {document.filename}."
        ),
        demo_mode=settings.is_mock,
    )


@router.delete("/{source_id}", status_code=204)
def remove_document(source_id: str, settings: Settings = Depends(get_app_settings)):
    delete_document(source_id, settings)
