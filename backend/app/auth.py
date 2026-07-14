from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.database import get_supabase

bearer_scheme = HTTPBearer(auto_error=False)


class CurrentUser:
    def __init__(self, user_id: str, email: str | None):
        self.user_id = user_id
        self.email = email


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> CurrentUser:
    """
    Verifies the Supabase-issued access token by asking Supabase's Auth API
    directly (rather than decoding the JWT locally), so this works regardless
    of whether the project signs tokens with the legacy HS256 shared secret
    or the newer asymmetric JWT signing keys.
    """
    if credentials is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")

    supabase = get_supabase()
    try:
        response = supabase.auth.get_user(credentials.credentials)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    user = getattr(response, "user", None)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    return CurrentUser(user_id=user.id, email=user.email)


def require_team_member(team_id: str, user: CurrentUser) -> None:
    """Raises 403 unless the current user belongs to the given team."""
    supabase = get_supabase()
    result = (
        supabase.table("team_members")
        .select("id")
        .eq("team_id", team_id)
        .eq("user_id", user.user_id)
        .limit(1)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not a member of this team")


def require_team_admin(team_id: str, user: CurrentUser) -> None:
    """Raises 403 unless the current user is an owner/admin of the given team."""
    supabase = get_supabase()
    result = (
        supabase.table("team_members")
        .select("role")
        .eq("team_id", team_id)
        .eq("user_id", user.user_id)
        .in_("role", ["owner", "admin"])
        .limit(1)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")