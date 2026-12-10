"use client";

import Link from "next/link";

import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { avatarColorForKey } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import type { ContractsAtRiskRow } from "@/features/super-admin/types/contracts-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function riskPillTone(row: ContractsAtRiskRow): string {
  if (row.status_tone === "overdue") return "overdue";
  return "draft";
}

export function ContractsAtRiskPanel({ rows }: { rows: ContractsAtRiskRow[] }) {
  return (
    <div className={cn(saShell.card, "flex flex-col p-5")}>
      <h2 className="text-sm font-semibold text-[#0f172a]">At-risk renewals</h2>
      <ul className="mt-4 divide-y divide-[#f1f5f9]">
        {rows.map((row) => (
          <li key={row.contract_id}>
            <Link
              href={`/contracts/${encodeURIComponent(row.contract_id)}`}
              className="flex flex-wrap items-center gap-3 py-3.5 first:pt-0 hover:bg-[#fafbfc] -mx-2 px-2 rounded-lg"
            >
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: avatarColorForKey(row.tenant_id ?? row.contract_id) }}
              >
                {row.college_initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#0f172a]">{row.college_name}</p>
                <p className="truncate text-xs text-[#64748b]">{row.subtitle}</p>
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums text-[#334155]">{row.value_display}</span>
              <DotPill label={row.status_label} tone={riskPillTone(row)} />
            </Link>
          </li>
        ))}
        {!rows.length ? (
          <li className="py-8 text-center text-sm text-[#64748b]">No at-risk renewals right now.</li>
        ) : null}
      </ul>
    </div>
  );
}