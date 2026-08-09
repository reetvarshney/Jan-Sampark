"""
Speech-to-text with optional OpenAI Whisper (Hindi + English).

• Whisper is large / slow to load — off by default.
• Enable: COMMUNITY_ASSISTANT_ENABLE_WHISPER=1 or JAN_SAMPARK_ENABLE_WHISPER=1
• Browser Web Speech API remains the lightweight client-side option.
"""

from __future__ import annotations

import os
import tempfile


def _env_whisper_enabled() -> bool:
    for key in ("COMMUNITY_ASSISTANT_ENABLE_WHISPER", "JAN_SAMPARK_ENABLE_WHISPER"):
        v = os.environ.get(key, "").strip().lower()
        if v in ("1", "true", "yes", "on"):
            return True
    return False


class SpeechProcessor:
    def __init__(self, load_model: bool | None = None):
        self.model = None
        if load_model is None:
            load_model = _env_whisper_enabled()

        if not load_model:
            print(
                "Speech processor: Whisper skipped at startup (fast mode). "
                "Set COMMUNITY_ASSISTANT_ENABLE_WHISPER=1 (or JAN_SAMPARK_ENABLE_WHISPER=1) to load Whisper."
            )
            return

        print("Loading Whisper speech recognition model...")
        try:
            import whisper

            self.model = whisper.load_model("base")
            print("Speech processor ready!")
        except Exception as e:
            print(f"Whisper not available ({e!r}), using mock mode")
            self.model = None

    @property
    def is_available(self) -> bool:
        return self.model is not None

    def transcribe(self, audio_path: str, language_hint: str | None = None):
        """
        Transcribe an audio file. Returns a dict with either:
        - success=True, text, language
        - success=False, error
        - error (legacy single key)
        """
        if not self.model:
            return {
                "success": False,
                "error": (
                    "Whisper model not loaded. Set COMMUNITY_ASSISTANT_ENABLE_WHISPER=1 "
                    "(or JAN_SAMPARK_ENABLE_WHISPER=1), install optional deps, and restart."
                ),
            }

        try:
            if not os.path.exists(audio_path):
                return {"success": False, "error": f"Audio file not found: {audio_path}"}

            kwargs: dict = {}
            if language_hint in ("hi", "en"):
                kwargs["language"] = language_hint

            result = self.model.transcribe(audio_path, **kwargs)
            text = (result.get("text") or "").strip()
            detected = result.get("language") or language_hint or "en"

            return {
                "success": True,
                "text": text,
                "language": detected,
            }
        except Exception as e:
            return {"success": False, "error": f"Transcription failed: {e!s}"}

    def transcribe_numpy(self, audio_array, sample_rate: int = 16000):
        """Transcribe from a numpy array (requires soundfile)."""
        if not self.model:
            return {
                "success": False,
                "error": "Whisper model not loaded.",
            }

        try:
            import soundfile as sf

            with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
                sf.write(tmp.name, audio_array, sample_rate)
                tmp_path = tmp.name

            try:
                return self.transcribe(tmp_path)
            finally:
                os.unlink(tmp_path)
        except Exception as e:
            return {"success": False, "error": f"Processing failed: {e!s}"}
