"""Platform audit logs page tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.core.security import hash_password
from app.modules.audit.models import AuditLog
from app.modules.auth.models import User
from app.modules.platform.audit_page_service import get_audit_event_detail, get_audit_page
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.platform_security.audit import record_platform_audit
from app.modules.platform_security.models import SecurityEvent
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


async def _insert_user(name: str = "Priya Nair") -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"audit+{suffix}@collegeerp.io",
        hashed_password=hash_password("AuditPass123!"),
        full_name=name,
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    return user.id


def _auditor_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SECURITY_AUDITOR],
    )


@pytest.mark.asyncio
async def test_audit_page_shape_empty(db_ready) -> None:
    page = await get_audit_page(_auditor_scope())
    assert page.page_title == "Audit logs"
    assert "7 years" in page.page_subtitle
    assert page.retention_years == 7
    assert page.can_export is True
    assert page.rows == []


@pytest.mark.asyncio
async def test_audit_page_lists_platform_and_tenant_events(db_ready) -> None:
    actor_id = await _insert_user()
    scope = _auditor_scope(actor_id)
    tenant = Tenant(name="Northstar Engineering College", code="NORTH", is_active=True)
    await tenant.insert()

    await record_platform_audit(
        actor_id=actor_id,
        action="support_access.approved",
        module="support_access",
        resource_type="support_access_request",
        resource_id="SAR-1042",
        tenant_id=tenant.id,
        metadata={
            "request_id": "SAR-1042",
            "access": "read_only",
            "duration_hours": 4,
            "ticket": "SUP-8821",
            "ip": "115.98.2.61",
            "user_agent": "Edge on Windows",
        },
    )
    await AuditLog(
        actor_id=actor_id,
        action="plan.changed",
        resource_type="subscription_plan",
        resource_id="MIT-24031-CHN",
        tenant_id=tenant.id,
        metadata={"summary": "Plan tier updated"},
    ).insert()
    await SecurityEvent(
        code="auth_login_failed",
        category="auth",
        severity="medium",
        title="Login failed",
        description="Tenant admin login failed",
        tenant_id=tenant.id,
        metadata={"ip": "106.22.1.9"},
    ).insert()

    page = await get_audit_page(scope, date_range="all", limit=10)
    assert page.total_events >= 3
    actions = {row.action_label for row in page.rows}
    assert "support_access.approved" in actions
    assert "plan.changed" in actions
    assert "tenant_admin.login_failed" in actions

    first_id = page.rows[0].event_id
    detail = await get_audit_event_detail(scope, first_id)
    assert detail.event_id == first_id
    assert detail.metadata_json
    assert any(f.key == "college" for f in detail.fields)


@pytest.mark.asyncio
async def test_audit_page_search_filter(db_ready) -> None:
    actor_id = await _insert_user()
    scope = _auditor_scope(actor_id)
    await record_platform_audit(
        actor_id=actor_id,
        action="billing.invoice.sent",
        module="billing",
        resource_type="invoice",
        resource_id="INV-9",
        metadata={},
    )
    page = await get_audit_page(scope, q="billing.invoice", date_range="all")
    assert any(r.action_label == "billing.invoice.sent" for r in page.rows)


@pytest.mark.asyncio
async def test_audit_event_not_found(db_ready) -> None:
    scope = _auditor_scope(await _insert_user())
    with pytest.raises(AppError) as exc:
        await get_audit_event_detail(scope, f"evt_p_{PydanticObjectId()}")
    assert exc.value.status_code == 404


@pytest.mark.asyncio
async def test_audit_denied_without_permission(db_ready) -> None:
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    with pytest.raises(AppError) as exc:
        await get_audit_page(sales)
    assert exc.value.status_code == 403