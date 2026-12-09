"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

import { fetchLifecycleColumnPage } from "@/features/super-admin/api/lifecycle-page";
import { LifecycleBoardCardView } from "@/features/super-admin/components/lifecycle/lifecycle-board-card";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type { LifecycleBoardCard, LifecycleColumnKey } from "@/features/super-admin/types/lifecycle-page";
import { cn } from "@/lib/utils";

const COLUMN_DOT: Record<string, string> = {
  trial: "bg-[#f59e0b]",
  active: "bg-[#22c55e]",
  grace: "bg-[#eab308]",
  grace_period: "bg-[#eab308]",
  suspended: "bg-[#ef4444]",
  archived: "bg-[#94a3b8]",
};

type Props = {
  open: boolean;
  columnKey: LifecycleColumnKey | null;
  label: string;
  dotTone: string;
  onClose: () => void;
  onExtend: (card: LifecycleBoardCard) => void;
  onReactivate: (card: LifecycleBoardCard) => void;
};

export function LifecycleColumnModal({
  open,
  columnKey,
  label,
  dotTone,
  onClose,
  onExtend,
  onReactivate,
}: Props) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.lifecycleColumn(columnKey ?? "", 100, 0),
    queryFn: () => fetchLifecycleColumnPage(columnKey!, { limit: 100, offset: 0 }),
    enabled: open && Boolean(columnKey),
  });

  if (!open || !columnKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[min(720px,90vh)] w-full max-w-[520px] flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#f1f5f9] px-5 py-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className={cn("size-2.5 shrink-0 rounded-full", COLUMN_DOT[dotTone] ?? COLUMN_DOT[columnKey])} />
            <h2 className="truncate text-lg font-semibold text-[#0f172a]">{label}</h2>
            <span className="text-sm text-[#94a3b8]">({data?.total ?? "…"})</span>
          </div>
          <button type="button" onClick={onClose} className="text-[#64748b]" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Shimmer key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          ) : null}
          {isError ? (
            <p className="text-sm text-[#dc2626]">
              {error instanceof Error ? error.message : "Could not load colleges."}
              <button type="button" className="mt-2 block text-[#2563eb] underline" onClick={() => void refetch()}>
                Retry
              </button>
            </p>
          ) : null}
          {!isLoading && !isError && (data?.cards.length ?? 0) === 0 ? (
            <p className="py-12 text-center text-sm text-[#94a3b8]">No colleges in this stage.</p>
          ) : null}
          <div className="flex flex-col gap-3">
            {data?.cards.map((card) => (
              <LifecycleBoardCardView
                key={card.tenant_id}
                card={card}
                compact
                onExtend={onExtend}
                onReactivate={onReactivate}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}