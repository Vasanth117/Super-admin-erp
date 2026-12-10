"""Pytest bootstrap — ERP `app` package lives beside Super-admin-erp."""

from __future__ import annotations

import os
import sys
from pathlib import Path

# Use a dedicated MongoDB database for tests so `delete_many({})` fixtures do not
# wipe your local Super Admin login user (vasanth@bench.in) in `erp`.
# Set ERP_TESTS_USE_DEV_DB=true only if you intentionally want tests on `erp` (not recommended).
if os.environ.get("ERP_TESTS_USE_DEV_DB", "").strip().lower() not in ("1", "true", "yes"):
    os.environ["MONGODB_URL"] = os.environ.get(
        "ERP_TEST_MONGODB_URL",
        "mongodb://127.0.0.1:27017/erp_pytest",
    )
    os.environ["MONGODB_DB_NAME"] = "erp_pytest"
    os.environ.setdefault("REDIS_URL", "redis://localhost:6379/1")

_ERP_BACKEND = Path(__file__).resolve().parents[2].parent / "ERPSYSTEM" / "backend"
_SA_BACKEND = Path(__file__).resolve().parents[1]
for root in (_ERP_BACKEND, _SA_BACKEND):
    if root.is_dir():
        path = str(root.resolve())
        if path not in sys.path:
            sys.path.insert(0, path)

# Load Super Admin `.env` for JWT/Mongo defaults without overriding test DB above.
_env_file = _SA_BACKEND / ".env"
if _env_file.is_file():
    os.environ.setdefault("ENV_FILE_USED", str(_env_file))