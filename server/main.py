from __future__ import annotations

import os
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from eligibility_engine import run_analysis
from speech_processor import SpeechProcessor

app = FastAPI(title="Jan Sampark API", version="1.0.0")


@app.on_event("startup")
def _startup_log_catalog() -> None:
    from datasets_csv import data_dir_used, get_catalog

    c = get_catalog()
    print(
        f"Jan Sampark catalog: {len(c['schemes'])} schemes, {len(c['portals'])} portals, "
        f"{len(c['resources'])} resources — data dir: {data_dir_used()}"
    )


_speech_processor: SpeechProcessor | None = None


def get_speech_processor() -> SpeechProcessor:
    global _speech_processor
    if _speech_processor is None:
        _speech_processor = SpeechProcessor()
    return _speech_processor

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SpecialStatusModel(BaseModel):
    minor: bool = False
    senior: bool = False
    divyang: bool = False
    widow: bool = False


class ProfileModel(BaseModel):
    fullName: str = ""
    gender: str = ""
    age: int = 0
    state: str = ""
    city: str = ""
    occupation: str = ""
    incomeLevel: int = 0
    bplStatus: str = ""
    category: str = ""
    specialStatus: SpecialStatusModel = Field(default_factory=SpecialStatusModel)
    helpDescription: str = ""


class AnalyzeBody(BaseModel):
    profile: ProfileModel
    language: str = "en"


@app.post("/api/analyze")
def analyze(body: AnalyzeBody):
    profile = body.profile.model_dump()
    lang = body.language if body.language in ("en", "hi") else "en"
    return run_analysis(profile, lang)


@app.get("/api/health")
def health():
    from datasets_csv import data_dir_used, get_catalog

    c = get_catalog()
    return {
        "ok": True,
        "schemes_loaded": len(c["schemes"]),
        "portals_loaded": len(c["portals"]),
        "resources_loaded": len(c["resources"]),
        "data_dir": str(data_dir_used()),
    }


ALLOWED_AUDIO_SUFFIXES = {".webm", ".wav", ".mp3", ".mp4", ".mpeg", ".mpga", ".m4a", ".ogg", ".flac"}


@app.get("/api/transcribe/status")
def transcribe_status():
    sp = get_speech_processor()
    if sp.is_available:
        return {
            "whisper_available": True,
            "message": "Whisper is loaded; POST audio to /api/transcribe",
        }
    return {
        "whisper_available": False,
        "message": (
            "Whisper is disabled or failed to load. Use browser voice (Web Speech API) "
            "or set COMMUNITY_ASSISTANT_ENABLE_WHISPER=1 and pip install -r requirements-whisper.txt"
        ),
    }


@app.post("/api/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language_hint: str | None = Form(default=None),
):
    """
    Multipart upload: field `file` (webm/wav/…); optional `language_hint` = en | hi for Whisper bias.
    """
    sp = get_speech_processor()
    if not sp.is_available:
        raise HTTPException(
            status_code=503,
            detail=(
                "Server transcription unavailable. Enable Whisper "
                "(COMMUNITY_ASSISTANT_ENABLE_WHISPER=1) or use browser voice input."
            ),
        )

    raw_name = file.filename or "audio"
    suffix = Path(raw_name).suffix.lower()
    if suffix not in ALLOWED_AUDIO_SUFFIXES:
        suffix = ".webm"

    hint = (language_hint or "").strip().lower()[:2]
    if hint not in ("en", "hi", ""):
        hint = ""

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty audio file")

    max_bytes = int(os.environ.get("JAN_SAMPARK_MAX_AUDIO_BYTES", str(25 * 1024 * 1024)))
    if len(data) > max_bytes:
        raise HTTPException(status_code=413, detail="Audio file too large")

    tmp_path: str | None = None
    try:
        fd, tmp_path = tempfile.mkstemp(suffix=suffix)
        os.close(fd)
        with open(tmp_path, "wb") as out:
            out.write(data)

        result = sp.transcribe(tmp_path, language_hint=hint or None)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except OSError:
                pass

    if not result.get("success"):
        err = result.get("error", "Transcription failed")
        raise HTTPException(status_code=400, detail=str(err))

    return {
        "success": True,
        "text": result.get("text", ""),
        "language": result.get("language", "unknown"),
    }
