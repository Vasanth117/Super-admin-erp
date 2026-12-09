"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import type { EntitlementsGrantForm, EntitlementsGrantPayload } from "@/features/super-admin/types/entitlements-page";

type Props = {
  open: boolean;
  pending: boolean;
  form: EntitlementsGrantForm | undefined;
  defaultTenantId?: string;
  error: string | null;
  onClose: () => void;
  onSubmit: (payload: EntitlementsGrantPayload) => void;
};

function toIsoDateInput(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function EntitlementsGrantModal({
  open,
  pending,
  form,
  defaultTenantId,
  error,
  onClose,
  onSubmit,
}: Props) {
  const [tenantId, setTenantId] = useState("");
  const [moduleCode, setModuleCode] = useState("");
  const [accessLevel, setAccessLevel] = useState<"full" | "read_only">("full");
  const [starts, setStarts] = useState("");
  const [expires, setExpires] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!open) return;
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30);
    setTenantId(defaultTenantId ?? form?.college_options[0]?.value ?? "");
    setModuleCode(form?.module_options[0]?.value ?? "hr");
    setAccessLevel("full");
    setStarts(toIsoDateInput(start));
    setExpires(toIsoDateInput(end));
    setReason("");
  }, [open, form, defaultTenantId]);

  if (!open) return null;

  const canSubmit = tenantId && moduleCode && starts && expires && reason.trim().length >= 3 && !pending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-[480px] rounded-2xl border border-[#e8ecf2] bg-white shadow-xl" role="dialog" aria-modal="true">
        <div className="flex items-start justify-between border-b border-[#f1f5f9] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">Grant temporary module access</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              Overrides are time-boxed, need a reason and appear in the audit log.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#64748b]" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[60vh] space-y-4 overflow-y-auto px-6 py-5">
          <Field label="College" required>
            <select className={inputCls} value={tenantId} onChange={(e) => setTenantId(e.target.value)}>
              {(form?.college_options ?? []).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Module" required>
            <select className={inputCls} value={moduleCode} onChange={(e) => setModuleCode(e.target.value)}>
              {(form?.module_options ?? []).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Access level" required>
            <select
              className={inputCls}
              value={accessLevel}
              onChange={(e) => setAccessLevel(e.target.value as "full" | "read_only")}
            >
              {(form?.access_level_options ?? []).map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts" required>
              <input type="date" className={inputCls} value={starts} onChange={(e) => setStarts(e.target.value)} />
            </Field>
            <Field label="Expires" required>
              <input type="date" className={inputCls} value={expires} onChange={(e) => setExpires(e.target.value)} />
            </Field>
          </div>
          <Field label="Reason" required>
            <textarea
              className={`${inputCls} min-h-[88px] resize-y py-2.5`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Evaluation during trial before Professional upgrade"
            />
          </Field>
          {error ? <p className="text-sm text-[#dc2626]">{error}</p> : null}
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-[#f1f5f9] px-6 py-4 sm:flex-row sm:justify-end">
          <button type="button" disabled={pending} onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() =>
              onSubmit({
                tenant_id: tenantId,
                module_code: moduleCode,
                access_level: accessLevel,
                effective_from: new Date(`${starts}T00:00:00.000Z`).toISOString(),
                effective_to: new Date(`${expires}T23:59:59.000Z`).toISOString(),
                reason: reason.trim(),
              })
            }
            className={btnPrimary}
          >
            {pending ? "Granting…" : "Grant access"}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] outline-none focus:ring-2 focus:ring-[#2563eb]/20";
const btnSecondary =
  "inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]";
const btnPrimary =
  "inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white disabled:opacity-60";

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {children}
    </label>
  );
}