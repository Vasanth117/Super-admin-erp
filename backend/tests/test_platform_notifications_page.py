"""Notifications & announcements page tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.permissions import Permission
from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.platform.notifications_page_schemas import NotificationAnnouncementCreateRequest
from app.modules.platform.notifications_page_service import (
    create_notification_announcement_page,
    get_new_announcement_form,
    get_notification_create_form,
    get_notifications_page,
    preview_notification_announcement_page,
    publish_notification_announcement_page,
    save_notification_announcement_page,
)
from app.modules.platform.notifications_page_schemas import (
    NotificationAnnouncementPreviewRequest,
    NotificationAnnouncementWriteRequest,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.tenants.models import Tenant
from app.modules.tenants.platform_models import PlatformAnnouncement, PlatformAnnouncementStatus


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
        email=f"notify+{suffix}@collegeerp.io",
        hashed_password=hash_password("NotifyPass123!"),
        full_name="Comms Lead",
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
async def test_notifications_page_announcements_shape(db_ready) -> None:
    page = await get_notifications_page(_owner_scope(await _insert_user()), tab="announcements")
    assert page.page_title == "Notifications & announcements"
    assert page.can_manage is True
    assert len(page.kpi_cards) == 4
    assert len(page.tabs) == 2
    assert page.active_tab == "announcements"


@pytest.mark.asyncio
async def test_notifications_templates_catalog(db_ready) -> None:
    page = await get_notifications_page(_owner_scope(await _insert_user()), tab="templates")
    assert len(page.template_rows) >= 10
    modules = {row.module_label for row in page.template_rows}
    assert "Billing & commerce" in modules
    assert "Helpdesk" in modules


@pytest.mark.asyncio
async def test_notifications_create_and_publish_flow(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    suffix = uuid4().hex[:6]
    await Tenant(name=f"Notify College {suffix}", code=f"nc{suffix}", is_active=True).insert()
    form = get_notification_create_form(scope)
    assert form.kind_options
    page = await create_notification_announcement_page(
        scope,
        NotificationAnnouncementCreateRequest(
            title="Scheduled maintenance",
            audience_line="All active colleges",
            kind=form.kind_options[0].value,
            body="We will perform database maintenance tonight.",
        ),
    )
    draft = next(row for row in page.announcement_rows if row.title == "Scheduled maintenance")
    assert draft.status_label == "Draft"
    assert draft.can_publish is True
    published = await publish_notification_announcement_page(scope, PydanticObjectId(draft.record_id))
    live = next(row for row in published.announcement_rows if row.record_id == draft.record_id)
    assert live.status_label == "Published"
    stored = await PlatformAnnouncement.get(PydanticObjectId(draft.record_id))
    assert stored is not None
    assert stored.status == PlatformAnnouncementStatus.PUBLISHED
    assert stored.recipient_count == 1


@pytest.mark.asyncio
async def test_notifications_denied_without_permission(db_ready) -> None:
    read_only = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions={Permission.PLATFORM_CONFIG_READ},
    )
    page = await get_notifications_page(read_only, tab="templates")
    assert page.can_manage is False


@pytest.mark.asyncio
async def test_notifications_new_page_form_and_schedule(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    form = await get_new_announcement_form(scope)
    assert form.page_title == "New announcement"
    assert form.audience_options[0].label.startswith("All tenants")
    preview = await preview_notification_announcement_page(
        scope,
        NotificationAnnouncementPreviewRequest(
            title="Scheduled maintenance",
            body="Read-only window overnight.",
            channel_in_app=True,
        ),
    )
    assert preview.preview_channel_label == "In-app banner"
    result = await save_notification_announcement_page(
        scope,
        NotificationAnnouncementWriteRequest(
            title="Scheduled maintenance",
            body="Read-only window overnight.",
            scheduled_for_local=form.default_scheduled_for_local,
            intent="schedule",
        ),
    )
    assert result.status_label == "Scheduled"
    page = await get_notifications_page(scope, tab="announcements")
    assert any(row.status_label == "Scheduled" for row in page.announcement_rows)


@pytest.mark.asyncio
async def test_notifications_publish_requires_draft(db_ready) -> None:
    scope = _owner_scope(await _insert_user())
    page = await create_notification_announcement_page(
        scope,
        NotificationAnnouncementCreateRequest(
            title="Already live",
            audience_line="Platform operators",
            kind="general",
            body="",
        ),
    )
    row = page.announcement_rows[0]
    await publish_notification_announcement_page(scope, PydanticObjectId(row.record_id))
    with pytest.raises(AppError) as exc:
        await publish_notification_announcement_page(scope, PydanticObjectId(row.record_id))
    assert exc.value.status_code == 400