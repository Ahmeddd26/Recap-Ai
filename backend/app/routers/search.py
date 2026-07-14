from fastapi import APIRouter, Depends

from app.auth import CurrentUser, get_current_user, require_team_member
from app.database import get_supabase
from app.schemas import SearchRequest, SearchResponse, SearchResultItem
from app.services.embeddings import embed_query

router = APIRouter(prefix="/search", tags=["search"])


@router.post("", response_model=SearchResponse)
async def semantic_search(payload: SearchRequest, user: CurrentUser = Depends(get_current_user)):
    """
    Natural-language search across every meeting a team has recorded.
    Embeds the query, then calls the match_meeting_chunks Postgres
    function (cosine similarity over pgvector) scoped to the team.
    """
    require_team_member(payload.team_id, user)

    query_vector = await embed_query(payload.query)

    supabase = get_supabase()
    rpc_result = supabase.rpc(
        "match_meeting_chunks",
        {
            "query_embedding": query_vector,
            "match_team_id": payload.team_id,
            "match_count": payload.limit,
            "match_threshold": 0.65,
        },
    ).execute()

    results = [
        SearchResultItem(
            meeting_id=row["meeting_id"],
            meeting_title=row["meeting_title"],
            chunk_text=row["chunk_text"],
            similarity=row["similarity"],
            created_at=row["created_at"],
        )
        for row in rpc_result.data
    ]

    return SearchResponse(query=payload.query, results=results)
