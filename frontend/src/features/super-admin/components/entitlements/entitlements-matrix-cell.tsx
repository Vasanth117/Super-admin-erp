"use client";

import { Check, Plus, X } from "lucide-react";

import type { EntitlementsMatrixCell } from "@/features/super-admin/types/entitlements-page";
import { cn } from "@/lib/utils";

export function EntitlementsMatrixCellView({ cell }: { cell: EntitlementsMatrixCell }) {
  if (cell.status === "included") {
    return (
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#ecfdf5] text-[#22c55e]" title="Included in plan or active override">
        <Check className="size-4 stroke-[2.5]" aria-hidden />
      </span>
    );
  }
  if (cell.status === "addon") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-[#f5f3ff] px-2.5 py-1 text-[10px] font-semibold text-[#7c3aed]",
        )}
        title="Paid add-on"
      >
        <span className="size-1.5 rounded-full bg-[#7c3aed]" aria-hidden />
        Add-on
      </span>
    );
  }
  if (cell.status === "locked") {
    return (
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#f1f5f9] text-[#94a3b8]" title="Not entitled">
        <X className="size-4" aria-hidden />
      </span>
    );
  }
  return (
    <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#f8fafc] text-[#cbd5e1]" title="Not entitled">
      <X className="size-4" aria-hidden />
    </span>
  );
}

export function EntitlementsLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#64748b]">
      <span className="inline-flex items-center gap-1.5">
        <Check className="size-3.5 text-[#22c55e]" /> Included in plan
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Plus className="size-3.5 text-[#7c3aed]" /> Paid add-on
      </span>
      <span className="inline-flex items-center gap-1.5">
        <X className="size-3.5 text-[#cbd5e1]" /> Not entitled
      </span>
    </div>
  );
}