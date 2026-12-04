"""Platform CRM unit/integration tests."""

from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.modules.platform_crm.enums import LeadPipelineStage
from app.modules.platform_crm.models import SalesLead, SalesQuotation
from app.modules.platform_crm.schemas import (
    LeadStageChange,
    SalesLeadCreate,
    SalesQuotationCreate,
)
from app.modules.platform_crm.service import (
    accept_quotation,
    change_lead_stage,
    create_lead,
    create_quotation,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.enums import BillingInterval, PlanTier
from app.modules.subscriptions.models import PlanEntitlement, SubscriptionPlan


@pytest.fixture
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


def _sales_scope() -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )


def _owner_scope() -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


@pytest.mark.anyio
async def test_create_lead_and_duplicate_detection(db_ready) -> None:
    scope = _owner_scope()
    suffix = uuid4().hex[:8]
    payload = SalesLeadCreate(
        lead_name="Admissions Head",
        college_name=f"CRM College {suffix}",
        contact_person="Dr. Rao",
        official_email=f"crm+{suffix}@example.com",
    )
    lead = await create_lead(scope, payload)
    assert lead.stage == LeadPipelineStage.NEW_LEAD
    with pytest.raises(AppError) as exc:
        await create_lead(scope, payload)
    assert exc.value.code == "DUPLICATE_LEAD"


@pytest.mark.anyio
async def test_lead_stage_transition_rules(db_ready) -> None:
    scope = _owner_scope()
    suffix = uuid4().hex[:8]
    lead = await create_lead(
        scope,
        SalesLeadCreate(
            lead_name="Principal",
            college_name=f"Stage College {suffix}",
            contact_person="Principal",
            official_email=f"stage+{suffix}@example.com",
        ),
    )
    await change_lead_stage(
        scope,
        PydanticObjectId(lead.id),
        LeadStageChange(stage=LeadPipelineStage.CONTACTED),
    )
    with pytest.raises(AppError) as exc:
        await change_lead_stage(
            scope,
            PydanticObjectId(lead.id),
            LeadStageChange(stage=LeadPipelineStage.WON),
        )
    assert exc.value.code == "INVALID_TRANSITION"


@pytest.mark.anyio
async def test_quotation_pricing_snapshot_immutable_after_plan_change(db_ready) -> None:
    scope = _owner_scope()
    suffix = uuid4().hex[:8]
    plan = await SubscriptionPlan(
        code=f"pro_{suffix}",
        name="Professional",
        tier=PlanTier.BASIC,
        price_cents=50000,
        currency="INR",
        billing_interval=BillingInterval.MONTHLY,
        version=1,
    ).insert()
    await PlanEntitlement(plan_id=plan.id, modules=["students", "faculty"], limits={"students": 1000}).insert()
    lead = await create_lead(
        scope,
        SalesLeadCreate(
            lead_name="Buyer",
            college_name=f"Quote College {suffix}",
            contact_person="Buyer",
            official_email=f"quote+{suffix}@example.com",
        ),
    )
    lead_oid = PydanticObjectId(lead.id)
    await change_lead_stage(scope, lead_oid, LeadStageChange(stage=LeadPipelineStage.CONTACTED))
    await change_lead_stage(scope, lead_oid, LeadStageChange(stage=LeadPipelineStage.QUALIFIED))
    quote_read = await create_quotation(
        scope,
        SalesQuotationCreate(lead_id=lead.id, plan_code=plan.code, tax_cents=9000),
    )
    assert quote_read.pricing_snapshot["plan_price_cents"] == 50000
    plan.price_cents = 99000
    plan.version = 2
    await plan.save()
    stored = await SalesQuotation.get(PydanticObjectId(quote_read.id))
    assert stored is not None
    assert stored.pricing_snapshot["plan_price_cents"] == 50000
    assert stored.total_cents == quote_read.total_cents


@pytest.mark.anyio
async def test_quotation_expiry_on_accept(db_ready) -> None:
    scope = _owner_scope()
    suffix = uuid4().hex[:8]
    lead = await create_lead(
        scope,
        SalesLeadCreate(
            lead_name="Expired",
            college_name=f"Exp College {suffix}",
            contact_person="A",
            official_email=f"exp+{suffix}@example.com",
        ),
    )
    quote_read = await create_quotation(
        scope,
        SalesQuotationCreate(lead_id=lead.id, validity_days=1),
    )
    quote = await SalesQuotation.get(PydanticObjectId(quote_read.id))
    assert quote is not None
    from app.common.time import utcnow

    quote.validity_ends_at = utcnow() - timedelta(days=1)
    await quote.save()
    with pytest.raises(AppError) as exc:
        await accept_quotation(scope, quote.id)
    assert exc.value.code == "QUOTATION_EXPIRED"


@pytest.mark.anyio
async def test_sales_scope_can_create_lead(db_ready) -> None:
    scope = _sales_scope()
    suffix = uuid4().hex[:8]
    lead = await create_lead(
        scope,
        SalesLeadCreate(
            lead_name="Rep Lead",
            college_name=f"Rep College {suffix}",
            contact_person="Contact",
            official_email=f"rep+{suffix}@example.com",
        ),
    )
    assert lead.lead_name == "Rep Lead"
    persisted = await SalesLead.get(PydanticObjectId(lead.id))
    assert persisted is not None