import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import integrations, meetings, search, teams

logging.basicConfig(level=logging.INFO)

settings = get_settings()

app = FastAPI(
    title="RecapAI API",
    description="Transcription, structured extraction, and semantic search for meeting recordings.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(teams.router)
app.include_router(meetings.router)
app.include_router(search.router)
app.include_router(integrations.router)


@app.get("/health")
def health_check():
    return {"status": "ok", "environment": settings.environment}
