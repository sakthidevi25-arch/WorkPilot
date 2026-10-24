import pytest

from app.core.config import Settings
from app.core.errors import ConfigurationError
from app.services.embeddings import EmbeddingService
from app.services.llm import LLMService
from app.workflows.graph import WorkflowRunner


def _live_settings(tmp_path) -> Settings:
    return Settings(
        _env_file=None,
        llm_mode="live",
        gemini_api_key=None,
        database_url=f"sqlite:///{(tmp_path / 'live.db').as_posix()}",
        chroma_dir=tmp_path / "chroma",
    )


def test_live_mode_without_key_is_flagged(tmp_path):
    settings = _live_settings(tmp_path)
    assert settings.has_gemini_key is False
    assert settings.is_mock is False
    assert settings.effective_llm_mode == "missing-key"


@pytest.mark.asyncio
async def test_live_llm_without_key_raises_configuration_error(tmp_path):
    settings = _live_settings(tmp_path)
    service = LLMService(settings)
    with pytest.raises(ConfigurationError):
        await service.complete(system="test", prompt="hello")


@pytest.mark.asyncio
async def test_workflow_live_without_key_fails_fast(tmp_path):
    settings = _live_settings(tmp_path)
    runner = WorkflowRunner(settings)
    with pytest.raises(ConfigurationError):
        await runner.run(user_message="hello", task_mode="auto", history=[])


def test_embeddings_live_without_key_raises_configuration_error(tmp_path):
    settings = _live_settings(tmp_path)
    service = EmbeddingService(settings)
    with pytest.raises(ConfigurationError):
        service.embed_query("hello")


def test_mock_mode_is_always_labelled(tmp_path):
    settings = Settings(
        _env_file=None,
        llm_mode="mock",
        gemini_api_key=None,
        database_url=f"sqlite:///{(tmp_path / 'mock.db').as_posix()}",
        chroma_dir=tmp_path / "chroma",
    )
    assert settings.is_mock is True
    assert settings.effective_llm_mode == "mock"
    assert settings.embedding_backend == "hash"
    assert "hash" in settings.collection_name
