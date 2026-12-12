"""Backup & recovery page tests."""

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
from app.modules.platform.backup_page_schemas import BackupPolicyUpdateRequest, BackupRestoreRequest
from app.modules.platform.backup_page_service import (
    get_backup_page,
    get_backup_restore_form,
    run_backup_now,
    start_backup_restore,
    update_backup_policy,
)
from app.modules.platform_backup.enums import PlatformBackupStatus, PlatformBackupType
from app.modules.platform_backup.models import PlatformBackupJob, PlatformBackupRestore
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


def _ops_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OPS_ADMIN],
    )


async def _insert_user(name: str = "Arjun Mehta") -> PydanticObjectId:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"ops+{suffix}@collegeerp.io",
        hashed_password=hash_password("OpsPass123!456"),
        full_name=name,
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    return user.id


@pytest.mark.asyncio
async def test_backup_page_empty_shape(db_ready) -> None:
    page = await get_backup_page(_ops_scope())
    assert page.page_title == "Backup & recovery"
    assert page.can_manage is True
    assert len(page.kpis) == 4
    assert page.rows == []


@pytest.mark.asyncio
async def test_backup_run_now_creates_job(db_ready) -> None:
    scope = _ops_scope(await _insert_user())
    result = await run_backup_now(scope)
    assert result.page.rows[0].backup_key.startswith("BKP-")
    assert result.page.rows[0].status_label == "Success"
    assert result.page.rows[0].scope_label == "All tenants"
    assert result.page.kpis[0].value != "—"


@pytest.mark.asyncio
async def test_backup_policy_update(db_ready) -> None:
    scope = _ops_scope(await _insert_user())
    policy = await update_backup_policy(
        scope,
        BackupPolicyUpdateRequest(rpo_minutes=30, full_backup_cron_label="Daily 03:00 IST"),
    )
    assert policy.rpo_minutes == 30
    page = await get_backup_page(scope)
    rpo_kpi = next(k for k in page.kpis if k.key == "rpo")
    assert rpo_kpi.value == "30 min"


@pytest.mark.asyncio
async def test_backup_restore_flow(db_ready) -> None:
    operator = await _insert_user("Rahul Verma")
    approver = await _insert_user("Arjun Mehta")
    scope = _ops_scope(operator)
    tenant = Tenant(name="Westbrook Polytechnic", code="WBP-0076", is_active=True)
    await tenant.insert()
    job = PlatformBackupJob(
        backup_key="BKP-20261203-0200",
        scope_label=tenant.name,
        tenant_id=tenant.id,
        backup_type=PlatformBackupType.FULL,
        size_bytes=214 * 1024**3,
        size_label="214 GB",
        status=PlatformBackupStatus.SUCCESS,
        duration_seconds=360,
    )
    await job.insert()

    form = await get_backup_restore_form(scope, job.id)
    assert form.confirm_placeholder == "WBP-0076"
    assert any(a["user_id"] == str(approver) for a in form.approvers)

    page = await start_backup_restore(
        scope,
        job.id,
        BackupRestoreRequest(
            scope="entire_tenant",
            approver_id=str(approver),
            confirm_code="WBP-0076",
        ),
    )
    assert page.rows[0].backup_key == "BKP-20261203-0200"
    restore = await PlatformBackupRestore.find_one({"backup_job_id": job.id})
    assert restore is not None
    assert restore.status == "queued"


@pytest.mark.asyncio
async def test_backup_restore_wrong_confirm(db_ready) -> None:
    scope = _ops_scope(await _insert_user())
    tenant = Tenant(name="Test", code="ABC", is_active=True)
    await tenant.insert()
    job = PlatformBackupJob(
        backup_key="BKP-TEST",
        scope_label=tenant.name,
        tenant_id=tenant.id,
        backup_type=PlatformBackupType.INCREMENTAL,
        status=PlatformBackupStatus.SUCCESS,
        duration_seconds=60,
        size_label="1 GB",
    )
    await job.insert()
    with pytest.raises(AppError) as exc:
        await start_backup_restore(
            scope,
            job.id,
            BackupRestoreRequest(
                scope="entire_tenant",
                approver_id=str(await _insert_user()),
                confirm_code="WRONG",
            ),
        )
    assert exc.value.status_code == 422


@pytest.mark.asyncio
async def test_backup_denied_without_permission(db_ready) -> None:
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    with pytest.raises(AppError) as exc:
        await get_backup_page(sales)
    assert exc.value.status_code == 403