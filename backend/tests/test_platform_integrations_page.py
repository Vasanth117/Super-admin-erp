"""Platform integrations catalogue page tests."""

from __future__ import annotations

from collections import Counter
from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId
from beanie.odm.operators.find.comparison import Eq

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.authorization.permissions import Permission
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.modules.integrations.enums import IntegrationOperationalStatus, IntegrationScope
from app.modules.integrations.models import (
    IntegrationConfiguration,
    IntegrationHealth,
    IntegrationProvider,
    IntegrationSyncHistory,
    ProviderCredentialReference,
)
from app.modules.platform.integrations_page_catalog import (
    CATEGORY_TAB_ORDER,
    PLATFORM_INTEGRATION_SEEDS,
)
from app.modules.platform.integrations_page_schemas import IntegrationEditorSaveRequest
from app.modules.platform.integrations_page_service import (
    get_integration_editor_page,
    get_integrations_page,
    save_integration_editor_page,
    test_integration_from_editor as run_integration_connection_test,
)
from app.modules.platform_identity.enums import PlatformRoleCode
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


def _ops_read_scope() -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OPS_ADMIN],
    )


def _sales_scope() -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )


@pytest.mark.asyncio
async def test_integrations_page_catalog(db_ready) -> None:
    scope = _owner_scope()
    page = await get_integrations_page(scope, tab="all")
    assert page.page_title == "Integrations"
    assert len(page.cards) == 14
    assert page.tabs[0].count == 14
    razorpay = next(c for c in page.cards if c.provider_code == "razorpay")
    assert razorpay.status_label == "Not Connected"
    assert razorpay.metrics[0].label == "Tenants"
    assert razorpay.metrics[0].value == "—"


@pytest.mark.asyncio
async def test_integrations_payments_tab(db_ready) -> None:
    scope = _owner_scope()
    page = await get_integrations_page(scope, tab="payments")
    assert len(page.cards) == 3
    assert all(c.category == "payments" for c in page.cards)


@pytest.mark.asyncio
async def test_sanitize_legacy_demo_global_config(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope, tab="all")

    config = IntegrationConfiguration(
        provider_code="amazon_s3",
        scope=IntegrationScope.GLOBAL,
        tenant_id=None,
        enabled=True,
        metadata={
            "key_id": "AKIA_DEMO",
            "key_id_display": "AKIA••••DEMO",
            "mode": "live",
            "footer_note": "Live mode",
            "connected_at": "01 Jan 2025",
        },
    )
    await config.insert()
    await IntegrationHealth(
        configuration_id=config.id,
        status=IntegrationOperationalStatus.ACTIVE,
        last_success_at=utcnow(),
        last_check_at=utcnow(),
    ).insert()
    await IntegrationSyncHistory(
        configuration_id=config.id,
        status="success",
        detail="demo_seed",
        started_at=utcnow(),
        finished_at=utcnow(),
    ).insert()
    await ProviderCredentialReference(
        configuration_id=config.id,
        credential_key="key_secret",
        secret_ref="env://PLATFORM_INT_AMAZON_S3_KEY_SECRET",
    ).insert()

    page = await get_integrations_page(scope, tab="all")
    s3_card = next(c for c in page.cards if c.provider_code == "amazon_s3")
    assert s3_card.status_label == "Not Connected"
    assert s3_card.footer_note == ""
    assert all(m.value == "—" for m in s3_card.metrics if m.label in {"Tenants", "Last sync"})


@pytest.mark.asyncio
async def test_catalog_seeds_match_tabs_and_providers(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope, tab="all")
    providers = await IntegrationProvider.find_all().to_list()
    seed_codes = {s.code for s in PLATFORM_INTEGRATION_SEEDS}
    assert {p.code for p in providers} == seed_codes
    assert len(PLATFORM_INTEGRATION_SEEDS) == 14

    category_counts = Counter(s.ui_category for s in PLATFORM_INTEGRATION_SEEDS)
    page = await get_integrations_page(scope, tab="all")
    tab_map = {t.tab_key: t.count for t in page.tabs}
    assert tab_map["all"] == 14
    for key, _label in CATEGORY_TAB_ORDER:
        if key == "all":
            continue
        assert tab_map[key] == category_counts[key]
        tab_page = await get_integrations_page(scope, tab=key)
        assert len(tab_page.cards) == category_counts[key]
        assert tab_page.active_tab == key


@pytest.mark.asyncio
async def test_invalid_tab_falls_back_to_all(db_ready) -> None:
    scope = _owner_scope()
    page = await get_integrations_page(scope, tab="not-a-real-tab")
    assert page.active_tab == "all"
    assert len(page.cards) == 14


@pytest.mark.asyncio
async def test_editor_field_templates_by_module_category(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    payments = await get_integration_editor_page(scope, "razorpay")
    payment_keys = [f.key for f in payments.fields]
    assert payment_keys == ["mode", "key_id", "key_secret", "webhook_url", "webhook_secret"]
    assert payments.connected is False
    assert payments.save_label == "Connect"
    webhook_field = next(f for f in payments.fields if f.key == "webhook_url")
    assert webhook_field.value.endswith("/webhooks/razorpay")
    assert "collegeerp.io" in webhook_field.value or webhook_field.value.startswith("http")

    messaging = await get_integration_editor_page(scope, "msg91")
    assert [f.key for f in messaging.fields] == ["key_id", "key_secret", "region"]

    identity = await get_integration_editor_page(scope, "okta")
    assert [f.key for f in identity.fields] == ["key_id", "key_secret", "protocol"]

    storage = await get_integration_editor_page(scope, "amazon_s3")
    assert [f.key for f in storage.fields] == ["key_id", "key_secret", "region", "bucket_name"]
    assert storage.guide_title == "Connect object storage"
    assert len(storage.guide_items) >= 2
    assert storage.icon_key == "hard-drive"

    accounting = await get_integration_editor_page(scope, "tally_prime")
    assert [f.key for f in accounting.fields] == ["key_id", "key_secret", "region"]


@pytest.mark.asyncio
async def test_save_without_secret_stays_not_connected(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    with pytest.raises(AppError) as exc:
        await save_integration_editor_page(
            scope,
            "razorpay",
            IntegrationEditorSaveRequest(
                mode="live",
                key_id="rzp_live_only",
                connect=True,
            ),
        )
    assert exc.value.status_code == 422
    page = await get_integrations_page(scope)
    card = next(c for c in page.cards if c.provider_code == "razorpay")
    assert card.status_label == "Not Connected"
    editor = await get_integration_editor_page(scope, "razorpay")
    assert editor.connected is False


@pytest.mark.asyncio
async def test_degraded_when_configured_with_health(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    await save_integration_editor_page(
        scope,
        "msg91",
        IntegrationEditorSaveRequest(
            key_id="msg-key",
            key_secret="msg-secret",
            connect=True,
        ),
    )
    config = await IntegrationConfiguration.find_one(
        Eq(IntegrationConfiguration.provider_code, "msg91"),
        Eq(IntegrationConfiguration.scope, IntegrationScope.GLOBAL),
    )
    assert config is not None
    health = await IntegrationHealth.find_one(Eq(IntegrationHealth.configuration_id, config.id))
    assert health is not None
    health.status = IntegrationOperationalStatus.DEGRADED
    health.detail = "INC-0412 open"
    await health.save()

    page = await get_integrations_page(scope, tab="messaging")
    msg91 = next(c for c in page.cards if c.provider_code == "msg91")
    assert msg91.status_label == "Degraded"
    assert msg91.status_tone == "degraded"
    assert msg91.footer_note == "INC-0412 open"


@pytest.mark.asyncio
async def test_tenant_usage_count_on_global_card(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    tenant = Tenant(code=f"int-{uuid4().hex[:6]}", name="Integration Tenant")
    await tenant.insert()
    await IntegrationConfiguration(
        provider_code="razorpay",
        scope=IntegrationScope.TENANT,
        tenant_id=tenant.id,
        enabled=True,
    ).insert()

    page = await get_integrations_page(scope)
    razorpay = next(c for c in page.cards if c.provider_code == "razorpay")
    assert razorpay.status_label == "Not Connected"
    assert all(m.value == "—" for m in razorpay.metrics)

    await save_integration_editor_page(
        scope,
        "razorpay",
        IntegrationEditorSaveRequest(
            mode="live",
            key_id="rzp_live_test1234",
            key_secret="super-secret-value",
            webhook_secret="whsec_test",
            connect=True,
        ),
    )
    page = await get_integrations_page(scope)
    razorpay = next(c for c in page.cards if c.provider_code == "razorpay")
    tenants_metric = next(m for m in razorpay.metrics if m.label == "Tenants")
    assert tenants_metric.value == "1"


@pytest.mark.asyncio
async def test_ops_read_only_permissions(db_ready) -> None:
    await get_integrations_page(_owner_scope())
    scope = _ops_read_scope()
    assert Permission.INTEGRATION_READ in scope.effective_permissions
    assert Permission.INTEGRATION_MANAGE not in scope.effective_permissions

    page = await get_integrations_page(scope)
    assert page.can_manage is False
    assert all(c.can_configure is False for c in page.cards)

    editor = await get_integration_editor_page(scope, "razorpay")
    assert editor.can_manage is False

    with pytest.raises(AppError) as exc:
        await save_integration_editor_page(
            scope,
            "razorpay",
            IntegrationEditorSaveRequest(key_id="x", key_secret="y", connect=True),
        )
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_sales_role_cannot_open_integrations(db_ready) -> None:
    await get_integrations_page(_owner_scope())
    with pytest.raises(AppError) as exc:
        await get_integrations_page(_sales_scope())
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_unknown_provider_returns_404(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    with pytest.raises(AppError) as exc:
        await get_integration_editor_page(scope, "not-a-provider")
    assert exc.value.status_code == 404


@pytest.mark.asyncio
async def test_test_connection_requires_webhook(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    with pytest.raises(AppError) as exc:
        await run_integration_connection_test(scope, "razorpay")
    assert exc.value.status_code == 422


@pytest.mark.asyncio
async def test_accounting_card_metrics_not_connected(db_ready) -> None:
    scope = _owner_scope()
    page = await get_integrations_page(scope, tab="accounting")
    tally = next(c for c in page.cards if c.provider_code == "tally_prime")
    status_metric = next(m for m in tally.metrics if m.label == "Status")
    assert tally.status_tone == "not_connected"
    assert status_metric.value == "—"


@pytest.mark.asyncio
async def test_storage_connect_requires_region_and_bucket(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    with pytest.raises(AppError) as exc:
        await save_integration_editor_page(
            scope,
            "amazon_s3",
            IntegrationEditorSaveRequest(
                key_id="AKIATEST",
                key_secret="secret-value",
                connect=True,
            ),
        )
    assert exc.value.status_code == 422

    result = await save_integration_editor_page(
        scope,
        "amazon_s3",
        IntegrationEditorSaveRequest(
            key_id="AKIATEST",
            key_secret="secret-value",
            region="ap-south-1",
            bucket_name="college-erp-media",
            connect=True,
        ),
    )
    assert result.connected is True


@pytest.mark.asyncio
async def test_integration_editor_save(db_ready) -> None:
    scope = _owner_scope()
    await get_integrations_page(scope)
    editor = await get_integration_editor_page(scope, "razorpay")
    assert editor.title == "Razorpay"
    result = await save_integration_editor_page(
        scope,
        "razorpay",
        IntegrationEditorSaveRequest(
            mode="live",
            key_id="rzp_live_test1234",
            key_secret="super-secret-value",
            webhook_secret="whsec_test",
            connect=True,
        ),
    )
    assert result.connected is True
    editor_after = await get_integration_editor_page(scope, "razorpay")
    assert editor_after.connected is True
    assert editor_after.save_label == "Save"
    assert "connected" in editor_after.subtitle
    assert "fees & subscriptions" in editor_after.subtitle
    key_field = next(f for f in editor_after.fields if f.key == "key_id")
    assert "•" in key_field.value or key_field.value.startswith("rzp_")
    secret_field = next(f for f in editor_after.fields if f.key == "key_secret")
    assert secret_field.has_stored_value is True
    page = await get_integrations_page(scope)
    razorpay_card = next(c for c in page.cards if c.provider_code == "razorpay")
    assert razorpay_card.status_label == "Connected"