"""Platform configuration page tests."""

from __future__ import annotations

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.configuration.models import PlatformConfiguration, PlatformFeatureFlag
from app.modules.platform.platform_configuration_page_schemas import (
    PlatformConfigurationPageSaveRequest,
    PlatformFeatureFlagToggleRequest,
)
from app.modules.platform.platform_configuration_page_service import (
    get_platform_configuration_page,
    save_platform_configuration_page,
    toggle_platform_feature_flag,
)
from app.modules.platform_identity.enums import PlatformRoleCode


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


@pytest.mark.asyncio
async def test_configuration_page_general_tab(db_ready) -> None:
    scope = _owner_scope()
    page = await get_platform_configuration_page(scope, tab="general")
    assert page.page_title == "Platform configuration"
    assert page.active_tab == "general"
    assert len(page.sections) == 2
    tenant_defaults = page.sections[0]
    assert tenant_defaults.title == "Tenant defaults"
    keys = {field.key for field in tenant_defaults.fields}
    assert "default_timezone" in keys
    assert "default_currency" in keys


@pytest.mark.asyncio
async def test_configuration_page_seeds_feature_flags(db_ready) -> None:
    scope = _owner_scope()
    page = await get_platform_configuration_page(scope, tab="feature_flags")
    codes = {row.code for row in page.feature_flags}
    assert "new_fee_engine" in codes
    assert "legacy_reports" in codes
    legacy = next(r for r in page.feature_flags if r.code == "legacy_reports")
    assert legacy.enabled is False
    assert legacy.rollout_tone == "off"


@pytest.mark.asyncio
async def test_save_platform_settings_increments_version(db_ready) -> None:
    scope = _owner_scope()
    await PlatformConfiguration(scope_key="global", settings={}).insert()
    result = await save_platform_configuration_page(
        scope,
        PlatformConfigurationPageSaveRequest(session_timeout_minutes=45),
    )
    assert result.settings_version >= 2
    doc = await PlatformConfiguration.find_one({"scope_key": "global"})
    assert doc is not None
    assert doc.settings["session_timeout_minutes"] == 45


@pytest.mark.asyncio
async def test_toggle_feature_flag(db_ready) -> None:
    scope = _owner_scope()
    await PlatformFeatureFlag(
        code="attendance_beta",
        description="Beta attendance",
        enabled=False,
        rollout_mode="off",
    ).insert()
    toggled = await toggle_platform_feature_flag(
        scope,
        "attendance_beta",
        PlatformFeatureFlagToggleRequest(enabled=True),
    )
    assert toggled.flag.enabled is True