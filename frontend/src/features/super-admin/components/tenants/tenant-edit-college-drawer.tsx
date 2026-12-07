"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";

import type { TenantMetadataUpdate } from "@/features/super-admin/api/tenants-page";
import type { TenantDetailPage } from "@/features/super-admin/types/tenant-detail-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm";

const selectClass = cn(fieldClass, "appearance-none py-2 pr-9");

type EditForm = NonNullable<TenantDetailPage["edit_form"]>;

function buildMetadataPayload(
  form: EditForm,
  draft: {
    college_name: string;
    short_code: string;
    institution_type: string;
    affiliated_university: string;
    principal_name: string;
    institution_email: string;
    contact_phone: string;
    address_line: string;
    timezone: string;
  },
): TenantMetadataUpdate {
  const addressLine = draft.address_line.trim();
  const line1 = addressLine || form.address.line1;

  return {
    name: draft.college_name.trim() || undefined,
    institution_email: draft.institution_email.trim() || null,
    contact_phone: draft.contact_phone.trim() || null,
    institution_type: draft.institution_type.trim() || undefined,
    timezone: draft.timezone || undefined,
    address: {
      line1: line1.slice(0, 300),
      line2: form.address.line2,
      city: form.address.city || "—",
      state: form.address.state || "—",
      country: form.address.country || "India",
      postal_code: form.address.postal_code,
    },
    academic_settings: {
      metadata: {
        short_code: draft.short_code.trim() || null,
        display_code: draft.short_code.trim() || null,
        affiliated_university: draft.affiliated_university.trim() || null,
        principal_name: draft.principal_name.trim() || null,
        principal_title: "Principal",
      },
    },
  };
}

export function TenantEditCollegeDrawer({
  form,
  onClose,
  onSave,
}: {
  form: EditForm;
  onClose: () => void;
  onSave: (payload: TenantMetadataUpdate) => Promise<void>;
}) {
  const initial = useMemo(
    () => ({
      college_name: form.college_name,
      short_code: form.short_code ?? "",
      institution_type: form.institution_type ?? "",
      affiliated_university: form.affiliated_university ?? "",
      principal_name: form.principal_name ?? "",
      institution_email: form.institution_email ?? "",
      contact_phone: form.contact_phone ?? "",
      address_line: form.address_line,
      timezone: form.timezone,
    }),
    [form],
  );

  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const patch = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/40" aria-label="Close" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-[440px] flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#f1f5f9] px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">Edit college details</h2>
            <p className="mt-0.5 text-sm text-[#64748b]">
              {form.code_display} · changes are recorded in the audit log
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-[#f8fafc]" aria-label="Close">
            <X className="size-5 text-[#64748b]" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <DrawerField label="College name" id="edit-college-name" required>
            <Input
              id="edit-college-name"
              className={fieldClass}
              value={draft.college_name}
              onChange={(e) => patch("college_name", e.target.value)}
            />
          </DrawerField>

          <DrawerField
            label="Short code"
            id="edit-short-code"
            hint="Used in invoices and URLs"
          >
            <Input
              id="edit-short-code"
              className={fieldClass}
              value={draft.short_code}
              onChange={(e) => patch("short_code", e.target.value)}
            />
          </DrawerField>

          <DrawerField label="Institution type" id="edit-institution-type" required>
            <select
              id="edit-institution-type"
              className={selectClass}
              value={draft.institution_type}
              onChange={(e) => patch("institution_type", e.target.value)}
            >
              <option value="">Select type</option>
              {form.institution_type_options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </DrawerField>

          <DrawerField label="Affiliated university" id="edit-university">
            <Input
              id="edit-university"
              className={fieldClass}
              value={draft.affiliated_university}
              onChange={(e) => patch("affiliated_university", e.target.value)}
            />
          </DrawerField>

          <DrawerField label="Principal / Head" id="edit-principal" required>
            <Input
              id="edit-principal"
              className={fieldClass}
              value={draft.principal_name}
              onChange={(e) => patch("principal_name", e.target.value)}
            />
          </DrawerField>

          <DrawerField label="Official email" id="edit-email" required>
            <Input
              id="edit-email"
              type="email"
              className={fieldClass}
              value={draft.institution_email}
              onChange={(e) => patch("institution_email", e.target.value)}
            />
          </DrawerField>

          <DrawerField label="Phone" id="edit-phone">
            <Input
              id="edit-phone"
              className={fieldClass}
              value={draft.contact_phone}
              onChange={(e) => patch("contact_phone", e.target.value)}
            />
          </DrawerField>

          <DrawerField label="Address" id="edit-address">
            <textarea
              id="edit-address"
              rows={4}
              className={cn(fieldClass, "min-h-[96px] resize-y py-2")}
              value={draft.address_line}
              onChange={(e) => patch("address_line", e.target.value)}
            />
          </DrawerField>

          <DrawerField label="Time zone" id="edit-timezone">
            <select
              id="edit-timezone"
              className={selectClass}
              value={draft.timezone}
              onChange={(e) => patch("timezone", e.target.value)}
            >
              {form.timezone_options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </DrawerField>

          {error ? (
            <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-sm text-[#991b1b]">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex gap-2 border-t border-[#f1f5f9] px-5 py-4">
          <Button type="button" variant="outline" className="h-10 flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className="h-10 flex-1 bg-[#2563eb] hover:bg-[#1d4ed8]"
            disabled={saving}
            onClick={async () => {
              if (!draft.college_name.trim()) {
                setError("College name is required.");
                return;
              }
              if (!draft.institution_type.trim()) {
                setError("Institution type is required.");
                return;
              }
              if (!draft.principal_name.trim()) {
                setError("Principal / Head is required.");
                return;
              }
              if (!draft.institution_email.trim()) {
                setError("Official email is required.");
                return;
              }
              setError(null);
              setSaving(true);
              try {
                await onSave(buildMetadataPayload(form, draft));
              } catch (e) {
                setError(e instanceof Error ? e.message : "Could not save changes.");
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </aside>
    </div>
  );
}

function DrawerField({
  label,
  id,
  hint,
  required,
  children,
}: {
  label: string;
  id: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-sm font-medium text-[#334155]">
        {label}
        {required ? <span className="text-[#dc2626]"> *</span> : null}
      </Label>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1 text-xs text-[#94a3b8]">{hint}</p> : null}
    </div>
  );
}