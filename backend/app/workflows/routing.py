import re
from typing import Any

from app.schemas.common import TaskMode
from app.tools.base import detect_language, extract_code_blocks, truncate

MODE_INTENT: dict[str, str] = {
    "project_docs": "project_docs",
    "code_assistant": "code_assistant",
    "incident": "incident",
    "tests": "tests",
    "documentation": "documentation",
    "reports": "reports",
    "auto": "general",
}

INTENT_TOOLS: dict[str, list[str]] = {
    "project_docs": ["search_project_docs"],
    "code_assistant": ["analyze_code"],
    "incident": ["investigate_api_failure"],
    "tests": ["analyze_code", "generate_unit_tests"],
    "documentation": ["generate_documentation"],
    "reports": ["generate_engineering_report"],
    "general": [],
}

INTENT_TO_MODE: dict[str, str] = {
    "project_docs": "project_docs",
    "code_assistant": "code_assistant",
    "incident": "incident",
    "tests": "tests",
    "documentation": "documentation",
    "reports": "reports",
    "general": "auto",
}

_TEST_RE = re.compile(
    r"\b(unit tests?|generate tests?|write tests?|add tests?|test cases?|pytest|xunit|vitest|coverage)\b",
    re.I,
)
_REPORT_RE = re.compile(
    r"\b(engineering report|incident report|postmortem|post-mortem|summarize (this|the|an?) (engineering )?issue|"
    r"executive summary|report)\b",
    re.I,
)
_DOC_GEN_RE = re.compile(
    r"\b(create|write|generate|draft|produce)\b.{0,40}\b(readme|documentation|api docs?|deployment guide|"
    r"troubleshooting guide|design doc|rfc)\b",
    re.I,
)
_INCIDENT_RE = re.compile(
    r"\b(4\d\d|5\d\d)\b|stack trace|traceback|exception|api failure|request fail|error log|"
    r"timed? ?out|cors|nullreference|deadlock|gateway|rate limit",
    re.I,
)
_CODE_RE = re.compile(
    r"```|(^|\n)\s*(using System|namespace\s+\w+|public\s+(class|record|interface)|"
    r"def\s+\w+|class\s+\w+|function\s+\w+|import\s+.*from|from\s+\w+\s+import|const\s+\w+\s*=)",
    re.M,
)
_PROJECT_RE = re.compile(
    r"\b(our project|this project|project docs?|project documentation|architecture|rfc|api spec|"
    r"deployment guide|runbook|according to|knowledge base|uploaded docs?|our docs?)\b",
    re.I,
)
_CODE_REQUEST_RE = re.compile(
    r"\b(explain|review|refactor|analy[sz]e|debug)\b.{0,30}\b(code|snippet|function|class|method)\b",
    re.I,
)


def classify_intent(message: str) -> str:
    """Rule-based intent routing. Deterministic, fast and testable."""
    if _REPORT_RE.search(message):
        return "reports"
    if _TEST_RE.search(message):
        return "tests"
    if _DOC_GEN_RE.search(message):
        return "documentation"
    if _CODE_REQUEST_RE.search(message) and _CODE_RE.search(message):
        return "code_assistant"
    if _INCIDENT_RE.search(message):
        return "incident"
    if _CODE_RE.search(message):
        return "code_assistant"
    if _PROJECT_RE.search(message):
        return "project_docs"
    return "general"


def resolve_intent(task_mode: TaskMode | str, message: str) -> str:
    if task_mode and task_mode != "auto":
        return MODE_INTENT.get(task_mode, "general")
    return classify_intent(message)


def _looks_like_code(text: str) -> bool:
    language = detect_language(text)
    if language != "unknown":
        return True
    return bool(re.search(r"[{};]\s*$|=>|\(\s*\)\s*\{", text, re.M)) and len(text.splitlines()) >= 2


def build_tool_inputs(
    *,
    intent: str,
    tools: list[str],
    message: str,
    history: list[dict[str, Any]],
) -> dict[str, dict[str, Any]]:
    code = extract_code_blocks(message)
    if code is None and _looks_like_code(message):
        code = message
    prior_text = "\n\n".join(
        f"{item.get('role', 'user')}: {item.get('content', '')}" for item in history[-8:]
    )
    inputs: dict[str, dict[str, Any]] = {}

    for tool in tools:
        if tool == "search_project_docs":
            inputs[tool] = {"query": truncate(message, 2_000), "top_k": 5}
        elif tool == "analyze_code":
            if code:
                inputs[tool] = {
                    "code": code,
                    "language": detect_language(code),
                    "focus": truncate(message, 300) if message.strip() != code.strip() else None,
                }
        elif tool == "generate_unit_tests":
            if code:
                inputs[tool] = {
                    "code": code,
                    "language": detect_language(code),
                    "framework": "auto",
                    "requirements": truncate(message, 1_000),
                }
        elif tool == "investigate_api_failure":
            payload: dict[str, Any] = {}
            status_match = re.search(r"\b([45]\d{2})\b", message)
            if status_match:
                payload["status_code"] = int(status_match.group(1))
            method_match = re.search(r"\b(GET|POST|PUT|PATCH|DELETE)\s+(/\S+|https?://\S+)", message)
            if method_match:
                payload["method"] = method_match.group(1)
                payload["endpoint"] = method_match.group(2).rstrip(".,)")
            else:
                endpoint_match = re.search(r"(https?://\S+|/api/\S+|/[a-z][\w\-/]*)", message)
                if endpoint_match:
                    payload["endpoint"] = endpoint_match.group(1).rstrip(".,)")
            payload["error_message"] = truncate(message, 1_500)
            if re.search(r"traceback|stack trace|\n\s+at\s+\w+", message, re.I):
                payload["stack_trace"] = truncate(message, 8_000)
            if re.search(r"\blog(s)?\b|\d{4}-\d{2}-\d{2}", message, re.I):
                payload["logs"] = truncate(message, 8_000)
            inputs[tool] = payload
        elif tool == "generate_documentation":
            payload = {
                "topic": truncate(message, 300) or "Project documentation",
                "doc_type": _doc_type(message),
                "context": truncate(prior_text, 8_000) or None,
                "code": code,
            }
            inputs[tool] = payload
        elif tool == "generate_engineering_report":
            inputs[tool] = {
                "question": truncate(message, 4_000),
                "conversation_context": truncate(prior_text + "\n\nuser: " + message, 20_000),
            }
    return inputs


def _doc_type(message: str) -> str:
    lowered = message.lower()
    if "readme" in lowered:
        return "readme"
    if "api" in lowered:
        return "api"
    if "deploy" in lowered:
        return "deployment"
    if "troubleshoot" in lowered:
        return "troubleshooting"
    if "rfc" in lowered:
        return "rfc"
    if "design" in lowered:
        return "design"
    return "general"
