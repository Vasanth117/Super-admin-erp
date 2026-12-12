"""Incidents & maintenance page tests."""

from __future__ import annotations

from datetime import datetime, timedelta

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.modules.platform.incidents_page_schemas import (
    IncidentStatusPostRequest,
    IncidentsDeclareRequest,
    MaintenanceScheduleRequest,
)
from app.modules.platform.incidents_page_service import (
    declare_incident_page,
    get_incident_detail_page,
    get_incidents_page,
    post_incident_status_page,
    resolve_incident_page,
    schedule_maintenance_page,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.platform_ops.enums import IncidentSeverity, IncidentStatus, MaintenanceStatus
from app.modules.platform_ops.models import PlatformIncident, PlatformMaintenanceWindow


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
async def test_incidents_open_tab(db_ready) -> None:
    inc = PlatformIncident(
        title="Elevated SMS delivery latency",
        description="Alert fired",
        severity=IncidentSeverity.HIGH,
        status=IncidentStatus.INVESTIGATING,
        affected_summary="64 tenants · OTP & alerts",
        created_by=PydanticObjectId(),
    )
    await inc.insert()

    page = await get_incidents_page(_ops_scope(), tab="open")
    assert page.active_tab == "open"
    assert page.open_count == 1
    assert page.can_manage is True
    assert len(page.incident_rows) == 1
    assert "INC-" in page.incident_rows[0].display_title


@pytest.mark.asyncio
async def test_incidents_resolved_tab(db_ready) -> None:
    inc = PlatformIncident(
        title="Resolved queue backlog",
        description="Done",
        severity=IncidentSeverity.LOW,
        status=IncidentStatus.RESOLVED,
        affected_summary="—",
        created_by=PydanticObjectId(),
        resolved_at=utcnow(),
    )
    await inc.insert()

    page = await get_incidents_page(_ops_scope(), tab="resolved")
    assert page.active_tab == "resolved"
    assert len(page.incident_rows) == 1
    assert page.incident_rows[0].status_label == "Resolved"


@pytest.mark.asyncio
async def test_incidents_maintenance_tab(db_ready) -> None:
    start = utcnow() + timedelta(days=1)
    end = start + timedelta(hours=2)
    doc = PlatformMaintenanceWindow(
        title="Database engine upgrade",
        starts_at=start,
        ends_at=end,
        created_by=PydanticObjectId(),
        notified_count=10,
    )
    await doc.insert()

    page = await get_incidents_page(_ops_scope(), tab="maintenance")
    assert page.active_tab == "maintenance"
    assert len(page.maintenance_rows) == 1
    assert page.maintenance_rows[0].title == "Database engine upgrade"


@pytest.mark.asyncio
async def test_incidents_page_with_naive_maintenance_datetimes(db_ready) -> None:
    """Regression: naive DB datetimes must not break open-tab maintenance fetch."""
    future = utcnow() + timedelta(days=5)
    naive_start = future.replace(tzinfo=None)
    naive_end = (future + timedelta(hours=2)).replace(tzinfo=None)
    doc = PlatformMaintenanceWindow(
        title="Naive datetime window",
        starts_at=naive_start,
        ends_at=naive_end,
        status=MaintenanceStatus.SCHEDULED,
        created_by=PydanticObjectId(),
    )
    await doc.insert()

    page = await get_incidents_page(_ops_scope(), tab="open")
    assert page.active_tab == "open"
    assert any(row.title == "Naive datetime window" for row in page.upcoming_maintenance)


@pytest.mark.asyncio
async def test_incidents_status_tab(db_ready) -> None:
    page = await get_incidents_page(_ops_scope(), tab="status")
    assert page.active_tab == "status"
    assert len(page.status_components) >= 4
    component_names = {row.name for row in page.status_components}
    assert "MongoDB" in component_names
    assert "API" in component_names


@pytest.mark.asyncio
async def test_invalid_tab_defaults_to_open(db_ready) -> None:
    page = await get_incidents_page(_ops_scope(), tab="not-a-real-tab")
    assert page.active_tab == "open"


@pytest.mark.asyncio
async def test_declare_incident(db_ready) -> None:
    detail = await declare_incident_page(
        _ops_scope(),
        IncidentsDeclareRequest(
            title="Payment webhook retries",
            description="Retries above threshold",
            severity=IncidentSeverity.MEDIUM,
            affected_summary="Razorpay · 12 tenants",
        ),
    )
    assert detail.reference.startswith("INC-")
    assert detail.can_manage is True
    assert detail.timeline


@pytest.mark.asyncio
async def test_schedule_maintenance(db_ready) -> None:
    start = utcnow() + timedelta(days=2)
    end = start + timedelta(hours=2)
    row = await schedule_maintenance_page(
        _ops_scope(),
        MaintenanceScheduleRequest(
            title="Database engine upgrade",
            starts_at=start.isoformat(),
            ends_at=end.isoformat(),
            college_message="Read-only mode",
        ),
    )
    assert row.title == "Database engine upgrade"
    assert await PlatformMaintenanceWindow.find_all().count() == 1


@pytest.mark.asyncio
async def test_incident_detail_and_status_update(db_ready) -> None:
    scope = _ops_scope()
    created = await declare_incident_page(
        scope,
        IncidentsDeclareRequest(
            title="Auth latency",
            description="Spike in login latency",
            severity=IncidentSeverity.HIGH,
        ),
    )
    updated = await post_incident_status_page(
        scope,
        PydanticObjectId(created.incident_id),
        IncidentStatusPostRequest(message="Mitigation deployed to edge nodes.", is_public=True),
    )
    assert any("status page" in item.title.lower() for item in updated.timeline)


@pytest.mark.asyncio
async def test_resolve_incident_page(db_ready) -> None:
    scope = _ops_scope()
    created = await declare_incident_page(
        scope,
        IncidentsDeclareRequest(
            title="Short outage",
            description="Recovered",
            severity=IncidentSeverity.LOW,
        ),
    )
    resolved = await resolve_incident_page(scope, PydanticObjectId(created.incident_id))
    assert resolved.status_label == "Resolved"


@pytest.mark.asyncio
async def test_incident_detail_not_found(db_ready) -> None:
    with pytest.raises(AppError) as exc:
        await get_incident_detail_page(_ops_scope(), PydanticObjectId())
    assert exc.value.status_code == 404


@pytest.mark.asyncio
async def test_sales_denied_incidents_page(db_ready) -> None:
    with pytest.raises(AppError) as exc:
        await get_incidents_page(_sales_scope())
    assert exc.value.status_code == 403