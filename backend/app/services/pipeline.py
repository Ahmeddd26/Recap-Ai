import logging

from app.database import get_supabase
from app.services.embeddings import embed_and_store_meeting
from app.services.llm_extraction import extract_meeting_structure
from app.services.whisper_service import transcribe_audio_bytes

logger = logging.getLogger("recapai.pipeline")


async def _mark_failed(meeting_id: str, error: str) -> None:
    supabase = get_supabase()
    supabase.table("meetings").update(
        {"status": "failed", "error_message": error[:500]}
    ).eq("id", meeting_id).execute()


async def process_meeting_from_transcript(meeting_id: str, transcript: str) -> None:
    """
    Background task: runs extraction + embedding for a meeting that already
    has a raw transcript (pasted text, or audio already transcribed).
    Updates the meeting row's status as it progresses so the dashboard's
    Supabase Realtime subscription reflects live progress.
    """
    supabase = get_supabase()
    try:
        extraction = await extract_meeting_structure(transcript)

        action_item_rows = [
            {
                "meeting_id": meeting_id,
                "description": item.description,
                "assignee": item.assignee,
                "due_date": item.due_date.isoformat() if item.due_date else None,
            }
            for item in extraction.action_items
        ]
        if action_item_rows:
            supabase.table("action_items").insert(action_item_rows).execute()

        await embed_and_store_meeting(meeting_id, transcript)

        supabase.table("meetings").update(
            {
                "summary": extraction.summary,
                "key_points": extraction.key_points,
                "decisions": extraction.decisions,
                "status": "completed",
            }
        ).eq("id", meeting_id).execute()

    except Exception as exc:  # noqa: BLE001 — pipeline must never raise into the background task runner
        logger.exception("Pipeline failed for meeting %s", meeting_id)
        await _mark_failed(meeting_id, str(exc))


async def process_meeting_from_audio(meeting_id: str, audio_bytes: bytes, filename: str) -> None:
    """
    Background task: transcribes audio via Whisper, saves the transcript,
    then hands off to the shared extraction + embedding pipeline.
    """
    supabase = get_supabase()
    try:
        transcription = await transcribe_audio_bytes(audio_bytes, filename)
        transcript = transcription["text"]

        supabase.table("meetings").update(
            {
                "raw_transcript": transcript,
                "duration_seconds": transcription.get("duration_seconds"),
            }
        ).eq("id", meeting_id).execute()

        await process_meeting_from_transcript(meeting_id, transcript)

    except Exception as exc:  # noqa: BLE001
        logger.exception("Transcription failed for meeting %s", meeting_id)
        await _mark_failed(meeting_id, str(exc))
