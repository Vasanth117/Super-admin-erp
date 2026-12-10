"""Platform contracts & renewals page tests."""

from __future__ import annotations

from datetime import timedelta

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.platform_commerce.contracts_page_service import (
    get_contract_detail_page,
    get_contracts_page,
    start_contract_renewal,
)
from app.modules.platform_commerce.enums import ContractStatus
from app.modules.platform_commerce.models import PlatformCommercialContract
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.enums import SubscriptionStatus
from app.modules.subscriptions.models import TenantSubscription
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
async def test_contracts_page_structure(db_ready) -> None:
    page = await get_contracts_page(_owner_scope())
    assert len(page.kpis) == 4
    assert page.calendar.weeks
    assert page.calendar.month_label


@pytest.mark.asyncio
async def test_contract_detail_and_renewal(db_ready) -> None:
    scope = _owner_scope()
    tenant = Tenant(code="ctr-test", name="Northstar Engineering College")
    await tenant.insert()
    now = utcnow()
    contract = PlatformCommercialContract(
        contract_number="CTR-2023-0142",
        tenant_id=tenant.id,
        status=ContractStatus.ACTIVE,
        contract_value_cents=38_400_000,
        start_date=now - timedelta(days=365),
        end_date=now + timedelta(days=10),
        signed_at=now - timedelta(days=365),
        commercial_snapshot={"signed_by": "Dr. Kavitha Rao", "price_escalation": "5% per year"},
    )
    await contract.insert()
    sub = TenantSubscription(
        tenant_id=tenant.id,
        plan_id=PydanticObjectId(),
        plan_code="professional",
        status=SubscriptionStatus.ACTIVE,
        cancel_at_period_end=False,
    )
    await sub.insert()

    detail = await get_contract_detail_page(scope, contract.id)
    assert detail.contract_number == "CTR-2023-0142"
    assert detail.college_name == "Northstar Engineering College"
    assert detail.can_start_renewal
    assert any(t.key == "auto_renew" for t in detail.terms)

    result = await start_contract_renewal(scope, contract.id)
    assert "Renewal" in result.message
    detail2 = await get_contract_detail_page(scope, contract.id)
    assert len(detail2.history) >= 1