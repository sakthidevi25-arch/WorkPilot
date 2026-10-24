import pytest
from pydantic import ValidationError

from app.schemas.tools import (
    AnalyzeCodeInput,
    GenerateDocumentationInput,
    GenerateEngineeringReportInput,
    GenerateUnitTestsInput,
    InvestigateApiFailureInput,
    SearchProjectDocsInput,
)
from app.tools.code_analysis import run_analyze_code
from app.tools.documentation import run_generate_documentation
from app.tools.engineering_report import run_generate_engineering_report
from app.tools.incident_investigation import run_investigate_api_failure
from app.tools.test_generation import run_generate_unit_tests


@pytest.mark.parametrize(
    "factory",
    [
        lambda: AnalyzeCodeInput(code=""),
        lambda: SearchProjectDocsInput(query="   "),
        lambda: InvestigateApiFailureInput(endpoint="/api/orders"),
        lambda: GenerateUnitTestsInput(code="def x(): pass", framework="nunit"),
        lambda: GenerateDocumentationInput(topic=""),
        lambda: GenerateEngineeringReportInput(question=""),
    ],
)
def test_tool_inputs_reject_invalid_payloads(factory):
    with pytest.raises(ValidationError):
        factory()


@pytest.mark.asyncio
async def test_analyze_code_flags_risks_without_claiming_execution(workflow):
    code = (
        "import os\n"
        "api_key = 'sk-live-123456789'\n"
        "def run(user):\n"
        "    return eval(user)\n"
    )
    output = await run_analyze_code(
        AnalyzeCodeInput(code=code, language="python"), workflow.context
    )
    assert output.language == "python"
    assert output.demo_mode is True
    assert any(issue.category == "security" for issue in output.issues)
    assert all(issue.confidence == "potential" for issue in output.issues)
    assert "not compiled or executed" in output.summary


@pytest.mark.asyncio
async def test_incident_investigation_uses_status_and_stack_trace(workflow):
    output = await run_investigate_api_failure(
        InvestigateApiFailureInput(
            endpoint="/api/orders",
            method="GET",
            status_code=503,
            error_message="connection refused to database host",
            stack_trace="System.NullReferenceException at OrdersController.Get()",
        ),
        workflow.context,
    )
    assert output.demo_mode is True
    causes = " ".join(cause.cause for cause in output.possible_causes).lower()
    assert "503" in output.evidence[0] or "Service" in causes or "unavailable" in causes
    assert any(cause.confidence == "likely" for cause in output.possible_causes)
    assert output.diagnostics
    assert output.suggested_fix
    assert "user-provided" in output.summary.lower() or "Demo mode" in output.summary


@pytest.mark.asyncio
async def test_generate_unit_tests_demo_skeleton_is_not_presented_as_passed(workflow):
    output = await run_generate_unit_tests(
        GenerateUnitTestsInput(
            code="def divide(a, b):\n    return a / b\n",
            language="python",
        ),
        workflow.context,
    )
    assert output.demo_mode is True
    assert output.framework == "pytest"
    assert output.files
    content = output.files[0].content
    assert "pytest.skip" in content
    assert "no test run has been performed" in content.lower()
    assert "passed" not in content.lower()
    assert output.run_command == "pytest -q"


@pytest.mark.asyncio
async def test_generate_documentation_demo_template(workflow):
    output = await run_generate_documentation(
        GenerateDocumentationInput(topic="Orders API", doc_type="api"),
        workflow.context,
    )
    assert output.demo_mode is True
    assert output.markdown.startswith("# Orders API")
    assert "Authentication" in output.markdown
    assert "Demo mode" in output.markdown


@pytest.mark.asyncio
async def test_generate_report_demo_does_not_invent_findings(workflow):
    output = await run_generate_engineering_report(
        GenerateEngineeringReportInput(
            question="Why did checkout fail?",
            evidence=["User reported HTTP 500 on POST /api/checkout"],
            recommendations=["Add correlation IDs to checkout logs"],
        ),
        workflow.context,
    )
    assert output.demo_mode is True
    assert output.markdown.startswith("# Engineering Report")
    assert "Demo mode" in output.markdown
    assert "POST /api/checkout" in output.markdown
    assert "Add correlation IDs" in output.markdown
    assert "verified production findings" in output.markdown
