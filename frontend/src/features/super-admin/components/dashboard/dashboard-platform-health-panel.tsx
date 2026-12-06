"use client";

import { useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import { Cpu, Database, HardDrive, Network, Server } from "lucide-react";

import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { DashboardPanel } from "@/features/super-admin/components/dashboard/dashboard-panel-header";
import type { ServiceHealthComponent } from "@/features/super-admin/types/platform-dashboard";
import type { PlatformDashboardPage } from "@/features/super-admin/types/platform-dashboard-page";

type HealthIconKey = "server" | "database" | "cache" | "network" | "cpu";

const ICONS: Record<HealthIconKey, LucideIcon> = {
  server: Server,
  database: Database,
  cache: HardDrive,
  network: Network,
  cpu: Cpu,
};

const HEALTH_META: Record<string, { label: string; icon_key: HealthIconKey }> = {
  api_gateway: { label: "API Gateway", icon_key: "server" },
  api_application: { label: "API Gateway", icon_key: "server" },
  mongodb: { label: "Database cluster", icon_key: "database" },
  redis: { label: "Redis cache", icon_key: "cache" },
  rabbitmq: { label: "Message queue", icon_key: "network" },
  celery_workers: { label: "Background workers", icon_key: "cpu" },
};

type HealthRow = PlatformDashboardPage["platform_health_components"][number];

const METRIC_LABELS: Record<string, string> = {
  ping_failed: "Ping failed",
  broker_unreachable: "Broker unreachable",
  inspect_failed: "Worker inspect failed",
  no_workers_reporting: "No workers reporting",
  inspect_unavailable: "Inspect unavailable",
};

function formatMetric(detail: string | null | undefined): string | null {
  if (!detail) return null;
  const trimmed = detail.trim();
  if (METRIC_LABELS[trimmed]) return METRIC_LABELS[trimmed];
  if (trimmed.includes(" ")) return trimmed;
  return trimmed.replace(/_/g, " ");
}

function statusPresentation(status: string): {
  status_label: string;
  status_tone: HealthRow["status_tone"];
  pillTone: "active" | "warning" | "muted";
} {
  const key = status.toLowerCase();
  if (key === "healthy") {
    return { status_label: "Operational", status_tone: "operational", pillTone: "active" };
  }
  if (key === "degraded") {
    return { status_label: "Degraded", status_tone: "degraded", pillTone: "warning" };
  }
  if (key === "unavailable") {
    return { status_label: "Unavailable", status_tone: "unavailable", pillTone: "warning" };
  }
  return {
    status_label: key.charAt(0).toUpperCase() + key.slice(1),
    status_tone: "unknown",
    pillTone: "muted",
  };
}

function normalizeHealthKey(key: string): string {
  return key.trim().toLowerCase().replace(/\s+/g, "_");
}

function metaForKey(key: string): { label: string; icon_key: HealthIconKey } {
  const normalized = normalizeHealthKey(key);
  if (HEALTH_META[normalized]) {
    return HEALTH_META[normalized];
  }
  if (normalized.includes("mongo") || normalized.includes("database")) {
    return HEALTH_META.mongodb;
  }
  if (normalized.includes("redis") || normalized.includes("cache")) {
    return HEALTH_META.redis;
  }
  if (normalized.includes("rabbit") || normalized.includes("queue") || normalized.includes("broker")) {
    return HEALTH_META.rabbitmq;
  }
  if (normalized.includes("celery") || normalized.includes("worker")) {
    return HEALTH_META.celery_workers;
  }
  if (normalized.includes("api") || normalized.includes("gateway")) {
    return HEALTH_META.api_gateway;
  }
  return {
    label: key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    icon_key: "server",
  };
}

/** Map each probe to a distinct icon (key wins over generic API icon_key). */
function iconKeyForRow(row: HealthRow): HealthIconKey {
  const fromKey = metaForKey(row.key).icon_key;
  if (HEALTH_META[normalizeHealthKey(row.key)]) {
    return fromKey;
  }
  const legacy = row.icon_key === "zap" ? "cache" : row.icon_key;
  const candidate = legacy as HealthIconKey;
  if (candidate && candidate in ICONS) return candidate;
  return fromKey;
}

export function resolveHealthComponents(
  enriched: HealthRow[] | null | undefined,
  raw: ServiceHealthComponent[],
): HealthRow[] {
  if (enriched && enriched.length > 0) {
    return enriched.map((row) => {
      const meta = metaForKey(row.key);
      const icon_key = iconKeyForRow(row);
      return {
        ...row,
        label: row.label || meta.label,
        icon_key,
        metric: formatMetric(row.metric) ?? row.metric,
      };
    });
  }
  return raw.map((component) => {
    const meta = metaForKey(component.name);
    const status = statusPresentation(component.status);
    const row: HealthRow = {
      key: component.name,
      label: meta.label,
      status: component.status,
      status_label: status.status_label,
      status_tone: status.status_tone,
      metric: formatMetric(component.detail),
      icon_key: meta.icon_key,
    };
    return { ...row, icon_key: iconKeyForRow(row) };
  });
}

function overallBadge(overall: string): { label: string; tone: "muted" | "warning" } {
  const key = overall.toLowerCase();
  if (key === "healthy") return { label: "● Healthy", tone: "muted" };
  if (key === "degraded") return { label: "● Degraded", tone: "warning" };
  if (key === "unavailable") return { label: "● Unavailable", tone: "warning" };
  return { label: `● ${overall}`, tone: "muted" };
}

export function DashboardPlatformHealthPanel({
  health,
  components = [],
}: {
  health: PlatformDashboardPage["platform_health"];
  components?: HealthRow[] | null;
}) {
  const items = useMemo(
    () => resolveHealthComponents(components, health.components),
    [components, health.components],
  );
  const badge = overallBadge(health.overall);

  return (
    <DashboardPanel
      title="Platform health"
      badge={badge.label}
      badgeTone={badge.tone}
      actionHref="/monitoring"
      actionLabel="Open monitoring"
    >
      {items.length === 0 ? (
        <p className="px-5 py-8 text-sm text-[#64748b]">Health checks unavailable.</p>
      ) : (
        <ul className="divide-y divide-[#f8fafc]">
          {items.map((component) => {
            const iconKey = iconKeyForRow(component);
            const Icon = ICONS[iconKey] ?? Server;
            const pillTone =
              component.status_tone === "operational"
                ? "active"
                : component.status_tone === "degraded" ||
                    component.status_tone === "unavailable"
                  ? "warning"
                  : "muted";
            return (
              <li key={component.key} className="flex items-center gap-3 px-5 py-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
                  <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#0f172a]">{component.label}</p>
                  {component.metric ? (
                    <p className="mt-0.5 text-xs text-[#94a3b8]">{component.metric}</p>
                  ) : null}
                </div>
                <DotPill label={component.status_label} tone={pillTone} />
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}