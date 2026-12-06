"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function TenantsArchiveModal({
  collegeName,
  tenantCode,
  onClose,
  onConfirm,
  pending,
  error,
}: {
  collegeName: string;
  tenantCode: string;
  onClose: () => void;
  onConfirm: () => void;
  pending?: boolean;
  error?: unknown;
}) {
  const [typedCode, setTypedCode] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const canArchive =
    acknowledged && typedCode.trim().toLowerCase() === tenantCode.trim().toLowerCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/50" aria-label="Close" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#e8ecf2] bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-[#0f172a]">Archive {collegeName}</h2>
        <p className="mt-2 text-sm text-[#64748b]">
          Archiving makes the tenant read-only and starts a retention period. Permanent deletion is a
          separate approval after retention ends.
        </p>
        <div className="mt-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]">
          <p className="font-semibold">This affects users and data for {tenantCode}</p>
          <p className="mt-1 text-[#b91c1c]">A final backup will be created automatically before archiving.</p>
        </div>
        <div className="mt-4">
          <Label htmlFor="archive-confirm-code" className="text-sm text-[#334155]">
            Type <span className="font-semibold text-[#0f172a]">{tenantCode}</span> to confirm
            <span className="text-[#dc2626]"> *</span>
          </Label>
          <Input
            id="archive-confirm-code"
            className="mt-1.5"
            value={typedCode}
            onChange={(e) => setTypedCode(e.target.value)}
            placeholder={tenantCode}
            autoComplete="off"
          />
        </div>
        <label
          className={cn(
            "mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-[#e2e8f0] p-3",
            acknowledged && "border-[#bfdbfe] bg-[#eff6ff]",
          )}
        >
          <input
            type="checkbox"
            className="mt-0.5 size-4 rounded border-[#cbd5e1]"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
          />
          <span className="text-sm text-[#334155]">I understand users will lose access immediately</span>
        </label>
        {error ? (
          <p className="mt-3 text-sm text-[#dc2626]">
            {error instanceof Error ? error.message : "Archive could not be started"}
          </p>
        ) : null}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            className={cn(
              "border-[#fecaca] text-[#dc2626] hover:bg-[#fef2f2]",
              !canArchive && "pointer-events-none opacity-50",
            )}
            disabled={!canArchive || pending}
            onClick={onConfirm}
          >
            {pending ? "Archiving…" : "Archive tenant"}
          </Button>
        </div>
      </div>
    </div>
  );
}