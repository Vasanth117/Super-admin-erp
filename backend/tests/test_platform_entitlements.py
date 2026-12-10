"""Module entitlements logic and API flow tests."""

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
from app.modules.platform_entitlements.entitlements_page_logic import (
    MATRIX_MODULE_CODES,
    build_matrix_cells,
    classify_matrix_cell,
)
from app.modules.platform_entitlements.entitlements_page_schemas import EntitlementsGrantRequest
from app.modules.platform_entitlements.entitlements_page_service import (
    get_entitlements_page,
    grant_entitlement_override,
    revoke_entitlement_override,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.enums import BillingInterval, PlanTier, SubscriptionStatus
from app.modules.subscriptions.models import PlanEntitlement, SubscriptionPlan, TenantSubscription
from app.modules.tenants.enums import TenantLifecycleStatus, TenantOperationalStatus
from app.modules.tenants.models import Tenant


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


def _owner_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


def test_classify_matrix_cell_unit() -> None:
    included = classify_matrix_cell(
        "students",
        subscription_locked=False,
        has_subscription=True,
        effective_modules={"students"},
        plan_modules={"students"},
        plan_addon_modules=set(),
        purchased_addon_modules=set(),
        active_override_modules=set(),
    )
    assert included.status == "included"

    addon = classify_matrix_cell(
        "hr",
        subscription_locked=False,
        has_subscription=True,
        effective_modules={"hr"},
        plan_modules=set(),
        plan_addon_modules=set(),
        purchased_addon_modules={"hr"},
        active_override_modules=set(),
    )
    assert addon.status == "addon"

    override = classify_matrix_cell(
        "library",
        subscription_locked=False,
        has_subscription=True,
        effective_modules={"library"},
        plan_modules=set(),
        plan_addon_modules=set(),
        purchased_addon_modules=set(),
        active_override_modules={"library"},
    )
    assert override.status == "included"

    locked = classify_matrix_cell(
        "students",
        subscription_locked=True,
        has_subscription=True,
        effective_modules={"students"},
        plan_modules={"students"},
        plan_addon_modules=set(),
        purchased_addon_modules=set(),
        active_override_modules=set(),
    )
    assert locked.status == "locked"


def test_build_matrix_cells_covers_all_columns() -> None:
    cells = build_matrix_cells(
        subscription_locked=False,
        has_subscription=True,
        effective_modules={"students", "finance"},
        plan_modules={"students"},
        plan_addon_modules=set(),
        purchased_addon_modules={"finance"},
        active_override_modules=set(),
    )
    assert set(cells) == set(MATRIX_MODULE_CODES)
    assert cells["students"].status == "included"
    assert cells["finance"].status == "addon"
    assert cells["hr"].status == "excluded"


@pytest.mark.anyio
async def test_grant_override_updates_matrix_and_active_list(db_ready) -> None:
    scope = _owner_scope()
    suffix = uuid4().hex[:8]
    tenant = await Tenant(
        code=f"ent-{suffix}",
        name=f"Entitlements College {suffix}",
        lifecycle_status=TenantLifecycleStatus.ACTIVE,
        status=TenantOperationalStatus.ACTIVE,
    ).insert()
    plan = await SubscriptionPlan(
        code=f"plan-{suffix}",
        name="Test Plan",
        tier=PlanTier.BASIC,
        price_cents=100_00,
        currency="INR",
        billing_interval=BillingInterval.YEARLY,
    ).insert()
    await PlanEntitlement(plan_id=plan.id, limits={"addon_modules": []}, modules=["examinations"]).insert()
    await TenantSubscription(
        tenant_id=tenant.id,
        plan_id=plan.id,
        plan_code=plan.code,
        status=SubscriptionStatus.ACTIVE,
        commercial_snapshot={"price_cents": 100_00, "billing_interval": "yearly"},
    ).insert()

    before = await get_entitlements_page(scope, search=tenant.name)
    assert before.rows
    row = before.rows[0]
    assert row.cells["students"].status == "excluded"

    now = datetime.now(UTC)
    result = await grant_entitlement_override(
        scope,
        EntitlementsGrantRequest(
            tenant_id=str(tenant.id),
            module_code="students",
            access_level="full",
            effective_from=now,
            effective_to=now + timedelta(days=30),
            reason="Functional test grant",
        ),
    )
    assert result.override_id

    after = await get_entitlements_page(scope, search=tenant.name)
    row2 = after.rows[0]
    assert row2.cells["students"].status == "included"
    assert any(o.tenant_id == str(tenant.id) and o.module_code == "students" for o in after.active_overrides)

    await revoke_entitlement_override(scope, result.override_id)
    final = await get_entitlements_page(scope, search=tenant.name)
    assert not any(o.override_id == result.override_id for o in final.active_overrides)


@pytest.mark.anyio
async def test_grant_rejects_invalid_tenant(db_ready) -> None:
    scope = _owner_scope()
    now = datetime.now(UTC)
    with pytest.raises(AppError) as exc:
        await grant_entitlement_override(
            scope,
            EntitlementsGrantRequest(
                tenant_id=str(PydanticObjectId()),
                module_code="students",
                access_level="full",
                effective_from=now,
                effective_to=now + timedelta(days=1),
                reason="missing tenant",
            ),
        )
    assert exc.value.status_code == 404