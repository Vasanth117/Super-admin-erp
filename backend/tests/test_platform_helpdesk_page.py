"""Support & helpdesk console — module/service tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.platform.helpdesk_page_schemas import HelpdeskTicketCreateRequest, HelpdeskTicketReplyRequest
from app.modules.platform.helpdesk_page_service import (
    create_helpdesk_ticket_page,
    get_helpdesk_page,
    get_helpdesk_ticket_detail_page,
    reply_helpdesk_ticket_page,
    request_helpdesk_support_access_page,
    resolve_helpdesk_ticket_page,
)
from app.modules.platform_helpdesk.models import (
    PlatformSupportTicket,
    PlatformTicketMessage,
    PlatformTicketPriority,
    PlatformTicketStatus,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.support_access.models import SupportAccessRequest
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


async def _insert_agent() -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"agent+{suffix}@collegeerp.io",
        hashed_password=hash_password("AgentPass123!456"),
        full_name="Rahul Verma",
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    return user.id


def _helpdesk_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SUPPORT_OPERATOR],
    )


@pytest.mark.asyncio
async def test_helpdesk_page_shape_and_default_tab(db_ready) -> None:
    page = await get_helpdesk_page(_helpdesk_scope())
    assert page.page_title == "Support & helpdesk"
    assert page.active_tab == "my_queue"
    assert len(page.kpis) == 4
    assert {k.key for k in page.kpis} == {"open", "sla_breaches", "first_response", "csat"}
    assert len(page.tabs) == 5
    assert page.filters.priorities[0].label == "Critical"
    assert page.can_manage is True


@pytest.mark.asyncio
async def test_helpdesk_all_open_tab(db_ready) -> None:
    tenant = Tenant(name="Northstar College", code="NORTH", is_active=True)
    await tenant.insert()
    ticket = PlatformSupportTicket(
        ticket_number="SUP-0001",
        tenant_id=tenant.id,
        subject="Billing export failing",
        description="CSV export times out",
        status=PlatformTicketStatus.OPEN,
    )
    await ticket.insert()

    page = await get_helpdesk_page(_helpdesk_scope(), tab="all_open")
    assert page.active_tab == "all_open"
    assert page.open_count == 1
    assert len(page.ticket_rows) == 1
    assert page.ticket_rows[0].college_name == "Northstar College"
    assert page.ticket_rows[0].href == f"/helpdesk/{ticket.id}"
    assert page.ticket_rows[0].sla_label  # computed


@pytest.mark.asyncio
async def test_helpdesk_my_queue_and_unassigned_tabs(db_ready) -> None:
    agent_id = await _insert_agent()
    scope = _helpdesk_scope(agent_id)
    tenant = Tenant(name="Queue College", code="QUEUE", is_active=True)
    await tenant.insert()
    mine = PlatformSupportTicket(
        ticket_number="SUP-MINE",
        tenant_id=tenant.id,
        subject="Mine",
        description="Assigned to agent",
        status=PlatformTicketStatus.OPEN,
        assigned_to_id=agent_id,
    )
    open_unassigned = PlatformSupportTicket(
        ticket_number="SUP-OPEN",
        tenant_id=tenant.id,
        subject="Open pool",
        description="Nobody assigned",
        status=PlatformTicketStatus.OPEN,
        assigned_to_id=None,
    )
    await mine.insert()
    await open_unassigned.insert()

    my_page = await get_helpdesk_page(scope, tab="my_queue")
    assert len(my_page.ticket_rows) == 1
    assert my_page.ticket_rows[0].ticket_number == "SUP-MINE"

    unassigned_page = await get_helpdesk_page(scope, tab="unassigned")
    assert len(unassigned_page.ticket_rows) == 1
    assert unassigned_page.ticket_rows[0].ticket_number == "SUP-OPEN"


@pytest.mark.asyncio
async def test_helpdesk_search_and_priority_filter(db_ready) -> None:
    tenant = Tenant(name="Alpha College", code="ALPHA", is_active=True)
    await tenant.insert()
    high = PlatformSupportTicket(
        ticket_number="SUP-0100",
        tenant_id=tenant.id,
        subject="Fee receipt PDF is blank",
        description="Blank pdf",
        status=PlatformTicketStatus.OPEN,
        priority=PlatformTicketPriority.HIGH,
    )
    low = PlatformSupportTicket(
        ticket_number="SUP-0101",
        tenant_id=tenant.id,
        subject="Login issue",
        description="Cannot sign in",
        status=PlatformTicketStatus.OPEN,
        priority=PlatformTicketPriority.LOW,
    )
    await high.insert()
    await low.insert()

    by_q = await get_helpdesk_page(_helpdesk_scope(), tab="all_open", q="receipt")
    assert len(by_q.ticket_rows) == 1
    assert by_q.ticket_rows[0].ticket_number == "SUP-0100"

    by_pri = await get_helpdesk_page(_helpdesk_scope(), tab="all_open", priority="high")
    assert len(by_pri.ticket_rows) == 1
    assert by_pri.ticket_rows[0].priority_label == "High"


@pytest.mark.asyncio
async def test_helpdesk_college_filter(db_ready) -> None:
    a = Tenant(name="College A", code="CA", is_active=True)
    b = Tenant(name="College B", code="CB", is_active=True)
    await a.insert()
    await b.insert()
    await PlatformSupportTicket(
        ticket_number="SUP-A",
        tenant_id=a.id,
        subject="A only",
        description="x",
        status=PlatformTicketStatus.OPEN,
    ).insert()
    await PlatformSupportTicket(
        ticket_number="SUP-B",
        tenant_id=b.id,
        subject="B only",
        description="x",
        status=PlatformTicketStatus.OPEN,
    ).insert()

    page = await get_helpdesk_page(_helpdesk_scope(), tab="all_open", tenant_id=b.id)
    assert len(page.ticket_rows) == 1
    assert page.ticket_rows[0].ticket_number == "SUP-B"


@pytest.mark.asyncio
async def test_helpdesk_create_reply_resolve_flow(db_ready) -> None:
    agent_id = await _insert_agent()
    scope = _helpdesk_scope(agent_id)
    tenant = Tenant(name="Create College", code="CREATE", is_active=True)
    await tenant.insert()

    created = await create_helpdesk_ticket_page(
        scope,
        HelpdeskTicketCreateRequest(
            tenant_id=str(tenant.id),
            subject="New billing issue",
            description="Invoice total is wrong on portal",
            category="finance",
            priority="high",
            requester_name="Meena Pillai",
        ),
    )
    assert created.ticket_number.startswith("SUP-")
    assert created.status_label in {"Open", "In progress"}
    assert any(m.message_kind == "customer" for m in created.messages)

    after_reply = await reply_helpdesk_ticket_page(
        scope,
        PydanticObjectId(created.ticket_id),
        HelpdeskTicketReplyRequest(body="We are checking the PDF renderer.", is_internal=False),
    )
    assert after_reply.assignee_name == "Rahul Verma"
    kinds = {m.message_kind for m in after_reply.messages}
    assert "staff" in kinds

    internal = await reply_helpdesk_ticket_page(
        scope,
        PydanticObjectId(created.ticket_id),
        HelpdeskTicketReplyRequest(body="Likely template FEE-RCPT-03.", is_internal=True),
    )
    assert any(m.is_internal and m.message_kind == "internal" for m in internal.messages)

    resolved = await resolve_helpdesk_ticket_page(scope, PydanticObjectId(created.ticket_id))
    assert resolved.status_label == "Resolved"

    resolved_tab = await get_helpdesk_page(scope, tab="resolved")
    assert any(r.ticket_number == created.ticket_number for r in resolved_tab.ticket_rows)


@pytest.mark.asyncio
async def test_helpdesk_ticket_detail_and_related(db_ready) -> None:
    tenant = Tenant(name="Northstar College", code="NORTH", is_active=True)
    await tenant.insert()
    primary = PlatformSupportTicket(
        ticket_number="SUP-0002",
        tenant_id=tenant.id,
        subject="Fee receipt PDF is blank",
        description="Downloaded receipt shows empty page",
        status=PlatformTicketStatus.IN_PROGRESS,
        category="finance",
    )
    related = PlatformSupportTicket(
        ticket_number="SUP-8644",
        tenant_id=tenant.id,
        subject="Receipt layout spacing",
        description="Old ticket",
        status=PlatformTicketStatus.RESOLVED,
    )
    await primary.insert()
    await related.insert()
    await PlatformTicketMessage(
        ticket_id=primary.id,
        body="Downloaded receipt shows empty page",
        is_internal=False,
        author_id=None,
    ).insert()

    detail = await get_helpdesk_ticket_detail_page(_helpdesk_scope(), primary.id)
    assert detail.category_label == "Finance & Fees"
    assert detail.can_request_support_access is True
    assert len(detail.related_tickets) >= 1
    assert detail.messages[0].message_kind == "customer"


@pytest.mark.asyncio
async def test_helpdesk_support_access_request(db_ready) -> None:
    scope = _helpdesk_scope(await _insert_agent())
    tenant = Tenant(name="Access College", code="ACC", is_active=True)
    await tenant.insert()
    ticket = PlatformSupportTicket(
        ticket_number="SUP-ACC",
        tenant_id=tenant.id,
        subject="Need logs",
        description="Please inspect",
        status=PlatformTicketStatus.OPEN,
    )
    await ticket.insert()

    detail = await request_helpdesk_support_access_page(scope, ticket.id)
    assert detail.support_access_label == "Pending approval"
    pending = await SupportAccessRequest.find_one({"tenant_id": tenant.id})
    assert pending is not None
    assert pending.status == "pending"


@pytest.mark.asyncio
async def test_helpdesk_detail_not_found(db_ready) -> None:
    with pytest.raises(AppError) as exc:
        await get_helpdesk_ticket_detail_page(_helpdesk_scope(), PydanticObjectId())
    assert exc.value.status_code == 404


@pytest.mark.asyncio
async def test_helpdesk_denied_without_permission(db_ready) -> None:
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    with pytest.raises(AppError) as exc:
        await get_helpdesk_page(sales)
    assert exc.value.status_code == 403