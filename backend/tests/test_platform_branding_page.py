"""Platform branding & custom domains page tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.platform.branding_page_schemas import CustomDomainCreateRequest, TenantBrandingDraftUpdate
from app.modules.platform.branding_page_service import (
    add_custom_domain,
    get_custom_domains_page,
    get_tenant_branding_editor_page,
    publish_tenant_branding,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.tenants.enums import TenantOperationalStatus
from app.modules.tenants.models import Tenant


@pytest_asyncio.fixture
async def db_ready():
    try:
        await connect_to_mongo()
        await connect_redis()
    except Exception as exc:
        pytest.skip(f"Dependencies not available: {exc}")
    for model in document_models():
        await model.get_motor_collection().delete_many({})
    yield
    await close_redis()
    await close_mongo()


def _owner_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


async def _insert_tenant() -> Tenant:
    suffix = uuid4().hex[:6]
    tenant = Tenant(
        code=f"brnd-{suffix}",
        name="Grand Horizon Institute of Technology",
        primary_domain=f"erp.grandhorizon-{suffix}.edu.in",
        status=TenantOperationalStatus.ACTIVE,
    )
    await tenant.insert()
    return tenant


@pytest.mark.asyncio
async def test_custom_domains_page_syncs_primary_domain(db_ready) -> None:
    tenant = await _insert_tenant()
    scope = _owner_scope()
    page = await get_custom_domains_page(scope)
    assert len(page.rows) >= 1
    row = next(r for r in page.rows if r.tenant_id == str(tenant.id))
    assert row.dns_tone == "verified"
    assert page.selected_verification is not None or row.dns_tone == "verified"


@pytest.mark.asyncio
async def test_branding_editor_and_publish(db_ready) -> None:
    tenant = await _insert_tenant()
    scope = _owner_scope()
    editor = await get_tenant_branding_editor_page(scope, tenant.id)
    assert "Branding ·" in editor.page_title
    assert editor.can_publish is True

    result = await publish_tenant_branding(
        scope,
        tenant.id,
        TenantBrandingDraftUpdate(
            display_name=tenant.name,
            primary_color="#7C2D12",
            accent_color="#EA580C",
            login_background="brand_panel",
            email_footer="Grand Horizon · Bengaluru",
        ),
    )
    assert "published" in result.message.lower()

    refreshed = await get_tenant_branding_editor_page(scope, tenant.id)
    assert refreshed.primary_color == "#7C2D12"
    assert refreshed.accent_color == "#EA580C"


@pytest.mark.asyncio
async def test_add_custom_domain(db_ready) -> None:
    tenant = await _insert_tenant()
    scope = _owner_scope()
    suffix = uuid4().hex[:6]
    created = await add_custom_domain(
        scope,
        CustomDomainCreateRequest(
            tenant_id=str(tenant.id),
            domain=f"erp.meridian-{suffix}.ac.in",
        ),
    )
    assert created.domain_id
    page = await get_custom_domains_page(scope, selected_domain_id=created.domain_id)
    assert any(r.domain_id == created.domain_id for r in page.rows)