from typing import Any


class AppError(Exception):
    """An expected application error that is safe to show to the client."""

    def __init__(
        self,
        message: str,
        *,
        status_code: int = 400,
        code: str = "bad_request",
        details: Any | None = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code
        self.details = details


class ConfigurationError(AppError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=503, code="configuration_error")


class NotFoundError(AppError):
    def __init__(self, message: str = "Resource not found") -> None:
        super().__init__(message, status_code=404, code="not_found")


class ValidationAppError(AppError):
    def __init__(self, message: str, details: Any | None = None) -> None:
        super().__init__(message, status_code=422, code="validation_error", details=details)


class LLMError(AppError):
    def __init__(self, message: str = "The AI service is unavailable right now.") -> None:
        super().__init__(message, status_code=502, code="llm_error")
