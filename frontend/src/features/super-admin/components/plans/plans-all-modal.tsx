"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";

import { fetchPlansPage } from "@/features/super-admin/api/plans-page";
import { PlansPlanCardView } from "@/features/super-admin/components/plans/plans-plan-card";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";

type Props = {
  open: boolean;
  billing: "annual" | "monthly";
  total: number;
  onClose: () => void;
};

export function PlansAllModal({ open, billing, total, onClose }: Props) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: superAdminQueryKeys.plansPage(billing, 0),
    queryFn: () => fetchPlansPage(billing, 0),
    enabled: open,
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/45" onClick={onClose} aria-label="Close" />
      <div className="relative flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#e8ecf2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#f1f5f9] px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">All subscription plans</h2>
            <p className="text-sm text-[#64748b]">
              {total} plans · {billing === "annual" ? "Annual" : "Monthly"} pricing
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="size-5 text-[#64748b]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {isLoading ? <Shimmer className="h-48 w-full rounded-xl" /> : null}
          {isError ? (
            <p className="text-sm text-[#dc2626]">{error instanceof Error ? error.message : "Could not load plans"}</p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data?.plans.map((plan) => (
              <PlansPlanCardView key={plan.plan_id} plan={plan} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}