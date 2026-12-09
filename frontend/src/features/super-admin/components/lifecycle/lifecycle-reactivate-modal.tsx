"use client";

import { CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  pending: boolean;
  collegeName: string;
  summary: string | null;
  error: string | null;
  onClose: () => void;
  onConfirm: (payload: { reason: string }) => void;
};

export function LifecycleReactivateModal({
  open,
  pending,
  collegeName,
  summary,
  error,
  onClose,
  onConfirm,
}: Props) {
  const [auditNote, setAuditNote] = useState("");

  useEffect(() => {
    if (open) setAuditNote("");
  }, [open]);

  if (!open) return null;

  const canSubmit = auditNote.trim().length >= 3 && !pending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" disabled={pending} onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative w-full max-w-[440px] rounded-2xl border border-[#e8ecf2] bg-white shadow-xl">
        <div className="flex items-start gap-3 border-b border-[#f1f5f9] px-6 py-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#ecfdf5] text-[#16a34a]">
            <CircleCheck className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#0f172a]">Reactivate {collegeName}?</h2>
              <button type="button" onClick={onClose} disabled={pending} aria-label="Close" className="text-[#64748b]">
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-[#64748b]">
              Users regain access immediately.
              {summary ? ` ${summary}` : ""}
            </p>
          </div>
        </div>
        <div className="space-y-4 px-6 py-5">
          <label className="block text-sm">
            <span className="font-medium text-[#334155]">
              Audit note <span className="text-[#dc2626]">*</span>
            </span>
            <textarea
              className="mt-1.5 min-h-[88px] w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm"
              placeholder="Payment received via NEFT, UTR …"
              value={auditNote}
              onChange={(e) => setAuditNote(e.target.value)}
              disabled={pending}
            />
          </label>
          {error ? <p className="text-sm text-[#dc2626]">{error}</p> : null}
        </div>
        <div className="flex justify-end gap-2 border-t border-[#f1f5f9] px-6 py-4">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="h-10 rounded-lg border border-[#e2e8f0] px-4 text-sm font-medium text-[#334155]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => onConfirm({ reason: auditNote.trim() })}
            className="h-10 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Reactivating…" : "Reactivate tenant"}
          </button>
        </div>
      </div>
    </div>
  );
}