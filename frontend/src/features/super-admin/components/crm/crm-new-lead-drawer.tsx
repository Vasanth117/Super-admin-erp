"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import type { CrmPageFilters } from "@/features/super-admin/types/crm-page";
import type { SalesLeadCreatePayload } from "@/features/super-admin/types/crm-lead";

type Props = {
  open: boolean;
  pending: boolean;
  filters: CrmPageFilters | undefined;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: SalesLeadCreatePayload) => void;
};

export function CrmNewLeadDrawer({ open, pending, filters, error, onClose, onSubmit }: Props) {
  const [collegeName, setCollegeName] = useState("");
  const [institutionType, setInstitutionType] = useState("");
  const [location, setLocation] = useState("");
  const [students, setStudents] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [source, setSource] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [planCode, setPlanCode] = useState("");

  useEffect(() => {
    if (!open) return;
    setCollegeName("");
    setInstitutionType(filters?.institution_types[0]?.value ?? "");
    setLocation("");
    setStudents("");
    setContactName("");
    setContactEmail("");
    const firstSource = filters?.sources.find((s) => s.value)?.value ?? "";
    setSource(firstSource);
    setOwnerId(filters?.owners.find((o) => o.value)?.value ?? "");
    setPlanCode(filters?.plan_options[0]?.value ?? "");
  }, [open, filters]);

  if (!open) return null;

  const canSubmit =
    collegeName.trim() &&
    institutionType &&
    location.trim() &&
    contactName.trim() &&
    contactEmail.trim() &&
    source &&
    ownerId &&
    !pending;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/40" aria-label="Close" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-[420px] flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#f1f5f9] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">New lead</h2>
            <p className="mt-1 text-sm text-[#64748b]">Add a prospective institution to the pipeline.</p>
          </div>
          <button type="button" onClick={onClose} className="text-[#64748b]" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <Field label="Institution name" required>
            <input className={inputClass} value={collegeName} onChange={(e) => setCollegeName(e.target.value)} placeholder="e.g. Kingsway Institute of Management" />
          </Field>
          <Field label="Institution type" required>
            <select className={inputClass} value={institutionType} onChange={(e) => setInstitutionType(e.target.value)}>
              <option value="">Select type</option>
              {(filters?.institution_types ?? []).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="City / State" required>
            <input className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, State" />
          </Field>
          <Field label="Estimated students">
            <input className={inputClass} value={students} onChange={(e) => setStudents(e.target.value)} placeholder="e.g. 4,000" inputMode="numeric" />
          </Field>
          <Field label="Contact name" required>
            <input className={inputClass} value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Full name" />
          </Field>
          <Field label="Contact email" required>
            <input className={inputClass} type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="name@institution.edu.in" />
          </Field>
          <Field label="Source" required>
            <select className={inputClass} value={source} onChange={(e) => setSource(e.target.value)}>
              {(filters?.sources ?? []).filter((s) => s.value).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Owner" required>
            <select className={inputClass} value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              {(filters?.owners ?? []).filter((o) => o.value).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Interested plan">
            <div className="space-y-2">
              {(filters?.plan_options ?? []).map((plan) => (
                <label key={plan.value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm">
                  <input type="radio" name="plan" checked={planCode === plan.value} onChange={() => setPlanCode(plan.value)} />
                  {plan.label}
                </label>
              ))}
            </div>
          </Field>
          {error ? <p className="text-sm text-[#dc2626]">{error}</p> : null}
        </div>
        <div className="border-t border-[#f1f5f9] px-6 py-4">
          <button
            type="button"
            disabled={!canSubmit}
            className="h-10 w-full rounded-lg bg-[#2563eb] text-sm font-semibold text-white disabled:opacity-60"
            onClick={() =>
              onSubmit({
                lead_name: collegeName.trim(),
                college_name: collegeName.trim(),
                contact_person: contactName.trim(),
                official_email: contactEmail.trim(),
                location: location.trim(),
                college_category: institutionType,
                expected_student_strength: students ? Number(students.replace(/,/g, "")) : null,
                lead_source: source,
                assigned_sales_rep_id: ownerId,
                interested_plan_code: planCode || null,
              })
            }
          >
            {pending ? "Creating…" : "Create lead"}
          </button>
        </div>
      </aside>
    </div>
  );
}

const inputClass = "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] px-3 text-sm";

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {children}
    </label>
  );
}