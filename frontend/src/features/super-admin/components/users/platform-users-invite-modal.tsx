"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import type { PlatformUserInviteForm, PlatformUserInvitePayload } from "@/features/super-admin/types/platform-users-page";

type Props = {
  open: boolean;
  pending: boolean;
  form: PlatformUserInviteForm | undefined;
  onClose: () => void;
  onSubmit: (payload: PlatformUserInvitePayload) => void;
};

export function PlatformUsersInviteModal({ open, pending, form, onClose, onSubmit }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [roleCode, setRoleCode] = useState("");
  const [accessExpiry, setAccessExpiry] = useState("no_expiry");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!open || !form) return;
    setFullName("");
    setEmail("");
    setRoleCode(form.role_options[0]?.value ?? "");
    setAccessExpiry(form.access_expiry_options[0]?.value ?? "no_expiry");
    setMessage("");
  }, [open, form]);

  if (!open) return null;

  const hours = form?.invitation_expire_hours ?? 72;
  const canSubmit = fullName.trim() && email.trim() && roleCode && !pending && form;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]"
        aria-label="Close dialog"
        disabled={pending}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-platform-user-title"
        className="relative flex max-h-[min(92vh,720px)] w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div className="min-w-0">
            <h2 id="invite-platform-user-title" className="text-[17px] font-semibold text-[#0f172a]">
              Invite a platform user
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">
              The invitation link expires in {hours} hours. MFA setup is mandatory on first sign-in.
            </p>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {!form ? <p className="text-sm text-[#64748b]">Loading form…</p> : null}
          <Field label="Full name" required>
            <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Neha Kulkarni" disabled={pending} />
          </Field>
          <Field label="Work email" required>
            <input
              className={inputCls}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="neha.kulkarni@collegeerp.io"
              disabled={pending}
            />
          </Field>
          <Field label="Role" required>
            <select className={inputCls} value={roleCode} onChange={(e) => setRoleCode(e.target.value)} disabled={pending}>
              {(form?.role_options ?? []).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Access expires">
            <select className={inputCls} value={accessExpiry} onChange={(e) => setAccessExpiry(e.target.value)} disabled={pending}>
              {(form?.access_expiry_options ?? []).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Personal message">
            <textarea
              className={`${inputCls} min-h-[96px] resize-y py-2.5`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Welcome to the billing team!"
              rows={3}
              disabled={pending}
            />
          </Field>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#f1f5f9] px-6 py-4 sm:flex-row sm:justify-end">
          <button type="button" disabled={pending} onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            className={btnPrimary}
            onClick={() =>
              onSubmit({
                full_name: fullName.trim(),
                email: email.trim(),
                platform_role_code: roleCode,
                access_expires_option: accessExpiry,
                personal_message: message.trim(),
              })
            }
          >
            {pending ? "Sending…" : "Send invitation"}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20";
const btnSecondary =
  "inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc] disabled:opacity-60";
const btnPrimary =
  "inline-flex h-10 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60";

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {children}
    </label>
  );
}