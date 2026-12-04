"""Uvicorn entrypoint: `uvicorn superadmin_api.main:app`."""

from superadmin_api.bootstrap import ensure_erp_on_path  # noqa: F401 — side effect: sys.path

ensure_erp_on_path()

from superadmin_api.factory import create_superadmin_app

app = create_superadmin_app()