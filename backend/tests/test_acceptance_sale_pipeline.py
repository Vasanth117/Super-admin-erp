"""Acceptance-style integration: lead → quotation → contract → subscription → invoice → payment."""

from uuid import uuid4

import pytest
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.platform_commerce.orchestration_service import execute_sale_pipeline
from app.modules.platform_commerce.models import PlatformSaasInvoice
from app.core.exceptions import AppError
from app.modules.platform_crm.schemas import SalesLeadCreate, SalesQuotationCreate
from app.modules.platform_crm.service import create_lead, create_quotation
from app.modules.platform_entitlements.resolver import assert_module_access, resolve_entitlements
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.enums import BillingInterval, PlanTier, SubscriptionStatus
from app.modules.subscriptions.models import PlanEntitlement, SubscriptionPlan, TenantSubscription
from beanie.odm.operators.find.comparison import Eq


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


def _owner_scope() -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


@pytest.mark.anyio
async def test_acceptance_sale_pipeline(db_ready) -> None:
    scope = _owner_scope()
    suffix = uuid4().hex[:8]
    plan = await SubscriptionPlan(
        code=f"biz_{suffix}",
        name="Business",
        tier=PlanTier.STANDARD,
        price_cents=100000,
        currency="INR",
        billing_interval=BillingInterval.MONTHLY,
        version=1,
    ).insert()
    await PlanEntitlement(plan_id=plan.id, modules=["students", "faculty"], limits={"students": 500}).insert()
    lead = await create_lead(
        scope,
        SalesLeadCreate(
            lead_name="Dean",
            college_name=f"Acceptance College {suffix}",
            contact_person="Dean",
            official_email=f"accept+{suffix}@example.com",
            phone_number="+919999999999",
        ),
    )
    quote = await create_quotation(
        scope,
        SalesQuotationCreate(lead_id=lead.id, plan_code=plan.code, tax_cents=18000),
    )
    result = await execute_sale_pipeline(
        scope,
        lead_id=PydanticObjectId(lead.id),
        quotation_id=PydanticObjectId(quote.id),
        tenant_code=f"acc_{suffix}",
        plan_code=plan.code,
        record_payment_cents=quote.total_cents,
    )
    tenant_id = PydanticObjectId(result["tenant_id"])
    sub = await TenantSubscription.find_one(Eq(TenantSubscription.tenant_id, tenant_id))
    assert sub is not None
    assert sub.status == SubscriptionStatus.ACTIVE
    assert sub.commercial_snapshot.get("plan_code") == plan.code
    inv = await PlatformSaasInvoice.get(PydanticObjectId(result["invoice_id"]))
    assert inv is not None
    assert inv.amount_paid_cents >= inv.total_cents
    ent = await resolve_entitlements(tenant_id)
    assert "students" in ent.get("modules", [])
    await assert_module_access(tenant_id, "students")
    with pytest.raises(AppError) as exc:
        await assert_module_access(tenant_id, "hostel")
    assert exc.value.code == "ENTITLEMENT_MODULE"