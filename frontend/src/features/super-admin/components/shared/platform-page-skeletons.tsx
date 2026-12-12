"use client";

import type { ReactNode } from "react";

import {
  Shimmer,
  SkeletonCard,
  SkeletonChartCard,
  SkeletonKpiCard,
  SkeletonListPanel,
  SkeletonTableCard,
} from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { cn } from "@/lib/utils";

function SkeletonShell({
  children,
  ariaLabel = "Loading page",
  className,
}: {
  children: ReactNode;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn("min-w-0 w-full max-w-none space-y-5", className)}
      aria-busy="true"
      aria-live="polite"
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}

export function SkeletonPageHeader({
  variant = "onboarding",
  actionCount = 1,
  showBadge = false,
}: {
  variant?: "default" | "onboarding";
  actionCount?: number;
  showBadge?: boolean;
}) {
  const titleHeight = variant === "onboarding" ? "h-8 w-[240px] sm:w-[280px]" : "h-9 w-[200px]";

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        variant === "onboarding"
          ? "lg:flex-row lg:items-start lg:justify-between"
          : "sm:flex-row sm:items-start sm:justify-between",
      )}
    >
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Shimmer className={cn("max-w-full", titleHeight)} delayMs={0} />
          {showBadge ? <Shimmer className="h-6 w-[88px] rounded-full" variant="muted" delayMs={40} /> : null}
        </div>
        <Shimmer className="h-4 w-full max-w-2xl" variant="muted" delayMs={60} />
        {variant === "default" ? (
          <Shimmer className="h-4 w-full max-w-xl" variant="muted" delayMs={90} />
        ) : null}
      </div>
      {actionCount > 0 ? (
        <div className="flex shrink-0 flex-wrap gap-2">
          {Array.from({ length: actionCount }).map((_, i) => (
            <Shimmer
              key={i}
              className={cn("h-10 rounded-lg", i === actionCount - 1 ? "w-[132px]" : "w-[108px]")}
              delayMs={80 + i * 50}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SkeletonBackLink() {
  return <Shimmer className="h-4 w-28 max-w-full" variant="muted" />;
}

export function SkeletonTabBar({ count = 4 }: { count?: number }) {
  return (
    <div className="flex gap-3 overflow-x-auto border-b border-[#f1f5f9] pb-2">
      {Array.from({ length: count }).map((_, i) => (
        <Shimmer key={i} className="h-9 w-[108px] shrink-0 rounded-md" variant="muted" delayMs={i * 35} />
      ))}
    </div>
  );
}

export function SkeletonInfoBanner() {
  return (
    <div className="flex gap-3 rounded-xl border border-[#e8ecf2]/80 bg-white p-4 ring-1 ring-[#e8ecf2]/80 ring-inset">
      <Shimmer className="size-5 shrink-0 rounded-md" delayMs={20} />
      <div className="min-w-0 flex-1 space-y-2">
        <Shimmer className="h-4 w-40 max-w-full" delayMs={40} />
        <Shimmer className="h-3 w-full max-w-xl" variant="muted" delayMs={70} />
      </div>
    </div>
  );
}

export function SkeletonToolbar({
  filterCount = 3,
  withSearch = true,
  layout = "inline",
}: {
  filterCount?: number;
  withSearch?: boolean;
  layout?: "inline" | "grid";
}) {
  if (layout === "grid") {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,2.2fr)_repeat(3,minmax(0,1fr))]">
        {withSearch ? <Shimmer className="h-10 w-full rounded-lg" delayMs={30} /> : null}
        {Array.from({ length: filterCount }).map((_, i) => (
          <Shimmer key={i} className="h-10 w-full rounded-lg" delayMs={60 + i * 40} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      {withSearch ? <Shimmer className="h-10 w-full flex-1 rounded-lg sm:max-w-md" delayMs={30} /> : null}
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: filterCount }).map((_, i) => (
          <Shimmer key={i} className="h-10 w-[112px] rounded-lg" delayMs={70 + i * 35} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonKpiRow({
  count = 4,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonKpiCard key={i} index={i} />
      ))}
    </div>
  );
}

function SkeletonKanbanColumn({ cards = 2 }: { cards?: number }) {
  return (
    <div className="flex min-w-[240px] flex-1 flex-col gap-3 rounded-xl border border-[#e8ecf2]/80 bg-[#fafbfc]/80 p-3">
      <div className="flex items-center gap-2 px-1">
        <Shimmer className="size-2 rounded-full" variant="muted" />
        <Shimmer className="h-4 w-24" delayMs={20} />
        <Shimmer className="ml-auto h-5 w-6 rounded-full" variant="muted" delayMs={40} />
      </div>
      {Array.from({ length: cards }).map((_, i) => (
        <SkeletonCard key={i} className="space-y-2.5 p-3">
          <Shimmer className="h-3.5 w-[78%]" delayMs={50 + i * 45} />
          <Shimmer className="h-3 w-[55%]" variant="muted" delayMs={80 + i * 45} />
          <div className="flex items-center justify-between pt-1">
            <Shimmer className="size-7 rounded-full" delayMs={110 + i * 45} />
            <Shimmer className="h-5 w-14 rounded-full" variant="muted" delayMs={140 + i * 45} />
          </div>
        </SkeletonCard>
      ))}
    </div>
  );
}

export function SkeletonKanbanBoard({
  columns = 5,
  cardsPerColumn = 2,
}: {
  columns?: number;
  cardsPerColumn?: number;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {Array.from({ length: columns }).map((_, i) => (
        <SkeletonKanbanColumn key={i} cards={cardsPerColumn} />
      ))}
    </div>
  );
}

function SkeletonIntegrationTile() {
  return (
    <SkeletonCard className="flex min-h-[164px] flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <Shimmer className="size-10 rounded-lg" delayMs={30} />
        <Shimmer className="h-6 w-[72px] rounded-full" variant="muted" delayMs={60} />
      </div>
      <Shimmer className="h-4 w-[70%]" delayMs={50} />
      <Shimmer className="h-3 w-full" variant="muted" delayMs={80} />
      <Shimmer className="mt-auto h-9 w-full rounded-lg" delayMs={100} />
    </SkeletonCard>
  );
}

export function SkeletonServiceGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} className="flex min-h-[120px] flex-col gap-3 p-4">
          <div className="flex items-center gap-3">
            <Shimmer className="size-9 rounded-lg" delayMs={i * 40} />
            <div className="min-w-0 flex-1 space-y-2">
              <Shimmer className="h-3.5 w-[65%]" delayMs={20 + i * 40} />
              <Shimmer className="h-3 w-[40%]" variant="muted" delayMs={50 + i * 40} />
            </div>
            <Shimmer className="h-6 w-[64px] rounded-full" variant="muted" delayMs={70 + i * 40} />
          </div>
          <Shimmer className="h-2 w-full rounded-full" variant="chart" delayMs={90 + i * 40} />
        </SkeletonCard>
      ))}
    </div>
  );
}

/** Header + KPIs + tabs + search/filters + table — helpdesk, notifications, backup, demo, support access, payments, etc. */
export function KpiTabsFiltersTableSkeleton({
  ariaLabel,
  kpis = 4,
  kpiGridClassName,
  tabs = 4,
  filters = 3,
  filterLayout = "inline",
  tableRows = 8,
  headerActions = 1,
  headerBadge = false,
  headerVariant = "onboarding",
}: {
  ariaLabel?: string;
  kpis?: number;
  kpiGridClassName?: string;
  tabs?: number;
  filters?: number;
  filterLayout?: "inline" | "grid";
  tableRows?: number;
  headerActions?: number;
  headerBadge?: boolean;
  headerVariant?: "default" | "onboarding";
}) {
  return (
    <SkeletonShell ariaLabel={ariaLabel}>
      <SkeletonPageHeader
        variant={headerVariant}
        actionCount={headerActions}
        showBadge={headerBadge}
      />
      {kpis > 0 ? <SkeletonKpiRow count={kpis} className={kpiGridClassName} /> : null}
      {tabs > 0 ? <SkeletonTabBar count={tabs} /> : null}
      {filters > 0 || filterLayout === "grid" ? (
        <SkeletonToolbar filterCount={filters} layout={filterLayout} />
      ) : null}
      <SkeletonTableCard rows={tableRows} />
    </SkeletonShell>
  );
}

export function CompliancePageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading policies and compliance">
      <SkeletonPageHeader actionCount={1} />
      <SkeletonInfoBanner />
      <SkeletonTableCard rows={7} />
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonListPanel rows={4} />
        <SkeletonListPanel rows={4} />
      </div>
    </SkeletonShell>
  );
}

export function AuditPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading audit logs">
      <SkeletonPageHeader />
      <SkeletonToolbar filterCount={3} layout="grid" />
      <SkeletonTableCard rows={10} />
    </SkeletonShell>
  );
}

export function AnalyticsBiPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading business intelligence" className="space-y-5">
      <SkeletonPageHeader actionCount={3} />
      <SkeletonKpiRow count={5} className="xl:grid-cols-5" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <SkeletonChartCard tall />
        <SkeletonListPanel rows={6} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <SkeletonListPanel rows={5} />
        <SkeletonChartCard />
      </div>
    </SkeletonShell>
  );
}

export function SecurityPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading security" className="space-y-6">
      <SkeletonPageHeader variant="default" actionCount={1} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
        <SkeletonCard className="flex min-h-[240px] flex-col items-center justify-center p-6">
          <Shimmer className="h-4 w-32 self-start" />
          <Shimmer className="mt-8 size-[152px] rounded-full" variant="chart" delayMs={50} />
          <Shimmer className="mt-4 h-8 w-16" delayMs={90} />
          <Shimmer className="mt-2 h-3 w-28" variant="muted" delayMs={120} />
        </SkeletonCard>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonKpiCard key={i} index={i} />
          ))}
        </div>
      </div>
      <SkeletonListPanel rows={5} />
      <SkeletonTableCard rows={6} />
    </SkeletonShell>
  );
}

export function MonitoringPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading monitoring" className="space-y-6">
      <SkeletonPageHeader variant="default" showBadge actionCount={2} />
      <SkeletonTabBar count={2} />
      <SkeletonKpiRow count={4} className="lg:grid-cols-4" />
      <SkeletonServiceGrid count={6} />
      <SkeletonTableCard rows={6} />
    </SkeletonShell>
  );
}

export function MonitoringTenantTabSkeleton() {
  return (
    <div className="space-y-4" aria-busy aria-hidden>
      <SkeletonToolbar filterCount={2} />
      <SkeletonTableCard rows={8} />
    </div>
  );
}

export function IntegrationsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading integrations" className="space-y-6">
      <SkeletonPageHeader variant="default" actionCount={0} />
      <SkeletonTabBar count={4} />
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <SkeletonIntegrationTile key={i} />
        ))}
      </div>
    </SkeletonShell>
  );
}

export function IncidentsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading incidents" className="space-y-6">
      <SkeletonPageHeader variant="default" showBadge actionCount={2} />
      <SkeletonTabBar count={4} />
      <SkeletonTableCard rows={8} />
    </SkeletonShell>
  );
}

export function ApiDeveloperPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading API and developer" className="space-y-6">
      <SkeletonPageHeader variant="default" actionCount={2} />
      <SkeletonTabBar count={4} />
      <SkeletonChartCard tall />
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonListPanel rows={6} />
        <SkeletonTableCard rows={6} />
      </div>
      <SkeletonTableCard rows={5} />
    </SkeletonShell>
  );
}

export function BillingListPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading billing">
      <SkeletonPageHeader variant="default" actionCount={2} />
      <SkeletonKpiRow count={4} />
      <SkeletonTabBar count={4} />
      <SkeletonToolbar filterCount={3} />
      <SkeletonTableCard rows={10} />
    </SkeletonShell>
  );
}

export function CrmPipelinePageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading CRM">
      <SkeletonPageHeader showBadge actionCount={2} />
      <SkeletonKpiRow count={4} />
      <SkeletonToolbar filterCount={3} />
      <SkeletonKanbanBoard columns={5} cardsPerColumn={2} />
    </SkeletonShell>
  );
}

export function LifecycleBoardPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading tenant lifecycle">
      <SkeletonPageHeader actionCount={1} />
      <SkeletonKpiRow count={5} className="xl:grid-cols-5" />
      <SkeletonKanbanBoard columns={5} cardsPerColumn={2} />
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonListPanel rows={4} />
        <SkeletonListPanel rows={4} />
      </div>
    </SkeletonShell>
  );
}

export function FormPageSkeleton({
  ariaLabel = "Loading form",
  sections = 3,
  withBackLink = true,
}: {
  ariaLabel?: string;
  sections?: number;
  withBackLink?: boolean;
}) {
  return (
    <SkeletonShell ariaLabel={ariaLabel}>
      {withBackLink ? <SkeletonBackLink /> : null}
      <SkeletonPageHeader actionCount={2} />
      {Array.from({ length: sections }).map((_, i) => (
        <SkeletonCard key={i} className="space-y-4 p-5">
          <Shimmer className="h-4 w-36" delayMs={i * 40} />
          <Shimmer className="h-10 w-full rounded-lg" delayMs={30 + i * 40} />
          <Shimmer className="h-10 w-full rounded-lg" delayMs={60 + i * 40} />
          <Shimmer className="h-24 w-full rounded-lg" variant="muted" delayMs={90 + i * 40} />
        </SkeletonCard>
      ))}
      <div className="flex flex-wrap justify-end gap-2">
        <Shimmer className="h-10 w-24 rounded-lg" variant="muted" />
        <Shimmer className="h-10 w-32 rounded-lg" />
      </div>
    </SkeletonShell>
  );
}

export function DetailConversationPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading detail">
      <SkeletonBackLink />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Shimmer className="h-8 w-[72%] max-w-md" />
            <Shimmer className="h-6 w-20 rounded-full" variant="muted" />
          </div>
          <Shimmer className="h-4 w-full max-w-lg" variant="muted" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Shimmer className="h-10 w-32 rounded-lg" variant="muted" />
          <Shimmer className="h-10 w-28 rounded-lg" />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <SkeletonCard className="min-h-[360px] space-y-4 p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-[#f1f5f9] p-4">
              <div className="flex items-center gap-2">
                <Shimmer className="size-8 rounded-full" delayMs={i * 50} />
                <Shimmer className="h-3.5 w-32" delayMs={20 + i * 50} />
              </div>
              <Shimmer className="h-16 w-full rounded-md" variant="muted" delayMs={50 + i * 50} />
            </div>
          ))}
          <Shimmer className="h-24 w-full rounded-lg" variant="muted" />
        </SkeletonCard>
        <div className="space-y-4">
          <SkeletonListPanel rows={4} />
          <SkeletonCard className="space-y-3 p-4">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-3 w-full" variant="muted" />
            <Shimmer className="h-3 w-[80%]" variant="muted" />
          </SkeletonCard>
        </div>
      </div>
    </SkeletonShell>
  );
}

export function BrandingEditorPageSkeleton() {
  return (
    <SkeletonCard className="overflow-hidden" aria-busy aria-label="Loading branding editor">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f1f5f9] px-8 py-6">
        <div className="space-y-2">
          <Shimmer className="h-4 w-48" variant="muted" />
          <Shimmer className="h-8 w-56" />
        </div>
        <div className="flex gap-2">
          <Shimmer className="h-10 w-[120px] rounded-lg" variant="muted" />
          <Shimmer className="h-10 w-[140px] rounded-lg" />
        </div>
      </div>
      <div className="grid gap-6 px-8 py-6 lg:grid-cols-[425px_1fr]">
        <SkeletonCard className="space-y-4 p-5">
          <Shimmer className="h-4 w-32" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Shimmer key={i} className="h-10 w-full rounded-lg" delayMs={i * 35} />
          ))}
          <Shimmer className="h-28 w-full rounded-xl border border-dashed border-transparent" variant="chart" />
        </SkeletonCard>
        <SkeletonCard className="min-h-[420px] p-5">
          <Shimmer className="h-4 w-36" />
          <Shimmer className="mt-6 h-[320px] w-full rounded-xl" variant="chart" delayMs={40} />
        </SkeletonCard>
      </div>
    </SkeletonCard>
  );
}

export function BrandingDomainsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading custom domains">
      <SkeletonPageHeader variant="default" actionCount={1} />
      <SkeletonTableCard rows={6} />
    </SkeletonShell>
  );
}

export function SimpleHeaderTableSkeleton({
  ariaLabel,
  headerVariant = "default",
  headerActions = 1,
  kpis = 0,
  tabs = 0,
  toolbar = true,
  tableRows = 8,
}: {
  ariaLabel?: string;
  headerVariant?: "default" | "onboarding";
  headerActions?: number;
  kpis?: number;
  tabs?: number;
  toolbar?: boolean;
  tableRows?: number;
}) {
  return (
    <SkeletonShell ariaLabel={ariaLabel}>
      <SkeletonPageHeader variant={headerVariant} actionCount={headerActions} />
      {kpis > 0 ? <SkeletonKpiRow count={kpis} /> : null}
      {tabs > 0 ? <SkeletonTabBar count={tabs} /> : null}
      {toolbar ? <SkeletonToolbar filterCount={2} /> : null}
      <SkeletonTableCard rows={tableRows} />
    </SkeletonShell>
  );
}

export function PlanAnalyticsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading plan analytics">
      <SkeletonPageHeader actionCount={0} />
      <SkeletonKpiRow count={4} />
      <div className="grid gap-4 lg:grid-cols-2">
        <SkeletonChartCard />
        <SkeletonChartCard />
      </div>
      <SkeletonTableCard rows={6} />
    </SkeletonShell>
  );
}

export function DemoPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading demo mode">
      <SkeletonPageHeader showBadge actionCount={1} />
      <SkeletonInfoBanner />
      <SkeletonTableCard rows={6} />
    </SkeletonShell>
  );
}

export function PaymentsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading payments" className="space-y-6">
      <SkeletonPageHeader showBadge={false} actionCount={2} />
      <SkeletonKpiRow count={4} />
      <div className="grid gap-5 lg:grid-cols-2">
        <SkeletonChartCard />
        <SkeletonChartCard />
      </div>
      <SkeletonTableCard rows={8} />
    </SkeletonShell>
  );
}

export function ContractsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading contracts" className="space-y-6">
      <SkeletonPageHeader showBadge actionCount={1} />
      <SkeletonKpiRow count={4} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <SkeletonCard className="min-h-[320px] p-5">
          <Shimmer className="h-4 w-40" />
          <Shimmer className="mt-6 h-[240px] w-full rounded-xl" variant="chart" delayMs={40} />
        </SkeletonCard>
        <SkeletonListPanel rows={5} />
      </div>
      <SkeletonTableCard rows={7} />
    </SkeletonShell>
  );
}

export function PlatformUsersPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading platform users">
      <SkeletonPageHeader actionCount={2} />
      <SkeletonTabBar count={2} />
      <SkeletonToolbar filterCount={2} />
      <SkeletonTableCard rows={10} />
    </SkeletonShell>
  );
}

export function GlobalSettingsPageSkeleton() {
  return (
    <SkeletonShell ariaLabel="Loading global settings">
      <SkeletonPageHeader actionCount={1} />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <SkeletonCard className="w-full space-y-1 p-3 lg:w-[248px] lg:shrink-0">
          {Array.from({ length: 7 }).map((_, i) => (
            <Shimmer key={i} className="h-9 w-full rounded-lg" variant="muted" delayMs={i * 30} />
          ))}
        </SkeletonCard>
        <div className="min-w-0 flex-1 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} className="space-y-4 p-5">
              <Shimmer className="h-4 w-40" delayMs={i * 35} />
              <Shimmer className="h-10 w-full rounded-lg" delayMs={25 + i * 35} />
              <Shimmer className="h-10 w-full rounded-lg" delayMs={55 + i * 35} />
              <Shimmer className="h-20 w-full rounded-lg" variant="muted" delayMs={85 + i * 35} />
            </SkeletonCard>
          ))}
        </div>
      </div>
    </SkeletonShell>
  );
}

export function AuditEventDetailSkeleton() {
  return (
    <div className="space-y-4" aria-busy aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Shimmer className="h-3 w-20" variant="muted" delayMs={i * 40} />
          <Shimmer className="h-4 w-[85%]" delayMs={20 + i * 40} />
        </div>
      ))}
      <Shimmer className="mt-4 h-32 w-full rounded-lg" variant="chart" delayMs={120} />
    </div>
  );
}

export function CompactPageSkeleton({
  ariaLabel,
  withHeader = true,
  blocks = 2,
}: {
  ariaLabel?: string;
  withHeader?: boolean;
  blocks?: number;
}) {
  return (
    <SkeletonShell ariaLabel={ariaLabel}>
      {withHeader ? <SkeletonPageHeader actionCount={0} /> : null}
      {Array.from({ length: blocks }).map((_, i) =>
        i === blocks - 1 && blocks > 1 ? (
          <SkeletonTableCard key={i} rows={5} />
        ) : (
          <SkeletonCard key={i} className="min-h-[160px] space-y-3 p-5">
            <Shimmer className="h-4 w-40" delayMs={i * 30} />
            <Shimmer className="h-3 w-full" variant="muted" delayMs={50 + i * 30} />
            <Shimmer className="h-3 w-[85%]" variant="muted" delayMs={70 + i * 30} />
          </SkeletonCard>
        ),
      )}
    </SkeletonShell>
  );
}