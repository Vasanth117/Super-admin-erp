"use client";

import Link from "next/link";

import { CollegeCell, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import type { ContractsRenewalListRow } from "@/features/super-admin/types/contracts-page";

export function ContractsListView({ rows }: { rows: ContractsRenewalListRow[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#e8ecf2]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
            <tr>
              {["College", "Contract", "Renews", "Value", "Status"].map((h) => (
                <th key={h} className="px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {rows.map((row) => (
              <tr key={row.contract_id} className="hover:bg-[#fafbfc]">
                <td className="px-4 py-3">
                  <CollegeCell
                    tenantId={row.tenant_id ?? row.contract_id}
                    name={row.college_name}
                    initials={row.college_initials}
                    href={row.tenant_id ? `/tenants/${encodeURIComponent(row.tenant_id)}` : undefined}
                  />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/contracts/${encodeURIComponent(row.contract_id)}`}
                    className="font-mono text-xs font-medium text-[#2563eb] hover:underline"
                  >
                    {row.contract_number}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[#64748b]">{row.renews_display}</td>
                <td className="px-4 py-3 font-medium tabular-nums text-[#334155]">{row.value_display}</td>
                <td className="px-4 py-3">
                  <DotPill
                    label={row.status_label}
                    tone={row.status_tone === "danger" ? "overdue" : "draft"}
                  />
                </td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-sm text-[#64748b]">
                  No renewals scheduled for this month.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}