"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  fetchContractDetailPage,
  patchContractAutoRenew,
  startContractRenewal,
} from "@/features/super-admin/api/contracts-page";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { ContractDetailKv, ContractHistoryItem } from "@/features/super-admin/types/contracts-page";
import { cn } from "@/lib/utils";

const DOT_CLASS: Record<string, string> = {
  success: "bg-[#22c55e]",
  info: "bg-[#38bdf8]",
  primary: "bg-[#2563eb]",
  muted: "bg-[#cbd5e1]",
};

export function ContractDetailScreen({ contractId }: { contractId: string }) {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState({
    open: false,
    title: "",
    message: "",
    tone: "success" as "success" | "error",
  });

  const { data, isLoading } = useQuery({
    queryKey: superAdminQueryKeys.contractDetailPage(contractId),
    queryFn: () => fetchContractDetailPage(contractId),
  });

  const autoRenewMutation = useMutation({
    mutationFn: (enabled: boolean) => patchContractAutoRenew(contractId, enabled),
    onSuccess: async (result) => {
      setFeedback({ open: true, title: "Auto-renew updated", message: result.message, tone: "success" });
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.contractDetailPage(contractId) });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "contracts-page"] });
    },
  });

  const renewalMutation = useMutation({
    mutationFn: () => startContractRenewal(contractId),
    onSuccess: (result) => {
      setFeedback({ open: true, title: "Renewal started", message: result.message, tone: "success" });
      void queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.contractDetailPage(contractId) });
    },
  });

  if (isLoading && !data) return <Shimmer className="h-[560px] w-full rounded-xl" />;
  if (!data) return null;

  const title = `${data.contract_number} · ${data.college_name}`;

  return (
    <div className="min-w-0 space-y-6">
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-2">
          <Link href="/contracts" className="inline-flex items-center gap-1.5 text-sm text-[#64748b] hover:text-[#334155]">
            <ArrowLeft className="size-4" />
            Contracts
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] font-bold tracking-tight text-[#0f172a]">{title}</h1>
            <DotPill label={data.status_label} tone={data.status_tone === "success" ? "paid" : "muted"} />
            {data.renews_badge_label ? (
              <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
                {data.renews_badge_label}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!data.can_download_pdf}
            className="inline-flex h-10 items-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc] disabled:opacity-50"
            onClick={() =>
              setFeedback({
                open: true,
                title: "Download",
                message: "Contract PDF packaging is not uploaded yet. Use Documents below when files are available.",
                tone: "success",
              })
            }
          >
            Download PDF
          </button>
          <button
            type="button"
            disabled={!data.can_add_amendment}
            className="inline-flex h-10 items-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc] disabled:opacity-50"
            onClick={() =>
              setFeedback({
                open: true,
                title: "Amendments",
                message: "Upload amendment PDFs under contract documents in a future release. For now, note changes in CRM.",
                tone: "success",
              })
            }
          >
            Add amendment
          </button>
          <button
            type="button"
            disabled={!data.can_start_renewal || renewalMutation.isPending}
            onClick={() => renewalMutation.mutate()}
            className="inline-flex h-10 items-center rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            Start renewal
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_368px]">
        <div className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">Contract terms</h2>
          <TermsGrid
            kv={data.terms}
            contractId={contractId}
            canToggle={data.can_toggle_auto_renew}
            pending={autoRenewMutation.isPending}
            onToggle={(on) => autoRenewMutation.mutate(on)}
          />
          <div className="my-5 h-px bg-[#f1f5f9]" />
          <h3 className="text-xs font-medium text-[#64748b]">Documents</h3>
          <ul className="mt-2 space-y-2">
            {data.documents.map((doc) => (
              <li key={doc.document_id}>
                {doc.download_url ? (
                  <a
                    href={doc.download_url}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#2563eb] hover:underline"
                  >
                    <FileText className="size-4" aria-hidden />
                    {doc.file_name}
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 text-sm text-[#334155]">
                    <FileText className="size-4 text-[#64748b]" aria-hidden />
                    {doc.file_name}
                  </span>
                )}
              </li>
            ))}
            {!data.documents.length ? (
              <li className="text-sm text-[#64748b]">No documents attached yet.</li>
            ) : null}
          </ul>
        </div>

        <div className={cn(saShell.card, "p-5")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">Contract history</h2>
          <ul className="mt-4 space-y-0">
            {data.history.map((item, index) => (
              <HistoryRow key={item.event_id} item={item} isLast={index === data.history.length - 1} />
            ))}
            {!data.history.length ? (
              <li className="py-6 text-sm text-[#64748b]">No history recorded yet.</li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
}

function TermsGrid({
  kv,
  contractId,
  canToggle,
  pending,
  onToggle,
}: {
  kv: ContractDetailKv[];
  contractId: string;
  canToggle: boolean;
  pending: boolean;
  onToggle: (enabled: boolean) => void;
}) {
  return (
    <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {kv.map((row) => (
        <div key={`${contractId}-${row.key}`}>
          <p className="text-xs text-[#64748b]">{row.label}</p>
          {row.kind === "toggle" ? (
            <button
              type="button"
              disabled={!canToggle || pending}
              role="switch"
              aria-checked={Boolean(row.toggle_on)}
              onClick={() => onToggle(!row.toggle_on)}
              className={cn(
                "relative mt-1 inline-flex h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50",
                row.toggle_on ? "bg-[#2563eb]" : "bg-[#cbd5e1]",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform",
                  row.toggle_on ? "translate-x-[18px]" : "translate-x-0.5",
                )}
              />
            </button>
          ) : (
            <p className="mt-0.5 text-sm font-medium text-[#0f172a]">{row.display_value}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function HistoryRow({ item, isLast }: { item: ContractHistoryItem; isLast: boolean }) {
  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <span className={cn("mt-1 size-2.5 rounded-full", DOT_CLASS[item.dot_tone] ?? DOT_CLASS.primary)} />
        {!isLast ? <span className="mt-1 w-px flex-1 bg-[#e2e8f0] min-h-[40px]" /> : null}
      </div>
      <div className="min-w-0 flex-1 pb-5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-[#0f172a]">{item.title}</p>
          <span className="shrink-0 text-xs text-[#94a3b8]">{item.occurred_display}</span>
        </div>
        {item.subtitle ? <p className="mt-0.5 text-sm text-[#64748b]">{item.subtitle}</p> : null}
      </div>
    </li>
  );
}
