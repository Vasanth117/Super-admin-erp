"""SaaS contract PDF unit tests."""

from __future__ import annotations

from datetime import timedelta
from types import SimpleNamespace

from app.common.time import utcnow
from app.modules.platform_commerce.invoice_tenant_context import TenantBillingSnapshot
from app.modules.platform_commerce.saas_contract_pdf import build_saas_contract_pdf


def test_build_saas_contract_pdf_includes_modules() -> None:
    now = utcnow()
    contract = SimpleNamespace(
        contract_number="CTR-2023-0142",
        status=SimpleNamespace(value="active"),
        plan_code="professional",
        contract_value_cents=38_400_000,
        currency="INR",
        start_date=now - timedelta(days=365),
        end_date=now + timedelta(days=365 * 2),
        signed_at=now - timedelta(days=365),
        payment_terms="Net 15",
        billing_terms="MSA v2.1",
        renewal_terms="5% per year",
        commercial_snapshot={"signed_by": "Dr. Kavitha Rao"},
    )
    billing = TenantBillingSnapshot(
        legal_name="Northstar Engineering College",
        billing_email="accounts@northstar.edu.in",
        gstin="36AAACN7712M1Z2",
        place_of_supply="Telangana (36)",
        address_line="Hyderabad",
        state="Telangana",
    )
    pdf = build_saas_contract_pdf(
        contract,  # type: ignore[arg-type]
        college_name="Northstar Engineering College",
        billing=billing,
        status_label="Active",
        plan_modules=["Students", "Fees", "Exams", "Attendance"],
        plan_name="Professional",
        term_display="3 years",
        annual_value_display="384,000.00",
        auto_renew=True,
        signed_by="Dr. Kavitha Rao",
        governing_terms="MSA v2.1",
        price_escalation="5% per year",
        notice_period="60 days",
    )
    assert pdf.startswith(b"%PDF-1.4")
    assert b"CTR-2023-0142" in pdf
    assert b"Commercial Agreement" in pdf
    assert b"Platform modules included" in pdf
    assert b"- Students" in pdf
    assert b"- Fees" in pdf


def test_build_saas_contract_pdf_modules_from_snapshot_codes() -> None:
    now = utcnow()
    contract = SimpleNamespace(
        contract_number="CTR-MOD-001",
        status=SimpleNamespace(value="active"),
        plan_code="starter",
        contract_value_cents=1_000_000,
        currency="INR",
        start_date=now,
        end_date=now,
        signed_at=None,
        payment_terms="Net 30",
        billing_terms="Standard",
        renewal_terms="",
        commercial_snapshot={"module_codes": ["student_records", "fee_management"]},
    )
    billing = TenantBillingSnapshot(
        legal_name="Test College",
        billing_email="b@test.edu",
        gstin="36TEST1234A1Z5",
        place_of_supply="Telangana (36)",
        address_line="Hyderabad",
        state="Telangana",
    )
    pdf = build_saas_contract_pdf(
        contract,  # type: ignore[arg-type]
        college_name="Test College",
        billing=billing,
        status_label="Active",
    )
    assert b"Platform modules included" in pdf
    assert b"Student Records" in pdf
    assert b"Fee Management" in pdf