"""Controlled support access page tests."""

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
from app.modules.platform.support_access_page_schemas import SupportAccessRequestSubmit
from app.modules.platform.support_access_page_service import (
    decide_support_access_request_page,
    end_support_access_session_page,
    get_support_access_page,
    get_support_access_request_form,
    get_support_access_session_page,
    start_support_access_request_page,
    submit_support_access_request_page,
)
from app.modules.platform_helpdesk.models import PlatformSupportTicket, PlatformTicketStatus
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.support_access.models import SupportAccessRequest
from app.modules.support_access.schemas import SupportAccessApprovalRequest
from app.modules.support_access.service import decide_support_request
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


async def _insert_user(name: str = "Anita Rao") -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"support+{suffix}@collegeerp.io",
        hashed_password=hash_password("SupportPass123!"),
        full_name=name,
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    return user.id


def _support_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SUPPORT_OPERATOR],
    )


@pytest.mark.asyncio
async def test_support_access_page_shape(db_ready) -> None:
    page = await get_support_access_page(_support_scope())
    assert page.page_title == "Controlled support access"
    assert page.active_tab == "pending"
    assert len(page.tabs) == 4
    assert page.can_request is True
    assert page.can_approve is True
    assert page.rows == []


@pytest.mark.asyncio
async def test_support_access_request_form(db_ready) -> None:
    tenant = Tenant(name="Form College", code="FORM", is_active=True)
    await tenant.insert()
    form = await get_support_access_request_form(_support_scope())
    assert any(c["value"] == str(tenant.id) for c in form.colleges)
    assert "finance_fees" in {m["key"] for m in form.modules}
    assert len(form.safeguards) >= 3


@pytest.mark.asyncio
async def test_support_access_submit_pending_row(db_ready) -> None:
    user_id = await _insert_user()
    scope = _support_scope(user_id)
    tenant = Tenant(name="Submit College", code="SUB", is_active=True)
    await tenant.insert()
    ticket = PlatformSupportTicket(
        ticket_number="SUP-SAR",
        tenant_id=tenant.id,
        subject="Need fee module",
        description="Inspect receipts",
        status=PlatformTicketStatus.OPEN,
    )
    await ticket.insert()

    page = await submit_support_access_request_page(
        scope,
        SupportAccessRequestSubmit(
            tenant_id=str(tenant.id),
            ticket_id=str(ticket.id),
            access_mode="read_only",
            module_keys=["finance_fees"],
            duration_minutes=240,
            justification="Debug blank PDF receipts for this college.",
        ),
    )
    assert page.active_tab == "pending"
    assert len(page.rows) == 1
    row = page.rows[0]
    assert row.request_number.startswith("SAR-")
    assert row.ticket_label == "SUP-SAR"
    assert row.access_label == "Read-only"
    assert row.status_label == "Awaiting approval"
    assert row.can_start_session is False


@pytest.mark.asyncio
async def test_support_access_self_approval_forbidden(db_ready) -> None:
    user_id = await _insert_user()
    scope = _support_scope(user_id)
    tenant = Tenant(name="Self College", code="SELF", is_active=True)
    await tenant.insert()
    page = await submit_support_access_request_page(
        scope,
        SupportAccessRequestSubmit(
            tenant_id=str(tenant.id),
            ticket_id=None,
            access_mode="read_only",
            module_keys=["academics"],
            duration_minutes=120,
            justification="Investigate academics module configuration issue.",
        ),
    )
    request_id = PydanticObjectId(page.rows[0].request_id)
    with pytest.raises(AppError) as exc:
        await decide_support_request(
            scope,
            request_id,
            SupportAccessApprovalRequest(decision="approved"),
        )
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_support_access_approve_start_session_and_end(db_ready) -> None:
    requester_id = await _insert_user("Vikram Shah")
    approver_id = await _insert_user("Support Lead")
    requester = _support_scope(requester_id)
    approver = _support_scope(approver_id)
    tenant = Tenant(name="Session College", code="SES", is_active=True)
    await tenant.insert()

    submit_page = await submit_support_access_request_page(
        requester,
        SupportAccessRequestSubmit(
            tenant_id=str(tenant.id),
            ticket_id=None,
            access_mode="read_only",
            module_keys=["academics"],
            duration_minutes=120,
            justification="Review academics configuration during outage.",
        ),
    )
    request_id = PydanticObjectId(submit_page.rows[0].request_id)
    pending = await get_support_access_page(approver, tab="pending")
    assert pending.rows[0].can_approve is True

    after_approve = await decide_support_access_request_page(
        approver,
        request_id,
        SupportAccessApprovalRequest(decision="approved", notes="OK for window"),
    )
    assert any(r.request_status == "approved" for r in after_approve.rows)

    requester_pending = await get_support_access_page(requester, tab="pending")
    start_row = next(r for r in requester_pending.rows if r.request_id == str(request_id))
    assert start_row.can_start_session is True

    session_page = await start_support_access_request_page(requester, request_id)
    assert session_page.status_label == "Active"
    session_id = PydanticObjectId(session_page.session_id)

    active_page = await get_support_access_page(requester, tab="active")
    assert len(active_page.rows) == 1
    assert active_page.rows[0].href is not None

    detail = await get_support_access_session_page(requester, session_id)
    assert detail.can_end_session is True
    assert detail.engineer_name == "Vikram Shah"
    assert len(detail.activities) >= 1

    ended = await end_support_access_session_page(requester, session_id)
    assert ended.status_label == "Expired"
    assert ended.can_end_session is False


@pytest.mark.asyncio
async def test_support_access_denied_tab(db_ready) -> None:
    requester_id = await _insert_user()
    approver_id = await _insert_user("Approver")
    requester = _support_scope(requester_id)
    approver = _support_scope(approver_id)
    tenant = Tenant(name="Denied College", code="DENY", is_active=True)
    await tenant.insert()
    page = await submit_support_access_request_page(
        requester,
        SupportAccessRequestSubmit(
            tenant_id=str(tenant.id),
            ticket_id=None,
            access_mode="read_only",
            module_keys=["finance_fees"],
            duration_minutes=120,
            justification="Rejected case for policy validation in tests.",
        ),
    )
    request_id = PydanticObjectId(page.rows[0].request_id)
    await decide_support_access_request_page(
        approver,
        request_id,
        SupportAccessApprovalRequest(decision="rejected", notes="Not needed"),
    )
    denied = await get_support_access_page(approver, tab="denied")
    assert len(denied.rows) == 1
    assert denied.rows[0].status_label == "Denied"
    stored = await SupportAccessRequest.get(request_id)
    assert stored is not None
    assert stored.status == "rejected"


@pytest.mark.asyncio
async def test_support_access_session_not_found(db_ready) -> None:
    with pytest.raises(AppError) as exc:
        await get_support_access_session_page(_support_scope(await _insert_user()), PydanticObjectId())
    assert exc.value.status_code == 404


@pytest.mark.asyncio
async def test_support_access_denied_without_permission(db_ready) -> None:
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    with pytest.raises(AppError) as exc:
        await get_support_access_page(sales)
    assert exc.value.status_code == 403