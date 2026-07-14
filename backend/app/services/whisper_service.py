import io

from openai import AsyncOpenAI
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import get_settings

_client: AsyncOpenAI | None = None


def _get_client() -> AsyncOpenAI:
    global _client
    if _client is None:
        _client = AsyncOpenAI(api_key=get_settings().openai_api_key)
    return _client


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=2, min=2, max=20))
async def transcribe_audio_bytes(audio_bytes: bytes, filename: str) -> dict:
    """
    Transcribes an audio/video file via the Whisper API.

    Returns a dict with:
      - text: full transcript
      - duration_seconds: audio duration reported by Whisper
    """
    client = _get_client()
    file_obj = io.BytesIO(audio_bytes)
    file_obj.name = filename

    response = await client.audio.transcriptions.create(
        model="whisper-1",
        file=file_obj,
        response_format="verbose_json",
    )

    return {
        "text": response.text,
        "duration_seconds": int(response.duration) if getattr(response, "duration", None) else None,
    }
