"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useCallback, useEffect, useId, useRef } from "react";

import {
  fetchTenantAuditLogDetail,
  fetchTenantAuditQueryDetail,
} from "@/features/super-admin/api/tenant-audit-page";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { TenantAuditLogRow, TenantAuditQueryRow } from "@/features/super-admin/types/tenant-audit-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AuditDialogTarget =
  | { kind: "query"; row: TenantAuditQueryRow }
  | { kind: "log"; row: TenantAuditLogRow };

function toneToPill(tone: string): "active" | "warning" | "muted" | "error" | "paid" {
  if (tone === "success") return "active";
  if (tone === "error") return "error";
  if (tone === "warning") return "warning";
  return "muted";
}

export function TenantAuditDetailDialog({
  open,
  tenantId,
  target,
  onClose,
}: {
  open: boolean;
  tenantId: string;
  target: AuditDialogTarget | null;
  onClose: () => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const queryDetail = useQuery({
    queryKey: superAdminQueryKeys.tenantAuditQueryDetail(
      tenantId,
      target?.kind === "query" ? target.row.query_id : undefined,
      target?.kind === "query" ? target.row.source : undefined,
    ),
    queryFn: () => {
      if (target?.kind !== "query") throw new Error("expected query");
      return fetchTenantAuditQueryDetail(tenantId, target.row.query_id, target.row.source);
    },
    enabled: open && target?.kind === "query",
  });

  const logDetail = useQuery({
    queryKey: superAdminQueryKeys.tenantAuditLogDetail(
      tenantId,
      target?.kind === "log" ? target.row.entry_id : undefined,
    ),
    queryFn: () => {
      if (target?.kind !== "log") throw new Error("expected log");
      return fetchTenantAuditLogDetail(tenantId, target.row.entry_id);
    },
    enabled: open && target?.kind === "log",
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

  if (!open || !target) return null;

  const isQuery = target.kind === "query";
  const isLoading = isQuery ? queryDetail.isLoading : logDetail.isLoading;
  const isError = isQuery ? queryDetail.isError : logDetail.isError;
  const refetch = isQuery ? queryDetail.refetch : logDetail.refetch;
  const headline = isQuery
    ? (queryDetail.data?.headline ?? target.row.title)
    : (logDetail.data?.headline ?? target.row.action_label);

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
              {headline}
            </h2>
            {isQuery && queryDetail.data ? (
              <div className="mt-2">
                <DotPill label={queryDetail.data.status_label} tone={toneToPill(queryDetail.data.status_tone)} />
              </div>
            ) : null}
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
            <Shimmer className="h-20 w-full" />
          ) : isError ? (
            <Button type="button" variant="outline" className="h-9" onClick={() => refetch()}>
              Retry
            </Button>
          ) : isQuery && queryDetail.data ? (
            <>
              <p className="whitespace-pre-wrap text-sm text-[#334155]">{queryDetail.data.description}</p>
              <FieldsSection fields={queryDetail.data.fields} />
              {queryDetail.data.recent_comments.length > 0 ? (
                <section className="mt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">Recent replies</h3>
                  <ul className="mt-2 space-y-2 text-sm text-[#334155]">
                    {queryDetail.data.recent_comments.map((c, i) => (
                      <li key={i} className="rounded-lg bg-[#f8fafc] px-3 py-2">
                        {c}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          ) : logDetail.data ? (
            <>
              <FieldsSection fields={logDetail.data.fields} />
              {logDetail.data.metadata_json ? (
                <pre className="mt-4 max-h-48 overflow-auto rounded-lg bg-[#f8fafc] p-3 text-xs text-[#475569]">
                  {logDetail.data.metadata_json}
                </pre>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function FieldsSection({ fields }: { fields: { label: string; value: string }[] }) {
  return (
    <dl className="mt-4 divide-y divide-[#f1f5f9] rounded-lg border border-[#f1f5f9]">
      {fields.map((row) => (
        <div key={row.label} className="flex gap-3 px-3 py-2.5 text-sm">
          <dt className="w-32 shrink-0 text-[#64748b]">{row.label}</dt>
          <dd className="min-w-0 flex-1 break-words text-[#0f172a]">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}