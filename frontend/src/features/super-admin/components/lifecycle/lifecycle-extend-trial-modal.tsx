"use client";

import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Props = {
  open: boolean;
  pending: boolean;
  collegeName: string;
  trialEndsAtDisplay: string | null;
  trialEndsAtIso: string | null;
  dayOptions: number[];
  maxExtensionDays: number;
  error: string | null;
  onClose: () => void;
  onConfirm: (payload: { extend_days: number; reason: string }) => void;
};

export function LifecycleExtendTrialModal({
  open,
  pending,
  collegeName,
  trialEndsAtDisplay,
  trialEndsAtIso,
  dayOptions,
  maxExtensionDays,
  error,
  onClose,
  onConfirm,
}: Props) {
  const [extendDays, setExtendDays] = useState<number>(dayOptions[0] ?? 10);
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (open) {
      setExtendDays(dayOptions[0] ?? 10);
      setReason("");
    }
  }, [open, dayOptions]);

  const newEndDisplay = useMemo(() => {
    if (!trialEndsAtIso || !extendDays) return "—";
    const base = new Date(trialEndsAtIso);
    if (Number.isNaN(base.getTime())) return "—";
    base.setUTCDate(base.getUTCDate() + extendDays);
    return base.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }, [extendDays, trialEndsAtIso]);

  if (!open) return null;

  const canSubmit = reason.trim().length >= 3 && extendDays > 0 && !pending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" disabled={pending} onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[420px] rounded-2xl border border-[#e8ecf2] bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f1f5f9] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">Extend trial for {collegeName}</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              Trial ends {trialEndsAtDisplay ?? "—"}. A trial can be extended once by up to{" "}
              {maxExtensionDays} days.
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={pending} aria-label="Close" className="text-[#64748b]">
            <X className="size-5" />
          </button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <label className="block text-sm">
            <span className="font-medium text-[#334155]">
              Extend by <span className="text-[#dc2626]">*</span>
            </span>
            <select
              className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] px-3 text-sm"
              value={extendDays}
              onChange={(e) => setExtendDays(Number(e.target.value))}
              disabled={pending}
            >
              {dayOptions.map((d) => (
                <option key={d} value={d}>
                  {d} days
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium text-[#334155]">New end date</span>
            <input
              readOnly
              className="mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 text-sm text-[#334155]"
              value={newEndDisplay}
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-[#334155]">
              Reason <span className="text-[#dc2626]">*</span>
            </span>
            <textarea
              className="mt-1.5 min-h-[88px] w-full rounded-lg border border-[#e2e8f0] px-3 py-2 text-sm"
              placeholder="Awaiting board approval for purchase order"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
            onClick={() => onConfirm({ extend_days: extendDays, reason: reason.trim() })}
            className="h-10 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Extending…" : "Extend trial"}
          </button>
        </div>
      </div>
    </div>
  );
}