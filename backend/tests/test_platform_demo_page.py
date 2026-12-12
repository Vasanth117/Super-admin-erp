"""Demo mode management page tests (service + module integration)."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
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
from app.modules.platform.demo_page_schemas import DemoTenantCreateRequest
from app.modules.platform.demo_page_service import (
    create_demo_tenant_page,
    get_demo_create_form,
    get_demo_page,
)
from app.modules.platform.demo_provisioning import DEMO_SANDBOX_PLAN_CODE
from app.modules.platform_crm.enums import LeadPipelineStage
from app.modules.platform_crm.models import LeadActivity, ProductDemo, SalesLead
from app.modules.platform_demo.models import PlatformSaasDemoTenant
from app.modules.platform_entitlements.resolver import resolve_entitlements
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.models import SubscriptionPlan, TenantSubscription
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


async def _insert_user() -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"demo+{suffix}@collegeerp.io",
        hashed_password=hash_password("DemoPass123!"),
        full_name="Vikram Shah",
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
async def test_demo_page_settings_shape(db_ready) -> None:
    page = await get_demo_page(_owner_scope(await _insert_user()))
    assert page.page_title == "Demo mode"
    assert page.environment_badge == "DEMO environment"
    assert page.can_manage is True
    assert len(page.table_headers) == 7
    assert page.banner.title.startswith("You are viewing")


@pytest.mark.asyncio
async def test_demo_create_form_options(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    suffix = uuid4().hex[:6]
    await SalesLead(
        lead_name=f"Lead {suffix}",
        college_name="Vertex University",
        contact_person="Admin",
        official_email=f"vertex+{suffix}@example.edu",
        normalized_email=f"vertex+{suffix}@example.edu",
        normalized_college_name="vertex university",
        stage=LeadPipelineStage.PROPOSAL_SENT,
    ).insert()
    form = await get_demo_create_form(scope)
    assert form.drawer_title == "Create demo tenant"
    assert any("Vertex University" in opt.label for opt in form.lead_options)
    assert len(form.dataset_options) >= 4
    assert "students" in {m.code for m in form.module_options}


@pytest.mark.asyncio
async def test_demo_create_tenant(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    page = await create_demo_tenant_page(
        scope,
        DemoTenantCreateRequest(
            demo_name="Demo · Kingsway Institute",
            dataset_key="management_college",
            module_codes=["students", "finance", "examinations"],
            expires_after_days=14,
            reset_nightly=False,
        ),
    )
    assert any(r.demo_name == "Demo · Kingsway Institute" for r in page.demo_rows)
    registry = await PlatformSaasDemoTenant.find_one(
        Eq(PlatformSaasDemoTenant.demo_name, "Demo · Kingsway Institute")
    )
    assert registry is not None
    tenant = await Tenant.get(registry.tenant_id)
    assert tenant is not None
    assert tenant.is_demo is True
    assert tenant.primary_domain is not None
    assert tenant.primary_domain.endswith("demo.collegeerp.io")


@pytest.mark.asyncio
async def test_demo_create_tenant_reset_nightly(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    page = await create_demo_tenant_page(
        scope,
        DemoTenantCreateRequest(
            demo_name="Demo · Sample Engineering College",
            dataset_key="engineering_4000",
            module_codes=["students", "examinations"],
            expires_after_days=30,
            reset_nightly=True,
        ),
    )
    row = next(r for r in page.demo_rows if "Engineering" in r.demo_name)
    assert row.expires_label == "Resets nightly"
    assert row.status_label == "Active"


@pytest.mark.asyncio
async def test_demo_create_applies_module_template(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    page = await create_demo_tenant_page(
        scope,
        DemoTenantCreateRequest(
            demo_name="Demo · Module Template College",
            dataset_key="university_3campus",
            module_codes=["students", "hostel"],
            expires_after_days=7,
            reset_nightly=False,
        ),
    )
    row = next(r for r in page.demo_rows if "Module Template" in r.demo_name)
    registry = await PlatformSaasDemoTenant.get(PydanticObjectId(row.demo_id))
    assert registry is not None
    assert registry.seed_profile == "enterprise"

    entitlements = await resolve_entitlements(registry.tenant_id, use_cache=False)
    modules = set(entitlements.get("modules") or [])
    assert "students" in modules
    assert "hostel" in modules
    assert "finance" not in modules

    sub = await TenantSubscription.find_one(Eq(TenantSubscription.tenant_id, registry.tenant_id))
    assert sub is not None
    plan = await SubscriptionPlan.find_one(Eq(SubscriptionPlan.code, DEMO_SANDBOX_PLAN_CODE))
    assert plan is not None
    assert sub.plan_id == plan.id


@pytest.mark.asyncio
async def test_demo_create_links_lead_and_product_demo(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    suffix = uuid4().hex[:6]
    lead = await SalesLead(
        lead_name=f"Lead {suffix}",
        college_name="Sri Eshwar College Of Engineering",
        contact_person="Admin",
        official_email=f"eshwar+{suffix}@example.edu",
        normalized_email=f"eshwar+{suffix}@example.edu",
        normalized_college_name="sri eshwar college of engineering",
        stage=LeadPipelineStage.NEW_LEAD,
    ).insert()
    product_demo = await ProductDemo(
        lead_id=lead.id,
        scheduled_at=datetime.now(UTC) + timedelta(days=2),
    ).insert()

    page = await create_demo_tenant_page(
        scope,
        DemoTenantCreateRequest(
            demo_name="Demo · Sri Eshwar",
            linked_lead_id=str(lead.id),
            dataset_key="engineering_4000",
            module_codes=["students", "finance", "examinations"],
            expires_after_days=14,
            reset_nightly=False,
        ),
    )
    row = next(r for r in page.demo_rows if "Sri Eshwar" in r.demo_name)
    assert "Sri Eshwar College Of Engineering" in row.prepared_for_label

    refreshed_demo = await ProductDemo.get(product_demo.id)
    assert refreshed_demo is not None
    assert str(refreshed_demo.demo_tenant_id) == row.tenant_id

    activities = await LeadActivity.find(Eq(LeadActivity.lead_id, lead.id)).to_list()
    assert any("Demo tenant provisioned" in a.summary for a in activities)


@pytest.mark.asyncio
async def test_demo_expired_row_on_page_load(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    tenant = await Tenant(
        name="Demo · Oakridge Science",
        code=f"demo-oak{uuid4().hex[:4]}",
        is_demo=True,
        is_active=True,
        primary_domain="oakridge.demo.collegeerp.io",
    ).insert()
    await PlatformSaasDemoTenant(
        tenant_id=tenant.id,
        demo_name=tenant.name,
        demo_slug="oakridge",
        prepared_for_label="Oakridge Science College",
        dataset_key="science_college",
        dataset_label="Science college",
        module_codes=["students"],
        expires_at=datetime.now(UTC) - timedelta(days=3),
        reset_nightly=False,
        status="active",
        owner_name="Sneha Joshi",
    ).insert()

    page = await get_demo_page(scope)
    row = next(r for r in page.demo_rows if "Oakridge" in r.demo_name)
    assert row.status_label == "Expired"
    assert row.status_tone == "danger"


@pytest.mark.asyncio
async def test_demo_create_rejects_bad_dataset(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    with pytest.raises(AppError) as exc:
        await create_demo_tenant_page(
            scope,
            DemoTenantCreateRequest(
                demo_name="Demo · Bad Dataset",
                dataset_key="not_a_dataset",
                module_codes=["students"],
                expires_after_days=14,
                reset_nightly=False,
            ),
        )
    assert exc.value.status_code == 422


@pytest.mark.asyncio
async def test_demo_legacy_tenant_backfill(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    suffix = uuid4().hex[:5]
    await Tenant(
        name=f"Legacy Demo {suffix}",
        code=f"demo-leg{suffix}",
        is_demo=True,
        is_active=True,
    ).insert()
    page = await get_demo_page(scope)
    assert any(f"Legacy Demo {suffix}" in r.demo_name for r in page.demo_rows)


@pytest.mark.asyncio
async def test_demo_read_without_manage(db_ready) -> None:
    user_id = await _insert_user()
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id,
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    page = await get_demo_page(sales)
    assert page.can_manage is False
    with pytest.raises(AppError):
        await get_demo_create_form(sales)