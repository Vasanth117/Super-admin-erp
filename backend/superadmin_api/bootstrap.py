"""Ensure the College ERP backend package is importable as `app`."""

from __future__ import annotations

import sys
from pathlib import Path


def drop_cached_erp_platform_routers() -> None:
    """Clear imported platform/CRM routers so ERPSYSTEM edits apply without a full process restart.

    Uvicorn ``--reload`` only watches ``Super-admin-erp/backend``; platform page routes live under
    ``ERPSYSTEM/backend`` and would otherwise stay stale until the worker exits.
    """
    for name in list(sys.modules):
        if (
            name == "app.modules.platform.router"
            or name.startswith("app.modules.platform.branding_page")
            or name.startswith("app.modules.platform.integrations_page")
            or name.startswith("app.modules.platform.api_developer")
            or name.startswith("app.modules.platform.monitoring_page")
            or name.startswith("app.modules.platform.incidents_page")
            or name.startswith("app.modules.platform.security_page")
            or name.startswith("app.modules.platform.helpdesk_page")
            or name.startswith("app.modules.platform.backup_page")
            or name.startswith("app.modules.platform.platform_configuration_page")
            or name.startswith("app.modules.platform_crm")
            or name.startswith("app.modules.platform_commerce")
            or name.startswith("app.modules.platform_identity")
            or name.startswith("app.modules.platform_entitlements")
            or name.startswith("app.modules.subscriptions.plans_page")
            or name.startswith("app.modules.subscriptions.service")
            or name.startswith("app.modules.saas_catalog")
        ):
            del sys.modules[name]


def reload_superadmin_api_router():
    """Re-import the API router after dropping cached ERP platform modules."""
    import importlib

    drop_cached_erp_platform_routers()
    import superadmin_api.router as router_mod

    importlib.reload(router_mod)
    return router_mod.api_router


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