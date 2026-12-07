"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";

import { fetchRegistrationCompletePage } from "@/features/super-admin/api/registration-wizard";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function RegisterCompleteScreen({ tenantId }: { tenantId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: superAdminQueryKeys.registrationComplete(tenantId),
    queryFn: () => fetchRegistrationCompletePage(tenantId),
  });

  if (isLoading || !data) {
    return <p className="text-sm text-[#64748b]">Loading…</p>;
  }

  const url = data.tenant_url ? `https://${data.tenant_url}` : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-6">
      <div className={cn(saShell.card, "px-6 py-10 text-center")}>
        <CheckCircle2 className="mx-auto size-12 text-[#2563eb]" strokeWidth={1.75} />
        <h1 className="mt-4 text-2xl font-bold text-[#0f172a]">{data.college_name} is ready</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[#64748b]">
          Tenant provisioned successfully.
          {data.admin_email
            ? ` A welcome email was sent to ${data.admin_email} with a one-time setup link.`
            : " The college administrator will receive setup instructions by email."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {url ? (
            <Button type="button" variant="outline" onClick={() => void navigator.clipboard.writeText(url)}>
              Copy tenant URL
            </Button>
          ) : null}
          <Link href={`/tenants/${encodeURIComponent(tenantId)}`}>
            <Button type="button" variant="outline">
              View college
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button type="button" className="bg-[#2563eb] hover:bg-[#1d4ed8]">
              Go to dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className={cn(saShell.card, "grid gap-4 px-6 py-5 sm:grid-cols-4")}>
        <Stat label="Tenant URL" value={data.tenant_url ?? "—"} />
        <div>
          <p className="text-xs text-[#64748b]">Environment</p>
          <div className="mt-1">
            <DotPill label={data.environment_label} tone="provisioning" />
          </div>
        </div>
        <Stat label="Modules" value={`${data.modules_enabled_count} enabled`} />
        <Stat label="Admin" value={data.admin_name ?? "—"} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[#64748b]">{label}</p>
      <p className="mt-1 text-sm font-semibold text-[#0f172a]">{value}</p>
    </div>
  );
}