"""Platform monitoring page tests."""

from __future__ import annotations

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.authorization.permissions import Permission
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.modules.platform.api_developer_models import PlatformApiRequestLog
from app.modules.platform.monitoring_page_service import get_monitoring_page
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.platform_ops.enums import IncidentSeverity, IncidentStatus
from app.modules.platform_ops.models import PlatformIncident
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
async def test_monitoring_overview_page(db_ready) -> None:
    scope = _ops_scope()
    page = await get_monitoring_page(scope, tab="overview")
    assert page.active_tab == "overview"
    assert page.overview is not None
    assert page.overview.page_title == "Monitoring"
    assert len(page.overview.kpis) == 4
    assert len(page.overview.services) == 5
    assert page.overview.latency_chart.has_data is False


@pytest.mark.asyncio
async def test_monitoring_latency_from_logs(db_ready) -> None:
    scope = _ops_scope()
    await PlatformApiRequestLog(method="GET", path="/v1/health", status_code=200, duration_ms=120).insert()
    page = await get_monitoring_page(scope, tab="overview")
    assert page.overview is not None
    assert page.overview.latency_chart.has_data is True
    assert page.overview.kpis[1].value.endswith("ms")


@pytest.mark.asyncio
async def test_monitoring_incident_banner(db_ready) -> None:
    scope = _ops_scope()
    inc = PlatformIncident(
        title="RabbitMQ queue depth above threshold",
        description="Notification queue at 1,284 messages (threshold 1,000). Linked to INC-0412.",
        severity=IncidentSeverity.HIGH,
        status=IncidentStatus.INVESTIGATING,
        priority=2,
        created_by=PydanticObjectId(),
    )
    await inc.insert()
    page = await get_monitoring_page(scope, tab="overview")
    assert page.overview is not None
    assert page.overview.incident_banner is not None
    assert "RabbitMQ" in page.overview.incident_banner.title


@pytest.mark.asyncio
async def test_monitoring_tenant_performance(db_ready) -> None:
    scope = _ops_scope()
    tenant = Tenant(code="ne", name="Northstar Engineering College", is_active=True)
    await tenant.insert()
    sub = TenantSubscription(tenant_id=tenant.id, plan_id=PydanticObjectId(), plan_code="enterprise")
    await sub.insert()
    await PlatformApiRequestLog(
        method="GET",
        path="/v1/students",
        status_code=200,
        duration_ms=50,
        tenant_id=tenant.id,
    ).insert()

    page = await get_monitoring_page(scope, tab="tenants", q="northstar")
    assert page.tenant_performance is not None
    assert len(page.tenant_performance.rows) == 1
    assert page.tenant_performance.rows[0].requests_24h_label == "1"


@pytest.mark.asyncio
async def test_sales_cannot_open_monitoring(db_ready) -> None:
    with pytest.raises(AppError) as exc:
        await get_monitoring_page(_sales_scope())
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_monitoring_invalid_tab_defaults_overview(db_ready) -> None:
    page = await get_monitoring_page(_ops_scope(), tab="unknown")
    assert page.active_tab == "overview"
    assert page.overview is not None
    assert page.tenant_performance is None


@pytest.mark.asyncio
async def test_monitoring_tenants_tab_payload_shape(db_ready) -> None:
    page = await get_monitoring_page(_ops_scope(), tab="tenants")
    assert page.active_tab == "tenants"
    assert page.overview is None
    assert page.tenant_performance is not None
    assert len(page.tabs) == 2
    assert page.tenant_performance.page_subtitle


@pytest.mark.asyncio
async def test_monitoring_tenant_plan_filter(db_ready) -> None:
    tenant_a = Tenant(code="aa", name="Alpha College", is_active=True)
    tenant_b = Tenant(code="bb", name="Beta College", is_active=True)
    await tenant_a.insert()
    await tenant_b.insert()
    plan_id = PydanticObjectId()
    await TenantSubscription(tenant_id=tenant_a.id, plan_id=plan_id, plan_code="starter").insert()
    await TenantSubscription(tenant_id=tenant_b.id, plan_id=plan_id, plan_code="enterprise").insert()

    page = await get_monitoring_page(_ops_scope(), tab="tenants", plan="starter")
    assert page.tenant_performance is not None
    assert len(page.tenant_performance.rows) == 1
    assert page.tenant_performance.rows[0].college_name == "Alpha College"


@pytest.mark.asyncio
async def test_monitoring_overview_probe_cache_reuse(db_ready) -> None:
    scope = _ops_scope()
    await get_monitoring_page(scope, tab="overview")
    page2 = await get_monitoring_page(scope, tab="overview")
    assert page2.overview is not None
    assert len(page2.overview.services) == 5