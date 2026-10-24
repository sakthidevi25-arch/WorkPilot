from pydantic import BaseModel, Field, field_validator


class GenerateReportRequest(BaseModel):
    conversation_id: str
    title: str | None = Field(default=None, max_length=160)

    @field_validator("title")
    @classmethod
    def title_trim(cls, value: str | None) -> str | None:
        if value is None:
            return None
        trimmed = value.strip()
        return trimmed or None


class GenerateReportResponse(BaseModel):
    filename: str
    title: str
    markdown: str
    demo_mode: bool = False
