"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { fetchPlatformDashboard } from "@/features/super-admin/api/platform-dashboard";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";

function MetricCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className={`${saShell.card} flex min-h-[147px] flex-col justify-between p-4`}>
      <p className="text-[12px] font-medium uppercase tracking-wide text-[#94a3b8]">{label}</p>
      <div>
        <p className="text-[28px] font-bold tracking-tight text-[#0f172a]">{value}</p>
        {sub ? <p className="text-xs text-[#64748b]">{sub}</p> : null}
      </div>
    </div>
  );
}

export function PlatformDashboardScreen() {
  const { data: user } = useCurrentUser();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.dashboard({}),
    queryFn: () => fetchPlatformDashboard(),
  });

  const greetingName = user?.full_name?.split(" ")?.[0] ?? "there";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">
            Good morning, {greetingName}
          </h1>
          <p className="mt-1 text-sm text-[#64748b]">
            Here is how the College ERP platform is performing across tenants, revenue, and
            operations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" type="button" className="h-[38px] border-[#e8ecf2]">
            Export report
          </Button>
          <Link
            href="/tenants"
            className="inline-flex h-[38px] items-center rounded-lg bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8]"
          >
            Register college
          </Link>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#64748b]">Loading platform metrics…</p>
      ) : null}

      {isError ? (
        <DashboardError error={error} onRetry={() => void refetch()} />
      ) : null}

      {data ? (
        <>
          <DashboardMetricGrid data={data} />
          <DashboardAlerts
            alerts={data.critical_alerts}
            activities={data.recent_admin_activities}
          />
        </>
      ) : null}
    </div>
  );
}

function DashboardMetricGrid({
  data,
}: {
  data: Awaited<ReturnType<typeof fetchPlatformDashboard>>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
      <MetricCard label="Total colleges" value={data.tenant_counts.total_registered} />
      <MetricCard label="Active" value={data.tenant_counts.active} />
      <MetricCard label="Onboarding" value={data.tenant_counts.onboarding} />
      <MetricCard label="Provisioning" value={data.tenant_counts.provisioning} />
      <MetricCard label="Suspended" value={data.tenant_counts.suspended} />
      <MetricCard
        label="API health"
        value={data.api_health.overall}
        sub={`${data.api_health.components.length} components`}
      />
    </div>
  );
}

function DashboardError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const message = error instanceof Error ? error.message : "Could not load dashboard.";
  return (
    <div className={`${saShell.card} border-[#fecaca] bg-[#fef2f2] p-4`}>
      <p className="text-sm font-medium text-[#991b1b]">{message}</p>
      <Button type="button" variant="outline" className="mt-3 h-8" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

function DashboardAlerts({
  alerts,
  activities,
}: {
  alerts: Array<{ id: string; title: string; message: string; severity: string }>;
  activities: Array<{ id: string; action: string; created_at: string }>;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={saShell.card}>
        <h2 className="border-b border-[#f1f5f9] px-5 py-3.5 text-sm font-semibold text-[#0f172a]">
          Critical alerts
        </h2>
        <div className="divide-y divide-[#f1f5f9] px-5">
          {alerts.length === 0 ? (
            <p className="py-4 text-sm text-[#64748b]">No critical alerts.</p>
          ) : (
            alerts.slice(0, 6).map((alert) => (
              <article key={alert.id} className="py-3">
                <p className="text-sm font-medium text-[#0f172a]">{alert.title}</p>
                <p className="mt-0.5 text-xs text-[#64748b]">{alert.message}</p>
                <p className="mt-1 text-[11px] uppercase text-[#94a3b8]">{alert.severity}</p>
              </article>
            ))
          )}
        </div>
      </section>
      <section className={saShell.card}>
        <h2 className="border-b border-[#f1f5f9] px-5 py-3.5 text-sm font-semibold text-[#0f172a]">
          Recent platform activity
        </h2>
        <ul className="divide-y divide-[#f1f5f9] px-5">
          {activities.length === 0 ? (
            <li className="py-4 text-sm text-[#64748b]">No recent activity.</li>
          ) : (
            activities.slice(0, 8).map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="text-[#0f172a]">{item.action}</span>
                <time className="shrink-0 text-xs text-[#94a3b8]">
                  {new Date(item.created_at).toLocaleString()}
                </time>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}