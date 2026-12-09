"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import {
  extendTenantTrial,
  fetchLifecyclePage,
  reactivateTenant,
} from "@/features/super-admin/api/lifecycle-page";
import { LifecycleBoardCardView } from "@/features/super-admin/components/lifecycle/lifecycle-board-card";
import { LifecycleColumnModal } from "@/features/super-admin/components/lifecycle/lifecycle-column-modal";
import { LifecycleExtendTrialModal } from "@/features/super-admin/components/lifecycle/lifecycle-extend-trial-modal";
import { LifecycleReactivateModal } from "@/features/super-admin/components/lifecycle/lifecycle-reactivate-modal";
import {
  LifecycleRulesPanel,
  LifecycleTransitionsPanel,
} from "@/features/super-admin/components/lifecycle/lifecycle-bottom-panels";
import { LifecycleRulesModal } from "@/features/super-admin/components/lifecycle/lifecycle-rules-modal";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type { LifecycleBoardCard, LifecycleBoardColumn } from "@/features/super-admin/types/lifecycle-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLUMN_DOT: Record<string, string> = {
  trial: "bg-[#f59e0b]",
  active: "bg-[#22c55e]",
  grace: "bg-[#eab308]",
  suspended: "bg-[#ef4444]",
  archived: "bg-[#94a3b8]",
};

export function LifecycleListScreen() {
  const queryClient = useQueryClient();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [extendCard, setExtendCard] = useState<LifecycleBoardCard | null>(null);
  const [reactivateCard, setReactivateCard] = useState<LifecycleBoardCard | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [columnModal, setColumnModal] = useState<LifecycleBoardColumn | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.lifecyclePage(),
    queryFn: fetchLifecyclePage,
  });

  const extendMutation = useMutation({
    mutationFn: (payload: { tenantId: string; extend_days: number; reason: string }) =>
      extendTenantTrial(payload.tenantId, {
        extend_days: payload.extend_days,
        reason: payload.reason,
      }),
    onSuccess: async () => {
      setExtendCard(null);
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "lifecycle-page"] });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "lifecycle-column"] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : "Could not extend trial");
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (payload: { tenantId: string; reason: string }) =>
      reactivateTenant(payload.tenantId, {
        reason: payload.reason,
        confirmation: { acknowledged: true },
      }),
    onSuccess: async () => {
      setReactivateCard(null);
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "lifecycle-page"] });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "lifecycle-column"] });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : "Could not reactivate tenant");
    },
  });

  if (isLoading && !data) {
    return (
      <div className="space-y-5">
        <Shimmer className="h-10 w-64" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Shimmer key={i} className="h-[108px] w-full rounded-xl" />
          ))}
        </div>
        <Shimmer className="h-[420px] w-full rounded-xl" />
      </div>
    );
  }

  const page = data;

  return (
    <div className="min-w-0 space-y-5">
      <LifecycleColumnModal
        open={Boolean(columnModal)}
        columnKey={columnModal?.key ?? null}
        label={columnModal?.label ?? ""}
        dotTone={columnModal?.dot_tone ?? ""}
        onClose={() => setColumnModal(null)}
        onExtend={(card) => {
          setColumnModal(null);
          setExtendCard(card);
        }}
        onReactivate={(card) => {
          setColumnModal(null);
          setReactivateCard(card);
        }}
      />

      <LifecycleRulesModal open={rulesOpen} rules={page?.rules ?? []} onClose={() => setRulesOpen(false)} />

      <LifecycleExtendTrialModal
        open={Boolean(extendCard)}
        pending={extendMutation.isPending}
        collegeName={extendCard?.college_name ?? ""}
        trialEndsAtDisplay={extendCard?.trial_ends_at_display ?? null}
        trialEndsAtIso={extendCard?.trial_ends_at_iso ?? null}
        dayOptions={page?.controls.trial_extension_day_options ?? [10]}
        maxExtensionDays={page?.controls.trial_extension_max_days ?? 15}
        error={extendCard ? actionError : null}
        onClose={() => {
          if (extendMutation.isPending) return;
          setExtendCard(null);
          setActionError(null);
        }}
        onConfirm={(payload) => {
          if (!extendCard) return;
          setActionError(null);
          extendMutation.mutate({ tenantId: extendCard.tenant_id, ...payload });
        }}
      />

      <LifecycleReactivateModal
        open={Boolean(reactivateCard)}
        pending={reactivateMutation.isPending}
        collegeName={reactivateCard?.college_name ?? ""}
        summary={reactivateCard?.reactivate_summary ?? null}
        error={reactivateCard ? actionError : null}
        onClose={() => {
          if (reactivateMutation.isPending) return;
          setReactivateCard(null);
          setActionError(null);
        }}
        onConfirm={({ reason }) => {
          if (!reactivateCard) return;
          setActionError(null);
          reactivateMutation.mutate({ tenantId: reactivateCard.tenant_id, reason });
        }}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Tenant lifecycle</h1>
          <p className="mt-1 text-sm text-[#64748b]">Where every tenant sits in its lifecycle, and what needs action next.</p>
        </div>
        <button
          type="button"
          onClick={() => setRulesOpen(true)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          Lifecycle rules
        </button>
      </div>

      {isFetching && data ? (
        <p className="text-xs text-[#94a3b8]">Refreshing…</p>
      ) : null}

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load lifecycle board."}
          <Button type="button" variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      {page?.kpis?.length ? (
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-5">
          {page.kpis.map((kpi) => (
            <PlatformKpiCard key={kpi.key} kpi={kpi} />
          ))}
        </div>
      ) : null}

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[1100px] gap-4">
          {page?.columns.map((column) => {
            const total = column.total_count ?? column.cards.length;
            const showViewAll = total > 1;
            return (
            <section key={column.key} className="flex w-[220px] shrink-0 flex-col gap-3">
              <header className="flex flex-wrap items-center gap-x-2 gap-y-1 px-0.5">
                <span className={cn("size-2 rounded-full", COLUMN_DOT[column.dot_tone] ?? "bg-[#94a3b8]")} aria-hidden />
                <h2 className="text-sm font-semibold text-[#0f172a]">{column.label}</h2>
                <span className="text-xs text-[#94a3b8]">{total}</span>
                {showViewAll ? (
                  <button
                    type="button"
                    onClick={() => setColumnModal(column)}
                    className="ml-auto text-xs font-semibold text-[#2563eb] hover:underline"
                  >
                    View all
                  </button>
                ) : null}
              </header>
              <div className="flex flex-col gap-3">
                {column.cards.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#e2e8f0] px-3 py-8 text-center text-xs text-[#94a3b8]">
                    No colleges in this stage
                  </p>
                ) : (
                  column.cards.map((card) => (
                    <LifecycleBoardCardView
                      key={card.tenant_id}
                      card={card}
                      onExtend={setExtendCard}
                      onReactivate={setReactivateCard}
                    />
                  ))
                )}
              </div>
            </section>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <LifecycleRulesPanel rules={page?.rules ?? []} />
        <LifecycleTransitionsPanel transitions={page?.recent_transitions ?? []} />
      </div>
    </div>
  );
}