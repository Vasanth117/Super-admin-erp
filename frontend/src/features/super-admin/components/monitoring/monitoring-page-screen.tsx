"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  Cpu,
  Database,
  ExternalLink,
  Inbox,
  Layers,
  Search,
  Server,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchMonitoringPage } from "@/features/super-admin/api/monitoring-page";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { monitoringPageKey } from "@/features/super-admin/query-keys";
import type {
  MonitoringKpiCard,
  MonitoringOverviewPage,
  MonitoringServiceRow,
  MonitoringTenantPerformanceRow,
} from "@/features/super-admin/types/platform-monitoring-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const KPI_ICONS: Record<string, typeof Activity> = {
  activity: Activity,
  zap: Zap,
  alert: AlertTriangle,
  users: Users,
};

const SERVICE_ICONS: Record<string, typeof Server> = {
  server: Server,
  database: Database,
  layers: Layers,
  inbox: Inbox,
  cpu: Cpu,
};

const DEFAULT_TABS = [
  { tab_key: "overview", label: "Overview" },
  { tab_key: "tenants", label: "Tenant performance" },
] as const;

const AVATAR_BG: Record<string, string> = {
  pink: "bg-[#fce7f3] text-[#be185d]",
  violet: "bg-[#ede9fe] text-[#6d28d9]",
  blue: "bg-[#dbeafe] text-[#1d4ed8]",
  amber: "bg-[#fef3c7] text-[#b45309]",
  slate: "bg-[#f1f5f9] text-[#475569]",
  rose: "bg-[#ffe4e6] text-[#be123c]",
};

export function MonitoringPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "overview";
  const region = searchParams.get("region") ?? "all";
  const plan = searchParams.get("plan") ?? "all";
  const qFromUrl = searchParams.get("q") ?? "";
  const [searchDraft, setSearchDraft] = useState(qFromUrl);

  useEffect(() => {
    setSearchDraft(qFromUrl);
  }, [qFromUrl, tab]);

  const filters = useMemo(
    () => ({ tab, q: tab === "tenants" ? qFromUrl : "", region, plan }),
    [tab, qFromUrl, region, plan],
  );

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: monitoringPageKey(filters),
    queryFn: () =>
      fetchMonitoringPage({
        tab,
        q: tab === "tenants" ? qFromUrl || undefined : undefined,
        region: tab === "tenants" ? region : undefined,
        plan: tab === "tenants" ? plan : undefined,
      }),
    meta: { suppressErrorModal: true },
    staleTime: 25_000,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => {
      if (query.state.status === "error") return false;
      if (tab !== "overview") return false;
      return 60_000;
    },
    retry: (failureCount, error) => {
      const status = (error as Error & { status?: number }).status;
      if (status === 0 || status === 503) return failureCount < 2;
      return failureCount < 1;
    },
  });

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.push(`/monitoring?${params.toString()}`);
  }

  function setFilter(key: "region" | "plan", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "tenants");
    params.set(key, value);
    router.push(`/monitoring?${params.toString()}`);
  }

  function commitTenantSearch() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "tenants");
    const trimmed = searchDraft.trim();
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    router.push(`/monitoring?${params.toString()}`);
  }

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full min-w-0 rounded-xl" />;

  if (isError && !data) {
    const message =
      error instanceof Error
        ? error.message
        : "Monitoring data could not be loaded.";
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">Monitoring</p>
        <p className="max-w-md text-sm text-[#64748b]">{message}</p>
        <p className="max-w-md text-xs text-[#94a3b8]">
          In a second terminal, run{" "}
          <code className="rounded bg-[#f1f5f9] px-1.5 py-0.5 font-mono text-[11px] text-[#475569]">
            backend/scripts/run-api-dev.ps1
          </code>{" "}
          and confirm{" "}
          <a
            className="text-[#2563eb] underline-offset-2 hover:underline"
            href="http://127.0.0.1:8002/health"
            target="_blank"
            rel="noopener noreferrer"
          >
            /health
          </a>{" "}
          returns OK, then retry.
        </p>
        <Button type="button" variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          Try again
        </Button>
      </div>
    );
  }

  const activeTab = data?.active_tab ?? tab;
  const overview = data?.overview;
  const tenants = data?.tenant_performance;
  const tabs = data?.tabs?.length ? data.tabs : [...DEFAULT_TABS];

  return (
    <div className="relative min-w-0 w-full max-w-none space-y-6">
      {isFetching && data ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 animate-pulse bg-[#2563eb]" aria-hidden />
      ) : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {activeTab === "overview" && overview ? (
            <OverviewHeader overview={overview} />
          ) : (
            <>
              <h1 className="text-[28px] font-semibold leading-9 tracking-tight text-[#0f172a]">
                {tenants?.page_title ?? "Tenant performance"}
              </h1>
              <p className="mt-1.5 max-w-[706px] text-sm text-[#64748b]">
                {tenants?.page_subtitle ??
                  "Request volume, latency, and health for active colleges over the last 24 hours."}
              </p>
            </>
          )}
        </div>
        {activeTab === "overview" && overview ? (
          <OverviewActions overview={overview} />
        ) : null}
      </div>

      <div className="flex w-full flex-wrap gap-1 border-b border-[#e2e8f0]">
        {tabs.map((item) => {
          const active = item.tab_key === activeTab;
          return (
            <button
              key={item.tab_key}
              type="button"
              onClick={() => setTab(item.tab_key)}
              className={cn(
                "mb-[-1px] border-b-2 px-3 py-2.5 text-[13px] transition-colors",
                active
                  ? "border-[#2563eb] font-semibold text-[#2563eb]"
                  : "border-transparent font-medium text-[#64748b] hover:text-[#334155]",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && overview ? <OverviewBody overview={overview} /> : null}

      {activeTab === "tenants" && tenants ? (
        <TenantPerformanceBody
          tenants={tenants}
          searchDraft={searchDraft}
          region={region}
          plan={plan}
          onSearchDraftChange={setSearchDraft}
          onCommitSearch={commitTenantSearch}
          onRegionChange={(v) => setFilter("region", v)}
          onPlanChange={(v) => setFilter("plan", v)}
        />
      ) : activeTab === "tenants" && isFetching ? (
        <Shimmer className="h-[320px] w-full min-w-0 rounded-xl" />
      ) : null}
    </div>
  );
}

function OverviewHeader({ overview }: { overview: MonitoringOverviewPage }) {
  const pill =
    overview.overall_status_tone === "success"
      ? { wrap: "bg-[#ecfdf5] text-[#15803d]", dot: "bg-[#22c55e]" }
      : overview.overall_status_tone === "warning"
        ? { wrap: "bg-[#fff7ed] text-[#c2410c]", dot: "bg-[#f97316]" }
        : { wrap: "bg-[#fef2f2] text-[#b91c1c]", dot: "bg-[#ef4444]" };
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-[28px] font-semibold leading-9 tracking-tight text-[#0f172a]">
          {overview.page_title}
        </h1>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
            pill.wrap,
          )}
        >
          <span className={cn("size-2 rounded-full", pill.dot)} />
          {overview.overall_status_label}
        </span>
      </div>
      <p className="mt-1.5 max-w-[640px] text-sm text-[#64748b]">{overview.page_subtitle}</p>
    </>
  );
}

function OverviewActions({ overview }: { overview: MonitoringOverviewPage }) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="text-sm font-medium text-[#2563eb]">{overview.time_range_label}</span>
      {overview.grafana_url ? (
        <a
          href={overview.grafana_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
        >
          Open Grafana
          <ExternalLink className="ml-1.5 size-3.5" />
        </a>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="h-10 border-[#e2e8f0] text-[#94a3b8]"
          disabled
          title="Set PLATFORM_GRAFANA_URL in the API environment"
        >
          Open Grafana
        </Button>
      )}
    </div>
  );
}

function OverviewBody({ overview }: { overview: MonitoringOverviewPage }) {
  return (
  <div className="space-y-6">
    {overview.incident_banner ? (
      <div className="flex flex-col gap-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#d97706]" />
          <div>
            <p className="text-sm font-semibold text-[#92400e]">{overview.incident_banner.title}</p>
            <p className="mt-0.5 text-sm text-[#a16207]">{overview.incident_banner.message}</p>
          </div>
        </div>
        <Link
          href={overview.incident_banner.view_href}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#fcd34d] bg-white px-3 text-sm font-medium text-[#92400e] hover:bg-[#fef3c7]"
        >
          View incident
        </Link>
      </div>
    ) : null}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {overview.kpis.map((kpi) => (
        <KpiCard key={kpi.key} card={kpi} />
      ))}
    </div>

    <div className="grid gap-4 lg:grid-cols-3">
      <div className="lg:col-span-1">
        {overview.latency_chart.has_data ? (
          <LineChartCard block={overview.latency_chart} color="#2563eb" maxHint={250} />
        ) : (
          <ChartEmpty title={overview.latency_chart.title} subtitle={overview.latency_chart.subtitle ?? ""} />
        )}
      </div>
      <div className="lg:col-span-1">
        {overview.resource_chart.has_data ? (
          <DualLineChartCard block={overview.resource_chart} />
        ) : (
          <ChartEmpty title={overview.resource_chart.title} subtitle="CPU & memory probes not configured" />
        )}
      </div>
      <div className="lg:col-span-1">
        {overview.storage_gauge.has_data ? (
          <StorageGaugeCard gauge={overview.storage_gauge} />
        ) : (
          <ChartEmpty title="Storage used" subtitle="Platform storage totals will appear when metrics are collected." />
        )}
      </div>
    </div>

    <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
          <tr>
            <th className="px-4 py-3">Service</th>
            <th className="px-4 py-3">Region</th>
            <th className="px-4 py-3">Instances</th>
            <th className="px-4 py-3">p95</th>
            <th className="px-4 py-3">Uptime</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {overview.services.map((row) => (
            <ServiceRow key={row.service_key} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  </div>
  );
}

function KpiCard({ card }: { card: MonitoringKpiCard }) {
  const Icon = KPI_ICONS[card.icon_key] ?? Activity;
  const trendColor =
    card.trend_tone === "success"
      ? "text-[#16a34a]"
      : card.trend_tone === "danger"
        ? "text-[#dc2626]"
        : "text-[#64748b]";
  return (
    <section className="relative rounded-xl border border-[#e2e8f0] bg-white p-4">
      <Icon className="absolute right-4 top-4 size-5 text-[#93c5fd]" />
      <p className="text-xs text-[#64748b]">{card.label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[#0f172a]">{card.value}</p>
      {card.trend_label ? (
        <p className={cn("mt-1 text-xs font-medium", trendColor)}>{card.trend_label}</p>
      ) : null}
    </section>
  );
}

function LineChartCard({
  block,
  color,
  maxHint,
}: {
  block: { title: string; subtitle?: string | null; series: { label: string; value: number }[] };
  color: string;
  maxHint?: number;
}) {
  const maxY = Math.max(maxHint ?? 0, ...block.series.map((p) => p.value), 1);
  const w = 280;
  const h = 120;
  const pad = 8;
  const points = block.series.map((p, i) => {
    const x = pad + (i / Math.max(block.series.length - 1, 1)) * (w - pad * 2);
    const y = pad + (1 - p.value / maxY) * (h - pad * 2);
    return `${x},${y}`;
  });
  return (
    <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
      <p className="text-sm font-semibold text-[#0f172a]">{block.title}</p>
      <p className="text-xs text-[#64748b]">{block.subtitle}</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-[140px] w-full">
        <polyline fill="none" stroke={color} strokeWidth={2} points={points.join(" ")} />
      </svg>
    </section>
  );
}

function DualLineChartCard({
  block,
}: {
  block: { title: string; dual_series: { label: string; primary: number; secondary: number }[] };
}) {
  return (
    <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
      <p className="text-sm font-semibold text-[#0f172a]">{block.title}</p>
      <p className="text-xs text-[#64748b]">CPU & memory</p>
    </section>
  );
}

function StorageGaugeCard({
  gauge,
}: {
  gauge: { used_label: string; capacity_label: string; percent: number };
}) {
  const pct = Math.min(100, Math.max(0, gauge.percent));
  return (
    <section className="flex flex-col items-center justify-center rounded-xl border border-[#e2e8f0] bg-white p-4">
      <p className="w-full text-sm font-semibold text-[#0f172a]">Storage used</p>
      <p className="mt-6 text-3xl font-semibold text-[#0f172a]">{pct.toFixed(0)}%</p>
      <p className="text-xs text-[#64748b]">
        {gauge.used_label} of {gauge.capacity_label}
      </p>
    </section>
  );
}

function ChartEmpty({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="flex min-h-[180px] flex-col justify-center rounded-xl border border-[#e2e8f0] bg-white p-4">
      <p className="text-sm font-semibold text-[#0f172a]">{title}</p>
      <p className="mt-2 text-sm text-[#64748b]">{subtitle}</p>
    </section>
  );
}

function ServiceRow({ row }: { row: MonitoringServiceRow }) {
  const Icon = SERVICE_ICONS[row.icon_key] ?? Server;
  return (
    <tr className="border-b border-[#f8fafc] last:border-0">
      <td className="px-4 py-3.5">
        <span className="inline-flex items-center gap-2 font-medium text-[#0f172a]">
          <Icon className="size-4 text-[#64748b]" />
          {row.name}
        </span>
      </td>
      <td className="px-4 py-3.5 text-[#64748b]">{row.region}</td>
      <td className="px-4 py-3.5 text-[#334155]">{row.instances_label}</td>
      <td className="px-4 py-3.5 text-[#334155]">{row.p95_label}</td>
      <td className="px-4 py-3.5 text-[#334155]">{row.uptime_label}</td>
      <td className="px-4 py-3.5">
        <StatusPill label={row.status_label} tone={row.status_tone} />
      </td>
    </tr>
  );
}

function TenantPerformanceBody({
  tenants,
  searchDraft,
  region,
  plan,
  onSearchDraftChange,
  onCommitSearch,
  onRegionChange,
  onPlanChange,
}: {
  tenants: {
    search_placeholder: string;
    region_options: { value: string; label: string }[];
    plan_options: { value: string; label: string }[];
    rows: MonitoringTenantPerformanceRow[];
  };
  searchDraft: string;
  region: string;
  plan: string;
  onSearchDraftChange: (v: string) => void;
  onCommitSearch: () => void;
  onRegionChange: (v: string) => void;
  onPlanChange: (v: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]" />
          <Input
            className="h-10 pl-9"
            placeholder={tenants.search_placeholder}
            value={searchDraft}
            onChange={(e) => onSearchDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onCommitSearch();
            }}
          />
        </div>
        <select
          className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#334155]"
          value={region}
          onChange={(e) => onRegionChange(e.target.value)}
        >
          {tenants.region_options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label === "All regions" ? "Region" : o.label}
            </option>
          ))}
        </select>
        <select
          className="h-10 rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#334155]"
          value={plan}
          onChange={(e) => onPlanChange(e.target.value)}
        >
          {tenants.plan_options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label === "All plans" ? "Plan" : o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
            <tr>
              <th className="px-4 py-3">College</th>
              <th className="px-4 py-3">Requests (24h)</th>
              <th className="px-4 py-3">p95</th>
              <th className="px-4 py-3">Errors</th>
              <th className="px-4 py-3">DB size</th>
              <th className="px-4 py-3">Storage</th>
              <th className="px-4 py-3">Health</th>
            </tr>
          </thead>
          <tbody>
            {tenants.rows.map((row) => (
              <TenantRow key={row.tenant_id} row={row} />
            ))}
            {tenants.rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#64748b]">
                  No tenants match your filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TenantRow({ row }: { row: MonitoringTenantPerformanceRow }) {
  const storagePct = row.storage_percent;
  const barColor =
    storagePct != null && storagePct >= 93
      ? "bg-[#ef4444]"
      : storagePct != null && storagePct >= 85
        ? "bg-[#f97316]"
        : "bg-[#2563eb]";
  return (
    <tr className="border-b border-[#f8fafc] last:border-0">
      <td className="px-4 py-3.5">
        <span className="inline-flex items-center gap-2">
          <span
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-md text-xs font-semibold",
              AVATAR_BG[row.avatar_tone] ?? AVATAR_BG.slate,
            )}
          >
            {row.initials}
          </span>
          <span className="font-medium text-[#0f172a]">{row.college_name}</span>
        </span>
      </td>
      <td className="px-4 py-3.5 text-[#334155]">{row.requests_24h_label}</td>
      <td className="px-4 py-3.5 text-[#334155]">{row.p95_label}</td>
      <td className="px-4 py-3.5 text-[#334155]">{row.error_rate_label}</td>
      <td className="px-4 py-3.5 text-[#334155]">{row.db_size_label}</td>
      <td className="px-4 py-3.5">
        {storagePct != null ? (
          <div className="flex items-center gap-2">
            <div className="h-2 w-24 rounded-full bg-[#f1f5f9]">
              <div className={cn("h-2 rounded-full", barColor)} style={{ width: `${storagePct}%` }} />
            </div>
            <span className="text-xs text-[#64748b]">{storagePct}%</span>
          </div>
        ) : (
          <span className="text-[#94a3b8]">—</span>
        )}
      </td>
      <td className="px-4 py-3.5">
        <StatusPill label={row.health_label} tone={row.health_tone} />
      </td>
    </tr>
  );
}

function StatusPill({ label, tone }: { label: string; tone: string }) {
  const styles =
    tone === "success"
      ? "bg-[#ecfdf5] text-[#15803d] dot:bg-[#22c55e]"
      : tone === "warning"
        ? "bg-[#fff7ed] text-[#c2410c] dot:bg-[#f97316]"
        : tone === "danger"
          ? "bg-[#fef2f2] text-[#b91c1c] dot:bg-[#ef4444]"
          : "bg-[#f1f5f9] text-[#64748b] dot:bg-[#94a3b8]";
  const [bg, dot] = styles.split(" dot:");
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium", bg)}>
      <span className={cn("size-2 rounded-full", dot)} />
      {label}
    </span>
  );
}