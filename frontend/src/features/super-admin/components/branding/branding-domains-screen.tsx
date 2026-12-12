"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, MoreHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  checkDomainDns,
  createCustomDomain,
  fetchCustomDomainsPage,
} from "@/features/super-admin/api/branding-page";
import { BrandingAddDomainModal } from "@/features/super-admin/components/branding/branding-add-domain-modal";
import { CollegeCell, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { BrandingDomainsPageSkeleton } from "@/features/super-admin/components/shared/platform-page-skeletons";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { platformBrandingDomainsKey } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import type { CustomDomainRow, DnsTone, SslTone } from "@/features/super-admin/types/platform-branding-page";
import { cn } from "@/lib/utils";

function dnsToneMap(tone: DnsTone): string {
  if (tone === "verified") return "active";
  if (tone === "failed") return "overdue";
  return "warning";
}

function sslToneMap(tone: SslTone): string {
  if (tone === "active") return "active";
  if (tone === "expiring") return "warning";
  return "draft";
}

export function BrandingDomainsScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const selectedId = searchParams.get("domain_id") ?? undefined;
  const [addOpen, setAddOpen] = useState(false);
  const [feedback, setFeedback] = useState({ open: false, title: "", message: "" });

  const { data, isLoading } = useQuery({
    queryKey: platformBrandingDomainsKey(selectedId),
    queryFn: () => fetchCustomDomainsPage(selectedId),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["super-admin", "branding-domains"] });
  };

  const checkMutation = useMutation({
    mutationFn: checkDomainDns,
    onSuccess: () => invalidate(),
  });

  const createMutation = useMutation({
    mutationFn: createCustomDomain,
    onSuccess: (result) => {
      setAddOpen(false);
      invalidate();
      router.push(`/branding?domain_id=${encodeURIComponent(result.domain_id)}`);
      setFeedback({ open: true, title: "Domain added", message: result.message });
    },
  });

  function selectRow(row: CustomDomainRow) {
    router.push(`/branding?domain_id=${encodeURIComponent(row.domain_id)}`);
  }

  if (isLoading && !data) return <BrandingDomainsPageSkeleton />;

  const panel = data?.selected_verification;

  return (
    <div className={cn("rounded-xl border bg-white", saShell.cardBorder)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] px-8 py-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0f172a]">Custom domains</h1>
          <p className="mt-1 text-sm text-[#64748b]">White-label hostnames and DNS verification</p>
        </div>
        {data?.can_add_domain ? (
          <button
            type="button"
            className="rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white"
            onClick={() => setAddOpen(true)}
          >
            Add domain
          </button>
        ) : null}
      </div>

      <div className="overflow-x-auto px-8 py-6">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#e2e8f0] text-xs font-medium text-[#64748b]">
              <th className="pb-3 pr-3 font-medium">Domain</th>
              <th className="pb-3 pr-3 font-medium">College</th>
              <th className="pb-3 pr-3 font-medium">DNS</th>
              <th className="pb-3 pr-3 font-medium">SSL</th>
              <th className="pb-3 pr-3 font-medium">Expires</th>
              <th className="pb-3 w-10" />
            </tr>
          </thead>
          <tbody>
            {(data?.rows ?? []).map((row) => (
              <tr
                key={row.domain_id}
                className={cn(
                  "cursor-pointer border-b border-[#f1f5f9] hover:bg-[#f8fafc]",
                  selectedId === row.domain_id && "bg-[#eff6ff]/60",
                )}
                onClick={() => selectRow(row)}
              >
                <td className="py-3 pr-3">
                  <span className="rounded bg-[#f1f5f9] px-2 py-1 font-mono text-xs text-[#334155]">
                    {row.domain}
                  </span>
                </td>
                <td className="py-3 pr-3" onClick={(e) => e.stopPropagation()}>
                  <CollegeCell
                    tenantId={row.tenant_id}
                    name={row.college_name}
                    initials={row.college_initials}
                    href={`/branding/${row.tenant_id}`}
                  />
                </td>
                <td className="py-3 pr-3">
                  <DotPill label={row.dns_label} tone={dnsToneMap(row.dns_tone)} />
                </td>
                <td className="py-3 pr-3">
                  <DotPill label={row.ssl_label} tone={sslToneMap(row.ssl_tone)} />
                </td>
                <td className="py-3 pr-3 text-[#334155]">{row.expires_display}</td>
                <td className="py-3 text-[#94a3b8]">
                  <MoreHorizontal className="size-4" aria-hidden />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {panel ? (
        <div className="mx-8 mb-8 rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="text-base font-semibold text-[#0f172a]">{panel.title}</h2>
          <p className="mt-1 text-sm text-[#64748b]">{panel.subtitle}</p>
          <table className="mt-5 w-full text-sm">
            <thead>
              <tr className="border-b border-[#e2e8f0] text-xs text-[#64748b]">
                <th className="pb-2 text-left font-medium">Type</th>
                <th className="pb-2 text-left font-medium">Host</th>
                <th className="pb-2 text-left font-medium">Value</th>
                <th className="pb-2 text-left font-medium">TTL</th>
              </tr>
            </thead>
            <tbody>
              {panel.records.map((rec) => (
                <tr key={`${rec.record_type}-${rec.host}`} className="border-b border-[#f1f5f9]">
                  <td className="py-3 text-[#334155]">{rec.record_type}</td>
                  <td className="py-3 font-mono text-[#334155]">{rec.host}</td>
                  <td className="py-3">
                    <span className="rounded bg-[#f1f5f9] px-2 py-1 font-mono text-xs">{rec.value}</span>
                  </td>
                  <td className="py-3 text-[#334155]">{rec.ttl}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-4 py-3">
            <AlertTriangle className="size-[18px] shrink-0 text-[#d97706]" aria-hidden />
            <p className="flex-1 text-sm text-[#92400e]">{panel.alert_message}</p>
            {panel.can_check_now ? (
              <button
                type="button"
                className="rounded-lg border border-[#e2e8f0] bg-white px-4 py-2 text-sm font-medium text-[#334155]"
                disabled={checkMutation.isPending}
                onClick={() => checkMutation.mutate(panel.domain_id)}
              >
                Check now
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <BrandingAddDomainModal
        open={addOpen}
        tenants={data?.tenant_options ?? []}
        onClose={() => setAddOpen(false)}
        submitting={createMutation.isPending}
        onSubmit={(payload) => createMutation.mutate(payload)}
      />

      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone="success"
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
    </div>
  );
}