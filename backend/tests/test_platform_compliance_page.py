"""Policies & compliance page tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId
from beanie.odm.operators.find.comparison import Eq

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.platform.compliance_page_schemas import CompliancePolicyCreateRequest
from app.modules.platform.compliance_page_service import (
    create_compliance_policy_page,
    get_compliance_page,
    record_compliance_tenant_acceptance_page,
    send_compliance_reminder_page,
)
from app.modules.platform_compliance.models import (
    PlatformCompliancePendingAcceptance,
    PlatformCompliancePolicy,
    PlatformComplianceTenantAcceptance,
)
from app.modules.tenants.models import Tenant
from app.modules.platform_identity.enums import PlatformRoleCode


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


async def _insert_user() -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"compliance+{suffix}@collegeerp.io",
        hashed_password=hash_password("CompliancePass123!"),
        full_name="Legal Owner",
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    return user.id


def _owner_scope(user_id: PydanticObjectId) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id,
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


@pytest.mark.asyncio
async def test_compliance_page_seed_shape(db_ready) -> None:
    page = await get_compliance_page(_owner_scope(await _insert_user()))
    assert page.page_title == "Policies & compliance"
    assert page.can_manage is True
    assert len(page.policy_rows) >= 4
    assert any(r.title == "Data Processing Agreement" for r in page.policy_rows)
    assert len(page.policy_table_headers) == 6
    assert len(page.control_rows) >= 4


@pytest.mark.asyncio
async def test_compliance_create_policy(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    await get_compliance_page(scope)
    page = await create_compliance_policy_page(
        scope,
        CompliancePolicyCreateRequest(title="Incident Response Plan", version_label="v1.0"),
    )
    assert any(r.title == "Incident Response Plan" and r.status_label == "In review" for r in page.policy_rows)


@pytest.mark.asyncio
async def test_compliance_reminder(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    suffix = uuid4().hex[:6]
    tenant = Tenant(name=f"Reminder College {suffix}", code=f"rc{suffix}", is_active=True)
    await tenant.insert()
    page = await get_compliance_page(scope)
    assert page.pending_rows
    pending_id = PydanticObjectId(page.pending_rows[0].pending_id)
    result = await send_compliance_reminder_page(scope, pending_id)
    assert "Reminder" in result.message
    stored = await PlatformCompliancePendingAcceptance.get(pending_id)
    assert stored is not None
    assert stored.last_reminder_at is not None


@pytest.mark.asyncio
async def test_compliance_acceptance_drives_counts(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    suffix = uuid4().hex[:6]
    tenant = Tenant(name=f"Test College {suffix}", code=f"tc{suffix}", is_active=True)
    await tenant.insert()
    page = await get_compliance_page(scope)
    dpa = next(r for r in page.policy_rows if r.title == "Data Processing Agreement")
    assert dpa.required_count is not None and dpa.required_count >= 1
    assert dpa.accepted_count == 0
    policy = await PlatformCompliancePolicy.find_one(
        Eq(PlatformCompliancePolicy.title, "Data Processing Agreement")
    )
    assert policy is not None
    page2 = await record_compliance_tenant_acceptance_page(scope, policy.id, tenant.id)
    dpa2 = next(r for r in page2.policy_rows if r.title == "Data Processing Agreement")
    assert dpa2.accepted_count == 1
    assert await PlatformComplianceTenantAcceptance.count() == 1


@pytest.mark.asyncio
async def test_compliance_denied_without_permission(db_ready) -> None:
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    with pytest.raises(AppError) as exc:
        await get_compliance_page(sales)
    assert exc.value.status_code == 403