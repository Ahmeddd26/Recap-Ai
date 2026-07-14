from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, Field


# ---------------------------------------------------------------
# Teams
# ---------------------------------------------------------------

class TeamCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)


class TeamMemberInvite(BaseModel):
    email: str
    role: Literal["admin", "member"] = "member"


# ---------------------------------------------------------------
# Meetings — inbound
# ---------------------------------------------------------------

class MeetingCreateFromTranscript(BaseModel):
    team_id: str
    title: str = Field(min_length=1, max_length=200)
    raw_transcript: str = Field(min_length=1)


class MeetingCreateFromAudio(BaseModel):
    team_id: str
    title: str = Field(min_length=1, max_length=200)
    audio_url: str  # path in the `meeting-audio` Supabase Storage bucket


class ActionItemUpdate(BaseModel):
    is_completed: bool | None = None
    assignee: str | None = None
    due_date: date | None = None
    description: str | None = None


# ---------------------------------------------------------------
# LLM structured extraction output
# This is the exact JSON schema the extraction prompt is instructed
# to return. Pydantic validates the LLM's response against it before
# anything is written to the database.
# ---------------------------------------------------------------

class ExtractedActionItem(BaseModel):
    description: str = Field(description="A single, concrete, actionable task")
    assignee: str | None = Field(default=None, description="Name mentioned as responsible, if any")
    due_date: date | None = Field(default=None, description="ISO date if a deadline was mentioned")


class MeetingExtraction(BaseModel):
    summary: str = Field(description="A 3-5 sentence executive summary of the meeting")
    key_points: list[str] = Field(description="5-10 concise bullet points of what was discussed")
    decisions: list[str] = Field(default_factory=list, description="Explicit decisions that were made")
    action_items: list[ExtractedActionItem] = Field(default_factory=list)


# ---------------------------------------------------------------
# Meetings — outbound
# ---------------------------------------------------------------

class ActionItemOut(BaseModel):
    id: str
    description: str
    assignee: str | None
    due_date: date | None
    is_completed: bool


class MeetingOut(BaseModel):
    id: str
    team_id: str
    title: str
    summary: str | None
    key_points: list[str] = Field(default_factory=list)
    decisions: list[str] = Field(default_factory=list)
    status: Literal["processing", "completed", "failed"]
    error_message: str | None = None
    duration_seconds: int | None
    created_at: datetime
    action_item_count: int = 0


class MeetingDetailOut(MeetingOut):
    raw_transcript: str | None
    action_items: list[ActionItemOut] = Field(default_factory=list)


# ---------------------------------------------------------------
# Semantic search
# ---------------------------------------------------------------

class SearchRequest(BaseModel):
    team_id: str
    query: str = Field(min_length=1, max_length=500)
    limit: int = Field(default=8, ge=1, le=20)


class SearchResultItem(BaseModel):
    meeting_id: str
    meeting_title: str
    chunk_text: str
    similarity: float
    created_at: datetime


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResultItem]


# ---------------------------------------------------------------
# Integrations
# ---------------------------------------------------------------

class PushToSlackRequest(BaseModel):
    meeting_id: str
    channel_id: str


class PushToNotionRequest(BaseModel):
    meeting_id: str
    database_id: str


class IntegrationOut(BaseModel):
    id: str
    provider: Literal["slack", "notion", "trello"]
    workspace_name: str | None
    created_at: datetime
