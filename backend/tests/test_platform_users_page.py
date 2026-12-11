"""Platform users & access page — unit and integration tests."""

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
from app.common.time import utcnow
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.platform_identity.enums import PlatformInvitationStatus, PlatformRoleCode
from app.modules.platform_identity.models import (
    PlatformInvitation,
    PlatformOperatorProfile,
    PlatformRoleDefinition,
)
from app.modules.platform_identity.schemas import PlatformUserCreate
from app.modules.platform_identity.service import create_platform_user
from beanie.odm.operators.find.comparison import Eq
from app.modules.platform_identity.users_page_permission_matrix import (
    MATRIX_AREAS,
    permissions_from_matrix,
)
from app.modules.platform_identity.users_page_schemas import (
    PlatformRolePermissionsUpdate,
    PlatformUserInvitePageRequest,
    RolePermissionArea,
    RolePermissionCell,
)
from app.modules.platform_identity.users_page_service import (
    get_platform_role_detail_page,
    get_platform_users_page,
    resend_platform_invitation_page,
    revoke_platform_invitation_page,
    save_platform_role_permissions,
    send_platform_user_invite_page,
)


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


def _auditor_scope() -> AccessScope:
    return AccessScope(
        role=Role.PLATFORM_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SECURITY_AUDITOR],
    )


def _users_read_only_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.PLATFORM_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=frozenset({Permission.PLATFORM_USER_READ}),
    )


async def _insert_owner_actor() -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"owner+{suffix}@collegeerp.io",
        hashed_password=hash_password("OwnerPass123!456"),
        full_name="Platform Owner",
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    await PlatformOperatorProfile(
        user_id=user.id,
        platform_role_code=PlatformRoleCode.PLATFORM_OWNER,
        mfa_enabled=True,
        mfa_enrolled_at=utcnow(),
    ).insert()
    return user.id


def test_permission_matrix_has_eight_figma_areas() -> None:
    assert len(MATRIX_AREAS) == 8
    labels = {a[1] for a in MATRIX_AREAS}
    assert "Colleges / Tenants" in labels
    assert "Global Settings" in labels


def test_permissions_from_matrix_flattens_checked_cells() -> None:
    areas = [
        RolePermissionArea(
            area_key="tenants",
            area_label="Colleges / Tenants",
            cells=[
                RolePermissionCell(action="view", allowed=True),
                RolePermissionCell(action="create", allowed=False),
                RolePermissionCell(action="edit", allowed=False),
                RolePermissionCell(action="delete", allowed=False),
                RolePermissionCell(action="approve", allowed=False),
            ],
        ),
        RolePermissionArea(
            area_key="audit",
            area_label="Audit Logs",
            cells=[
                RolePermissionCell(action="view", allowed=True),
                RolePermissionCell(action="create", allowed=False),
                RolePermissionCell(action="edit", allowed=False),
                RolePermissionCell(action="delete", allowed=False),
                RolePermissionCell(action="approve", allowed=True),
            ],
        ),
    ]
    codes = permissions_from_matrix(areas)
    assert Permission.PLATFORM_TENANT_READ.value in codes
    assert Permission.PLATFORM_AUDIT_READ.value in codes
    assert Permission.PLATFORM_AUDIT_EXPORT.value in codes
    assert Permission.PLATFORM_TENANT_MANAGE.value not in codes


@pytest.mark.asyncio
async def test_platform_users_page_lists_operator(db_ready) -> None:
    scope = _owner_scope(await _insert_owner_actor())
    suffix = uuid4().hex[:8]
    created = await create_platform_user(
        scope,
        PlatformUserCreate(
            email=f"ops+{suffix}@collegeerp.io",
            full_name="Ananya Menon",
            password="SecurePass123!",
            platform_role_code=PlatformRoleCode.PLATFORM_BILLING_ADMIN,
            mfa_enabled=True,
        ),
    )
    page = await get_platform_users_page(scope, tab="users", limit=20, offset=0)
    assert page.can_invite is True
    assert page.users_count >= 1
    emails = [r.email for r in page.user_rows]
    assert created.email in emails
    row = next(r for r in page.user_rows if r.email == created.email)
    assert row.mfa_tone == "enabled"
    assert row.status_tone == "active"


@pytest.mark.asyncio
async def test_platform_users_roles_tab(db_ready) -> None:
    scope = _owner_scope(await _insert_owner_actor())
    page = await get_platform_users_page(scope, tab="roles")
    assert page.roles_count == len(PlatformRoleCode)
    assert len(page.role_rows) == len(PlatformRoleCode)
    assert any(r.role_code == PlatformRoleCode.PLATFORM_SUPPORT_OPERATOR.value for r in page.role_rows)


@pytest.mark.asyncio
async def test_role_detail_matrix_for_support_lead(db_ready) -> None:
    scope = _owner_scope(await _insert_owner_actor())
    detail = await get_platform_role_detail_page(scope, PlatformRoleCode.PLATFORM_SUPPORT_OPERATOR.value)
    assert detail.role_label == "Support Lead"
    assert len(detail.areas) == 8
    tenants = next(a for a in detail.areas if a.area_key == "tenants")
    view_cell = next(c for c in tenants.cells if c.action == "view")
    assert view_cell.allowed is True


@pytest.mark.asyncio
async def test_save_role_permissions_persists_definition(db_ready) -> None:
    scope = _owner_scope(await _insert_owner_actor())
    detail = await get_platform_role_detail_page(scope, PlatformRoleCode.PLATFORM_SECURITY_AUDITOR.value)
    view_only = []
    for area in detail.areas:
        view_only.append(
            RolePermissionArea(
                area_key=area.area_key,
                area_label=area.area_label,
                cells=[
                    RolePermissionCell(action=c.action, allowed=c.action == "view" and area.area_key == "audit")
                    for c in area.cells
                ],
            )
        )
    result = await save_platform_role_permissions(
        scope,
        PlatformRoleCode.PLATFORM_SECURITY_AUDITOR.value,
        PlatformRolePermissionsUpdate(areas=view_only),
    )
    assert "saved" in result.message.lower()
    stored = await PlatformRoleDefinition.find_one(
        Eq(PlatformRoleDefinition.code, PlatformRoleCode.PLATFORM_SECURITY_AUDITOR)
    )
    assert stored is not None
    assert Permission.PLATFORM_AUDIT_READ.value in stored.permission_codes
    assert Permission.PLATFORM_TENANT_READ.value not in stored.permission_codes


@pytest.mark.asyncio
async def test_invite_revoke_resend_invitations_tab(db_ready) -> None:
    scope = _owner_scope(await _insert_owner_actor())
    suffix = uuid4().hex[:8]
    invited = await send_platform_user_invite_page(
        scope,
        PlatformUserInvitePageRequest(
            email=f"invite+{suffix}@collegeerp.io",
            full_name="Riya Kapoor",
            platform_role_code=PlatformRoleCode.PLATFORM_OPS_ADMIN.value,
            access_expires_option="90d",
            personal_message="Welcome to the console.",
        ),
    )
    page = await get_platform_users_page(scope, tab="invitations", limit=20, offset=0)
    assert page.invitations_count >= 1
    ids = [r.invitation_id for r in page.invitation_rows]
    assert invited.invitation_id in ids

    await resend_platform_invitation_page(scope, invited.invitation_id)
    row_db = await PlatformInvitation.get(PydanticObjectId(invited.invitation_id))
    assert row_db is not None
    assert row_db.sent_count >= 2

    await revoke_platform_invitation_page(scope, invited.invitation_id)
    row_db = await PlatformInvitation.get(PydanticObjectId(invited.invitation_id))
    assert row_db is not None
    assert row_db.status == PlatformInvitationStatus.REVOKED


@pytest.mark.asyncio
async def test_auditor_cannot_open_users_page(db_ready) -> None:
    with pytest.raises(AppError) as exc:
        await get_platform_users_page(_auditor_scope(), tab="users")
    assert exc.value.status_code == 403


@pytest.mark.asyncio
async def test_read_only_cannot_save_role_permissions(db_ready) -> None:
    scope = _users_read_only_scope()
    detail = await get_platform_role_detail_page(scope, PlatformRoleCode.PLATFORM_SECURITY_AUDITOR.value)
    assert detail.can_save is False
    with pytest.raises(AppError) as exc:
        await save_platform_role_permissions(
            scope,
            PlatformRoleCode.PLATFORM_SECURITY_AUDITOR.value,
            PlatformRolePermissionsUpdate(areas=detail.areas),
        )
    assert exc.value.status_code == 403
