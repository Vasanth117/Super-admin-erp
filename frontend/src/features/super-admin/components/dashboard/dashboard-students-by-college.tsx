"use client";

import type { StudentCountByCollegeRow } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export function DashboardStudentsByCollege({
  rows = [],
}: {
  rows?: StudentCountByCollegeRow[] | null;
}) {
  const items = rows ?? [];
  const max = items[0]?.student_count ?? 1;

  return (
    <div className={cn(saShell.card, "h-full")}>
      <div className="border-b border-[#f1f5f9] px-5 py-3.5">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Student count across colleges</h2>
        <p className="mt-0.5 text-xs text-[#64748b]">Top 8 tenants by enrolled students</p>
      </div>
      <ul className="divide-y divide-[#f8fafc] px-5 py-2">
        {items.length === 0 ? (
          <li className="py-8 text-center text-sm text-[#64748b]">No student records yet.</li>
        ) : (
          items.map((row) => {
            const width = Math.round((row.student_count / max) * 100);
            return (
              <li key={row.tenant_id} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1 truncate text-sm text-[#334155]">
                  {row.tenant_name}
                </span>
                <span className="h-2 w-20 shrink-0 overflow-hidden rounded-full bg-[#f1f5f9]">
                  <span
                    className="block h-full rounded-full bg-[#2563eb]"
                    style={{ width: `${width}%` }}
                  />
                </span>
                <span className="w-[4.5rem] shrink-0 text-right text-sm font-semibold tabular-nums text-[#0f172a]">
                  {row.student_count.toLocaleString()}
                </span>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}