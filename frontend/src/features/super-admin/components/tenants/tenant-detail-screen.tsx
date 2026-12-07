"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  CircleDot,
  Globe,
  MapPin,
  MoreHorizontal,
  Shield,
  UserRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import {
  fetchTenantDetailPage,
  suspendTenant,
  updateTenantMetadata,
} from "@/features/super-admin/api/tenants-page";
import { Shimmer, SkeletonCard } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { StorageUsageBar } from "@/features/super-admin/components/tenants/storage-usage-bar";
import { TenantsArchiveModal } from "@/features/super-admin/components/tenants/tenants-archive-modal";
import { TenantDetailActiveUsersChart } from "@/features/super-admin/components/tenants/tenant-detail-active-users-chart";
import { TenantDetailModuleIcon } from "@/features/super-admin/components/tenants/tenant-detail-module-icon";
import { TenantsSuspendModal } from "@/features/super-admin/components/tenants/tenants-suspend-modal";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import { saShell } from "@/features/super-admin/styles/tokens";
import {
  DEFAULT_TENANT_MODULES_SUMMARY,
  type TenantDetailModulesSummary,
  type TenantDetailPage,
} from "@/features/super-admin/types/tenant-detail-page";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const TAB_KEYS = [
  "overview",
  "subscription",
  "modules",
  "users",
  "billing",
  "usage",
  "domains",
  "support",
  "audit",
] as const;

type TabKey = (typeof TAB_KEYS)[number];

function isTabKey(value: string | null): value is TabKey {
  return TAB_KEYS.includes(value as TabKey);
}

export function TenantDetailScreen({ tenantId }: { tenantId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const tabParam = searchParams.get("tab");
  const activeTab: TabKey = isTabKey(tabParam) ? tabParam : "overview";

  const [editOpen, setEditOpen] = useState(false);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [suspendNote, setSuspendNote] = useState("");

  useEffect(() => {
    if (searchParams.get("edit") === "1") {
      setEditOpen(true);
    }
    if (searchParams.get("suspend") === "1") {
      setSuspendOpen(true);
    }
    if (searchParams.get("archive") === "1") {
      setArchiveOpen(true);
    }
  }, [searchParams]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.tenantDetailPage(tenantId),
    queryFn: () => fetchTenantDetailPage(tenantId),
  });

  const suspendMutation = useMutation({
    mutationFn: () =>
      suspendTenant(tenantId, {
        reason: suspendNote.trim() || suspendReason || "Suspended by platform admin",
        confirmation: {
          acknowledged: true,
          confirmation_phrase: data?.header.code,
        },
      }),
    onSuccess: async () => {
      setSuspendOpen(false);
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.tenantDetailPage(tenantId) });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "tenants-page"] });
    },
  });

  const setTab = (tab: TabKey) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`/tenants/${tenantId}?${params.toString()}`);
  };

  if (isLoading && !data) {
    return <TenantDetailSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <Link href="/tenants" className="text-sm font-medium text-[#2563eb] hover:underline">
          ← Back to colleges
        </Link>
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-4 text-sm text-[#991b1b]">
          {error instanceof Error ? error.message : "Could not load college."}
          <Button type="button" variant="outline" className="mt-3 h-8" onClick={() => void refetch()}>
            Retry
          </Button>
        </p>
      </div>
    );
  }

  const header = data.header;
  const avatarBg = "#1e293b";

  const tabBadge = (key: TabKey): number | null => {
    if (key === "modules") return data.module_count;
    if (key === "billing") return data.billing_open_count;
    if (key === "support") return data.support_open_count;
    return null;
  };

  return (
    <div className="min-w-0 space-y-5">
      <Link href="/tenants" className="inline-block text-sm font-medium text-[#2563eb] hover:underline">
        ← Colleges / Tenants
      </Link>

      <div className={cn(saShell.card, "p-4 sm:p-6")}>
        <TenantHeader
          header={header}
          avatarBg={avatarBg}
          supportAccessHref={`/support-access?tenant_id=${encodeURIComponent(header.tenant_id)}`}
          onEdit={() => setEditOpen(true)}
          onChangePlan={() => setTab("subscription")}
        />
        <MetricsRow metrics={data.metrics} />
      </div>

      <nav className="overflow-x-auto border-b border-[#e2e8f0]" aria-label="Tenant sections">
        <TabsNav activeTab={activeTab} tabBadge={tabBadge} onSelect={setTab} />
      </nav>

      {activeTab === "overview" ? <OverviewPanel data={data} /> : null}
      {activeTab === "subscription" ? <SubscriptionPanel sub={data.subscription} /> : null}
      {activeTab === "modules" ? (
        <ModulesPanel
          tenantId={header.tenant_id}
          modules={data.modules}
          summary={data.modules_summary ?? DEFAULT_TENANT_MODULES_SUMMARY}
        />
      ) : null}
      {activeTab === "audit" ? <AuditPanel rows={data.audit_log} /> : null}
      {["users", "billing", "usage", "domains", "support"].includes(activeTab) ? (
        <PlaceholderPanel tab={activeTab} />
      ) : null}

      {editOpen ? (
        <EditCollegeDrawer
          name={header.name}
          email={header.principal_line}
          onClose={() => setEditOpen(false)}
          onSave={async (payload) => {
            await updateTenantMetadata(tenantId, payload);
            setEditOpen(false);
            await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.tenantDetailPage(tenantId) });
          }}
        />
      ) : null}

      {suspendOpen ? (
        <TenantsSuspendModal
          collegeName={header.name}
          reason={suspendReason}
          note={suspendNote}
          onReasonChange={setSuspendReason}
          onNoteChange={setSuspendNote}
          onClose={() => setSuspendOpen(false)}
          onConfirm={() => suspendMutation.mutate()}
          pending={suspendMutation.isPending}
          error={suspendMutation.error}
        />
      ) : null}

      {archiveOpen ? (
        <TenantsArchiveModal
          collegeName={header.name}
          tenantCode={header.code}
          onClose={() => setArchiveOpen(false)}
          onConfirm={() => {
            setArchiveOpen(false);
            router.push(
              `/lifecycle?tenant_id=${encodeURIComponent(header.tenant_id)}&tenant_code=${encodeURIComponent(header.code)}`,
            );
          }}
        />
      ) : null}
    </div>
  );
}

const tenantHeaderOutlineActionClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-9 shrink-0 gap-2 whitespace-nowrap border-[#e8ecf2] bg-white px-3.5 text-sm font-medium text-[#0f172a] shadow-none hover:bg-[#f8fafc]",
);

const tenantHeaderPrimaryActionClass = cn(
  buttonVariants({ variant: "default", size: "lg" }),
  "h-9 shrink-0 whitespace-nowrap bg-[#2563eb] px-3.5 text-sm font-medium text-white shadow-none hover:bg-[#1d4ed8]",
);

function TenantHeaderMetaItem({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <li className="inline-flex max-w-full items-center gap-1.5 text-xs text-[#64748b]">
      <Icon className="size-3.5 shrink-0 text-[#94a3b8]" strokeWidth={2} aria-hidden />
      <span className="truncate">{children}</span>
    </li>
  );
}

function TenantHeader({
  header,
  avatarBg,
  supportAccessHref,
  onEdit,
  onChangePlan,
}: {
  header: TenantDetailPage["header"];
  avatarBg: string;
  supportAccessHref: string;
  onEdit: () => void;
  onChangePlan: () => void;
}) {
  const domainHref =
    header.domain && !header.domain.startsWith("http")
      ? `https://${header.domain}`
      : header.domain;

  const codeLabel = header.code_display?.trim() || header.code.toUpperCase().replace(/_/g, "-");

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-x-6">
      <div className="flex min-w-0 gap-4">
        <span
          className="flex size-16 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold text-white sm:size-[72px] sm:text-xl"
          style={{ backgroundColor: avatarBg }}
        >
          {header.avatar_initials}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <h1 className="text-xl font-bold text-[#0f172a] sm:text-2xl">{header.name}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <DotPill label={header.status_label} tone={header.status_tone} />
              {header.plan_label ? (
                <DotPill label={header.plan_label} tone={header.plan_tone} variant="plan" />
              ) : null}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#64748b]">
                <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden />
                {header.environment_label}
              </span>
            </div>
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
            <TenantHeaderMetaItem icon={CircleDot}>{codeLabel}</TenantHeaderMetaItem>
            {header.location_line ? (
              <TenantHeaderMetaItem icon={MapPin}>{header.location_line}</TenantHeaderMetaItem>
            ) : null}
            {header.domain ? (
              <TenantHeaderMetaItem icon={Globe}>
                {domainHref ? (
                  <a
                    href={domainHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#64748b] hover:text-[#2563eb] hover:underline"
                  >
                    {header.domain}
                  </a>
                ) : (
                  header.domain
                )}
              </TenantHeaderMetaItem>
            ) : null}
            {header.customer_since ? (
              <TenantHeaderMetaItem icon={CalendarDays}>{header.customer_since}</TenantHeaderMetaItem>
            ) : null}
          </ul>
          {header.principal_line ? (
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#64748b]">
              <UserRound className="size-3.5 shrink-0 text-[#94a3b8]" strokeWidth={2} aria-hidden />
              <span>{header.principal_line}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div
        className="flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto lg:justify-self-end lg:overflow-visible"
        role="toolbar"
        aria-label="College actions"
      >
        <Link href={supportAccessHref} className={tenantHeaderOutlineActionClass}>
          <Shield className="size-4" aria-hidden />
          Support access
        </Link>
        <Button type="button" className={tenantHeaderOutlineActionClass} onClick={onEdit}>
          Edit
        </Button>
        <Button type="button" className={tenantHeaderPrimaryActionClass} onClick={onChangePlan}>
          Change plan
        </Button>
      </div>
    </div>
  );
}

const DETAIL_METRIC_ORDER = [
  "students",
  "faculty",
  "employees",
  "modules",
  "mrr",
  "health_score",
] as const;

const DETAIL_METRIC_LABELS: Record<(typeof DETAIL_METRIC_ORDER)[number], string> = {
  students: "Students",
  faculty: "Faculty",
  employees: "Employees",
  modules: "Modules",
  mrr: "MRR",
  health_score: "Health score",
};

function orderDetailMetrics(metrics: TenantDetailPage["metrics"]) {
  const byKey = new Map(metrics.map((m) => [m.key, m]));
  return DETAIL_METRIC_ORDER.map((key) => {
    const row = byKey.get(key);
    return (
      row ?? {
        key,
        label: DETAIL_METRIC_LABELS[key],
        display_value: "—",
      }
    );
  });
}

function MetricsRow({ metrics }: { metrics: TenantDetailPage["metrics"] }) {
  const ordered = orderDetailMetrics(metrics);
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#f1f5f9] pt-5 sm:grid-cols-3 lg:grid-cols-6">
      {ordered.map((m) => (
        <div key={m.key} className="min-w-0">
          <p className="text-xs font-medium text-[#94a3b8]">{m.label}</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0f172a] sm:text-[1.35rem]">
            {m.display_value}
          </p>
        </div>
      ))}
    </div>
  );
}

function TabsNav({
  activeTab,
  tabBadge,
  onSelect,
}: {
  activeTab: TabKey;
  tabBadge: (key: TabKey) => number | null;
  onSelect: (tab: TabKey) => void;
}) {
  return (
    <div className="flex min-w-max gap-6">
      {TAB_KEYS.map((key) => {
        const badge = tabBadge(key);
        const label = key === "audit" ? "Audit log" : key.charAt(0).toUpperCase() + key.slice(1);
        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className={cn(
              "flex items-center gap-1.5 border-b-2 pb-3 text-sm font-medium",
              activeTab === key
                ? "border-[#2563eb] text-[#2563eb]"
                : "border-transparent text-[#64748b] hover:text-[#334155]",
            )}
          >
            {label}
            {badge != null && badge > 0 ? (
              <span className="rounded-full bg-[#f1f5f9] px-1.5 py-0.5 text-[10px] font-semibold text-[#64748b]">
                {badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function OverviewPanel({ data }: { data: TenantDetailPage }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <TenantDetailActiveUsersChart series={data.active_users} />
        <UsageLimitsCard limits={data.usage_limits} />
      </div>
      <div className="space-y-4">
        <SubscriptionPanel sub={data.subscription} compact />
        <PrimaryContactsCard contacts={data.primary_contacts} />
        <ActivityCard activity={data.activity} />
      </div>
    </div>
  );
}

function PrimaryContactsCard({ contacts }: { contacts: TenantDetailPage["primary_contacts"] }) {
  const list = contacts ?? [];
  return (
    <div className={cn(saShell.card, "p-5")}>
      <h2 className="text-[15px] font-semibold text-[#0f172a]">Primary contacts</h2>
      <ul className="mt-4 space-y-4">
        {list.length === 0 ? (
          <li className="text-sm text-[#64748b]">No contacts returned for this college.</li>
        ) : (
          list.map((c) => (
            <li key={c.user_id} className="flex items-start gap-3">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-xs font-semibold text-[#475569]"
                aria-hidden
              >
                {c.avatar_initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-[#0f172a]">{c.name}</p>
                {c.title_line ? <p className="text-xs text-[#64748b]">{c.title_line}</p> : null}
                {c.email ? <p className="truncate text-xs text-[#94a3b8]">{c.email}</p> : null}
              </div>
              <span className="shrink-0 rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[10px] font-medium text-[#64748b]">
                {c.role_label}
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function UsageLimitsCard({ limits }: { limits: TenantDetailPage["usage_limits"] }) {
  return (
    <div className={cn(saShell.card, "p-5")}>
      <h2 className="text-[15px] font-semibold text-[#0f172a]">Usage against plan limits</h2>
      <p className="mt-0.5 text-xs text-[#64748b]">Current consumption vs entitlements</p>
      <ul className="mt-4 space-y-4">
        {limits.length === 0 ? (
          <li className="text-sm text-[#64748b]">No usage metrics returned.</li>
        ) : (
          limits.map((row) => (
            <li key={row.key}>
              <div className="flex justify-between text-sm">
                <span className="text-[#334155]">
                  {row.label} · {row.detail}
                </span>
                <span className="tabular-nums text-[#64748b]">{row.percent}%</span>
              </div>
              <div className="mt-2">
                <StorageUsageBar percent={row.percent} tone={row.tone} />
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function ActivityCard({ activity }: { activity: TenantDetailPage["activity"] }) {
  return (
    <div className={cn(saShell.card, "p-5")}>
      <h2 className="text-[15px] font-semibold text-[#0f172a]">Recent activity</h2>
      <ul className="relative mt-4 space-y-0 border-l border-[#e2e8f0] pl-4">
        {activity.length === 0 ? (
          <li className="text-sm text-[#64748b]">No recent activity.</li>
        ) : (
          activity.map((item) => (
            <li key={item.id} className="relative pb-5 pl-3 last:pb-0">
              <span
                className="absolute -left-[21px] top-1.5 size-2.5 rounded-full border-2 border-white bg-[#2563eb] ring-1 ring-[#dbeafe]"
                aria-hidden
              />
              <div className="flex gap-2 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#0f172a]">{item.headline}</p>
                  {item.detail ? <p className="mt-0.5 text-xs text-[#64748b]">{item.detail}</p> : null}
                </div>
                <span className="shrink-0 text-xs text-[#94a3b8]">{item.time_label}</span>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function SubscriptionPanel({
  sub,
  compact,
}: {
  sub: TenantDetailPage["subscription"];
  compact?: boolean;
}) {
  return (
    <div className={cn(saShell.card, "p-5")}>
      {!compact ? (
        <h2 className="mb-4 text-lg font-semibold text-[#0f172a]">Subscription</h2>
      ) : (
        <p className="mb-3 flex items-center justify-between text-[15px] font-semibold text-[#0f172a]">
          Subscription
          <span className="text-xs font-medium text-[#2563eb]">Manage</span>
        </p>
      )}
      <dl className="space-y-3 text-sm">
        <DetailRow label="Plan">
          {sub.plan_label ? <DotPill label={sub.plan_label} tone={sub.plan_tone} variant="plan" /> : "—"}
        </DetailRow>
        <DetailRow label="Billing cycle" value={sub.billing_cycle ?? "—"} />
        <DetailRow label="Contract value" value={sub.contract_value_display ?? "—"} />
        <DetailRow label="Renewal date" value={sub.renewal_display ?? "—"} />
        <DetailRow label="Auto-renew">
          <span
            className={cn(
              "inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
              sub.auto_renew ? "bg-[#2563eb]" : "bg-[#cbd5e1]",
            )}
            aria-hidden
          >
            <span
              className={cn(
                "size-5 rounded-full bg-white shadow-sm transition-transform",
                sub.auto_renew ? "translate-x-5" : "translate-x-0",
              )}
            />
          </span>
        </DetailRow>
        <DetailRow label="Payment status">
          <DotPill label={sub.payment_status_label} tone={sub.payment_status_tone} />
        </DetailRow>
      </dl>
    </div>
  );
}

function DetailRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-[#64748b]">{label}</dt>
      <dd className="font-medium text-[#0f172a]">{children ?? value}</dd>
    </div>
  );
}

function ModulesPanel({
  tenantId,
  modules,
  summary,
}: {
  tenantId: string;
  modules: TenantDetailPage["modules"];
  summary?: TenantDetailModulesSummary | null;
}) {
  const safeSummary = summary ?? DEFAULT_TENANT_MODULES_SUMMARY;
  const entitlementsHref = `/entitlements?tenant_id=${encodeURIComponent(tenantId)}`;

  return (
    <div className={cn(saShell.card, "overflow-hidden")}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f1f5f9] px-5 py-4">
        <div>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Enabled modules</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">{safeSummary.subtitle}</p>
        </div>
        <Link
          href={entitlementsHref}
          className={cn(tenantHeaderPrimaryActionClass, "inline-flex items-center justify-center")}
        >
          Manage entitlements
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#f8fafc] text-xs text-[#64748b]">
            <tr>
              {["Module", "Source", "Usage", "Limit", "Enabled on", "Status"].map((h) => (
                <th key={h} className="px-5 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {modules.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-[#64748b]">
                  No modules in the platform catalog for this college.
                </td>
              </tr>
            ) : (
              modules.map((row) => (
                <tr key={row.module_key} className="hover:bg-[#fafbfc]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <TenantDetailModuleIcon iconKey={row.icon_key} />
                      <span className="font-medium text-[#0f172a]">{row.label}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#64748b]">{row.source}</td>
                  <td className="px-5 py-3 text-[#334155]">{row.usage_display}</td>
                  <td className="px-5 py-3 text-[#334155]">{row.limit_display}</td>
                  <td className="px-5 py-3 text-[#64748b]">{row.enabled_on ?? "—"}</td>
                  <td className="px-5 py-3">
                    <DotPill label={row.status_label} tone={row.status_tone} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AuditPanel({ rows }: { rows: TenantDetailPage["audit_log"] }) {
  return (
    <div className={cn(saShell.card, "overflow-hidden")}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1f5f9] px-5 py-4">
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Tenant change history</h2>
        <Button type="button" variant="outline" className="h-9">
          Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
            <tr>
              {["Timestamp", "Actor", "Action", "Change", "IP"].map((h) => (
                <th key={h} className="px-5 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f5f9]">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-[#64748b]">
                  No audit entries yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-[#64748b]">{row.timestamp_display}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-[#0f172a]">{row.actor_name}</p>
                    {row.actor_role ? <p className="text-xs text-[#94a3b8]">{row.actor_role}</p> : null}
                  </td>
                  <td className="px-5 py-3">
                    <DotPill label={row.action_label} tone={row.action_tone} />
                  </td>
                  <td className="px-5 py-3 text-[#334155]">{row.change_summary}</td>
                  <td className="px-5 py-3">
                    {row.ip_address ? (
                      <span className="rounded-full bg-[#f1f5f9] px-2 py-0.5 font-mono text-xs text-[#64748b]">
                        {row.ip_address}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PlaceholderPanel({ tab }: { tab: string }) {
  return (
    <div className={cn(saShell.card, "flex flex-col items-center px-6 py-14 text-center")}>
      <MoreHorizontal className="size-8 text-[#94a3b8]" aria-hidden />
      <p className="mt-3 text-sm font-medium text-[#0f172a]">
        {tab.charAt(0).toUpperCase() + tab.slice(1)} will use a dedicated API endpoint.
      </p>
      <p className="mt-1 text-xs text-[#64748b]">
        Overview, subscription, modules, and audit on this page are live from the backend today.
      </p>
    </div>
  );
}

function EditCollegeDrawer({
  name,
  email,
  onClose,
  onSave,
}: {
  name: string;
  email?: string | null;
  onClose: () => void;
  onSave: (payload: { name?: string; institution_email?: string | null }) => Promise<void>;
}) {
  const [draftName, setDraftName] = useState(name);
  const [draftEmail, setDraftEmail] = useState(email ?? "");
  const [saving, setSaving] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" className="absolute inset-0 bg-[#0f172a]/40" aria-label="Close" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#f1f5f9] px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">Edit college details</h2>
            <p className="mt-0.5 text-sm text-[#64748b]">Changes are recorded in the audit log.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-[#f8fafc]">
            <X className="size-5 text-[#64748b]" />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <FormField label="College name" id="college-name">
            <Input id="college-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} />
          </FormField>
          <FormField label="Official email" id="college-email">
            <Input
              id="college-email"
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
            />
          </FormField>
        </div>
        <div className="flex gap-2 border-t border-[#f1f5f9] px-5 py-4">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8]"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              try {
                await onSave({
                  name: draftName.trim() || undefined,
                  institution_email: draftEmail.trim() || null,
                });
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </aside>
    </div>
  );
}

function FormField({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div>
      <Label htmlFor={id} className="text-sm text-[#334155]">
        {label}
      </Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function TenantDetailSkeleton() {
  return (
    <div className="space-y-5" aria-busy>
      <Shimmer className="h-4 w-32" />
      <SkeletonCard className="p-6">
        <div className="flex gap-4">
          <Shimmer className="size-16 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Shimmer className="h-7 w-64 max-w-full" />
            <Shimmer className="h-4 w-48" variant="muted" />
          </div>
        </div>
      </SkeletonCard>
      <Shimmer className="h-10 w-full max-w-2xl" />
      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonCard className="min-h-[240px] lg:col-span-2" />
        <SkeletonCard className="min-h-[240px]" />
      </div>
    </div>
  );
}