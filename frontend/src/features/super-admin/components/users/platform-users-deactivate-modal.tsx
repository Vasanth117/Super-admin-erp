"use client";

import { X } from "lucide-react";
import { useState } from "react";

type Props = {
  open: boolean;
  userName: string;
  pending: boolean;
  onClose: () => void;
  onConfirm: (payload: { reason: string; reauth_password: string }) => void;
};

export function PlatformUsersDeactivateModal({ open, userName, pending, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState("");
  const [password, setPassword] = useState("");

  if (!open) return null;

  const canSubmit = reason.trim().length >= 3 && password.length >= 8 && !pending;

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 sm:p-6">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45 backdrop-blur-[2px]" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#f1f5f9] px-6 py-5">
          <div>
            <h2 className="text-[17px] font-semibold text-[#0f172a]">Deactivate user</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              {userName} will lose access and active sessions will be revoked.
            </p>
          </div>
          <button type="button" onClick={onClose} className="inline-flex size-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f8fafc]">
            <X className="size-5" />
          </button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <label className="block text-sm font-medium text-[#334155]">
            Reason <span className="text-[#dc2626]">*</span>
            <textarea
              className="mt-1.5 min-h-[88px] w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why is this account being deactivated?"
              disabled={pending}
            />
          </label>
          <label className="block text-sm font-medium text-[#334155]">
            Your password <span className="text-[#dc2626]">*</span>
            <input
              type="password"
              className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] px-3 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={pending}
            />
          </label>
          <p className="text-xs text-[#64748b]">Re-authentication is required for privileged account changes.</p>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-[#f1f5f9] px-6 py-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={pending} className="h-10 rounded-lg border border-[#e2e8f0] px-4 text-sm font-medium text-[#334155]">
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            className="h-10 rounded-lg bg-[#dc2626] px-5 text-sm font-semibold text-white disabled:opacity-60"
            onClick={() => onConfirm({ reason: reason.trim(), reauth_password: password })}
          >
            {pending ? "Deactivating…" : "Deactivate"}
          </button>
        </div>
      </div>
    </div>
  );
}