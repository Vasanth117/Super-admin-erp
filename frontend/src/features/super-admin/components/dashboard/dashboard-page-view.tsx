"use client";

import type { ReactNode } from "react";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { kpiIconForKey } from "@/features/super-admin/components/dashboard/dashboard-kpi-icons";
import { DashboardAdminActivityPanel } from "@/features/super-admin/components/dashboard/dashboard-admin-activity-panel";
import { DashboardAnnouncementsPanel } from "@/features/super-admin/components/dashboard/dashboard-announcements-panel";
import { DashboardAttentionPanel } from "@/features/super-admin/components/dashboard/dashboard-attention-panel";
import { DashboardIncidentsPanel } from "@/features/super-admin/components/dashboard/dashboard-incidents-panel";
import { DashboardRecentInvoicesPanel } from "@/features/super-admin/components/dashboard/dashboard-recent-invoices-panel";
import { DashboardAnnualRevenueChart } from "@/features/super-admin/components/dashboard/dashboard-annual-revenue-chart";
import { DashboardFailedJobsPanel } from "@/features/super-admin/components/dashboard/dashboard-failed-jobs-panel";
import { DashboardPlatformHealthPanel } from "@/features/super-admin/components/dashboard/dashboard-platform-health-panel";
import { DashboardModuleAdoption } from "@/features/super-admin/components/dashboard/dashboard-module-adoption";
import { DashboardMrrChart } from "@/features/super-admin/components/dashboard/dashboard-mrr-chart";
import { DashboardTenantStatusDonut } from "@/features/super-admin/components/dashboard/dashboard-tenant-status-donut";
import { DashboardOnboardingFunnel } from "@/features/super-admin/components/dashboard/dashboard-onboarding-funnel";
import { DashboardPlanDonut } from "@/features/super-admin/components/dashboard/dashboard-plan-donut";
import { DashboardRecentlyOnboardedTable } from "@/features/super-admin/components/dashboard/dashboard-recently-onboarded-table";
import { DashboardRenewalTrendsChart } from "@/features/super-admin/components/dashboard/dashboard-renewal-trends-chart";
import { DashboardUpcomingRenewalsTable } from "@/features/super-admin/components/dashboard/dashboard-upcoming-renewals-table";
import { DashboardStudentsByCollege } from "@/features/super-admin/components/dashboard/dashboard-students-by-college";
import { DashboardSupportTicketChart } from "@/features/super-admin/components/dashboard/dashboard-support-ticket-chart";
import { DashboardTenantGrowthChart } from "@/features/super-admin/components/dashboard/dashboard-tenant-growth-chart";
import type { PlatformDashboardPage } from "@/features/super-admin/types/platform-dashboard-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function cardClassName() {
  return saShell.card;
}

function SectionHead({
  title,
  subtitle,
  actionHref,
  actionLabel,
  badge,
}: {
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
  badge?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#f1f5f9] px-5 py-3.5">
      <div>
        <h2 className="text-[15px] font-semibold text-[#0f172a]">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-[#64748b]">{subtitle}</p> : null}
      </div>
      <div className="flex items-center gap-2">
        {badge ? (
          <span className="text-xs font-medium text-[#64748b]">{badge}</span>
        ) : null}
        {actionHref && actionLabel ? (
          <Link href={actionHref} className="text-xs font-medium text-[#2563eb] hover:underline">
            {actionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function KpiGrid({ kpis }: { kpis: PlatformDashboardPage["kpis"] }) {
  return (
    <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {kpis.map((kpi) => (
        <KpiCard key={kpi.key} kpi={kpi} />
      ))}
    </div>
  );
}

function parseKpiTrendLabel(label: string): { primary: string; secondary: string | null } {
  const vsMatch = label.match(/^(.+?)\s+(vs\s+.+)$/i);
  if (vsMatch) {
    return { primary: vsMatch[1].trim(), secondary: vsMatch[2].trim() };
  }
  const pctMatch = label.match(/^([+-]?\d+(?:\.\d+)?%)\s+(.+)$/);
  if (pctMatch) {
    return { primary: pctMatch[1], secondary: pctMatch[2] };
  }
  const intMatch = label.match(/^([+-]?\d+)\s+(.+)$/);
  if (intMatch) {
    return { primary: intMatch[1], secondary: intMatch[2] };
  }
  return { primary: label, secondary: null };
}

function KpiCard({ kpi }: { kpi: PlatformDashboardPage["kpis"][number] }) {
  const trend = kpi.trend_direction;
  const tone = kpi.trend_tone ?? (trend === "down" ? "negative" : "positive");
  const TrendIcon = trend === "down" ? ArrowDownRight : ArrowUpRight;
  const Icon = kpiIconForKey(kpi.icon_key ?? kpi.key);
  const trendParts = kpi.trend_label ? parseKpiTrendLabel(kpi.trend_label) : null;

  const pillClass =
    tone === "negative"
      ? "bg-[#fef2f2] text-[#dc2626]"
      : tone === "muted"
        ? "bg-[#f1f5f9] text-[#64748b]"
        : "bg-[#ecfdf5] text-[#16a34a]";

  return (
    <DashCard className="flex min-h-[128px] flex-col justify-between p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-medium leading-snug text-[#64748b]">{kpi.label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
          <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
        </span>
      </div>
      <div>
        <p className="text-[22px] font-bold tracking-tight text-[#0f172a]">{kpi.display_value}</p>
        {trendParts ? (
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
                pillClass,
              )}
            >
              {trend && trend !== "neutral" ? (
                <TrendIcon className="size-3" aria-hidden />
              ) : null}
              {trendParts.primary}
            </span>
            {trendParts.secondary ? (
              <span className="font-medium text-[#94a3b8]">{trendParts.secondary}</span>
            ) : null}
          </p>
        ) : null}
      </div>
    </DashCard>
  );
}

function DashCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn(cardClassName(), className)}>{children}</div>;
}

function SimpleTable({
  title,
  subtitle,
  actionHref,
  actionLabel,
  headers,
  rows,
  empty,
}: {
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
  headers: string[];
  rows: ReactNode[][];
  empty: string;
}) {
  return (
    <DashCard>
      <SectionHead
        title={title}
        subtitle={subtitle}
        actionHref={actionHref}
        actionLabel={actionLabel}
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              {headers.map((h) => (
                <th key={h} className="px-5 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-5 py-6 text-[#64748b]">
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((cells, rowIndex) => (
                <tr key={rowIndex} className="border-b border-[#f8fafc] last:border-0">
                  {cells.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-5 py-3 align-middle text-[#334155]">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </DashCard>
  );
}

function ListPanel({
  title,
  badge,
  actionHref,
  actionLabel,
  empty,
  children,
}: {
  title: string;
  badge?: string;
  actionHref?: string;
  actionLabel?: string;
  empty: string;
  children: ReactNode;
}) {
  const hasChildren = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <DashCard className="flex h-full flex-col">
      <SectionHead
        title={title}
        badge={badge}
        actionHref={actionHref}
        actionLabel={actionLabel}
      />
      <ListInner empty={empty} hasChildren={hasChildren}>
        {children}
      </ListInner>
    </DashCard>
  );
}

function ListInner({
  children,
  empty,
  hasChildren,
}: {
  children: React.ReactNode;
  empty: string;
  hasChildren: boolean;
}) {
  if (!hasChildren) {
    return <p className="px-5 py-6 text-sm text-[#64748b]">{empty}</p>;
  }
  return <ul className="divide-y divide-[#f1f5f9]">{children}</ul>;
}

function statusPill(label: string, tone: "green" | "orange" | "red" | "blue" | "gray") {
  const tones = {
    green: "bg-[#ecfdf5] text-[#16a34a]",
    orange: "bg-[#fff7ed] text-[#ea580c]",
    red: "bg-[#fef2f2] text-[#dc2626]",
    blue: "bg-[#eff6ff] text-[#2563eb]",
    gray: "bg-[#f1f5f9] text-[#64748b]",
  };
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium capitalize",
        tones[tone],
      )}
    >
      {label}
    </span>
  );
}

function toneForStatus(status: string): "green" | "orange" | "red" | "blue" | "gray" {
  const s = status.toLowerCase();
  if (s.includes("active") || s.includes("paid") || s.includes("operational")) return "green";
  if (s.includes("trial") || s.includes("degrad") || s.includes("due")) return "orange";
  if (s.includes("fail") || s.includes("suspend") || s.includes("critical")) return "red";
  if (s.includes("issued") || s.includes("progress")) return "blue";
  return "gray";
}

type DashboardPageViewProps = {
  data: PlatformDashboardPage;
  growthYear: number;
  growthYearOptions: number[];
  onGrowthYearChange: (year: number) => void;
  mrrMonths: number;
  mrrMonthOptions: number[];
  onMrrMonthsChange: (months: number) => void;
};

export function DashboardPageView({
  data,
  growthYear,
  growthYearOptions,
  onGrowthYearChange,
  mrrMonths,
  mrrMonthOptions,
  onMrrMonthsChange,
}: DashboardPageViewProps) {
  return (
    <div className="min-w-0 space-y-4 sm:space-y-5">
      <KpiGrid kpis={data.kpis} />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardTenantGrowthChart
            series={data.tenant_growth_series}
            year={growthYear}
            yearOptions={growthYearOptions}
            onYearChange={onGrowthYearChange}
          />
        </div>
        <DashboardPlanDonut
          distribution={data.plan_distribution}
          total={data.plan_distribution_total}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardMrrChart
            series={data.mrr_series}
            months={mrrMonths}
            monthOptions={mrrMonthOptions}
            onMonthsChange={onMrrMonthsChange}
          />
        </div>
        <DashboardOnboardingFunnel
          stages={data.onboarding_funnel}
          windowDays={data.onboarding_funnel_window_days}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardAnnualRevenueChart series={data.annual_revenue_series} />
        <DashboardModuleAdoption rows={data.module_adoption} />
        <DashboardTenantStatusDonut
          slices={data.tenant_status_slices}
          total={data.tenant_status_total}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardStudentsByCollege rows={data.students_by_college} />
        <DashboardRenewalTrendsChart series={data.subscription_renewal_trends} />
        <DashboardSupportTicketChart series={data.support_ticket_trends} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardRecentlyOnboardedTable rows={data.recently_onboarded} />
        <DashboardUpcomingRenewalsTable rows={data.upcoming_renewals} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardAttentionPanel rows={data.colleges_requiring_attention} />
        <DashboardFailedJobsPanel rows={data.failed_provisioning_jobs} />
        <DashboardPlatformHealthPanel
          health={data.platform_health}
          components={data.platform_health_components}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardIncidentsPanel rows={data.open_incidents} />
        <DashboardRecentInvoicesPanel rows={data.recent_invoices} />
        <DashboardAdminActivityPanel rows={data.admin_activity_timeline} />
      </div>

      <DashboardAnnouncementsPanel rows={data.announcements} />
    </div>
  );
}

function ListItemBody({
  title,
  detail,
  right,
}: {
  title: string;
  detail: string;
  right: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
      <CopyBlock title={title} detail={detail} />
      <div className="shrink-0">{right}</div>
    </div>
  );
}

function CopyBlock({ title, detail }: { title: string; detail: string }) {
  return (
      <div className="min-w-0">
        <p className="text-sm font-medium text-[#0f172a]">{title}</p>
        <p className="mt-0.5 line-clamp-2 text-xs text-[#64748b]">{detail}</p>
      </div>
  );
}
