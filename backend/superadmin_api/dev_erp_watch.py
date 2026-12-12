"""Dev-only: restart uvicorn when ERPSYSTEM platform routes change (reload_dirs does not include ERP)."""

from __future__ import annotations

import logging
import threading
import time
from pathlib import Path

from superadmin_api.bootstrap import ensure_erp_on_path

logger = logging.getLogger(__name__)

# Touched under Super-admin-erp/backend so WatchFiles restarts the worker.
_RELOAD_TRIGGER = Path(__file__).resolve().parent / ".erp_reload_trigger"

_WATCH_RELATIVE = (
    "app/modules/saas_catalog/router.py",
    "app/modules/subscriptions/plans_page_service.py",
    "app/modules/subscriptions/plans_page_schemas.py",
    "app/modules/platform/router.py",
    "app/modules/platform_crm/router.py",
    "app/modules/platform_identity/users_page_service.py",
    "app/modules/platform/router.py",
    "app/modules/platform_commerce/router.py",
    "app/modules/platform_commerce/contracts_page_service.py",
    "app/modules/platform_commerce/contracts_page_schemas.py",
    "app/modules/platform_entitlements/router.py",
    "app/modules/platform_entitlements/entitlements_page_service.py",
    "app/modules/platform/branding_page_service.py",
    "app/modules/platform/integrations_page_service.py",
    "app/modules/platform/integrations_page_schemas.py",
    "app/modules/platform/integrations_page_catalog.py",
    "app/modules/platform/monitoring_page_service.py",
    "app/modules/platform/monitoring_page_schemas.py",
    "app/modules/platform/incidents_page_service.py",
    "app/modules/platform/incidents_page_schemas.py",
    "app/modules/platform_ops/maintenance_service.py",
    "app/modules/platform_ops/models.py",
    "app/modules/platform/platform_configuration_page_service.py",
    "app/modules/platform/platform_configuration_page_schemas.py",
)

_POLL_SECONDS = 2.0


def _watch_paths() -> list[Path]:
    erp_root = ensure_erp_on_path()
    return [erp_root / rel for rel in _WATCH_RELATIVE]


def start_erp_route_watch(*, enabled: bool) -> None:
    if not enabled:
        return

    paths = [p for p in _watch_paths() if p.is_file()]
    if not paths:
        logger.warning("ERP route watch: no files found; skipping")
        return

    mtimes: dict[Path, float] = {p: p.stat().st_mtime for p in paths}
    logger.info("ERP route watch: polling %s file(s) for changes", len(paths))

    def loop() -> None:
        while True:
            time.sleep(_POLL_SECONDS)
            try:
                changed = False
                for path in paths:
                    current = path.stat().st_mtime
                    if current > mtimes[path]:
                        mtimes[path] = current
                        changed = True
                if not changed:
                    continue
                _RELOAD_TRIGGER.parent.mkdir(parents=True, exist_ok=True)
                _RELOAD_TRIGGER.write_text(str(time.time()), encoding="utf-8")
                logger.info(
                    "ERP platform route file changed; touched %s to reload uvicorn worker",
                    _RELOAD_TRIGGER.name,
                )
            except OSError:
                logger.exception("ERP route watch poll failed")

    threading.Thread(target=loop, name="erp-route-watch", daemon=True).start()