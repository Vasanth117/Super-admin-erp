"""Platform billing invoices page tests."""

from __future__ import annotations

from datetime import timedelta
from types import SimpleNamespace
from uuid import uuid4

import pytest
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.platform_commerce.enums import SaasInvoiceStatus
from app.modules.platform_commerce.invoices_page_service import (
    _effective_status,
    _status_presentation,
    get_invoice_pdf,
    get_invoices_page,
)
from app.modules.platform_commerce.models import PlatformSaasInvoice
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.tenants.enums import TenantLifecycleStatus, TenantOperationalStatus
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


def _owner_scope(user_id: PydanticObjectId | None = None) -> AccessScope:
    return AccessScope(
        role=Role.SUPER_ADMIN,
        user_id=user_id or PydanticObjectId(),
        tenant_id=None,
        department_id=None,
        effective_permissions=PLATFORM_ROLE_PERMISSIONS[PlatformRoleCode.PLATFORM_OWNER],
    )


def test_effective_status_marks_overdue() -> None:
    inv = SimpleNamespace(status=SaasInvoiceStatus.ISSUED, due_at=utcnow() - timedelta(days=3))
    assert _effective_status(inv) == SaasInvoiceStatus.OVERDUE  # type: ignore[arg-type]
    label, tone = _status_presentation(SaasInvoiceStatus.OVERDUE)
    assert label == "Overdue" and tone == "overdue"


@pytest.mark.asyncio
async def test_invoices_page_lists_invoice(db_ready) -> None:
    tenant = Tenant(
        name=f"Billing Test {uuid4().hex[:6]}",
        code=f"bill-{uuid4().hex[:8]}",
        status=TenantOperationalStatus.ACTIVE,
        lifecycle_status=TenantLifecycleStatus.ACTIVE,
    )
    await tenant.insert()
    inv = PlatformSaasInvoice(
        invoice_number=f"INV-UT-{uuid4().hex[:8]}",
        tenant_id=tenant.id,
        status=SaasInvoiceStatus.ISSUED,
        subtotal_cents=150_000_00,
        tax_cents=27_000_00,
        total_cents=177_000_00,
        issued_at=utcnow(),
        due_at=utcnow() + timedelta(days=15),
        line_items=[{"description": "Test line", "quantity": 1, "line_total_cents": 150_000_00}],
    )
    await inv.insert()
    page = await get_invoices_page(_owner_scope(), search=inv.invoice_number, limit=10)
    assert page.total >= 1
    assert any(r.invoice_id == str(inv.id) for r in page.rows)
    pdf_bytes, name = await get_invoice_pdf(_owner_scope(), str(inv.id))
    assert pdf_bytes.startswith(b"%PDF")
    assert name.endswith(".pdf")