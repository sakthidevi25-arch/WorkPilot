from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.models.db import get_db
from app.schemas.conversations import (
    ConversationDetail,
    ConversationListResponse,
    RenameConversationRequest,
)
from app.services.conversation_store import (
    conversation_to_detail,
    conversation_to_summary,
    delete_conversation,
    get_conversation,
    list_conversations,
    rename_conversation,
)

router = APIRouter(prefix="/api/conversations", tags=["conversations"])


@router.get("", response_model=ConversationListResponse)
def get_conversations(
    search: str | None = Query(default=None, max_length=120),
    workspace: str | None = Query(default=None, max_length=80),
    db: Session = Depends(get_db),
) -> ConversationListResponse:
    conversations = list_conversations(db, search=search, workspace=workspace)
    items = [conversation_to_summary(conversation) for conversation in conversations]
    return ConversationListResponse(items=items, total=len(items))


@router.get("/{conversation_id}", response_model=ConversationDetail)
def get_conversation_by_id(
    conversation_id: str, db: Session = Depends(get_db)
) -> ConversationDetail:
    conversation = get_conversation(db, conversation_id)
    return conversation_to_detail(conversation)


@router.patch("/{conversation_id}", response_model=ConversationDetail)
def rename(
    conversation_id: str,
    payload: RenameConversationRequest,
    db: Session = Depends(get_db),
) -> ConversationDetail:
    conversation = rename_conversation(db, conversation_id, payload.title)
    return conversation_to_detail(conversation)


@router.delete("/{conversation_id}", status_code=204)
def delete(conversation_id: str, db: Session = Depends(get_db)) -> Response:
    delete_conversation(db, conversation_id)
    return Response(status_code=204)
