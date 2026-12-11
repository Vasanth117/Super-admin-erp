"""Contracts page integration tests (PDF, auto-renew, calendar)."""

from __future__ import annotations

from datetime import timedelta
from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId
from beanie.odm.operators.find.comparison import Eq

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.platform_commerce.contracts_page_schemas import ContractAutoRenewRequest
from app.modules.platform_commerce.contracts_page_service import (
    get_contract_pdf,
    get_contracts_page,
    set_contract_auto_renew,
)
from app.modules.platform_commerce.enums import ContractStatus
from app.modules.platform_commerce.models import PlatformCommercialContract
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.saas_catalog.catalog import get_module
from app.modules.subscriptions.enums import SubscriptionStatus
from app.modules.subscriptions.models import PlanEntitlement, SubscriptionPlan, TenantSubscription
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


@pytest.mark.asyncio
async def test_contract_pdf_lists_plan_modules(db_ready) -> None:
    scope = _owner_scope()
    tenant = Tenant(code=f"ctr-{uuid4().hex[:6]}", name="Module Test College")
    await tenant.insert()

    plan = SubscriptionPlan(
        code=f"plan-{uuid4().hex[:6]}",
        name="Professional",
        price_cents=100_000_00,
        currency="INR",
    )
    await plan.insert()
    await PlanEntitlement(plan_id=plan.id, modules=["students", "fees"]).insert()

    now = utcnow()
    contract = PlatformCommercialContract(
        contract_number=f"CTR-PDF-{uuid4().hex[:6]}",
        tenant_id=tenant.id,
        status=ContractStatus.ACTIVE,
        plan_code=plan.code,
        contract_value_cents=100_000_00,
        start_date=now,
        end_date=now + timedelta(days=30),
        signed_at=now,
    )
    await contract.insert()

    pdf, filename = await get_contract_pdf(scope, str(contract.id))
    assert filename.endswith(".pdf")
    assert pdf.startswith(b"%PDF-1.4")
    assert contract.contract_number.encode() in pdf
    students_name = get_module("students").name if get_module("students") else "Students"
    assert students_name.encode("latin-1", errors="replace") in pdf or b"Students" in pdf


@pytest.mark.asyncio
async def test_calendar_lists_contract_in_month(db_ready) -> None:
    scope = _owner_scope()
    tenant = Tenant(code=f"cal-{uuid4().hex[:6]}", name="Calendar College")
    await tenant.insert()
    now = utcnow()
    end = now + timedelta(days=14)
    contract = PlatformCommercialContract(
        contract_number="CTR-CAL-001",
        tenant_id=tenant.id,
        status=ContractStatus.ACTIVE,
        contract_value_cents=50_000_00,
        start_date=now - timedelta(days=300),
        end_date=end,
    )
    await contract.insert()

    page = await get_contracts_page(scope, year=end.year, month=end.month, view="list")
    assert any(r.contract_id == str(contract.id) for r in page.list_rows)
    event_days = [cell.day for week in page.calendar.weeks for cell in week if cell.events]
    assert end.day in event_days


@pytest.mark.asyncio
async def test_auto_renew_toggle(db_ready) -> None:
    scope = _owner_scope()
    tenant = Tenant(code=f"ar-{uuid4().hex[:6]}", name="Auto Renew College")
    await tenant.insert()
    plan_id = PydanticObjectId()
    contract = PlatformCommercialContract(
        contract_number="CTR-AR-001",
        tenant_id=tenant.id,
        status=ContractStatus.ACTIVE,
        contract_value_cents=10_000_00,
        end_date=utcnow() + timedelta(days=60),
    )
    await contract.insert()
    sub = TenantSubscription(
        tenant_id=tenant.id,
        plan_id=plan_id,
        plan_code="pro",
        status=SubscriptionStatus.ACTIVE,
        cancel_at_period_end=False,
    )
    await sub.insert()

    off = await set_contract_auto_renew(scope, contract.id, ContractAutoRenewRequest(enabled=False))
    assert off.auto_renew is False
    refreshed = await TenantSubscription.find_one(Eq(TenantSubscription.tenant_id, tenant.id))
    assert refreshed is not None
    assert refreshed.cancel_at_period_end is True

    on = await set_contract_auto_renew(scope, contract.id, ContractAutoRenewRequest(enabled=True))
    assert on.auto_renew is True
    refreshed2 = await TenantSubscription.find_one(Eq(TenantSubscription.tenant_id, tenant.id))
    assert refreshed2 is not None
    assert refreshed2.cancel_at_period_end is False