"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { deleteCatalogPlan, fetchPlanEditPage, publishPlan, savePlanDraft } from "@/features/super-admin/api/plans-page";
import { PlansDeleteModal } from "@/features/super-admin/components/plans/plans-delete-modal";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { PlanEditModulesPanel } from "@/features/super-admin/components/plans/plan-edit-modules-panel";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type { PlanEditPage, PlanLimitField, PlanModuleEditorRow } from "@/features/super-admin/types/plans-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function rupeesFromCents(cents: number): string {
  return Math.round(cents / 100).toLocaleString("en-IN");
}

function centsFromRupeeInput(raw: string): number {
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

const DEFAULT_LIMIT_FIELDS: PlanLimitField[] = [
  { key: "max_students", label: "Max students", required: true },
  { key: "admin_seats", label: "Admin seats", required: true },
  { key: "storage_gb", label: "Storage (GB)", required: true },
  { key: "api_calls_per_month", label: "API calls / month", required: false },
  { key: "sms_credits_per_month", label: "SMS credits / month", required: false },
  { key: "custom_domains", label: "Custom domains", required: false },
  { key: "support_sla", label: "Support SLA", required: false },
];

function resolveLimitFields(page: PlanEditPage): PlanLimitField[] {
  if (Array.isArray(page.limit_fields) && page.limit_fields.length > 0) {
    return page.limit_fields;
  }
  return DEFAULT_LIMIT_FIELDS;
}

type Props = { planCode: string };

export function PlanEditScreen({ planCode }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.planEditPage(planCode),
    queryFn: () => fetchPlanEditPage(planCode),
  });

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [annualInr, setAnnualInr] = useState("");
  const [monthlyInr, setMonthlyInr] = useState("");
  const [trialDays, setTrialDays] = useState(30);
  const [visibility, setVisibility] = useState<"public" | "internal">("public");
  const [limits, setLimits] = useState<Record<string, string>>({});
  const [modules, setModules] = useState<PlanModuleEditorRow[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    setName(data.name);
    setDescription(data.description);
    setAnnualInr(rupeesFromCents(data.annual_price_cents));
    setMonthlyInr(rupeesFromCents(data.monthly_price_cents));
    setTrialDays(data.trial_days);
    setVisibility(data.visibility === "internal" ? "internal" : "public");
    const limitVals: Record<string, string> = {};
    const fields = resolveLimitFields(data);
    const limitsObj = data.limits && typeof data.limits === "object" ? data.limits : {};
    for (const field of fields) {
      const raw = limitsObj[field.key];
      limitVals[field.key] = raw === undefined || raw === null ? "" : String(raw);
    }
    setLimits(limitVals);
    setModules(Array.isArray(data.modules) ? data.modules : []);
  }, [data]);

  const buildPayload = () => ({
    name: name.trim(),
    description: description.trim(),
    annual_price_cents: centsFromRupeeInput(annualInr),
    monthly_price_cents: centsFromRupeeInput(monthlyInr),
    trial_days: trialDays,
    visibility,
    max_students: Number(String(limits.max_students ?? "").replace(/,/g, "")) || 0,
    admin_seats: Number(String(limits.admin_seats ?? "").replace(/,/g, "")) || 0,
    storage_gb: Number(String(limits.storage_gb ?? "").replace(/,/g, "")) || 0,
    api_calls_per_month: Number(String(limits.api_calls_per_month ?? "").replace(/,/g, "")) || 0,
    sms_credits_per_month: Number(String(limits.sms_credits_per_month ?? "").replace(/,/g, "")) || 0,
    custom_domains: Number(String(limits.custom_domains ?? "").replace(/,/g, "")) || 0,
    support_sla: limits.support_sla ?? "",
    module_statuses: Object.fromEntries(modules.map((m) => [m.code, m.status])),
  });

  const saveMutation = useMutation({
    mutationFn: () => savePlanDraft(planCode, buildPayload()),
    onSuccess: async () => {
      setActionError(null);
      setSaveNotice("Draft saved. Publish when you are ready to create a new version.");
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.planEditPage(planCode) });
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "plans-page"] });
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Save failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteCatalogPlan(planCode),
    onSuccess: async (result) => {
      setDeleteError(null);
      setDeleteOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "plans-page"] });
      router.push("/plans");
    },
    onError: (e) => setDeleteError(e instanceof Error ? e.message : "Could not delete plan"),
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      await savePlanDraft(planCode, buildPayload());
      return publishPlan(planCode);
    },
    onSuccess: async () => {
      setActionError(null);
      setSaveNotice(null);
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.planEditPage(planCode) });
      await queryClient.invalidateQueries({ queryKey: superAdminQueryKeys.planVersionsPage(planCode) });
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Publish failed"),
  });

  if (isLoading && !data) return <Shimmer className="h-[600px] w-full rounded-xl" />;
  if (isError || !data) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-[#dc2626]">{error instanceof Error ? error.message : "Plan not found"}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const trialOptions = Array.isArray(data.trial_day_options) && data.trial_day_options.length
    ? data.trial_day_options
    : [0, 14, 30, 45, 60];
  const limitFields = resolveLimitFields(data);
  const includedCount = modules.filter((m) => m.status === "included").length;

  return (
    <div className="min-w-0 space-y-5">
      <PlansDeleteModal
        open={deleteOpen}
        pending={deleteMutation.isPending}
        planName={data.name}
        planCode={data.code}
        subscriberCount={data.subscriber_count}
        error={deleteError}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setDeleteOpen(false);
            setDeleteError(null);
          }
        }}
        onConfirm={() => deleteMutation.mutate()}
      />
      <Link href="/plans" className="inline-flex text-sm font-medium text-[#2563eb] hover:underline">
        ← Subscription plans
      </Link>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Edit {data.name} plan</h1>
            <DotPill label={`${data.version_label} · Published`} tone="issued" />
            <DotPill label={data.subscriber_label} tone="muted" />
          </div>
        </div>
        <div className="flex shrink-0 flex-nowrap items-center justify-start gap-2 overflow-x-auto lg:justify-end">
          <button
            type="button"
            disabled={publishMutation.isPending || deleteMutation.isPending}
            onClick={() => setDeleteOpen(true)}
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#fecaca] bg-white px-4 text-sm font-medium text-[#dc2626] hover:bg-[#fef2f2] disabled:opacity-60"
          >
            Delete plan
          </button>
          <Link
            href="/plans"
            className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-lg border border-[#e2e8f0] bg-white px-4 text-sm font-medium text-[#334155]"
          >
            Discard
          </Link>
          <button
            type="button"
            disabled={publishMutation.isPending || deleteMutation.isPending}
            onClick={() => publishMutation.mutate()}
            className="h-10 shrink-0 whitespace-nowrap rounded-lg bg-[#2563eb] px-4 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            {publishMutation.isPending ? "Publishing…" : `Publish as v${data.next_version}`}
          </button>
        </div>
      </div>

      <div className="flex gap-3 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]">
        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>{data.publish_warning}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
        <div className="space-y-5 lg:col-span-2">
          <section className={cn(saShell.card, "p-5")}>
            <h2 className="border-b border-[#f1f5f9] pb-3 text-[15px] font-semibold text-[#0f172a]">Plan details</h2>
            <div className="mt-5 space-y-4">
              <Field label="Plan name" required>
                <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Plan code" required>
                <input className={cn(inputCls, "bg-[#f8fafc] uppercase text-[#64748b]")} value={data.code} readOnly />
              </Field>
              <Field label="Description">
                <textarea
                  className={cn(inputCls, "min-h-[88px] resize-y py-2.5")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Annual price (₹)" required>
                  <input className={inputCls} value={annualInr} onChange={(e) => setAnnualInr(e.target.value)} inputMode="numeric" />
                </Field>
                <Field label="Monthly price (₹)" required>
                  <input className={inputCls} value={monthlyInr} onChange={(e) => setMonthlyInr(e.target.value)} inputMode="numeric" />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Trial length">
                  <select className={inputCls} value={trialDays} onChange={(e) => setTrialDays(Number(e.target.value))}>
                    {trialOptions.map((d) => (
                      <option key={d} value={d}>
                        {d} days
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Visibility">
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {(data.visibility_options ?? ["public", "internal"]).map((opt) => {
                      const v = opt as "public" | "internal";
                      const label = v === "public" ? "Public" : "Internal only";
                      const active = visibility === v;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setVisibility(v)}
                          className={cn(
                            "inline-flex h-10 flex-1 min-w-[120px] items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium",
                            active
                              ? "border-[#2563eb] bg-[#eff6ff] text-[#2563eb]"
                              : "border-[#e2e8f0] bg-white text-[#64748b]",
                          )}
                        >
                          <span
                            className={cn(
                              "size-3.5 rounded-full border-2",
                              active ? "border-[#2563eb] bg-[#2563eb]" : "border-[#cbd5e1]",
                            )}
                          />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => saveMutation.mutate()}
                  disabled={saveMutation.isPending}
                  className="text-sm font-semibold text-[#2563eb] hover:underline disabled:opacity-60"
                >
                  {saveMutation.isPending ? "Saving draft…" : "Save draft"}
                </button>
                {saveNotice ? <span className="text-xs text-[#16a34a]">{saveNotice}</span> : null}
              </div>
            </div>
            <div className="mt-8 border-t border-[#f1f5f9] pt-5">
              <h3 className="text-sm font-semibold text-[#0f172a]">Remove plan</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#64748b]">
                {data.subscriber_count > 0
                  ? `Retires the plan for new sign-ups. ${data.subscriber_label} keep access until renewal.`
                  : "Permanently deletes this plan when no colleges are subscribed."}
              </p>
              <button
                type="button"
                disabled={publishMutation.isPending || deleteMutation.isPending}
                onClick={() => setDeleteOpen(true)}
                className="mt-3 inline-flex h-9 items-center rounded-lg border border-[#fecaca] px-3 text-sm font-medium text-[#dc2626] hover:bg-[#fef2f2] disabled:opacity-60"
              >
                {data.subscriber_count > 0 ? "Retire plan" : "Delete plan"}
              </button>
            </div>
          </section>

          <section className={cn(saShell.card, "p-5")}>
            <h2 className="border-b border-[#f1f5f9] pb-3 text-[15px] font-semibold text-[#0f172a]">Limits</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {limitFields.map((field) => (
                <Field key={field.key} label={field.label} required={field.required}>
                  <input
                    className={inputCls}
                    value={limits[field.key] ?? ""}
                    onChange={(e) => setLimits((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    inputMode={field.key === "support_sla" ? "text" : "numeric"}
                  />
                </Field>
              ))}
            </div>
          </section>
        </div>

        <PlanEditModulesPanel
          planCode={planCode}
          modules={modules}
          includedCount={includedCount}
          totalCount={data.modules_total_count}
          onChange={setModules}
        />
      </div>

      {actionError ? <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]">{actionError}</p> : null}
    </div>
  );
}

const inputCls =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm outline-none ring-[#2563eb]/20 transition-shadow focus:ring-2";

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {children}
    </label>
  );
}