"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchPlansPage } from "@/features/super-admin/api/plans-page";
import { PlanVersionsScreen } from "@/features/super-admin/components/plans/plan-versions-screen";
import { CompactPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";

export function PlansVersionsHubScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramPlan = searchParams.get("plan") ?? "";

  const { data: plansPage, isLoading } = useQuery({
    queryKey: superAdminQueryKeys.plansPage("annual", 0),
    queryFn: () => fetchPlansPage("annual", 0),
  });

  const planOptions = useMemo(
    () => (plansPage?.plans ?? []).map((p) => ({ code: p.code, name: p.name })),
    [plansPage?.plans],
  );

  const defaultCode =
    planOptions.find((p) => p.code.toLowerCase() === "professional")?.code ?? planOptions[0]?.code ?? "";

  const [planCode, setPlanCode] = useState(paramPlan || defaultCode);

  useEffect(() => {
    if (paramPlan && planOptions.some((p) => p.code === paramPlan)) {
      setPlanCode(paramPlan);
      return;
    }
    if (!planCode && defaultCode) {
      setPlanCode(defaultCode);
    }
  }, [paramPlan, planOptions, planCode, defaultCode]);

  if (isLoading && !plansPage) {
    return <CompactPageSkeleton ariaLabel="Loading plan versions hub" withHeader blocks={2} />;
  }

  return (
    <div className="min-w-0 space-y-5">
      <Link href="/plans" className="text-sm font-medium text-[#2563eb] hover:underline">
        ← Subscription plans
      </Link>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-6">
        <div className="min-w-0">
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Plan version history</h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Each publish creates a new version. Subscribers stay on their version until renewal.
          </p>
        </div>
        {planOptions.length > 0 ? (
          <div className="flex shrink-0 items-center gap-3 lg:pt-1">
            <label htmlFor="plan-version-select" className="text-sm font-medium text-[#334155]">
              Plan
            </label>
            <select
              id="plan-version-select"
              className="h-10 min-w-[220px] rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm outline-none ring-[#2563eb]/20 focus:ring-2"
              value={planCode}
              onChange={(e) => {
                const code = e.target.value;
                setPlanCode(code);
                router.replace(`/plans/versions?plan=${encodeURIComponent(code)}`, { scroll: false });
              }}
            >
              {planOptions.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
      {planCode ? (
        <PlanVersionsScreen planCode={planCode} embedded />
      ) : (
        <p className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4 text-sm text-[#64748b]">
          No plans available. Create a plan first.
        </p>
      )}
    </div>
  );
}