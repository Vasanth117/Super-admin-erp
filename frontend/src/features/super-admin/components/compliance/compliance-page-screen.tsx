"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, Info, RefreshCw } from "lucide-react";
import { useState } from "react";

import { createCompliancePolicy, fetchCompliancePage, sendComplianceReminder } from "@/features/super-admin/api/compliance-page";
import { ComplianceNewPolicyModal } from "@/features/super-admin/components/compliance/compliance-new-policy-modal";
import { CommanderAvatar, StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import { CompliancePageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { helpdeskPrimaryButtonClass } from "@/features/super-admin/components/helpdesk/helpdesk-ui";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { compliancePageKey } from "@/features/super-admin/query-keys";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COLLEGE_BG: Record<string, string> = {
  emerald: "bg-[#d1fae5] text-[#047857]",
  teal: "bg-[#ccfbf1] text-[#0f766e]",
  violet: "bg-[#ede9fe] text-[#6d28d9]",
  blue: "bg-[#dbeafe] text-[#1d4ed8]",
  amber: "bg-[#fef3c7] text-[#b45309]",
  rose: "bg-[#ffe4e6] text-[#be123c]",
};

function AcceptanceCell({ row }: { row: import("@/features/super-admin/types/platform-compliance-page").CompliancePolicyRow }) {
  if (row.acceptance_label === "—") {
    return <span className="text-[#94a3b8]">—</span>;
  }
  if (row.acceptance_label === "Staff only") {
    return <span className="text-sm text-[#64748b]">Staff only</span>;
  }
  if (row.acceptance_progress_pct != null && row.accepted_count != null && row.required_count != null) {
    const pct = row.acceptance_progress_pct;
    const barColor = pct >= 95 ? "bg-[#22c55e]" : "bg-[#2563eb]";
    return (
      <div className="min-w-[120px]">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
          <div className={cn("h-full rounded-full", barColor)} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-xs text-[#64748b]">
          {row.accepted_count}/{row.required_count}
        </p>
      </div>
    );
  }
  return <span className="text-[#94a3b8]">—</span>;
}

function ControlIcon({ iconKey }: { iconKey: string }) {
  if (iconKey === "check") return <Check className="size-4 text-[#16a34a]" />;
  if (iconKey === "sync") return <RefreshCw className="size-4 text-[#2563eb]" />;
  return <AlertTriangle className="size-4 text-[#ea580c]" />;
}

export function CompliancePageScreen() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: compliancePageKey(),
    queryFn: fetchCompliancePage,
    meta: { suppressErrorModal: true },
  });

  const createMutation = useMutation({
    mutationFn: createCompliancePolicy,
    onSuccess: async (page) => {
      await queryClient.setQueryData(compliancePageKey(), page);
      setModalOpen(false);
    },
  });

  const remindMutation = useMutation({
    mutationFn: sendComplianceReminder,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: compliancePageKey() }),
  });

  if (isLoading && !data) return <CompliancePageSkeleton />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Policies & compliance</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 w-full max-w-none space-y-5">
      {modalOpen ? (
        <ComplianceNewPolicyModal
          pending={createMutation.isPending}
          onClose={() => setModalOpen(false)}
          onSubmit={(body) => createMutation.mutate(body)}
        />
      ) : null}

      <PlatformPageHeader
        variant="onboarding"
        title={data?.page_title ?? "Policies & compliance"}
        subtitle={data?.page_subtitle}
        actions={
          data?.can_manage ? (
            <Button type="button" className={helpdeskPrimaryButtonClass} onClick={() => setModalOpen(true)}>
              New policy
            </Button>
          ) : null
        }
      />

      <div className="flex gap-3 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
        <Info className="size-5 shrink-0 text-[#2563eb]" aria-hidden />
        <div className="text-sm">
          <p className="font-semibold text-[#1d4ed8]">{data?.banner.title}</p>
          <p className="mt-1 text-[#334155]">{data?.banner.body}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
            <tr>
              {(data?.policy_table_headers ?? []).map((header) => (
                <th key={header} className="px-4 py-3">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data?.policy_rows ?? []).map((row) => (
              <tr key={row.policy_id} className="border-b border-[#f8fafc] hover:bg-[#fafbfc]">
                <td className="px-4 py-3.5 font-medium text-[#0f172a]">{row.title}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-[#2563eb]">{row.version_label}</td>
                <td className="px-4 py-3.5">
                  <CommanderAvatar initials={row.owner_initials} tone={row.owner_tone} name={row.owner_name} />
                </td>
                <td className="px-4 py-3.5 text-[#64748b]">{row.last_reviewed_label}</td>
                <td className="px-4 py-3.5">
                  <AcceptanceCell row={row} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill label={row.status_label} tone={row.status_tone} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[#e2e8f0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#0f172a]">{data?.pending_section_title}</h2>
          <ul className="mt-4 divide-y divide-[#f1f5f9]">
            {(data?.pending_rows ?? []).map((row) => (
              <li key={row.pending_id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  className={cn(
                    "inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-semibold",
                    COLLEGE_BG[row.college_tone] ?? COLLEGE_BG.blue,
                  )}
                >
                  {row.college_initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#0f172a]">{row.college_name}</p>
                  <p className="text-xs text-[#94a3b8]">{row.sent_label}</p>
                </div>
                {row.can_remind ? (
                  <button
                    type="button"
                    className="text-xs font-medium text-[#64748b] hover:text-[#2563eb] disabled:opacity-50"
                    disabled={remindMutation.isPending}
                    onClick={() => remindMutation.mutate(row.pending_id)}
                  >
                    Reminder
                  </button>
                ) : null}
                <StatusPill label={row.status_label} tone={row.status_tone} />
              </li>
            ))}
            {!data?.pending_rows.length ? (
              <li className="py-6 text-center text-sm text-[#64748b]">No pending acceptances.</li>
            ) : null}
          </ul>
        </section>

        <section className="rounded-xl border border-[#e2e8f0] bg-white p-5">
          <h2 className="text-sm font-semibold text-[#0f172a]">{data?.control_section_title}</h2>
          <ul className="mt-4 space-y-4">
            {(data?.control_rows ?? []).map((row) => (
              <li key={row.control_id} className="flex gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f8fafc]">
                  <ControlIcon iconKey={row.icon_key} />
                </span>
                <div>
                  <p className="text-sm font-medium text-[#0f172a]">{row.title}</p>
                  <p className="text-xs text-[#94a3b8]">{row.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}