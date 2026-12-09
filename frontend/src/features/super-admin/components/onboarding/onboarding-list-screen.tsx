"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useState } from "react";

import { fetchOnboardingPage } from "@/features/super-admin/api/onboarding-page";
import { deleteRegistrationDraft } from "@/features/super-admin/api/registration-wizard";
import {
  avatarColorForKey,
  CollegeCell,
  DotPill,
} from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { OnboardingDeleteDraftModal } from "@/features/super-admin/components/onboarding/onboarding-delete-draft-modal";
import { OnboardingPageSkeleton } from "@/features/super-admin/components/onboarding/onboarding-page-skeleton";
import { PlatformKpiCard } from "@/features/super-admin/components/shared/platform-kpi-card";
import { StorageUsageBar } from "@/features/super-admin/components/tenants/storage-usage-bar";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function OwnerCell({ userId, name, initials }: { userId: string | null; name: string | null; initials: string | null }) {
  if (!name) {
    return <span className="text-[#94a3b8]">Unassigned</span>;
  }
  const bg = avatarColorForKey(userId ?? name);
  return (
    <p className="flex min-w-0 items-center gap-2">
      <span
        className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
        style={{ backgroundColor: bg }}
      >
        {initials ?? name.slice(0, 2).toUpperCase()}
      </span>
      <span className="truncate font-medium text-[#334155]">{name}</span>
    </p>
  );
}

type DraftDeleteTarget = {
  draftId: string;
  collegeName: string;
  collegeCode: string;
};

export function OnboardingListScreen() {
  const queryClient = useQueryClient();
  const [draftToDelete, setDraftToDelete] = useState<DraftDeleteTarget | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deleteDraftMutation = useMutation({
    mutationFn: (draftId: string) => deleteRegistrationDraft(draftId),
    onSuccess: async () => {
      setDraftToDelete(null);
      setDeleteError(null);
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.onboardingPage() });
    },
    onError: (err) => {
      setDeleteError(err instanceof Error ? err.message : "Could not remove draft.");
    },
  });

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.onboardingPage(),
    queryFn: () => fetchOnboardingPage(),
  });

  const showSkeleton = isLoading || (isFetching && !data);
  if (showSkeleton && !data) {
    return <OnboardingPageSkeleton />;
  }

  const page = data;
  const inProgress = page?.in_progress_count ?? 0;

  return (
    <div className="min-w-0 space-y-5">
      <OnboardingDeleteDraftModal
        open={Boolean(draftToDelete)}
        pending={deleteDraftMutation.isPending}
        collegeName={draftToDelete?.collegeName ?? ""}
        collegeCode={draftToDelete?.collegeCode ?? ""}
        error={deleteError}
        onClose={() => {
          if (deleteDraftMutation.isPending) return;
          setDraftToDelete(null);
          setDeleteError(null);
        }}
        onConfirm={() => {
          if (!draftToDelete) return;
          setDeleteError(null);
          deleteDraftMutation.mutate(draftToDelete.draftId);
        }}
      />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-[-0.02em] text-[#0f172a] sm:text-2xl lg:text-[26px]">
              Onboarding
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
              <span className="size-1.5 rounded-full bg-[#a855f7]" aria-hidden />
              {inProgress.toLocaleString()} in progress
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-[#64748b]">
            Track every college from signed contract to go-live.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
          <Link
            href="/onboarding/register"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8] sm:h-[38px] sm:w-auto"
          >
            Register College
          </Link>
          <Link
            href="/onboarding/register?new=1"
            className="text-center text-xs font-medium text-[#64748b] underline-offset-2 hover:text-[#2563eb] hover:underline"
          >
            Start another college (new draft)
          </Link>
        </div>
      </div>

      {page?.kpis?.length ? (
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
          {page.kpis.map((kpi) => (
            <PlatformKpiCard key={kpi.key} kpi={kpi} />
          ))}
        </div>
      ) : null}

      {isError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load onboarding."}
          <Button type="button" variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      ) : null}

      <div className={cn(saShell.card, "overflow-hidden")}>
        <div className="border-b border-[#f1f5f9] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Active onboardings &amp; saved drafts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs font-medium text-[#64748b]">
              <tr>
                {["College", "Plan", "Current step", "Progress", "Owner", "Target go-live", "Status", ""].map(
                  (header, index) => (
                    <th key={header || `col-${index}`} className="px-5 py-3">
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              {(page?.rows ?? []).length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-[#64748b]">
                    No colleges are currently onboarding. Saved registration drafts and active onboardings will appear
                    here until go-live.
                  </td>
                </tr>
              ) : (
                page?.rows.map((row) => {
                  const draftId = row.registration_draft_id;
                  const isDraft = Boolean(draftId) || row.row_type === "registration_draft";
                  const rowKey = draftId ?? row.tenant_id;
                  const step = row.wizard_current_step ?? 1;
                  const collegeHref = isDraft && draftId
                    ? `/onboarding/register/${encodeURIComponent(draftId)}?step=${step}`
                    : isDraft
                      ? "/onboarding/register"
                      : `/tenants/${row.tenant_id}?tab=overview`;

                  return (
                  <tr key={rowKey} className="hover:bg-[#fafbfc]">
                    <td className="px-5 py-3.5 align-middle">
                      <CollegeCell
                        tenantId={row.tenant_id || row.registration_draft_id || rowKey}
                        name={row.college_name}
                        subtitle={isDraft ? `${row.college_code} · Saved draft` : row.college_code}
                        initials={row.avatar_initials}
                        href={collegeHref}
                      />
                    </td>
                    <td className="px-5 py-3.5 align-middle">
                      {row.plan_label && row.plan_label !== "—" ? (
                        <DotPill label={row.plan_label} tone={row.plan_tone} variant="plan" />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5 align-middle text-[#334155]">{row.current_step_label}</td>
                    <td className="px-5 py-3.5 align-middle">
                      <StorageUsageBar percent={row.progress_percent} />
                    </td>
                    <td className="px-5 py-3.5 align-middle">
                      <OwnerCell
                        userId={row.owner_user_id}
                        name={row.owner_name}
                        initials={row.owner_initials}
                      />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 align-middle text-[#334155]">
                      {row.target_go_live_display ?? "—"}
                    </td>
                    <td className="px-5 py-3.5 align-middle">
                      <DotPill label={row.status_label} tone={row.status_tone} />
                    </td>
                    <td className="px-5 py-3.5 align-middle text-right">
                      {isDraft && draftId ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                            aria-label={`Remove draft for ${row.college_name}`}
                            onClick={() => {
                              setDeleteError(null);
                              setDraftToDelete({
                                draftId,
                                collegeName: row.college_name,
                                collegeCode: row.college_code,
                              });
                            }}
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                          <Link
                            href={collegeHref}
                            className="inline-flex h-8 items-center justify-center rounded-lg border border-[#2563eb] bg-[#eff6ff] px-3 text-xs font-semibold text-[#2563eb] hover:bg-[#dbeafe]"
                          >
                            Continue
                          </Link>
                        </div>
                      ) : isDraft ? (
                        <Link
                          href={collegeHref}
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-[#2563eb] bg-[#eff6ff] px-3 text-xs font-semibold text-[#2563eb] hover:bg-[#dbeafe]"
                        >
                          Continue
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}