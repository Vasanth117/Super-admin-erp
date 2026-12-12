"""Branding logo/favicon download routes (lives in Super-admin repo so uvicorn --reload picks them up)."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response

from app.api.deps import AccessScope, require_permission
from app.authorization.permissions import Permission
from app.common.ids import to_object_id
from app.modules.platform.branding_page_service import read_platform_branding_file

router = APIRouter()


@router.get("/branding/tenants/{tenant_id}/files/{storage_key:path}")
async def platform_tenant_branding_file_path_route(
    tenant_id: str,
    storage_key: str,
    scope: Annotated[AccessScope, Depends(require_permission(Permission.PLATFORM_CONFIG_READ))],
) -> Response:
    data, mime, filename = await read_platform_branding_file(
        scope,
        to_object_id(tenant_id, "tenant id"),
        storage_key,
    )
    return Response(
        content=data,
        media_type=mime,
        headers={
            "Cache-Control": "private, max-age=3600",
            "Content-Disposition": f'inline; filename="{filename}"',
        },
    )


@router.get("/branding/tenants/{tenant_id}/file")
async def platform_tenant_branding_file_query_route(
    tenant_id: str,
    scope: Annotated[AccessScope, Depends(require_permission(Permission.PLATFORM_CONFIG_READ))],
    storage_key: Annotated[str, Query(min_length=3)],
) -> Response:
    data, mime, filename = await read_platform_branding_file(
        scope,
        to_object_id(tenant_id, "tenant id"),
        storage_key,
    )
    return Response(
        content=data,
        media_type=mime,
        headers={
            "Cache-Control": "private, max-age=3600",
            "Content-Disposition": f'inline; filename="{filename}"',
        },
    )