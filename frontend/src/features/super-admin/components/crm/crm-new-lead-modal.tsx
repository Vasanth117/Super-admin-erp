"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import type { CrmPageFilters } from "@/features/super-admin/types/crm-page";
import type { SalesLeadCreatePayload } from "@/features/super-admin/types/crm-lead";

type Props = {
  open: boolean;
  pending: boolean;
  filters: CrmPageFilters | undefined;
  onClose: () => void;
  onSubmit: (payload: SalesLeadCreatePayload) => void;
};

export function CrmNewLeadModal({ open, pending, filters, onClose, onSubmit }: Props) {
  const [collegeName, setCollegeName] = useState("");
  const [institutionType, setInstitutionType] = useState("");
  const [location, setLocation] = useState("");
  const [students, setStudents] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  useEffect(() => {
    if (!open) return;
    setCollegeName("");
    setInstitutionType(filters?.institution_types[0]?.value ?? "");
    setLocation("");
    setStudents("");
    setContactName("");
    setContactEmail("");
  }, [open, filters]);

  if (!open) return null;

  const canSubmit =
    collegeName.trim() &&
    institutionType &&
    location.trim() &&
    contactName.trim() &&
    contactEmail.trim() &&
    !pending;

  function handleSubmit() {
    const defaultSource = filters?.sources.find((s) => s.value)?.value ?? null;
    const defaultPlan = filters?.plan_options[0]?.value ?? null;
    onSubmit({
      lead_name: collegeName.trim(),
      college_name: collegeName.trim(),
      contact_person: contactName.trim(),
      official_email: contactEmail.trim(),
      location: location.trim(),
      college_category: institutionType,
      expected_student_strength: students ? Number(students.replace(/,/g, "")) : null,
      lead_source: defaultSource,
      assigned_sales_rep_id: null,
      interested_plan_code: defaultPlan,
    });
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={() => {
          if (!pending) onClose();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crm-new-lead-title"
        className="relative flex max-h-[min(92vh,720px)] w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="min-w-0">
            <h2 id="crm-new-lead-title" className="text-[17px] font-semibold text-[#0f172a]">
              New lead
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">Add a prospective institution to the pipeline.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc] disabled:opacity-50"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <Field label="Institution name" required>
            <input
              className={inputClass}
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="e.g. Kingsway Institute of Management"
              autoFocus
            />
          </Field>
          <Field label="Institution type" required>
            <select className={inputClass} value={institutionType} onChange={(e) => setInstitutionType(e.target.value)}>
              <option value="">Select type</option>
              {(filters?.institution_types ?? []).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="City / State" required>
            <input
              className={inputClass}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State"
            />
          </Field>
          <Field label="Estimated students">
            <input
              className={inputClass}
              value={students}
              onChange={(e) => setStudents(e.target.value)}
              placeholder="e.g. 4,000"
              inputMode="numeric"
            />
          </Field>
          <Field label="Contact name" required>
            <input
              className={inputClass}
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Full name"
            />
          </Field>
          <Field label="Contact email" required>
            <input
              className={inputClass}
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="name@institution.edu.in"
            />
          </Field>
        </div>

        <div className="shrink-0 border-t border-[#f1f5f9] px-6 py-4">
          <button
            type="button"
            disabled={!canSubmit}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#2563eb] text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
            onClick={handleSubmit}
          >
            {pending ? "Creating…" : "Create lead"}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputClass =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20";

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {children}
    </label>
  );
}