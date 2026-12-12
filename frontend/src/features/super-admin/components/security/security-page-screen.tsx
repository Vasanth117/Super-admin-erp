"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, AlertTriangle, Key, Lock, Monitor, Shield, TrendingUp } from "lucide-react";
import Link from "next/link";

import {
  blockIpFromAlert,
  fetchSecurityPage,
  revokeAdminSession,
  revokeOtherAdminSessions,
  reviewSecurityAlert,
} from "@/features/super-admin/api/security-page";
import { CommanderAvatar, StatusPill } from "@/features/super-admin/components/incidents/incidents-shared";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlatformPageHeader } from "@/features/super-admin/components/shared/platform-page-header";
import { securityPageKey } from "@/features/super-admin/query-keys";
import type { SecurityKpiCard } from "@/features/super-admin/types/platform-security-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const KPI_ICONS: Record<string, typeof Shield> = {
  shield: Shield,
  lock: Lock,
  trend: TrendingUp,
  monitor: Monitor,
  alert: AlertTriangle,
  key: Key,
  activity: Activity,
};

export function SecurityPageScreen() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: securityPageKey(),
    queryFn: fetchSecurityPage,
    meta: { suppressErrorModal: true },
  });

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: securityPageKey() });

  const revokeSession = useMutation({
    mutationFn: revokeAdminSession,
    onSuccess: invalidate,
  });

  const revokeOthers = useMutation({
    mutationFn: revokeOtherAdminSessions,
    onSuccess: invalidate,
  });

  const alertAction = useMutation({
    mutationFn: async ({ eventId, actionKey }: { eventId: string; actionKey: string }) => {
      if (actionKey === "block_ip") await blockIpFromAlert(eventId);
      else await reviewSecurityAlert(eventId);
    },
    onSuccess: invalidate,
  });

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full min-w-0 rounded-xl" />;

  if (isError && !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Security</p>
        <p className="max-w-md text-sm text-[#64748b]">
          {error instanceof Error ? error.message : "Could not load this page."}
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const posture = data!.posture;
  const scorePct = Math.round((posture.score / posture.score_max) * 100);

  return (
    <div className="min-w-0 w-full max-w-none space-y-6">
      <PlatformPageHeader
        title={data?.page_title ?? "Security"}
        subtitle={
          data?.page_subtitle ??
          "Account protection, access rules and suspicious activity across the console and tenants."
        }
        actions={
          <Link
            href={data?.policies_href ?? "/configuration?tab=security"}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-transparent bg-[#2563eb] px-4 text-sm font-medium text-white hover:bg-[#1d4ed8]"
          >
            Security policies
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <section className="flex flex-col items-center justify-center rounded-xl border border-[#e2e8f0] bg-white p-6">
          <h2 className="w-full text-left text-sm font-semibold text-[#0f172a]">Security posture</h2>
          <div className="relative mt-6 size-40">
            <svg viewBox="0 0 120 70" className="size-full" aria-hidden>
              <path
                d="M 10 60 A 50 50 0 0 1 110 60"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 10 60 A 50 50 0 0 1 110 60"
                fill="none"
                stroke="#22c55e"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${(scorePct / 100) * 157} 157`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-2 text-center">
              <p className="text-3xl font-semibold text-[#0f172a]">
                {posture.score}
                <span className="text-lg font-medium text-[#94a3b8]"> / {posture.score_max}</span>
              </p>
            </div>
          </div>
          <p className="mt-2 text-sm text-[#64748b]">
            {posture.recommendations_count} recommendation{posture.recommendations_count === 1 ? "" : "s"}
          </p>
        </section>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(data?.kpis ?? []).map((kpi) => (
            <KpiTile key={kpi.key} kpi={kpi} />
          ))}
        </div>
      </div>

      <section className="rounded-xl border border-[#e2e8f0] bg-white">
        <h2 className="border-b border-[#f1f5f9] px-4 py-3 text-sm font-semibold text-[#0f172a]">Security alerts</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[#fafbfc] text-xs font-medium text-[#64748b]">
              <tr>
                <th className="px-4 py-3">Alert</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {(data?.alerts ?? []).map((row) => (
                <tr key={row.event_id} className="border-t border-[#f8fafc]">
                  <td className="px-4 py-3.5 font-medium text-[#0f172a]">{row.alert_label}</td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.source_label}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill label={row.severity_label} tone={row.severity_tone} />
                  </td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.time_label}</td>
                  <td className="px-4 py-3.5">
                    <StatusPill label={row.status_label} tone={row.status_tone} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {data?.can_manage ? (
                      <button
                        type="button"
                        className="text-sm font-medium text-[#2563eb] hover:text-[#1d4ed8] disabled:opacity-50"
                        disabled={alertAction.isPending}
                        onClick={() =>
                          alertAction.mutate({ eventId: row.event_id, actionKey: row.action_key })
                        }
                      >
                        {row.action_label}
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {!data?.alerts.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748b]">
                    No open security alerts.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-[#e2e8f0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f5f9] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0f172a]">Active admin sessions</h2>
          {data?.can_manage ? (
            <Button
              type="button"
              variant="outline"
              className="h-9 border-[#fecaca] bg-white px-3 text-sm font-medium text-[#dc2626] hover:bg-[#fef2f2]"
              disabled={revokeOthers.isPending}
              onClick={() => revokeOthers.mutate()}
            >
              Sign out all other sessions
            </Button>
          ) : null}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[#fafbfc] text-xs font-medium text-[#64748b]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Device</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">IP</th>
                <th className="px-4 py-3">Signed in</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {(data?.sessions ?? []).map((row) => (
                <tr key={row.session_id} className="border-t border-[#f8fafc]">
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-0.5">
                      <CommanderAvatar
                        initials={row.user_initials}
                        tone={row.avatar_tone}
                        name={row.user_name}
                      />
                      {row.is_current ? (
                        <span className="pl-10 text-xs text-[#94a3b8]">This session</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.device_label}</td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.location_label}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 font-mono text-xs text-[#475569]">
                      {row.ip_label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[#64748b]">{row.signed_in_label}</td>
                  <td className="px-4 py-3.5 text-right">
                    {row.is_current ? (
                      <StatusPill label="Current" tone="info" />
                    ) : row.can_revoke ? (
                      <button
                        type="button"
                        className="text-sm font-medium text-[#334155] hover:text-[#0f172a] disabled:opacity-50"
                        disabled={revokeSession.isPending}
                        onClick={() => revokeSession.mutate(row.session_id)}
                      >
                        Revoke
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
              {!data?.sessions.length ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748b]">
                    No active platform sessions recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function KpiTile({ kpi }: { kpi: SecurityKpiCard }) {
  const Icon = KPI_ICONS[kpi.icon_key] ?? Shield;
  return (
    <div
      id={kpi.key === "mfa" ? "security-kpis" : undefined}
      className="rounded-xl border border-[#e2e8f0] bg-white p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-[#64748b]">{kpi.label}</p>
        <span className="rounded-lg bg-[#eff6ff] p-2 text-[#2563eb]">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-[#0f172a]">{kpi.value}</p>
      {kpi.trend_label ? (
        <p
          className={cn(
            "mt-1 text-xs font-medium",
            kpi.trend_tone === "success"
              ? "text-[#16a34a]"
              : kpi.trend_tone === "danger"
                ? "text-[#dc2626]"
                : "text-[#64748b]",
          )}
        >
          {kpi.trend_label}
        </p>
      ) : null}
    </div>
  );
}