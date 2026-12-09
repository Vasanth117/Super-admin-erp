"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { fetchPlanVersionsPage } from "@/features/super-admin/api/plans-page";
import { avatarColorForKey, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = { planCode: string; embedded?: boolean };

export function PlanVersionsScreen({ planCode, embedded }: Props) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.planVersionsPage(planCode),
    queryFn: () => fetchPlanVersionsPage(planCode),
  });

  if (isLoading && !data) return <Shimmer className="h-[400px] w-full rounded-xl" />;

  const rows = data?.rows ?? [];

  return (
    <div className="min-w-0 space-y-5">
      {!embedded ? (
        <>
          <Link href={`/plans/${encodeURIComponent(planCode)}`} className="text-sm font-medium text-[#2563eb] hover:underline">
            ← Edit plan
          </Link>
          <h1 className="text-2xl font-bold text-[#0f172a]">
            {data?.plan_name ?? planCode} · version history
          </h1>
        </>
      ) : (
        <h2 className="text-lg font-semibold text-[#0f172a]">{data?.plan_name ?? planCode}</h2>
      )}

      {isError ? (
        <p className="text-sm text-[#dc2626]">
          {error instanceof Error ? error.message : "Failed to load versions"}
          <Button variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      <div className={cn(saShell.card, "overflow-x-auto")}>
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
            <tr>
              {["Version", "Published", "By", "Annual price", "Changes", "Subscribers", "Status"].map((h) => (
                <th key={h} className="px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#64748b]">
                  No published versions yet. Publish the plan from the edit screen to create v2 and later entries here.
                </td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.version}>
                <td className="px-4 py-3">
                  <span className="rounded bg-[#f1f5f9] px-2 py-0.5 text-xs font-semibold">{row.version_label}</span>
                </td>
                <td className="px-4 py-3 text-[#64748b]">{row.published_at_display}</td>
                <td className="px-4 py-3">
                  {row.author_name ? (
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="flex size-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                        style={{ backgroundColor: avatarColorForKey(row.author_name) }}
                      >
                        {row.author_initials}
                      </span>
                      {row.author_name}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3 font-medium">{row.annual_price_display}</td>
                <td className="max-w-xs px-4 py-3 text-[#64748b]">{row.change_summary}</td>
                <td className="px-4 py-3">{row.subscriber_count}</td>
                <td className="px-4 py-3">
                  <DotPill label={row.status === "current" ? "Current" : "Retired"} tone={row.status === "current" ? "issued" : "muted"} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}