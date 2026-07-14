from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import CurrentUser, get_current_user, require_team_admin, require_team_member
from app.database import get_supabase
from app.schemas import TeamCreate, TeamMemberInvite

router = APIRouter(prefix="/teams", tags=["teams"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_team(payload: TeamCreate, user: CurrentUser = Depends(get_current_user)):
    supabase = get_supabase()
    result = (
        supabase.table("teams")
        .insert({"name": payload.name, "owner_id": user.user_id})
        .execute()
    )
    # The handle_new_team trigger auto-inserts the owner into team_members.
    return result.data[0]


@router.get("/{team_id}/members")
def list_members(team_id: str, user: CurrentUser = Depends(get_current_user)):
    require_team_member(team_id, user)
    supabase = get_supabase()
    result = (
        supabase.table("team_members")
        .select("id, role, created_at, user_id")
        .eq("team_id", team_id)
        .execute()
    )
    return result.data


@router.post("/{team_id}/invite", status_code=status.HTTP_201_CREATED)
def invite_member(team_id: str, payload: TeamMemberInvite, user: CurrentUser = Depends(get_current_user)):
    """
    Looks up the invited email in Supabase Auth and adds them directly to
    team_members if they already have an account. If they don't have one
    yet, this triggers Supabase's inviteUserByEmail flow so they receive a
    signup link that lands them straight in this team.
    """
    require_team_admin(team_id, user)
    supabase = get_supabase()

    existing_user = supabase.auth.admin.list_users()
    matched = next((u for u in existing_user if u.email == payload.email), None)

    if matched:
        result = (
            supabase.table("team_members")
            .insert({"team_id": team_id, "user_id": matched.id, "role": payload.role})
            .execute()
        )
        return {"status": "added", "member": result.data[0]}

    invite_result = supabase.auth.admin.invite_user_by_email(
        payload.email, {"data": {"pending_team_id": team_id, "pending_role": payload.role}}
    )
    return {"status": "invited", "email": payload.email, "user_id": invite_result.user.id}


@router.delete("/{team_id}/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_member(team_id: str, member_id: str, user: CurrentUser = Depends(get_current_user)):
    require_team_admin(team_id, user)
    supabase = get_supabase()
    result = (
        supabase.table("team_members").select("id").eq("id", member_id).eq("team_id", team_id).execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    supabase.table("team_members").delete().eq("id", member_id).execute()
