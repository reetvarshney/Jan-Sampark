"""Vercel Python entrypoint — exposes the FastAPI app at /api/*."""

from __future__ import annotations

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SERVER = ROOT / "server"

if str(SERVER) not in sys.path:
    sys.path.insert(0, str(SERVER))

# Prefer repo CSV catalogs in serverless (cwd is unreliable).
os.environ.setdefault("JAN_SAMPARK_DATA_DIR", str(ROOT / "data"))

from main import app  # noqa: E402
