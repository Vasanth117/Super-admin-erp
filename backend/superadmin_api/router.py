"""Super Admin API — platform management routes only (no college ERP modules).

Tenant detail edit_form aggregate; onboarding list + 8-step registration wizard APIs under /platform/onboarding/register/*.
"""

from __future__ import annotations

from fastapi import APIRouter

from app import __version__
from app.modules.audit.router import router as audit_router
from app.modules.auth.router import router as auth_router
from app.modules.platform.router import router as platform_router
from app.modules.tenants.router import router as tenants_router
from superadmin_api.branding_asset_routes import router as branding_asset_router

api_router = APIRouter()


@api_router.get("", tags=["meta"])
def superadmin_api_index() -> dict:
    return {
        "name": "Super Admin SaaS API",
        "version": __version__,
        "surface": "platform",
        "modules": [
            {"name": "auth", "status": "active"},
            {"name": "tenants", "status": "active"},
            {"name": "platform", "status": "active"},
            {"name": "audit", "status": "active"},
        ],
        "docs": "/docs",
    }


api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(tenants_router, prefix="/tenants", tags=["tenants"])
api_router.include_router(platform_router, prefix="/platform", tags=["platform"])
api_router.include_router(branding_asset_router, prefix="/platform", tags=["platform-branding-assets"])
api_router.include_router(audit_router, prefix="/audit", tags=["audit"])