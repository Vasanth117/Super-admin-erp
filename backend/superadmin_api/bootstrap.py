"""Ensure the College ERP backend package is importable as `app`."""

from __future__ import annotations

import sys
from pathlib import Path


def ensure_erp_on_path() -> Path:
    """Add ERPSYSTEM/backend to sys.path if `app` is not already available."""
    erp_backend = Path(__file__).resolve().parents[2].parent / "ERPSYSTEM" / "backend"
    erp_backend = erp_backend.resolve()
    if not (erp_backend / "app" / "main.py").is_file():
        msg = (
            f"College ERP backend not found at {erp_backend}. "
            "Clone or place ERPSYSTEM beside Super-admin-erp."
        )
        raise RuntimeError(msg)
    path_str = str(erp_backend)
    if path_str not in sys.path:
        sys.path.insert(0, path_str)
    return erp_backend


ensure_erp_on_path()