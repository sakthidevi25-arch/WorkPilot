import asyncio

from app.rag.vectorstore import search_documents
from app.schemas.tools import SearchProjectDocsInput, SearchProjectDocsOutput
from app.tools.base import ToolContext


async def run_search_project_docs(
    input: SearchProjectDocsInput, context: ToolContext
) -> SearchProjectDocsOutput:
    citations = await asyncio.to_thread(
        search_documents,
        query=input.query,
        top_k=input.top_k,
        settings=context.settings,
        embeddings=context.embeddings,
    )
    if not citations:
        note = (
            "No indexed document chunks matched this question. Upload project documents "
            "in the Knowledge panel, or ask a more specific question."
        )
    else:
        note = f"Retrieved {len(citations)} relevant chunk(s) from the knowledge base."
    return SearchProjectDocsOutput(
        query=input.query,
        citations=citations,
        total=len(citations),
        demo_mode=context.embeddings.demo_mode,
        note=note,
    )
