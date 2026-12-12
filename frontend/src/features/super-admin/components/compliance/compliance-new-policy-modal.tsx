"use client";

import { useState } from "react";

import { helpdeskFieldClass, helpdeskOutlineButtonClass, helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { Button } from "@/components/ui/button";

export function ComplianceNewPolicyModal({
  onClose,
  onSubmit,
  pending,
}: {
  onClose: () => void;
  onSubmit: (body: { title: string; version_label: string }) => void;
  pending: boolean;
}) {
  const [title, setTitle] = useState("");
  const [version, setVersion] = useState("v1.0");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/50" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-xl">
        <h2 className="text-lg font-semibold text-[#0f172a]">New policy</h2>
        <p className="mt-1 text-sm text-[#64748b]">Draft starts in In review until legal publishes.</p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#64748b]">Policy title</label>
            <input className={helpdeskFieldClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#64748b]">Version</label>
            <input className={helpdeskFieldClass} value={version} onChange={(e) => setVersion(e.target.value)} />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" className={helpdeskOutlineButtonClass} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className={helpdeskPrimaryButtonClass}
            disabled={pending || title.trim().length < 3}
            onClick={() => onSubmit({ title: title.trim(), version_label: version.trim() || "v1.0" })}
          >
            Create draft
          </Button>
        </div>
      </div>
    </div>
  );
}