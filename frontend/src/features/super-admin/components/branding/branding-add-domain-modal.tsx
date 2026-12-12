"use client";

import { useEffect, useState } from "react";

import type { BrandingTenantOption } from "@/features/super-admin/types/platform-branding-page";
import {
  INVALID_DOMAIN_HINT,
  isValidHostname,
  normalizeHostnameInput,
} from "@/features/super-admin/components/onboarding/register/register-domain-validation";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  tenants: BrandingTenantOption[];
  onClose: () => void;
  onSubmit: (payload: { tenant_id: string; domain: string }) => void;
  submitting?: boolean;
};

export function BrandingAddDomainModal({ open, tenants, onClose, onSubmit, submitting }: Props) {
  const [tenantId, setTenantId] = useState("");
  const [domain, setDomain] = useState("");

  useEffect(() => {
    if (!open) return;
    setDomain("");
    setTenantId((current) => {
      if (current && tenants.some((t) => t.tenant_id === current)) return current;
      return tenants[0]?.tenant_id ?? "";
    });
  }, [open, tenants]);

  if (!open) return null;

  const invalid = domain.trim().length > 0 && !isValidHostname(domain);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className={cn(
          "w-full max-w-md rounded-xl border bg-white p-6 shadow-xl",
          saShell.cardBorder,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="branding-add-domain-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-[#0f172a]">Add domain</h2>
        <p className="mt-1 text-sm text-[#64748b]">Map a custom hostname to a college portal.</p>

        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-[#334155]">
            College
            <select
              className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 text-sm text-[#0f172a]"
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
            >
              {tenants.map((t) => (
                <option key={t.tenant_id} value={t.tenant_id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-[#334155]">
            Domain
            <input
              className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] px-3 py-2 font-mono text-sm text-[#0f172a]"
              placeholder="erp.college.edu.in"
              value={domain}
              onChange={(e) => setDomain(normalizeHostnameInput(e.target.value))}
            />
            {invalid ? <span className="mt-1 block text-xs text-[#dc2626]">{INVALID_DOMAIN_HINT}</span> : null}
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="rounded-lg border border-[#e2e8f0] px-4 py-2 text-sm font-medium text-[#334155]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!tenantId || !domain.trim() || invalid || submitting}
            className="rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            onClick={() => onSubmit({ tenant_id: tenantId, domain: domain.trim() })}
          >
            Add domain
          </button>
        </div>
      </div>
    </div>
  );
}