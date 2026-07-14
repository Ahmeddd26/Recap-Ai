from functools import lru_cache

from supabase import create_client, Client

from app.config import get_settings


@lru_cache
def get_supabase() -> Client:
    """
    Service-role Supabase client used by the backend.

    This client bypasses RLS, so every query built on top of it MUST
    manually scope by team_id (see app/auth.py for team-membership checks
    performed before any of these queries run).
    """
    settings = get_settings()
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
