"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useCallback, useEffect, useId, useRef } from "react";

import { fetchTenantBillingActivityDetail } from "@/features/super-admin/api/tenant-billing-page";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantBillingActivityRow } from "@/features/super-admin/types/tenant-billing-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function toneToPill(tone: string): "active" | "warning" | "muted" | "error" | "paid" {
  if (tone === "success") return "active";
  if (tone === "error") return "error";
  if (tone === "warning") return "warning";
  if (tone === "paid") return "paid";
  return "muted";
}

export function TenantBillingDetailDialog({
  open,
  tenantId,
  activity,
  onClose,
}: {
  open: boolean;
  tenantId: string;
  activity: TenantBillingActivityRow | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantBillingDetail(tenantId, activity?.activity_id, activity?.activity_type),
    queryFn: () =>
      fetchTenantBillingActivityDetail(tenantId, activity!.activity_id, activity!.activity_type),
    enabled: open && Boolean(activity),
  });

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open, handleKeyDown]);

  if (!open || !activity) return null;

  const statusLabel = data?.status_label ?? activity.status_label;
  const statusTone = data?.status_tone ?? activity.status_tone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/50" aria-label="Close" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(saShell.card, "relative z-10 flex max-h-[min(90vh,720px)] w-full max-w-lg flex-col shadow-xl")}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#f1f5f9] px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-[#0f172a]">
              {data?.headline ?? activity.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748b]">{activity.occurred_at_display}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <DotPill label={statusLabel} tone={toneToPill(statusTone)} />
              <span className="text-sm font-semibold tabular-nums text-[#0f172a]">
                {data?.amount_display ?? activity.amount_display}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-[#64748b] hover:bg-[#f1f5f9]"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {isLoading ? (
            <div className="space-y-3">
              <Shimmer className="h-4 w-full" />
              <Shimmer className="h-4 w-3/4" variant="muted" />
            </div>
          ) : isError ? (
            <div className="text-center text-sm text-[#64748b]">
              Could not load details.
              <Button type="button" variant="outline" className="mt-3 h-9" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : data ? (
            <>
              <DetailSection title="Details" rows={data.fields} />
              {data.timeline.length > 0 ? <DetailSection title="Timeline" rows={data.timeline} /> : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function DetailSection({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <section className="mt-4 first:mt-0">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">{title}</h3>
      <dl className="mt-2 divide-y divide-[#f1f5f9] rounded-lg border border-[#f1f5f9]">
        {rows.map((row) => (
          <div key={row.label} className="flex gap-3 px-3 py-2.5 text-sm">
            <dt className="w-36 shrink-0 text-[#64748b]">{row.label}</dt>
            <dd className="min-w-0 flex-1 break-words text-[#0f172a]">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}