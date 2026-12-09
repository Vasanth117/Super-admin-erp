"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

import { fetchCrmColumnPage } from "@/features/super-admin/api/crm-page";
import { CrmLeadBoardCardView } from "@/features/super-admin/components/crm/crm-lead-board-card";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type { CrmBoardColumn, CrmPageFiltersQuery } from "@/features/super-admin/types/crm-page";
import { cn } from "@/lib/utils";

const DOT: Record<string, string> = {
  new: "bg-[#2563eb]",
  qualified: "bg-[#3b82f6]",
  demo: "bg-[#a855f7]",
  proposal: "bg-[#f59e0b]",
  negotiation: "bg-[#ea580c]",
};

type Props = {
  open: boolean;
  column: CrmBoardColumn | null;
  filters: CrmPageFiltersQuery;
  onClose: () => void;
};

export function CrmColumnModal({ open, column, filters, onClose }: Props) {
  const key = column?.key ?? "new";
  const { data, isLoading, isError, error } = useQuery({
    queryKey: superAdminQueryKeys.crmColumn(key, filters),
    queryFn: () => fetchCrmColumnPage(key, filters),
    enabled: open && Boolean(column),
  });

  if (!open || !column) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" onClick={onClose} aria-label="Close" />
      <div className="relative flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <span className={cn("size-2.5 rounded-full", DOT[column.dot_tone] ?? "bg-[#94a3b8]")} />
            <h2 className="font-semibold text-[#0f172a]">{column.label}</h2>
            <span className="text-sm text-[#94a3b8]">({data?.total ?? column.total_count})</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"><X className="size-5 text-[#64748b]" /></button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {isLoading ? <Shimmer className="h-24 w-full rounded-xl" /> : null}
          {isError ? <p className="text-sm text-[#dc2626]">{error instanceof Error ? error.message : "Failed to load"}</p> : null}
          {data?.cards.map((card) => <CrmLeadBoardCardView key={card.lead_id} card={card} />)}
        </div>
      </div>
    </div>
  );
}