from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_workflow
from app.models.db import get_db
from app.schemas.chat import ChatMessage, ChatRequest, ChatResponse
from app.services.conversation_store import (
    add_message,
    create_conversation,
    get_conversation,
    history_for_llm,
    iso,
    message_to_schema,
)
from app.workflows.graph import WorkflowRunner

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
async def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    workflow: WorkflowRunner = Depends(get_workflow),
) -> ChatResponse:
    if payload.conversation_id:
        conversation = get_conversation(db, payload.conversation_id)
    else:
        conversation = create_conversation(
            db,
            title=payload.message,
            workspace=payload.workspace,
            task_mode=payload.task_mode,
        )

    add_message(
        db,
        conversation,
        role="user",
        content=payload.message,
        task_mode=payload.task_mode,
    )

    history = history_for_llm(conversation)
    if history and history[-1]["role"] == "user" and history[-1]["content"] == payload.message:
        history = history[:-1]

    result = await workflow.run(
        user_message=payload.message,
        task_mode=payload.task_mode,
        history=history,
    )

    metadata = {
        "intent": result.intent,
        "tool_executions": [item.model_dump(mode="json") for item in result.tool_executions],
        "citations": [item.model_dump(mode="json") for item in result.citations],
        "followups": result.followups,
        "warnings": result.warnings,
        "demo_mode": result.demo_mode,
        "llm_mode": result.llm_mode,
    }
    assistant = add_message(
        db,
        conversation,
        role="assistant",
        content=result.answer,
        task_mode=result.task_mode,
        metadata=metadata,
    )

    assistant_schema = message_to_schema(assistant)
    return ChatResponse(
        conversation_id=conversation.id,
        conversation_title=conversation.title,
        task_mode=result.task_mode,
        message=ChatMessage(
            id=assistant_schema.id,
            role=assistant_schema.role,
            content=assistant_schema.content,
            task_mode=assistant_schema.task_mode,
            metadata=assistant_schema.metadata,
            created_at=iso(assistant.created_at),
        ),
        tool_executions=result.tool_executions,
        citations=result.citations,
        followups=result.followups,
        warnings=result.warnings,
        demo_mode=result.demo_mode,
        llm_mode=result.llm_mode,
    )
