import hashlib
import hmac
import time

import httpx
from fastapi import APIRouter, Depends, Header, HTTPException, Request, status

from app.auth import CurrentUser, get_current_user, require_team_admin, require_team_member
from app.config import get_settings
from app.database import get_supabase
from app.schemas import IntegrationOut, PushToNotionRequest, PushToSlackRequest

router = APIRouter(prefix="/integrations", tags=["integrations"])


@router.get("/{team_id}", response_model=list[IntegrationOut])
def list_integrations(team_id: str, user: CurrentUser = Depends(get_current_user)):
    require_team_member(team_id, user)
    supabase = get_supabase()
    result = (
        supabase.table("integrations")
        .select("id, provider, workspace_name, created_at")
        .eq("team_id", team_id)
        .execute()
    )
    return result.data


@router.get("/slack/oauth-url")
def slack_oauth_url(team_id: str, redirect_uri: str, user: CurrentUser = Depends(get_current_user)):
    require_team_admin(team_id, user)
    settings = get_settings()
    scopes = "chat:write,channels:read"
    url = (
        "https://slack.com/oauth/v2/authorize"
        f"?client_id={settings.slack_client_id}"
        f"&scope={scopes}"
        f"&redirect_uri={redirect_uri}"
        f"&state={team_id}"
    )
    return {"url": url}


@router.get("/slack/callback")
async def slack_oauth_callback(code: str, state: str, redirect_uri: str):
    """`state` carries the team_id set when the OAuth flow was initiated."""
    settings = get_settings()
    team_id = state

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://slack.com/api/oauth.v2.access",
            data={
                "client_id": settings.slack_client_id,
                "client_secret": settings.slack_client_secret,
                "code": code,
                "redirect_uri": redirect_uri,
            },
        )
    payload = response.json()
    if not payload.get("ok"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=payload.get("error", "Slack OAuth failed"))

    supabase = get_supabase()
    supabase.table("integrations").upsert(
        {
            "team_id": team_id,
            "provider": "slack",
            "access_token": payload["access_token"],
            "workspace_id": payload["team"]["id"],
            "workspace_name": payload["team"]["name"],
            "connected_by": payload.get("authed_user", {}).get("id", ""),
        },
        on_conflict="team_id,provider",
    ).execute()

    return {"status": "connected", "workspace": payload["team"]["name"]}


@router.post("/slack/push")
async def push_to_slack(payload: PushToSlackRequest, user: CurrentUser = Depends(get_current_user)):
    supabase = get_supabase()
    meeting = supabase.table("meetings").select("*").eq("id", payload.meeting_id).single().execute()
    if not meeting.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")

    team_id = meeting.data["team_id"]
    require_team_member(team_id, user)

    integration = (
        supabase.table("integrations")
        .select("access_token")
        .eq("team_id", team_id)
        .eq("provider", "slack")
        .single()
        .execute()
    )
    if not integration.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slack is not connected for this team")

    key_points = "\n".join(f"• {p}" for p in (meeting.data.get("key_points") or []))
    text = f"*{meeting.data['title']}*\n\n{meeting.data.get('summary', '')}\n\n{key_points}"

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://slack.com/api/chat.postMessage",
            headers={"Authorization": f"Bearer {integration.data['access_token']}"},
            json={"channel": payload.channel_id, "text": text},
        )
    result = response.json()
    if not result.get("ok"):
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=result.get("error", "Slack push failed"))

    return {"status": "sent"}


@router.post("/notion/push")
async def push_to_notion(payload: PushToNotionRequest, user: CurrentUser = Depends(get_current_user)):
    supabase = get_supabase()
    meeting = supabase.table("meetings").select("*").eq("id", payload.meeting_id).single().execute()
    if not meeting.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Meeting not found")

    team_id = meeting.data["team_id"]
    require_team_member(team_id, user)

    integration = (
        supabase.table("integrations")
        .select("access_token")
        .eq("team_id", team_id)
        .eq("provider", "notion")
        .single()
        .execute()
    )
    if not integration.data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Notion is not connected for this team")

    key_point_blocks = [
        {
            "object": "block",
            "type": "bulleted_list_item",
            "bulleted_list_item": {"rich_text": [{"type": "text", "text": {"content": point}}]},
        }
        for point in (meeting.data.get("key_points") or [])
    ]

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.notion.com/v1/pages",
            headers={
                "Authorization": f"Bearer {integration.data['access_token']}",
                "Notion-Version": "2022-06-28",
                "Content-Type": "application/json",
            },
            json={
                "parent": {"database_id": payload.database_id},
                "properties": {
                    "title": {"title": [{"text": {"content": meeting.data["title"]}}]},
                },
                "children": [
                    {
                        "object": "block",
                        "type": "paragraph",
                        "paragraph": {"rich_text": [{"type": "text", "text": {"content": meeting.data.get("summary", "")}}]},
                    },
                    *key_point_blocks,
                ],
            },
        )
    if response.status_code >= 400:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Notion push failed")

    return {"status": "sent", "page": response.json().get("url")}


@router.delete("/{team_id}/{provider}", status_code=status.HTTP_204_NO_CONTENT)
def disconnect_integration(team_id: str, provider: str, user: CurrentUser = Depends(get_current_user)):
    require_team_admin(team_id, user)
    supabase = get_supabase()
    supabase.table("integrations").delete().eq("team_id", team_id).eq("provider", provider).execute()


@router.post("/slack/events")
async def slack_events(request: Request, x_slack_signature: str = Header(None), x_slack_request_timestamp: str = Header(None)):
    """
    Slack event subscription endpoint. Verifies the request signature per
    Slack's signing-secret scheme before processing anything.
    """
    settings = get_settings()
    body = await request.body()

    if x_slack_request_timestamp is None or abs(time.time() - int(x_slack_request_timestamp)) > 60 * 5:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Stale request")

    basestring = f"v0:{x_slack_request_timestamp}:{body.decode()}"
    computed_signature = "v0=" + hmac.new(
        settings.slack_signing_secret.encode(), basestring.encode(), hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(computed_signature, x_slack_signature or ""):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid signature")

    payload = await request.json()
    if payload.get("type") == "url_verification":
        return {"challenge": payload["challenge"]}

    return {"status": "ok"}
