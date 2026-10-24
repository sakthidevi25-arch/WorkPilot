import logging

from fastapi import APIRouter, Depends
from sqlalchemy import text

from app.api.deps import get_app_settings
from app.core.config import Settings
from app.models.db import get_engine
from app.rag.vectorstore import get_collection
from app.schemas.common import HealthResponse

logger = logging.getLogger(__name__)
router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health(settings: Settings = Depends(get_app_settings)) -> HealthResponse:
    database = "ready"
    try:
        with get_engine().connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception:  # noqa: BLE001
        logger.exception("Database health check failed")
        database = "unavailable"

    vector_store = "ready"
    try:
        get_collection(settings).count()
    except Exception:  # noqa: BLE001
        logger.exception("Vector store health check failed")
        vector_store = "unavailable"

    return HealthResponse(
        status="ok" if database == "ready" and vector_store == "ready" else "degraded",
        app=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        llm_mode=settings.effective_llm_mode,
        llm_configured=settings.has_gemini_key,
        demo_mode=settings.is_mock,
        database=database,
        vector_store=vector_store,
    )
