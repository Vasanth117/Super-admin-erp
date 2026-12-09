"use client";

import { Check, X } from "lucide-react";

import type { PlansComparisonCell } from "@/features/super-admin/types/plans-page";
import { cn } from "@/lib/utils";

export function PlansComparisonCellView({ cell }: { cell: PlansComparisonCell }) {
  if (cell.kind === "check") {
    return <Check className="mx-auto size-4 text-[#22c55e]" aria-label="Included" />;
  }
  if (cell.kind === "cross") {
    return <X className="mx-auto size-4 text-[#cbd5e1]" aria-label="Not included" />;
  }
  if (cell.kind === "addon") {
    return (
      <span className="inline-flex rounded-full bg-[#f5f3ff] px-2 py-0.5 text-[11px] font-medium text-[#7c3aed]">
        {cell.text ?? "Add-on"}
      </span>
    );
  }
  return <span className="text-xs text-[#334155]">{cell.text ?? "—"}</span>;
}

export function planColumnLabel(code: string): string {
  return code.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}