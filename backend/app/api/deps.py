from fastapi import Request

from app.core.config import Settings, get_settings
from app.workflows.graph import WorkflowRunner


def get_app_settings() -> Settings:
    return get_settings()


def get_workflow(request: Request) -> WorkflowRunner:
    workflow = getattr(request.app.state, "workflow", None)
    if workflow is None:
        workflow = WorkflowRunner(get_settings())
        request.app.state.workflow = workflow
    return workflow
