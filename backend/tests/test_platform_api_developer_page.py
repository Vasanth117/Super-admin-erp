"""API & developer console — service and permission tests."""

from __future__ import annotations

from datetime import timedelta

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
from app.modules.platform.api_developer_models import (
    PlatformApiKey,
    PlatformApiKeyStatus,
    PlatformApiRequestLog,
    PlatformDeveloperWebhook,
    PlatformWebhookDeliveryLog,
)
from app.modules.platform.api_developer_schemas import (
    ApiKeyCreateRequest,
    ApiKeyRevokeRequest,
    WebhookCreateRequest,
)
from app.modules.platform.api_developer_service import (
    create_api_key,
    create_webhook_endpoint,
    get_api_developer_page,
    get_api_key_create_form,
    revoke_api_key,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.platform_identity.models import PlatformRoleDefinition
from app.modules.platform_identity.role_definition_sync import sync_platform_role_definitions_from_code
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


def _ops_scope() -> AccessScope:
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
async def test_api_developer_page_keys_tab(db_ready) -> None:
    scope = _owner_scope()
    page = await get_api_developer_page(scope, tab="api_keys")
    assert page.page_title == "API & developer"
    assert page.docs_url.endswith("/docs")
    assert len(page.tabs) == 4
    assert page.tabs[0].tab_key == "api_keys"
    assert page.can_manage is True
    assert page.active_tab == "api_keys"
    assert len(page.usage_series) == 7
    assert all(p.success == 0 and p.errors == 0 for p in page.usage_series)
    assert page.top_endpoints == []
    usage_tab = next(t for t in page.tabs if t.tab_key == "usage")
    assert usage_tab.count == 0
    assert page.webhook_event_options


@pytest.mark.asyncio
async def test_api_developer_tab_payloads(db_ready) -> None:
    scope = _owner_scope()
    await create_webhook_endpoint(
        scope,
        WebhookCreateRequest(
            endpoint_url="https://hooks.example.com/erp",
            event_types=["student.created", "fee.paid"],
        ),
    )
    await PlatformApiRequestLog(method="GET", path="/v1/students", status_code=200, duration_ms=42).insert()

    webhooks_page = await get_api_developer_page(scope, tab="webhooks")
    assert webhooks_page.active_tab == "webhooks"
    assert len(webhooks_page.webhooks) == 1
    assert webhooks_page.api_keys == []
    assert webhooks_page.usage_series == []

    usage_page = await get_api_developer_page(scope, tab="usage")
    assert usage_page.active_tab == "usage"
    assert usage_page.api_keys == []
    assert len(usage_page.usage_series) == 7

    logs_page = await get_api_developer_page(scope, tab="request_logs")
    assert logs_page.active_tab == "request_logs"
    assert len(logs_page.request_logs) == 1
    assert logs_page.request_logs[0].status_tone == "success"


@pytest.mark.asyncio
async def test_usage_and_endpoints_from_request_logs(db_ready) -> None:
    scope = _owner_scope()
    for _ in range(3):
        await PlatformApiRequestLog(method="GET", path="/v1/students", status_code=200, duration_ms=12).insert()
    await PlatformApiRequestLog(method="POST", path="/v1/attendance", status_code=500, duration_ms=90).insert()

    page = await get_api_developer_page(scope)
    assert sum(p.success + p.errors for p in page.usage_series) == 4
    assert page.top_endpoints[0].path == "/v1/students"
    assert page.top_endpoints[0].volume_label in {"3", "3 k"}
    usage_tab = next(t for t in page.tabs if t.tab_key == "usage")
    assert usage_tab.count == 4
    logs_tab = next(t for t in page.tabs if t.tab_key == "request_logs")
    assert logs_tab.count == 4


@pytest.mark.asyncio
async def test_unknown_tab_defaults_to_api_keys(db_ready) -> None:
    scope = _owner_scope()
    page = await get_api_developer_page(scope, tab="not-real")
    assert page.active_tab == "api_keys"


@pytest.mark.asyncio
async def test_create_form_and_key_lifecycle(db_ready) -> None:
    scope = _owner_scope()
    tenant = Tenant(code="ne-01", name="Northstar Engineering College", is_active=True)
    await tenant.insert()

    form = await get_api_key_create_form(scope)
    assert "students:read" in form.scope_options
    assert "billing:*" in form.scope_options
    assert any(o["value"] == str(tenant.id) for o in form.tenant_options)

    created = await create_api_key(
        scope,
        ApiKeyCreateRequest(
            name="Northstar SIS sync",
            scopes=["students:read", "fees:read"],
            tenant_id=str(tenant.id),
            expires_in_days=30,
        ),
    )
    assert created.full_key.startswith("sk_live_")
    assert "•" in created.key_display

    page = await get_api_developer_page(scope)
    row = next(k for k in page.api_keys if k.name == "Northstar SIS sync")
    assert row.tenant_initials == "NE"
    assert "In " in row.expires_label or row.expires_label  # soon or date

    stored = await PlatformApiKey.get(PydanticObjectId(created.key_id))
    assert stored is not None
    assert stored.status == PlatformApiKeyStatus.ACTIVE
    assert stored.tenant_id == tenant.id

    with pytest.raises(AppError) as exc:
        await revoke_api_key(scope, created.key_id, ApiKeyRevokeRequest(confirm="no"))
    assert exc.value.status_code == 422

    await revoke_api_key(scope, created.key_id, ApiKeyRevokeRequest(confirm="REVOKE"))
    page_after = await get_api_developer_page(scope)
    assert not any(k.key_id == created.key_id for k in page_after.api_keys)


@pytest.mark.asyncio
async def test_create_key_rejects_invalid_scopes(db_ready) -> None:
    scope = _owner_scope()
    with pytest.raises(AppError) as exc:
        await create_api_key(
            scope,
            ApiKeyCreateRequest(name="Bad scopes", scopes=["students:read", "admin:*"]),
        )
    assert exc.value.status_code == 422


@pytest.mark.asyncio
async def test_webhook_create_validation(db_ready) -> None:
    scope = _owner_scope()
    with pytest.raises(AppError) as exc:
        await create_webhook_endpoint(
            scope,
            WebhookCreateRequest(endpoint_url="not-a-url", event_types=["student.created"]),
        )
    assert exc.value.status_code == 422

    with pytest.raises(AppError) as exc2:
        await create_webhook_endpoint(
            scope,
            WebhookCreateRequest(endpoint_url="https://x.test/hook", event_types=["unknown.event"]),
        )
    assert exc2.value.status_code == 422

    result = await create_webhook_endpoint(
        scope,
        WebhookCreateRequest(
            endpoint_url="https://x.test/hook",
            event_types=["attendance.marked"],
        ),
    )
    assert result.webhook_id


@pytest.mark.asyncio
async def test_webhook_delivery_log_on_page(db_ready) -> None:
    scope = _owner_scope()
    wh = PlatformDeveloperWebhook(
        endpoint_url="https://delivery.test/webhook",
        event_types=["fee.paid"],
    )
    await wh.insert()
    await PlatformWebhookDeliveryLog(
        webhook_id=wh.id,
        event_type="fee.paid",
        status_code=200,
        duration_ms=88,
    ).insert()

    page = await get_api_developer_page(scope, tab="webhooks")
    assert page.delivery_log_title.startswith("Recent deliveries")
    assert len(page.delivery_lines) >= 1


@pytest.mark.asyncio
async def test_ops_and_sales_permissions(db_ready) -> None:
    await get_api_developer_page(_owner_scope())

    ops = _ops_scope()
    assert Permission.PLATFORM_API_DEVELOPER_READ not in ops.effective_permissions
    with pytest.raises(AppError) as exc_ops:
        await get_api_developer_page(ops)
    assert exc_ops.value.status_code == 403

    sales = _sales_scope()
    with pytest.raises(AppError) as exc_sales:
        await get_api_developer_page(sales)
    assert exc_sales.value.status_code == 403


@pytest.mark.asyncio
async def test_read_only_cannot_manage_keys(db_ready) -> None:
    read_only = AccessScope(
        role=Role.PLATFORM_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=frozenset({Permission.PLATFORM_API_DEVELOPER_READ}),
    )
    page = await get_api_developer_page(read_only)
    assert page.can_manage is False
    assert all(not k.can_revoke for k in page.api_keys)

    with pytest.raises(AppError) as exc:
        await get_api_key_create_form(read_only)
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_expired_key_shows_danger_tone(db_ready) -> None:
    scope = _owner_scope()
    doc = PlatformApiKey(
        name="Expired key",
        key_suffix="A1B2",
        key_hash="deadbeef",
        scopes=["students:read"],
        expires_at=utcnow() - timedelta(days=1),
        status=PlatformApiKeyStatus.EXPIRED,
    )
    await doc.insert()
    page = await get_api_developer_page(scope)
    row = next(k for k in page.api_keys if k.name == "Expired key")
    assert row.expires_tone == "danger"


@pytest.mark.asyncio
async def test_role_sync_adds_api_developer_permissions(db_ready) -> None:
    await sync_platform_role_definitions_from_code()
    definition = await PlatformRoleDefinition.find_one(
        Eq(PlatformRoleDefinition.code, PlatformRoleCode.PLATFORM_OWNER),
    )
    assert definition is not None
    definition.permission_codes = [
        c for c in definition.permission_codes if "api_developer" not in c
    ]
    await definition.save()

    await sync_platform_role_definitions_from_code()
    definition = await PlatformRoleDefinition.find_one(
        Eq(PlatformRoleDefinition.code, PlatformRoleCode.PLATFORM_OWNER),
    )
    assert definition is not None
    assert "platform:api_developer:read" in definition.permission_codes
    assert "platform:api_developer:manage" in definition.permission_codes