"""Payments page + offline record + invoice PDF integration tests."""

from __future__ import annotations

from datetime import timedelta
from io import BytesIO
from uuid import uuid4

import pytest
from starlette.datastructures import UploadFile
import pytest_asyncio
from beanie import PydanticObjectId

from app.authorization.platform_roles import PLATFORM_ROLE_PERMISSIONS
from app.common.access import AccessScope
from app.common.roles import Role
from app.common.time import utcnow
from app.core.database import close_mongo, connect_to_mongo, document_models
from app.core.redis import close_redis, connect_redis
from app.modules.platform_commerce.enums import PaymentMethod, SaasInvoiceStatus
from app.modules.platform_commerce.invoices_page_service import get_invoice_pdf
from app.modules.platform_commerce.models import PlatformSaasInvoice
from app.modules.platform_commerce.payments_page_schemas import PaymentsOfflineRecordRequest
from app.modules.platform_commerce.payments_page_service import (
    get_offline_record_form,
    get_payments_page,
    record_offline_payment_page,
)
from app.modules.platform_identity.enums import PlatformRoleCode
from app.modules.subscriptions.models import PlanEntitlement, SubscriptionPlan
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


@pytest.mark.asyncio
async def test_offline_payment_updates_invoice_and_payments_page(db_ready) -> None:
    plan_code = f"plan-{uuid4().hex[:6]}"
    plan = SubscriptionPlan(
        code=plan_code,
        name="Professional",
        price_cents=50_000_00,
        currency="INR",
    )
    await plan.insert()
    await PlanEntitlement(
        plan_id=plan.id,
        modules=["students", "fees", "exams", "attendance", "library"],
    ).insert()

    tenant = Tenant(
        name=f"Payments Test {uuid4().hex[:6]}",
        code=f"pay-{uuid4().hex[:8]}",
        status=TenantOperationalStatus.ACTIVE,
        lifecycle_status=TenantLifecycleStatus.ACTIVE,
    )
    await tenant.insert()

    outstanding = 177_000_00
    inv = PlatformSaasInvoice(
        invoice_number=f"INV-PAY-{uuid4().hex[:8]}",
        tenant_id=tenant.id,
        status=SaasInvoiceStatus.ISSUED,
        subtotal_cents=150_000_00,
        tax_cents=27_000_00,
        total_cents=outstanding,
        issued_at=utcnow(),
        due_at=utcnow() + timedelta(days=15),
        line_items=[{"description": "Annual platform subscription", "quantity": 1, "line_total_cents": 150_000_00}],
        pricing_snapshot={"plan_code": plan_code, "plan_name": "Professional"},
    )
    await inv.insert()

    form = await get_offline_record_form(_owner_scope())
    assert any(o.invoice_number == inv.invoice_number for o in form.invoice_options)

    proof = UploadFile(
        file=BytesIO(b"%PDF-1.4\n% payment proof"),
        filename="neft-advice.pdf",
        headers={"content-type": "application/pdf"},
    )
    result = await record_offline_payment_page(
        _owner_scope(),
        PaymentsOfflineRecordRequest(
            invoice_id=str(inv.id),
            amount_cents=outstanding,
            method=PaymentMethod.NEFT.value,
            provider_ref="UTIB00011846620",
            payment_date="10 Dec 2026",
        ),
        proof_upload=proof,
    )
    assert result.payment_id
    assert result.invoice_status == SaasInvoiceStatus.PAID.value
    assert result.proof_attached is True
    assert result.proof_file_name == "neft-advice.pdf"

    from app.modules.platform_commerce.payments_page_service import get_payment_proof_file

    data, mime, name = await get_payment_proof_file(_owner_scope(), result.payment_id)
    assert mime == "application/pdf"
    assert name == "neft-advice.pdf"
    assert data.startswith(b"%PDF")

    page = await get_payments_page(_owner_scope(), limit=10)
    assert page.payment_methods.total_payments >= 1
    assert any(t.invoice_id == str(inv.id) for t in page.transactions)

    pdf_bytes, filename = await get_invoice_pdf(_owner_scope(), str(inv.id))
    assert pdf_bytes.startswith(b"%PDF")
    assert filename.endswith(".pdf")
    assert b"Platform modules included" in pdf_bytes
    assert b"Student Management" in pdf_bytes