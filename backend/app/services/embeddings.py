from functools import lru_cache
from sentence_transformers import SentenceTransformer
from starlette.concurrency import run_in_threadpool
from tenacity import retry, stop_after_attempt, wait_exponential

from app.database import get_supabase
from app.services.chunking import chunk_text

# Local embedding model used for semantic search (384 dimensions)
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"


@lru_cache
def _get_embedding_model() -> SentenceTransformer:
    # Loading is expensive; cache a singleton for the process lifetime.
    return SentenceTransformer("all-MiniLM-L6-v2")


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=2, min=2, max=20))
async def _embed_batch(texts: list[str]) -> list[list[float]]:
    """Encode a list of texts using the local SentenceTransformer model.

    Runs synchronously on a threadpool to avoid blocking the event loop.
    Returns a list of 384-dimensional vectors (lists of floats).
    """
    model = _get_embedding_model()
    vectors = await run_in_threadpool(model.encode, texts)
    # model.encode may return a numpy array or list; normalize to list of lists
    return [v.tolist() if hasattr(v, "tolist") else list(v) for v in vectors]


async def embed_and_store_meeting(meeting_id: str, transcript: str) -> int:
    """
    Chunks the transcript, embeds each chunk locally, and writes rows to
    meeting_embeddings. Returns the number of chunks stored.
    """
    chunks = chunk_text(transcript)
    if not chunks:
        return 0

    supabase = get_supabase()

    # Embed in batches of 50 to keep memory reasonable.
    batch_size = 50
    stored = 0
    for batch_start in range(0, len(chunks), batch_size):
        batch = chunks[batch_start: batch_start + batch_size]
        vectors = await _embed_batch(batch)

        rows = [
            {
                "meeting_id": meeting_id,
                "chunk_text": chunk,
                "chunk_index": batch_start + i,
                "embedding": vector,
            }
            for i, (chunk, vector) in enumerate(zip(batch, vectors))
        ]
        supabase.table("meeting_embeddings").insert(rows).execute()
        stored += len(rows)

    return stored


async def embed_query(query: str) -> list[float]:
    """Embeds a single search query string for semantic search using the local model."""
    vectors = await _embed_batch([query])
    return vectors[0]
