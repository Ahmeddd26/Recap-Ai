from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, HTTPException, UploadFile, status

from app.auth import CurrentUser, get_current_user, require_team_member
from app.database import get_supabase
from app.schemas import (
    ActionItemOut,
    ActionItemUpdate,
    MeetingCreateFromTranscript,
    MeetingDetailOut,
    MeetingOut,
)
from app.services.pipeline import process_meeting_from_audio, process_meeting_from_transcript

router = APIRouter(prefix="/meetings", tags=["meetings"])

MAX_AUDIO_BYTES = 200 * 1024 * 1024  # 200MB


def _to_meeting_out(row: dict) -> MeetingOut:
    action_items = row.get("action_items") or []
    return MeetingOut(
        id=row["id"],
        team_id=row["team_id"],
        title=row["title"],
        summary=row.get("summary"),
        key_points=row.get("key_points") or [],
        decisions=row.get("decisions") or [],
        status=row["status"],
        error_message=row.get("error_message"),
        duration_seconds=row.get("duration_seconds"),
        created_at=row["created_at"],
        action_item_count=len(action_items) if isinstance(action_items, list) else 0,
    )


@router.get("", response_model=list[MeetingOut])
def list_meetings(team_id: str, user: CurrentUser = Depends(get_current_user)):
    require_team_member(team_id, user)
    supabase = get_supabase()
    result = (
        supabase.table("meetings")
        .select("*, action_items(id)")
        .eq("team_id", team_id)
        .order("created_at", desc=True)
        .execute()
    )
    return [_to_meeting_out(row) for row in result.data]


@router.get("/{meeting_id}", response_model=MeetingDetailOut)
def get_meeting(meeting_id: str, user: CurrentUser = Depends(get_current_user)):
    supabase = get_supabase()
    result = (
        supabase.table("meetings")
        .select("*, action_items(*)")
        .eq("id", meeting_id)
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")

    row = result.data
    require_team_member(row["team_id"], user)

    action_items = [
        ActionItemOut(
            id=ai["id"],
            description=ai["description"],
            assignee=ai.get("assignee"),
            due_date=ai.get("due_date"),
            is_completed=ai.get("is_completed", False),
        )
        for ai in row.get("action_items", [])
    ]

    base = _to_meeting_out(row)
    return MeetingDetailOut(
        **base.model_dump(),
        raw_transcript=row.get("raw_transcript"),
        action_items=action_items,
    )


@router.post("/from-transcript", response_model=MeetingOut, status_code=status.HTTP_201_CREATED)
def create_meeting_from_transcript(
    payload: MeetingCreateFromTranscript,
    background_tasks: BackgroundTasks,
    user: CurrentUser = Depends(get_current_user),
):
    require_team_member(payload.team_id, user)
    supabase = get_supabase()

    insert_result = (
        supabase.table("meetings")
        .insert(
            {
                "team_id": payload.team_id,
                "title": payload.title,
                "raw_transcript": payload.raw_transcript,
                "created_by": user.user_id,
                "status": "processing",
            }
        )
        .execute()
    )
    meeting_row = insert_result.data[0]

    background_tasks.add_task(
        process_meeting_from_transcript, meeting_row["id"], payload.raw_transcript
    )

    return _to_meeting_out(meeting_row)


@router.post("/from-audio", response_model=MeetingOut, status_code=status.HTTP_201_CREATED)
async def create_meeting_from_audio(
    background_tasks: BackgroundTasks,
    team_id: str = Form(...),
    title: str = Form(...),
    file: UploadFile = File(...),
    user: CurrentUser = Depends(get_current_user),
):
    require_team_member(team_id, user)

    audio_bytes = await file.read()
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Audio file exceeds 200MB limit",
        )

    supabase = get_supabase()
    insert_result = (
        supabase.table("meetings")
        .insert(
            {
                "team_id": team_id,
                "title": title,
                "created_by": user.user_id,
                "status": "processing",
            }
        )
        .execute()
    )
    meeting_row = insert_result.data[0]

    # Persist the raw file to Supabase Storage, namespaced by team so
    # the storage RLS policy (folder name = team_id) applies correctly.
    storage_path = f"{team_id}/{meeting_row['id']}/{file.filename}"
    supabase.storage.from_("meeting-audio").upload(
        storage_path, audio_bytes, {"content-type": file.content_type or "application/octet-stream"}
    )
    supabase.table("meetings").update({"audio_url": storage_path}).eq("id", meeting_row["id"]).execute()

    background_tasks.add_task(
        process_meeting_from_audio, meeting_row["id"], audio_bytes, file.filename
    )

    return _to_meeting_out(meeting_row)


@router.patch("/action-items/{action_item_id}", response_model=ActionItemOut)
def update_action_item(
    action_item_id: str,
    payload: ActionItemUpdate,
    user: CurrentUser = Depends(get_current_user),
):
    supabase = get_supabase()
    existing = (
        supabase.table("action_items")
        .select("*, meetings!inner(team_id)")
        .eq("id", action_item_id)
        .single()
        .execute()
    )
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Action item not found")

    team_id = existing.data["meetings"]["team_id"]
    require_team_member(team_id, user)

    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if updates.get("due_date") is not None:
        updates["due_date"] = updates["due_date"].isoformat()

    result = (
        supabase.table("action_items").update(updates).eq("id", action_item_id).execute()
    )
    row = result.data[0]
    return ActionItemOut(
        id=row["id"],
        description=row["description"],
        assignee=row.get("assignee"),
        due_date=row.get("due_date"),
        is_completed=row.get("is_completed", False),
    )


@router.delete("/{meeting_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meeting(meeting_id: str, user: CurrentUser = Depends(get_current_user)):
    supabase = get_supabase()
    existing = supabase.table("meetings").select("team_id").eq("id", meeting_id).single().execute()
    if not existing.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")

    require_team_member(existing.data["team_id"], user)
    supabase.table("meetings").delete().eq("id", meeting_id).execute()
