"""Unit tests for demo page pure logic (no database)."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta

from app.modules.platform.demo_page_logic import (
    DATASET_SEED_PROFILE,
    format_expires_label,
    initials_from_name,
    lead_option_label,
    module_label,
    resolve_demo_status,
    seed_profile_for_dataset,
    slug_from_demo_name,
)
from app.modules.platform_crm.enums import LeadPipelineStage


def test_module_label_figma_aliases() -> None:
    assert module_label("students") == "Student Management"
    assert module_label("finance") == "Finance & Fees"
    assert module_label("college_admin") == "Advanced Analytics"
    assert module_label("library") == "Library"


def test_slug_from_demo_name_strips_prefix() -> None:
    assert slug_from_demo_name("Demo · Vertex University") == "vertex-university"
    assert slug_from_demo_name("Demo - Kingsway Institute") == "kingsway-institute"


def test_initials_from_demo_name() -> None:
    assert initials_from_name("Demo · Vertex University", skip_tokens={"demo", "·"}) == "VU"
    assert initials_from_name("Kingsway Institute", skip_tokens={"demo", "·"}) == "KI"


def test_resolve_demo_status_expired() -> None:
    past = datetime.now(UTC) - timedelta(days=1)
    label, tone = resolve_demo_status(
        expires_at=past,
        reset_nightly=False,
        stored_status="active",
        now=datetime.now(UTC),
    )
    assert label == "Expired"
    assert tone == "danger"


def test_resolve_demo_status_nightly_active() -> None:
    past = datetime.now(UTC) - timedelta(days=30)
    label, tone = resolve_demo_status(
        expires_at=past,
        reset_nightly=True,
        stored_status="active",
        now=datetime.now(UTC),
    )
    assert label == "Active"
    assert tone == "success"


def test_format_expires_label() -> None:
    assert format_expires_label(expires_at=None, reset_nightly=True) == "Resets nightly"
    assert format_expires_label(expires_at=None, reset_nightly=False) == "—"


def test_lead_option_label() -> None:
    label = lead_option_label(
        college_name="Vertex University",
        stage=LeadPipelineStage.PROPOSAL_SENT,
    )
    assert label == "Vertex University · Proposal Sent"


def test_dataset_seed_profiles() -> None:
    assert seed_profile_for_dataset("university_3campus") == DATASET_SEED_PROFILE["university_3campus"]
    assert seed_profile_for_dataset("unknown_key") == "quick"