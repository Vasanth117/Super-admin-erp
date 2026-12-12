"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, MoreHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

import {
  createApiKey,
  createWebhookEndpoint,
  fetchApiDeveloperPage,
  fetchApiKeyCreateForm,
  revokeApiKey,
} from "@/features/super-admin/api/api-developer-page";
import {
  ApiKeyCreateModal,
  ApiKeyRevealModal,
  ApiKeyRevokeModal,
  WebhookCreateModal,
} from "@/features/super-admin/components/api-developer/api-developer-modals";
import { BillingFeedbackModal } from "@/features/super-admin/components/billing/billing-feedback-modal";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { apiDeveloperPageKey, apiKeyCreateFormKey } from "@/features/super-admin/query-keys";
import type {
  ApiDeveloperPage,
  ApiKeyCreateResult,
  ApiKeyRow,
} from "@/features/super-admin/types/platform-api-developer-page";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const AVATAR_BG: Record<string, string> = {
  pink: "bg-[#fce7f3] text-[#be185d]",
  violet: "bg-[#ede9fe] text-[#6d28d9]",
  blue: "bg-[#dbeafe] text-[#1d4ed8]",
  amber: "bg-[#fef3c7] text-[#b45309]",
  slate: "bg-[#f1f5f9] text-[#475569]",
};

export function ApiDeveloperPageScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "api_keys";
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [webhookOpen, setWebhookOpen] = useState(false);
  const [reveal, setReveal] = useState<ApiKeyCreateResult | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<ApiKeyRow | null>(null);
  const [feedback, setFeedback] = useState({
    open: false,
    title: "",
    message: "",
    tone: "success" as "success" | "error",
  });

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: apiDeveloperPageKey(tab),
    queryFn: () => fetchApiDeveloperPage(tab),
  });

  const createFormQuery = useQuery({
    queryKey: apiKeyCreateFormKey(),
    queryFn: fetchApiKeyCreateForm,
    enabled: createOpen && Boolean(data?.can_manage),
    meta: { suppressErrorModal: true },
  });

  const createMutation = useMutation({
    mutationFn: createApiKey,
    onSuccess: (result) => {
      setCreateOpen(false);
      setReveal(result);
      void queryClient.invalidateQueries({ queryKey: ["super-admin", "api-developer-page"] });
    },
    onError: (error: Error) => {
      setFeedback({
        open: true,
        title: "Could not create key",
        message: error.message || "Check scopes and try again.",
        tone: "error",
      });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: ({ keyId, confirm }: { keyId: string; confirm: string }) => revokeApiKey(keyId, confirm),
    onSuccess: () => {
      setRevokeTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["super-admin", "api-developer-page"] });
    },
    onError: (error: Error) => {
      setFeedback({
        open: true,
        title: "Could not revoke key",
        message: error.message || "Try again.",
        tone: "error",
      });
    },
  });

  const webhookMutation = useMutation({
    mutationFn: createWebhookEndpoint,
    onSuccess: () => {
      setWebhookOpen(false);
      setFeedback({
        open: true,
        title: "Webhook added",
        message: "The endpoint is active. Deliveries will appear in Recent deliveries.",
        tone: "success",
      });
      void queryClient.invalidateQueries({ queryKey: ["super-admin", "api-developer-page"] });
    },
    onError: (error: Error) => {
      setFeedback({
        open: true,
        title: "Could not add webhook",
        message: error.message || "Check the URL and events.",
        tone: "error",
      });
    },
  });

  function setTab(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", next);
    router.push(`/api-developer?${params.toString()}`);
  }

  if (isLoading && !data) return <Shimmer className="h-[720px] w-full min-w-0 rounded-xl" />;

  if (isError && !data) {
    const message =
      error instanceof Error ? error.message : "This page could not be loaded with your current role.";
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white p-8 text-center">
        <p className="text-lg font-semibold text-[#0f172a]">API & developer</p>
        <p className="max-w-md text-sm text-[#64748b]">{message}</p>
        <Button type="button" variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          Try again
        </Button>
      </div>
    );
  }

  const activeTab = data?.active_tab ?? tab;
  const usageSeries = data?.usage_series ?? [];
  const hasUsageTraffic = usageSeries.some((p) => p.success + p.errors > 0);
  const maxSuccess = Math.max(...usageSeries.map((p) => Math.max(p.success, p.errors)), 0);
  const topEndpoints = data?.top_endpoints ?? [];

  return (
    <div className="min-w-0 w-full max-w-none space-y-6">
      <BillingFeedbackModal
        open={feedback.open}
        title={feedback.title}
        message={feedback.message}
        tone={feedback.tone}
        onClose={() => setFeedback((f) => ({ ...f, open: false }))}
      />
      {reveal ? <ApiKeyRevealModal result={reveal} onClose={() => setReveal(null)} /> : null}
      {revokeTarget ? (
        <ApiKeyRevokeModal
          keyName={revokeTarget.name}
          keyDisplay={revokeTarget.key_display}
          pending={revokeMutation.isPending}
          onClose={() => setRevokeTarget(null)}
          onConfirm={(confirm) => revokeMutation.mutate({ keyId: revokeTarget.key_id, confirm })}
        />
      ) : null}
      <ApiKeyCreateModal
        open={createOpen}
        form={createFormQuery.data}
        pending={createMutation.isPending}
        onClose={() => setCreateOpen(false)}
        onSubmit={(payload) => createMutation.mutate(payload)}
      />
      <WebhookCreateModal
        open={webhookOpen}
        eventOptions={data?.webhook_event_options ?? []}
        pending={webhookMutation.isPending}
        onClose={() => setWebhookOpen(false)}
        onSubmit={(payload) => webhookMutation.mutate(payload)}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold leading-9 tracking-tight text-[#0f172a]">
            {data?.page_title ?? "API & developer"}
          </h1>
          <p className="mt-1.5 max-w-[706px] text-sm text-[#64748b]">{data?.page_subtitle ?? ""}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <a
            href={data?.docs_url ?? "http://127.0.0.1:8002/docs"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155] hover:bg-[#f8fafc]"
          >
            API docs
            <ExternalLink className="ml-1.5 size-3.5" />
          </a>
          {data?.can_manage ? (
            <Button
              type="button"
              className="h-10 border-transparent bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8]"
              onClick={() => setCreateOpen(true)}
            >
              Create API key
            </Button>
          ) : null}
        </div>
      </div>

      <div className="flex w-full flex-wrap gap-1 border-b border-[#e2e8f0]">
        {(data?.tabs ?? []).map((item) => {
          const active = item.tab_key === activeTab;
          return (
            <button
              key={item.tab_key}
              type="button"
              onClick={() => setTab(item.tab_key)}
              className={cn(
                "mb-[-1px] inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-[13px] transition-colors",
                active
                  ? "border-[#2563eb] font-semibold text-[#2563eb]"
                  : "border-transparent font-medium text-[#64748b] hover:text-[#334155]",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-[11px] font-medium",
                  active ? "bg-[#eff6ff] text-[#2563eb]" : "bg-[#f1f5f9] text-[#64748b]",
                )}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === "api_keys" && (
        <>
          <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs font-medium text-[#64748b]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Key</th>
                  <th className="px-4 py-3">Scope</th>
                  <th className="px-4 py-3">Tenant</th>
                  <th className="px-4 py-3">Last used</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3 w-10" />
                </tr>
              </thead>
              <tbody>
                {(data?.api_keys ?? []).map((row) => (
                  <tr key={row.key_id} className="border-b border-[#f8fafc] last:border-0">
                    <td className="px-4 py-3.5 font-medium text-[#0f172a]">{row.name}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-md bg-[#f8fafc] px-2 py-1 font-mono text-xs text-[#64748b] ring-1 ring-[#f1f5f9]">
                        {row.key_display}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#475569]">{row.scope_label}</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-2">
                        {row.tenant_label !== "Platform" ? (
                          <span
                            className={cn(
                              "inline-flex size-7 items-center justify-center rounded-md text-[10px] font-semibold",
                              AVATAR_BG[row.tenant_avatar_tone] ?? AVATAR_BG.slate,
                            )}
                          >
                            {row.tenant_initials}
                          </span>
                        ) : null}
                        <span className="truncate text-[#334155]">{row.tenant_label}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[#64748b]">{row.last_used_label}</td>
                    <td
                      className={cn(
                        "px-4 py-3.5",
                        row.expires_tone === "danger" ? "font-medium text-[#dc2626]" : "text-[#64748b]",
                      )}
                    >
                      {row.expires_label}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {row.can_revoke ? (
                        <ApiKeyRowMenu onRevoke={() => setRevokeTarget(row)} />
                      ) : null}
                    </td>
                  </tr>
                ))}
                {(data?.api_keys.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#64748b]">
                      No API keys yet. Create one to integrate external systems.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {hasUsageTraffic ? (
              <UsageChart series={usageSeries} maxSuccess={Math.max(maxSuccess, 1)} />
            ) : (
              <MetricsEmptyState
                title="API requests"
                subtitle="Last 7 days"
                message="No API traffic recorded yet. Traffic appears here after keys are used against the platform API."
              />
            )}
            {topEndpoints.length > 0 ? (
              <TopEndpoints rows={topEndpoints} />
            ) : (
              <MetricsEmptyState
                title="Top endpoints"
                subtitle="By request volume"
                message="No endpoint stats yet. They are derived from platform API request logs."
              />
            )}
          </div>
        </>
      )}

      {activeTab === "webhooks" && (
        <WebhooksTab
          rows={data?.webhooks ?? []}
          title={data?.delivery_log_title ?? ""}
          lines={data?.delivery_lines ?? []}
          canManage={Boolean(data?.can_manage)}
          onAdd={() => setWebhookOpen(true)}
        />
      )}

      {activeTab === "usage" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {hasUsageTraffic ? (
            <UsageChart series={usageSeries} maxSuccess={Math.max(maxSuccess, 1)} />
          ) : (
            <MetricsEmptyState
              title="API requests"
              subtitle="Last 7 days"
              message="No API traffic recorded in the last seven days."
            />
          )}
          {topEndpoints.length > 0 ? (
            <TopEndpoints rows={topEndpoints} />
          ) : (
            <MetricsEmptyState
              title="Top endpoints"
              subtitle="By request volume"
              message="No endpoint stats yet."
            />
          )}
        </div>
      )}

      {activeTab === "request_logs" && <RequestLogsTab rows={data?.request_logs ?? []} />}
    </div>
  );
}

function formatLakhs(value: number): string {
  if (value >= 100_000) return `${(value / 100_000).toFixed(1).replace(".0", "")}L`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

function UsageChart({
  series,
  maxSuccess,
}: {
  series: { day_label: string; success: number; errors: number }[];
  maxSuccess: number;
}) {
  const chartH = 160;
  const chartW = 320;
  const pad = 8;
  const successPoints = series.map((p, i) => {
    const x = pad + (i / Math.max(series.length - 1, 1)) * (chartW - pad * 2);
    const y = pad + (1 - p.success / maxSuccess) * (chartH - pad * 2);
    return `${x},${y}`;
  });
  const errorPoints = series.map((p, i) => {
    const x = pad + (i / Math.max(series.length - 1, 1)) * (chartW - pad * 2);
    const y = pad + (1 - p.errors / maxSuccess) * (chartH - pad * 2);
    return `${x},${y}`;
  });
  const yTicks = [0.25, 0.5, 0.75, 1].map((r) => ({
    y: pad + (1 - r) * (chartH - pad * 2),
    label: formatLakhs(maxSuccess * r),
  }));

  return (
    <section className="rounded-xl border border-[#e2e8f0] bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-[#0f172a]">API requests</p>
          <p className="text-xs text-[#64748b]">Last 7 days</p>
        </div>
        <div className="flex gap-3 text-xs text-[#64748b]">
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-[#22c55e]" /> 2xx
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full bg-[#ef4444]" /> 4xx / 5xx
          </span>
        </div>
      </div>
      <div className="mt-4 flex gap-3">
        <div className="flex flex-col justify-between py-1 text-[10px] text-[#94a3b8]">
          {[...yTicks].reverse().map((t) => (
            <span key={t.label}>{t.label}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-[160px] w-full">
            {yTicks.map((t) => (
              <line
                key={`grid-${t.label}`}
                x1={pad}
                x2={chartW - pad}
                y1={t.y}
                y2={t.y}
                stroke="#f1f5f9"
                strokeWidth={1}
              />
            ))}
            <polyline
              fill="none"
              stroke="#ef4444"
              strokeWidth={2}
              strokeLinejoin="round"
              points={errorPoints.join(" ")}
              opacity={0.9}
            />
            <polyline
              fill="none"
              stroke="#22c55e"
              strokeWidth={2.5}
              strokeLinejoin="round"
              points={successPoints.join(" ")}
            />
          </svg>
          <div className="mt-1 flex justify-between px-2 text-[10px] text-[#94a3b8]">
            {series.map((p) => (
              <span key={p.day_label}>{p.day_label}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ApiKeyRowMenu({ onRevoke }: { onRevoke: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="relative inline-block text-left" ref={ref}>
      <button
        type="button"
        className="rounded-lg p-1.5 text-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#475569]"
        aria-label="Key actions"
        onClick={() => setOpen((v) => !v)}
      >
        <MoreHorizontal className="size-4" />
      </button>
      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10 cursor-default"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-20 mt-1 w-36 rounded-lg border border-[#e2e8f0] bg-white py-1 shadow-lg">
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-sm text-[#dc2626] hover:bg-[#fef2f2]"
              onClick={() => {
                setOpen(false);
                onRevoke();
              }}
            >
              Revoke key
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

function MetricsEmptyState({
  title,
  subtitle,
  message,
}: {
  title: string;
  subtitle: string;
  message: string;
}) {
  return (
    <section className="flex min-h-[220px] flex-col justify-center rounded-xl border border-[#e2e8f0] bg-white p-5">
      <p className="text-sm font-semibold text-[#0f172a]">{title}</p>
      <p className="text-xs text-[#64748b]">{subtitle}</p>
      <p className="mt-4 text-sm text-[#64748b]">{message}</p>
    </section>
  );
}

function TopEndpoints({ rows }: { rows: { method: string; path: string; volume_label: string; volume_ratio: number }[] }) {
  return (
    <section className="rounded-xl border border-[#e2e8f0] bg-white p-4">
      <p className="text-sm font-semibold text-[#0f172a]">Top endpoints</p>
      <ul className="mt-4 space-y-3">
        {rows.map((row) => (
          <li key={`${row.method}-${row.path}`}>
            <div className="flex justify-between text-xs">
              <span className="font-mono text-[#334155]">
                {row.method} {row.path}
              </span>
              <span className="text-[#64748b]">{row.volume_label}</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-[#f1f5f9]">
              <div className="h-2 rounded-full bg-[#2563eb]" style={{ width: `${row.volume_ratio * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function WebhooksTab({
  rows,
  title,
  lines,
  canManage,
  onAdd,
}: {
  rows: ApiDeveloperPage["webhooks"];
  title: string;
  lines: { line: string }[];
  canManage: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {canManage ? (
          <Button
            type="button"
            className="h-10 bg-[#2563eb] text-sm font-semibold text-white hover:bg-[#1d4ed8]"
            onClick={onAdd}
          >
            Add endpoint
          </Button>
        ) : null}
      </div>
      <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs text-[#64748b]">
            <tr>
              <th className="px-4 py-3">Endpoint</th>
              <th className="px-4 py-3">Events</th>
              <th className="px-4 py-3">Success (24h)</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.webhook_id} className="border-b border-[#f8fafc]">
                <td className="max-w-[240px] truncate px-4 py-3 font-mono text-xs">{row.endpoint_url}</td>
                <td className="px-4 py-3 text-xs text-[#475569]">{row.events_label}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 rounded-full bg-[#f1f5f9]">
                      <div
                        className={cn(
                          "h-1.5 rounded-full",
                          row.success_rate >= 95 ? "bg-[#22c55e]" : "bg-[#ef4444]",
                        )}
                        style={{ width: `${row.success_rate}%` }}
                      />
                    </div>
                    <span className="text-xs text-[#64748b]">{row.success_label}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusDot label={row.status_label} tone={row.status_tone} />
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-[#64748b]">
                  No webhook endpoints configured.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {title ? (
        <div className="rounded-xl border border-[#e2e8f0] bg-[#0f172a] p-4">
          <p className="text-sm font-medium text-[#e2e8f0]">{title}</p>
          <ul className="mt-3 space-y-2 font-mono text-xs text-[#cbd5e1]">
            {lines.map((l) => (
              <li key={l.line}>{l.line}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function RequestLogsTab({ rows }: { rows: ApiDeveloperPage["request_logs"] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#f1f5f9] bg-[#fafbfc] text-xs text-[#64748b]">
          <tr>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3">Request</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Duration</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.log_id} className="border-b border-[#f8fafc]">
              <td className="px-4 py-3 text-[#64748b]">{row.timestamp_label}</td>
              <td className="px-4 py-3 font-mono text-xs">
                {row.method} {row.path}
              </td>
              <td className={cn("px-4 py-3 font-medium", row.status_tone === "success" ? "text-[#16a34a]" : "text-[#dc2626]")}>
                {row.status_code}
              </td>
              <td className="px-4 py-3 text-[#64748b]">{row.duration_label}</td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-10 text-center text-sm text-[#64748b]">
                No request logs yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

function StatusDot({ label, tone }: { label: string; tone: string }) {
  const dot =
    tone === "success" ? "bg-[#22c55e]" : tone === "warning" ? "bg-[#a855f7]" : "bg-[#94a3b8]";
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#334155]">
      <span className={cn("size-2 rounded-full", dot)} />
      {label}
    </span>
  );
}
