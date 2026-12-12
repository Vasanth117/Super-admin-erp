"""Global settings and profile page tests."""

from __future__ import annotations

from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId
from beanie.odm.operators.find.comparison import Eq

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.exceptions import AppError
from app.core.redis import close_redis, connect_redis
from app.core.security import hash_password
from app.modules.auth.models import User
from app.modules.platform.global_settings_page_schemas import (
    GlobalSettingsProfileSaveRequest,
    GlobalSettingsSaveRequest,
)
from app.modules.platform.global_settings_page_service import (
    get_global_settings_page,
    get_global_settings_profile_page,
    save_global_settings_page,
    save_global_settings_profile_page,
)
from app.modules.platform_global_settings.models import PlatformGlobalSettings, PlatformOperatorPreferences
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.platform_identity.models import PlatformOperatorProfile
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


async def _platform_user() -> tuple[PydanticObjectId, AccessScope]:
    suffix = uuid4().hex[:8]
    user = User(
        email=f"settings+{suffix}@collegeerp.io",
        hashed_password=hash_password("SettingsPass123!"),
        full_name="Arjun Mehta",
        role=Role.SUPER_ADMIN,
        tenant_id=None,
    )
    await user.insert()
    await PlatformOperatorProfile(
        user_id=user.id,
        platform_role_code=PlatformRoleCode.PLATFORM_OWNER,
        mfa_enabled=True,
    ).insert()
    scope = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user.id,
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )
    return user.id, scope


@pytest.mark.asyncio
async def test_global_settings_organisation_shape(db_ready) -> None:
    _, scope = await _platform_user()
    page = await get_global_settings_page(scope, section="organisation")
    assert page.page_title == "Global settings"
    assert page.can_manage is True
    assert page.organisation is not None
    assert page.organisation.company_legal_name.startswith("CollegeERP")
    assert page.tax_invoicing is not None
    assert page.environments is not None
    assert len(page.environments.rows) == 3
    assert len(page.nav_items) >= 7


@pytest.mark.asyncio
async def test_global_settings_environment_counts(db_ready) -> None:
    _, scope = await _platform_user()
    suffix = uuid4().hex[:5]
    await Tenant(name=f"Prod {suffix}", code=f"p{suffix}", is_demo=False, is_active=True).insert()
    await Tenant(name=f"Demo {suffix}", code=f"d{suffix}", is_demo=True, is_active=True).insert()
    page = await get_global_settings_page(scope, section="environments")
    assert page.environments is not None
    by_key = {r.environment_key: r for r in page.environments.rows}
    assert by_key["production"].tenant_count >= 1
    assert by_key["demo"].tenant_count >= 1


@pytest.mark.asyncio
async def test_global_settings_save(db_ready) -> None:
    _, scope = await _platform_user()
    await get_global_settings_page(scope)
    page = await save_global_settings_page(
        scope,
        GlobalSettingsSaveRequest(
            company_legal_name="CollegeERP Technologies Pvt. Ltd.",
            support_email="support@collegeerp.io",
            invoice_prefix="INV-{YYYY}-",
            default_payment_terms="net_15",
            gst_rate_percent=18,
            send_invoice_copy_to_finance=True,
        ),
        section="organisation",
    )
    assert page.organisation is not None
    assert page.tax_invoicing is not None
    assert page.tax_invoicing.send_invoice_copy_to_finance is True
    doc = await PlatformGlobalSettings.find_one(Eq(PlatformGlobalSettings.settings_key, "default"))
    assert doc is not None
    assert doc.support_email == "support@collegeerp.io"


@pytest.mark.asyncio
async def test_global_settings_profile_page(db_ready) -> None:
    user_id, scope = await _platform_user()
    page = await get_global_settings_profile_page(scope)
    assert page.page_title == "My profile"
    assert page.summary.full_name == "Arjun Mehta"
    assert page.summary.initials == "AM"
    assert page.summary.profile_photo_ref is None
    assert any(r.key == "mfa" and r.status_label == "Enabled" for r in page.security_rows)

    saved = await save_global_settings_profile_page(
        scope,
        GlobalSettingsProfileSaveRequest(
            full_name="Arjun Mehta",
            phone="+91 98450 21874",
            timezone="Asia/Kolkata",
            language_code="en-IN",
        ),
    )
    assert saved.phone == "+91 98450 21874"
    prefs = await PlatformOperatorPreferences.find_one(Eq(PlatformOperatorPreferences.user_id, user_id))
    assert prefs is not None
    assert prefs.phone == "+91 98450 21874"


@pytest.mark.asyncio
async def test_global_settings_save_denied_read_only(db_ready) -> None:
    user_id = (await _platform_user())[0]
    ops_read = AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id,
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OPS_ADMIN],
    )
    page = await get_global_settings_page(ops_read)
    assert page.can_manage is False
    with pytest.raises(AppError):
        await save_global_settings_page(
            ops_read,
            GlobalSettingsSaveRequest(support_email="nope@example.com"),
        )