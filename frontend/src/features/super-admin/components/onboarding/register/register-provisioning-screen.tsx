"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Circle, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import {
  fetchRegistrationProvisioningPage,
  retryRegistrationProvisioning,
} from "@/features/super-admin/api/registration-wizard";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function StepIcon({ status }: { status: string }) {
  if (status === "completed") return <Check className="size-4 text-[#16a34a]" strokeWidth={2.5} />;
  if (status === "running") return <Loader2 className="size-4 animate-spin text-[#2563eb]" />;
  if (status === "failed") return <X className="size-4 text-[#dc2626]" />;
  return <Circle className="size-4 text-[#cbd5e1]" />;
}

export function RegisterProvisioningScreen({ tenantId }: { tenantId: string }) {
  const router = useRouter();
  const { data, refetch, isError, error } = useQuery({
    queryKey: superAdminQueryKeys.registrationProvisioning(tenantId),
    queryFn: () => fetchRegistrationProvisioningPage(tenantId),
    refetchInterval: (q) => (q.state.data?.overall_status === "succeeded" ? false : 3000),
  });

  const retryMutation = useMutation({
    mutationFn: () => retryRegistrationProvisioning(tenantId),
    onSuccess: () => void refetch(),
  });

  useEffect(() => {
    if (data?.overall_status === "succeeded") {
      router.replace(`/onboarding/complete/${encodeURIComponent(tenantId)}`);
    }
  }, [data?.overall_status, router, tenantId]);

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-bold text-[#0f172a]">Provisioning {data?.college_name ?? "college"}</h1>
        {data ? (
          <span className="rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-medium text-[#64748b]">
            Job {data.job_display_id}
          </span>
        ) : null}
        {data ? <DotPill label={data.status_label} tone={data.status_tone} /> : null}
      </div>
      <p className="text-sm text-[#64748b]">You can leave this page — we will notify you when the tenant is ready.</p>

      {data?.error_banner ? (
        <div className="flex flex-col gap-3 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-[#991b1b]">{data.error_banner}</p>
            <p className="mt-1 text-sm text-[#b91c1c]">Completed steps are kept; retry resumes from the failed step.</p>
          </div>
          {data.can_retry ? (
            <Button type="button" className="bg-[#2563eb]" onClick={() => retryMutation.mutate()} disabled={retryMutation.isPending}>
              Retry from failed step
            </Button>
          ) : null}
        </div>
      ) : null}

      {isError ? (
        <p className="text-sm text-[#991b1b]">{error instanceof Error ? error.message : "Could not load provisioning status."}</p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className={cn(saShell.card, "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#64748b]">
            <span>
              Overall progress: {data?.steps_completed_count ?? 0} of {data?.steps_total ?? 8} steps
            </span>
            {data?.elapsed_display ? <span>Elapsed {data.elapsed_display}</span> : null}
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e2e8f0]">
            <div className="h-full rounded-full bg-[#2563eb]" style={{ width: `${data?.progress_percent ?? 0}%` }} />
          </div>
          <ul className="mt-6 divide-y divide-[#f1f5f9]">
            {(data?.steps ?? []).map((step) => (
              <li key={step.key} className="flex items-start justify-between gap-3 py-3.5">
                <div className="flex gap-3">
                  <StepIcon status={step.status} />
                  <div>
                    <p className="font-medium text-[#0f172a]">{step.label}</p>
                    {step.detail ? <p className="text-xs text-[#94a3b8]">{step.detail}</p> : null}
                    {step.error_code ? <p className="text-xs text-[#dc2626]">{step.error_code}</p> : null}
                  </div>
                </div>
                {step.duration_display ? (
                  <span className="text-xs text-[#94a3b8]">{step.duration_display}</span>
                ) : step.status === "running" ? (
                  <span className="text-xs text-[#2563eb]">running</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <div className={cn(saShell.card, "p-4")}>
          <h2 className="text-sm font-semibold text-[#0f172a]">Live log</h2>
          <pre className="mt-3 max-h-[420px] overflow-auto rounded-lg bg-[#0f172a] p-3 font-mono text-[11px] leading-relaxed text-[#e2e8f0]">
            {(data?.log_lines ?? []).map((line) => (
              <div key={`${line.at_display}-${line.message}`}>
                {line.at_display} {line.message}
              </div>
            ))}
          </pre>
        </div>
      </div>

      <Link href="/onboarding" className="text-sm font-medium text-[#2563eb] hover:underline">
        Back to onboarding pipeline
      </Link>
    </div>
  );
}
