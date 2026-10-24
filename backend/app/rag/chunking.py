import io
import re
from dataclasses import dataclass, field
from pathlib import Path

from app.core.errors import ValidationAppError

SUPPORTED_EXTENSIONS = {".txt", ".md", ".markdown", ".pdf", ".docx"}

_HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*$")


@dataclass
class TextSegment:
    text: str
    page: int | None = None
    section: str | None = None


@dataclass
class ExtractedDocument:
    filename: str
    file_type: str
    segments: list[TextSegment] = field(default_factory=list)
    pages: int | None = None

    @property
    def character_count(self) -> int:
        return sum(len(segment.text) for segment in self.segments)


def file_extension(filename: str) -> str:
    return Path(filename).suffix.lower()


def is_supported(filename: str) -> bool:
    return file_extension(filename) in SUPPORTED_EXTENSIONS


def extract_document(filename: str, content: bytes) -> ExtractedDocument:
    extension = file_extension(filename)
    if extension not in SUPPORTED_EXTENSIONS:
        raise ValidationAppError(
            "Unsupported file type. Upload a TXT, Markdown, PDF or DOCX file."
        )
    if not content:
        raise ValidationAppError("The uploaded file is empty.")

    if extension in {".txt", ".md", ".markdown"}:
        return _extract_text(filename, extension, content)
    if extension == ".pdf":
        return _extract_pdf(filename, content)
    return _extract_docx(filename, content)


def _decode(content: bytes) -> str:
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            return content.decode(encoding)
        except UnicodeDecodeError:
            continue
    return content.decode("utf-8", errors="replace")


def _clean(text: str) -> str:
    text = text.replace("\x00", " ")
    return re.sub(r"\n{4,}", "\n\n\n", text).strip()


def _extract_text(filename: str, extension: str, content: bytes) -> ExtractedDocument:
    text = _clean(_decode(content))
    if not text:
        raise ValidationAppError("No readable text was found in the document.")

    if extension in {".md", ".markdown"}:
        segments = _split_markdown(text)
    else:
        segments = [TextSegment(text=text)]
    return ExtractedDocument(
        filename=filename,
        file_type=extension.lstrip("."),
        segments=segments,
    )


def _split_markdown(text: str) -> list[TextSegment]:
    lines = text.splitlines()
    segments: list[TextSegment] = []
    current_section: str | None = None
    buffer: list[str] = []

    def flush() -> None:
        body = "\n".join(buffer).strip()
        if body:
            segments.append(TextSegment(text=body, section=current_section))

    for line in lines:
        match = _HEADING_RE.match(line.strip())
        if match:
            flush()
            buffer = []
            current_section = match.group(2).strip()
            buffer.append(line)
        else:
            buffer.append(line)
    flush()

    if not segments and text.strip():
        segments.append(TextSegment(text=text.strip()))
    return segments


def _extract_pdf(filename: str, content: bytes) -> ExtractedDocument:
    from pypdf import PdfReader

    try:
        reader = PdfReader(io.BytesIO(content))
    except Exception as exc:  # noqa: BLE001
        raise ValidationAppError("The PDF could not be read. It may be corrupted.") from exc

    segments: list[TextSegment] = []
    for index, page in enumerate(reader.pages, start=1):
        try:
            text = _clean(page.extract_text() or "")
        except Exception:  # noqa: BLE001 - keep other pages if one is broken
            text = ""
        if text:
            segments.append(TextSegment(text=text, page=index))
    if not segments:
        raise ValidationAppError(
            "No extractable text was found in the PDF. Scanned PDFs need OCR first."
        )
    return ExtractedDocument(
        filename=filename,
        file_type="pdf",
        segments=segments,
        pages=len(reader.pages),
    )


def _extract_docx(filename: str, content: bytes) -> ExtractedDocument:
    from docx import Document

    try:
        document = Document(io.BytesIO(content))
    except Exception as exc:  # noqa: BLE001
        raise ValidationAppError("The DOCX file could not be read.") from exc

    segments: list[TextSegment] = []
    current_section: str | None = None
    buffer: list[str] = []

    def flush() -> None:
        body = "\n".join(buffer).strip()
        if body:
            segments.append(TextSegment(text=body, section=current_section))

    for paragraph in document.paragraphs:
        text = _clean(paragraph.text)
        if not text:
            continue
        style_name = (paragraph.style.name if paragraph.style is not None else "") or ""
        if style_name.lower().startswith("heading"):
            flush()
            buffer = []
            current_section = text
            buffer.append(text)
        else:
            buffer.append(text)
    flush()

    for table in document.tables:
        rows: list[str] = []
        for row in table.rows:
            cells = [_clean(cell.text) for cell in row.cells]
            if any(cells):
                rows.append(" | ".join(cells))
        if rows:
            segments.append(TextSegment(text="\n".join(rows), section=current_section))

    if not segments:
        raise ValidationAppError("No readable text was found in the DOCX file.")
    return ExtractedDocument(filename=filename, file_type="docx", segments=segments)


def split_into_chunks(
    extracted: ExtractedDocument,
    *,
    chunk_size: int = 1000,
    chunk_overlap: int = 150,
) -> list[TextSegment]:
    from langchain_text_splitters import RecursiveCharacterTextSplitter

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks: list[TextSegment] = []
    for segment in extracted.segments:
        for piece in splitter.split_text(segment.text):
            cleaned = piece.strip()
            if cleaned:
                chunks.append(
                    TextSegment(text=cleaned, page=segment.page, section=segment.section)
                )
    if not chunks:
        raise ValidationAppError("The document did not produce any indexable text.")
    return chunks
