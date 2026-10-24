import asyncio
import json
import logging
import re
from typing import Any

from app.core.config import Settings
from app.core.errors import ConfigurationError, LLMError

logger = logging.getLogger(__name__)


class LLMService:
    """Thin async wrapper around Gemini with retries, timeouts and a labelled demo mode.

    The demo mode never pretends to be a real model. Every response produced by
    it is wrapped in a clear disclaimer by the workflow layer.
    """

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._client: Any | None = None

    @property
    def demo_mode(self) -> bool:
        return self.settings.is_mock

    @property
    def mode_label(self) -> str:
        return self.settings.effective_llm_mode

    def _get_client(self):
        if self.settings.is_mock:
            raise ConfigurationError(
                "Gemini is not configured. Set GEMINI_API_KEY in backend/.env "
                "or run with LLM_MODE=mock for labelled demo responses."
            )
        if not self.settings.has_gemini_key:
            raise ConfigurationError(
                "GEMINI_API_KEY is missing. Add it to backend/.env or set LLM_MODE=mock."
            )
        if self._client is None:
            from google import genai

            self._client = genai.Client(
                api_key=self.settings.gemini_api_key.get_secret_value()
            )
        return self._client

    def _generate_sync(
        self,
        *,
        system: str,
        prompt: str,
        history: list[dict[str, str]] | None,
        temperature: float | None,
        max_tokens: int | None,
        json_mode: bool,
    ) -> str:
        from google.genai import types

        client = self._get_client()
        contents: list[Any] = []
        for item in history or []:
            role = "user" if item.get("role") == "user" else "model"
            text = (item.get("content") or "").strip()
            if text:
                contents.append(
                    types.Content(role=role, parts=[types.Part.from_text(text=text)])
                )
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=prompt)]))

        config_kwargs: dict[str, Any] = {
            "system_instruction": system,
            "temperature": self.settings.llm_temperature if temperature is None else temperature,
            "max_output_tokens": max_tokens or self.settings.llm_max_output_tokens,
        }
        if json_mode:
            config_kwargs["response_mime_type"] = "application/json"

        response = client.models.generate_content(
            model=self.settings.llm_model,
            contents=contents,
            config=types.GenerateContentConfig(**config_kwargs),
        )
        text = getattr(response, "text", None)
        if not text or not text.strip():
            raise LLMError("Gemini returned an empty response. Please try again.")
        return text.strip()

    async def complete(
        self,
        *,
        system: str,
        prompt: str,
        history: list[dict[str, str]] | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> str:
        if self.demo_mode:
            return self._demo_completion(prompt)

        last_error: Exception | None = None
        attempts = max(1, self.settings.llm_max_retries + 1)
        for attempt in range(attempts):
            try:
                return await asyncio.wait_for(
                    asyncio.to_thread(
                        self._generate_sync,
                        system=system,
                        prompt=prompt,
                        history=history,
                        temperature=temperature,
                        max_tokens=max_tokens,
                        json_mode=False,
                    ),
                    timeout=self.settings.llm_timeout_seconds,
                )
            except ConfigurationError:
                raise
            except asyncio.TimeoutError as exc:
                last_error = exc
                logger.warning("Gemini request timed out (attempt %s/%s)", attempt + 1, attempts)
            except Exception as exc:  # noqa: BLE001 - provider errors must not leak
                last_error = exc
                logger.warning(
                    "Gemini request failed (attempt %s/%s): %s",
                    attempt + 1,
                    attempts,
                    type(exc).__name__,
                )
            if attempt < attempts - 1:
                await asyncio.sleep(1.5 * (attempt + 1))

        logger.error("Gemini request failed after retries: %s", type(last_error).__name__)
        raise LLMError(
            "The AI service could not be reached after several attempts. "
            "Check your connection, API key and quota, then try again."
        )

    async def complete_json(
        self,
        *,
        system: str,
        prompt: str,
        history: list[dict[str, str]] | None = None,
        temperature: float | None = None,
        max_tokens: int | None = None,
    ) -> dict[str, Any]:
        if self.demo_mode:
            return {}
        raw = await self._complete_with_json_flag(
            system=system,
            prompt=prompt,
            history=history,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return parse_json_object(raw)

    async def _complete_with_json_flag(
        self,
        *,
        system: str,
        prompt: str,
        history: list[dict[str, str]] | None,
        temperature: float | None,
        max_tokens: int | None,
    ) -> str:
        last_error: Exception | None = None
        attempts = max(1, self.settings.llm_max_retries + 1)
        for attempt in range(attempts):
            try:
                return await asyncio.wait_for(
                    asyncio.to_thread(
                        self._generate_sync,
                        system=system,
                        prompt=prompt,
                        history=history,
                        temperature=temperature,
                        max_tokens=max_tokens,
                        json_mode=True,
                    ),
                    timeout=self.settings.llm_timeout_seconds,
                )
            except ConfigurationError:
                raise
            except Exception as exc:  # noqa: BLE001
                last_error = exc
                logger.warning(
                    "Gemini JSON request failed (attempt %s/%s): %s",
                    attempt + 1,
                    attempts,
                    type(exc).__name__,
                )
                if attempt < attempts - 1:
                    await asyncio.sleep(1.5 * (attempt + 1))
        logger.error("Gemini JSON request failed: %s", type(last_error).__name__)
        raise LLMError("The AI service returned an unusable response. Please try again.")

    def _demo_completion(self, prompt: str) -> str:
        excerpt = re.sub(r"\s+", " ", prompt).strip()[:280]
        return (
            "**Demo mode - no Gemini API key is configured.**\n\n"
            "This is a locally generated placeholder response, not an AI finding. "
            "Configure `GEMINI_API_KEY` in `backend/.env` for real answers.\n\n"
            f"Request received: {excerpt}"
        )


def parse_json_object(raw: str) -> dict[str, Any]:
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        value = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if not match:
            raise LLMError("The AI service returned malformed JSON. Please try again.") from exc
        try:
            value = json.loads(match.group(0))
        except json.JSONDecodeError as inner:
            raise LLMError("The AI service returned malformed JSON. Please try again.") from inner
    if not isinstance(value, dict):
        raise LLMError("The AI service returned an unexpected JSON shape.")
    return value
