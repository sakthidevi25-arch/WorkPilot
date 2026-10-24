from fastapi import APIRouter, Depends

from app.api.deps import get_app_settings
from app.core.config import Settings
from app.schemas.tools import ToolListResponse
from app.tools.registry import get_tool_infos

router = APIRouter(prefix="/api/tools", tags=["tools"])


@router.get("", response_model=ToolListResponse)
def list_tools(settings: Settings = Depends(get_app_settings)) -> ToolListResponse:
    return ToolListResponse(items=get_tool_infos(settings))
