"""Business intelligence page tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.permissions import Permission
from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.platform.analytics_page_service import get_analytics_bi_page
from app.modules.platform_crm.enums import LeadPipelineStage
from app.modules.platform_crm.models import SalesLead
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.enums import SubscriptionStatus
from app.modules.subscriptions.models import SubscriptionPlan, TenantSubscription
from app.modules.tenants.enums import TenantOperationalStatus
from app.modules.tenants.models import Tenant
from app.modules.tenants.platform_models import InstitutionAddress


def _lead(stage: LeadPipelineStage, suffix: str) -> SalesLead:
    email = f"lead+{suffix}@example.edu"
    college = f"College {suffix}"
    return SalesLead(
        lead_name=f"Contact {suffix}",
        college_name=college,
        contact_person=f"Contact {suffix}",
        official_email=email,
        normalized_email=email.lower(),
        normalized_college_name=college.lower(),
        stage=stage,
    )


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


async def _owner_scope() -> AccessScope:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"bi+{suffix}@collegeerp.io",
        hashed_password=hash_password("AnalyticsPass123!"),
        full_name="BI Analyst",
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user.id,
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


@pytest.mark.asyncio
async def test_analytics_bi_page_shape(db_ready) -> None:
    page = await get_analytics_bi_page(await _owner_scope())
    assert page.page_title == "Business intelligence"
    assert len(page.kpi_cards) == 5
    assert page.kpi_cards[0].key == "arr"
    assert len(page.arr_by_quarter) == 8
    assert len(page.funnel_steps) == 5
    assert len(page.fiscal_year_options) == 3
    assert page.arr_chart_title == "ARR by quarter"


@pytest.mark.asyncio
async def test_analytics_bi_funnel_and_arr_from_data(db_ready) -> None:
    scope = await _owner_scope()
    suffix = uuid4().hex[:6]
    await _lead(LeadPipelineStage.QUALIFIED, f"q{suffix}").insert()
    await _lead(LeadPipelineStage.WON, f"w{suffix}").insert()
    tenant = Tenant(
        name=f"BI College {suffix}",
        code=f"bi{suffix}",
        is_active=True,
        status=TenantOperationalStatus.ACTIVE,
        address=InstitutionAddress(state="Maharashtra"),
    )
    await tenant.insert()
    plan = SubscriptionPlan(code=f"growth-{suffix}", name="Growth", price_cents=10_000_000)
    await plan.insert()
    await TenantSubscription(
        tenant_id=tenant.id,
        plan_id=plan.id,
        plan_code=plan.code,
        status=SubscriptionStatus.ACTIVE,
        commercial_snapshot={"price_cents": 10_000_000, "billing_interval": "monthly"},
        created_at=utcnow(),
    ).insert()

    page = await get_analytics_bi_page(scope)
    assert page.funnel_steps[0].count >= 2
    assert page.funnel_steps[1].count >= 1
    assert any(row.state == "Maharashtra" for row in page.revenue_by_state)
    assert page.kpi_cards[0].display_value.startswith("₹")


@pytest.mark.asyncio
async def test_analytics_bi_fiscal_year_fallback(db_ready) -> None:
    scope = await _owner_scope()
    page = await get_analytics_bi_page(scope, fiscal_year="FY 2099–00")
    assert page.active_fiscal_year == page.fiscal_year_options[0].value


@pytest.mark.asyncio
async def test_analytics_bi_denied_without_permission(db_ready) -> None:
    denied = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=set(),
    )
    with pytest.raises(AppError) as exc:
        await get_analytics_bi_page(denied)
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_analytics_bi_read_role_can_load(db_ready) -> None:
    scope = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions={Permission.PLATFORM_ANALYTICS_READ},
    )
    page = await get_analytics_bi_page(scope)
    assert page.can_export is True