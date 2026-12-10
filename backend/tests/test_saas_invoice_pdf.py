"""SaaS invoice PDF and billing context unit tests."""

from __future__ import annotations

from types import SimpleNamespace

from app.modules.platform_commerce.invoice_tenant_context import TenantBillingSnapshot, _place_of_supply_label
from app.modules.platform_commerce.saas_invoice_pdf import build_saas_invoice_pdf


def test_place_of_supply_label() -> None:
    assert _place_of_supply_label("Telangana") == "Telangana (36)"
    assert _place_of_supply_label("") is None


def test_build_saas_invoice_pdf_header() -> None:
    inv = SimpleNamespace(
        invoice_number="INV-TEST-2026",
        customer_gstin="36AAACN7712M1Z2",
        place_of_supply="Telangana (36)",
        payment_terms="Net 15",
        issued_at=None,
        due_at=None,
        period_start=None,
        period_end=None,
        subtotal_cents=150_000_00,
        tax_cents=27_000_00,
        total_cents=177_000_00,
        amount_outstanding_cents=177_000_00,
        line_items=[{"description": "Test", "quantity": 1, "line_total_cents": 150_000_00}],
        pricing_snapshot={"notes": "SOW ref"},
        amount_outstanding_cents_property=None,
    )
    inv.amount_outstanding_cents = 177_000_00
    billing = TenantBillingSnapshot(
        legal_name="Northstar Engineering College",
        billing_email="accounts@northstar.edu.in",
        gstin="36AAACN7712M1Z2",
        place_of_supply="Telangana (36)",
        address_line="Hyderabad",
        state="Telangana",
    )
    pdf = build_saas_invoice_pdf(
        inv,  # type: ignore[arg-type]
        college_name="Northstar",
        billing=billing,
        status_label="Issued",
        plan_modules=["Students", "Fees", "Exams"],
    )
    assert pdf.startswith(b"%PDF-1.4")
    assert b"INV-TEST-2026" in pdf
    assert b"Tax Invoice" in pdf
    assert b"Customer Details" in pdf
    assert b"Particulars" in pdf
    assert b"Platform modules included" in pdf
    assert b"- Students" in pdf
    assert b"- Fees" in pdf