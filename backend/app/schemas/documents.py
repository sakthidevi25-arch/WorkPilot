from pydantic import BaseModel, Field


class DocumentInfo(BaseModel):
    source_id: str
    filename: str
    file_type: str
    chunks: int = 0
    pages: int | None = None
    uploaded_at: str | None = None
    embedding_backend: str = "gemini"


class DocumentListResponse(BaseModel):
    items: list[DocumentInfo] = Field(default_factory=list)
    total: int = 0
    embedding_backend: str = "gemini"
    demo_mode: bool = False


class IngestResponse(BaseModel):
    document: DocumentInfo
    duplicate: bool = False
    message: str = "Document indexed."
    demo_mode: bool = False
