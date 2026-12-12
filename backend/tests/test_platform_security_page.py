"""Security console page tests."""

from __future__ import annotations

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.modules.platform.security_page_service import get_security_page
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.platform_identity.models import PlatformOperatorProfile, PlatformSession
from app.modules.platform_security.models import SecurityEvent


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


def _security_scope() -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SECURITY_AUDITOR],
    )


@pytest.mark.asyncio
async def test_security_page_payload(db_ready) -> None:
    scope = _security_scope()
    await SecurityEvent(
        code="auth_login_failed",
        category="auth",
        severity="high",
        title="Brute-force attempt on tenant admin login",
        description="Multiple failures",
        status="open",
        metadata={"source_label": "Northstar · 103.21.44.7", "ip": "103.21.44.7"},
    ).insert()
    await PlatformSession(
        user_id=scope.user_id,
        refresh_family_id="family-test-1",
        ip_address="49.207.18.4",
        user_agent="Mozilla Chrome macOS",
    ).insert()

    page = await get_security_page(scope)
    assert page.page_title == "Security"
    assert len(page.kpis) == 6
    assert len(page.alerts) == 1
    assert page.alerts[0].action_label in {"Review", "Block IP"}


@pytest.mark.asyncio
async def test_security_sales_denied(db_ready) -> None:
    sales = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_SALES_ADMIN],
    )
    with pytest.raises(AppError) as exc:
        await get_security_page(sales)
    assert exc.value.status_code == 403