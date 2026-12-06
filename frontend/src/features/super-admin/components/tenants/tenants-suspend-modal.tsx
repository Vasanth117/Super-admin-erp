"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function TenantsSuspendModal({
  collegeName,
  reason,
  note,
  onReasonChange,
  onNoteChange,
  onClose,
  onConfirm,
  pending,
  error,
}: {
  collegeName: string;
  reason: string;
  note: string;
  onReasonChange: (v: string) => void;
  onNoteChange: (v: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  pending: boolean;
  error: unknown;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/50" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-xl border border-[#e8ecf2] bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-[#0f172a]">Suspend {collegeName}?</h2>
        <p className="mt-2 text-sm text-[#64748b]">
          Users will be signed out and blocked until the tenant is reactivated. Data is retained.
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <Label htmlFor="suspend-reason" className="text-sm text-[#334155]">
              Reason
            </Label>
            <Input
              id="suspend-reason"
              className="mt-1.5"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Payment overdue"
            />
          </div>
          <div>
            <Label htmlFor="suspend-note" className="text-sm text-[#334155]">
              Note for audit log
            </Label>
            <Textarea
              id="suspend-note"
              className="mt-1.5"
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="Explain why this tenant is being suspended"
              rows={3}
            />
          </div>
        </div>
        {error ? (
          <p className="mt-2 text-sm text-[#dc2626]">
            {error instanceof Error ? error.message : "Suspend failed"}
          </p>
        ) : null}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className="bg-[#dc2626] hover:bg-[#b91c1c]"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Suspending…" : "Suspend tenant"}
          </Button>
        </div>
      </div>
    </div>
  );
}