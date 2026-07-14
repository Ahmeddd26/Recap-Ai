import tiktoken

_ENCODING = tiktoken.get_encoding("cl100k_base")


def chunk_text(text: str, max_tokens: int = 400, overlap_tokens: int = 60) -> list[str]:
    """
    Splits transcript text into overlapping token-bounded chunks suitable
    for embedding. Overlap preserves context across chunk boundaries so
    semantic search doesn't lose meaning at a cut point.
    """
    if not text or not text.strip():
        return []

    tokens = _ENCODING.encode(text)
    if len(tokens) <= max_tokens:
        return [text.strip()]

    chunks: list[str] = []
    start = 0
    while start < len(tokens):
        end = min(start + max_tokens, len(tokens))
        chunk = _ENCODING.decode(tokens[start:end])
        chunks.append(chunk.strip())
        if end == len(tokens):
            break
        start = end - overlap_tokens

    return [c for c in chunks if c]
