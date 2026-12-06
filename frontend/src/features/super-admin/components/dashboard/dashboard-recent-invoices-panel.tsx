"use client";

import { DashboardPanel } from "@/features/super-admin/components/dashboard/dashboard-panel-header";
import {
  avatarColorForKey,
  DotPill,
} from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import type { DashboardInvoiceRow } from "@/features/super-admin/types/platform-dashboard-page";

function invoiceSubtitle(row: DashboardInvoiceRow): string {
  if (row.subtitle) return row.subtitle;
  const plan = row.plan_display ?? row.plan_label ?? "Plan";
  return `${plan} · ${row.total_display}`;
}

function invoiceDate(row: DashboardInvoiceRow): string {
  if (row.short_date) return row.short_date;
  if (row.issued_at) {
    return new Date(row.issued_at).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });
  }
  return "—";
}

export function DashboardRecentInvoicesPanel({
  rows = [],
}: {
  rows?: DashboardInvoiceRow[] | null;
}) {
  const items = rows ?? [];

  return (
    <DashboardPanel title="Recent subscription purchases" actionHref="/billing" actionLabel="Billing">
      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">No invoices yet.</p>
      ) : (
        <ul className="divide-y divide-[#f8fafc]">
          {items.map((row) => {
            const initials =
              row.avatar_initials || row.tenant_name.slice(0, 2).toUpperCase() || "??";
            const bg = avatarColorForKey(row.tenant_id);
            const statusLabel = row.status_label ?? row.status;
            const statusTone = row.status_tone ?? "muted";
            return (
              <li key={row.invoice_id} className="flex items-center gap-3 px-5 py-3">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold text-white"
                  style={{ backgroundColor: bg }}
                >
                  {initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#0f172a]">{row.tenant_name}</p>
                  <p className="mt-0.5 truncate text-xs text-[#94a3b8]">{invoiceSubtitle(row)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-xs text-[#94a3b8]">{invoiceDate(row)}</span>
                  <DotPill label={statusLabel} tone={statusTone} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}