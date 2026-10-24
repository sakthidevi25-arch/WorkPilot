import io
import uuid

import pytest

from app.core.errors import ValidationAppError
from app.rag.chunking import extract_document, split_into_chunks


def _upload(client, filename: str, content: bytes, content_type: str = "text/markdown"):
    return client.post(
        "/api/documents/upload",
        files={"file": (filename, content, content_type)},
    )


def test_markdown_extraction_preserves_sections():
    text = (
        "# Architecture\n\n"
        "The WorkPilot API uses FastAPI.\n\n"
        "## Authentication\n\n"
        "Requests use a bearer token issued by the identity service.\n"
    ).encode("utf-8")
    extracted = extract_document("architecture.md", text)
    assert extracted.file_type == "md"
    assert {segment.section for segment in extracted.segments} >= {"Architecture", "Authentication"}
    chunks = split_into_chunks(extracted)
    assert chunks
    assert any("bearer token" in chunk.text for chunk in chunks)


def test_docx_extraction():
    from docx import Document

    document = Document()
    document.add_heading("Deployment", level=1)
    document.add_paragraph("Run the migration before deploying.")
    buffer = io.BytesIO()
    document.save(buffer)

    extracted = extract_document("runbook.docx", buffer.getvalue())
    assert extracted.file_type == "docx"
    assert any("migration" in segment.text for segment in extracted.segments)
    assert any(segment.section == "Deployment" for segment in extracted.segments)


def test_unsupported_and_empty_documents_are_rejected():
    with pytest.raises(ValidationAppError):
        extract_document("malware.exe", b"binary")
    with pytest.raises(ValidationAppError):
        extract_document("empty.txt", b"")


def test_upload_requires_supported_type(client):
    response = _upload(client, "script.exe", b"MZ...", "application/octet-stream")
    assert response.status_code == 415
    assert response.json()["error"]["code"] == "unsupported_file_type"


def test_empty_text_upload_is_rejected(client):
    response = _upload(client, "empty.txt", b"", "text/plain")
    assert response.status_code == 422


def test_upload_search_duplicate_and_delete(client):
    token = f"canary-{uuid.uuid4()}"
    content = (
        "# Incident Runbook\n\n"
        "## Cache outage\n\n"
        f"If the Redis cache reports `{token}`, fail over to the standby cluster "
        "and raise a P1 incident. The API gateway should return 503 while the cache warms.\n"
    ).encode("utf-8")

    uploaded = _upload(client, "runbook.md", content)
    assert uploaded.status_code == 200, uploaded.text
    data = uploaded.json()
    assert data["duplicate"] is False
    assert data["document"]["chunks"] >= 1
    source_id = data["document"]["source_id"]
    assert data["demo_mode"] is True

    duplicate = _upload(client, "runbook.md", content)
    assert duplicate.status_code == 200
    assert duplicate.json()["duplicate"] is True
    assert duplicate.json()["document"]["source_id"] == source_id

    listing = client.get("/api/documents")
    assert listing.status_code == 200
    assert any(item["source_id"] == source_id for item in listing.json()["items"])

    chat = client.post(
        "/api/chat",
        json={
            "message": f"How should we handle the cache outage token {token}?",
            "task_mode": "project_docs",
            "workspace": "rag-test",
        },
    )
    assert chat.status_code == 200, chat.text
    chat_data = chat.json()
    assert chat_data["citations"], chat_data["message"]["content"]
    assert any(citation["filename"] == "runbook.md" for citation in chat_data["citations"])
    assert any(citation["section"] == "Cache outage" for citation in chat_data["citations"])

    deleted = client.delete(f"/api/documents/{source_id}")
    assert deleted.status_code == 204
    listing_after = client.get("/api/documents").json()
    assert all(item["source_id"] != source_id for item in listing_after["items"])


def test_delete_missing_document_returns_404(client):
    response = client.delete("/api/documents/does-not-exist")
    assert response.status_code == 404
