"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { createCatalogPlan, fetchPlansCreateForm } from "@/features/super-admin/api/plans-page";
import { Shimmer } from "@/features/super-admin/components/dashboard/dashboard-shimmer";
import { PlanEditModulesPanel } from "@/features/super-admin/components/plans/plan-edit-modules-panel";
import { PlansCreatePreview } from "@/features/super-admin/components/plans/plans-create-preview";
import { superAdminQueryKeys } from "@/features/super-admin/query-keys";
import type {
  PlanCatalogCreatePayload,
  PlanLimitField,
  PlanModuleEditorRow,
  PlansCreateForm,
} from "@/features/super-admin/types/plans-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEFAULT_LIMIT_FIELDS: PlanLimitField[] = [
  { key: "max_students", label: "Max students", required: true },
  { key: "admin_seats", label: "Admin seats", required: true },
  { key: "storage_gb", label: "Storage (GB)", required: true },
  { key: "api_calls_per_month", label: "API calls / month", required: false },
  { key: "sms_credits_per_month", label: "SMS credits / month", required: false },
  { key: "custom_domains", label: "Custom domains", required: false },
  { key: "support_sla", label: "Support SLA", required: false },
];

function slugCode(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function rupeesFromCents(cents: number): string {
  return Math.round(cents / 100).toLocaleString("en-IN");
}

function centsFromRupeeInput(raw: string): number {
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

function applyTierDefaults(form: PlansCreateForm, tier: string) {
  const defaults = form.tier_defaults[tier];
  if (!defaults) return { limits: {} as Record<string, string>, modules: form.modules };
  const limits: Record<string, string> = {};
  for (const [key, val] of Object.entries(defaults.limits)) {
    limits[key] = val === undefined || val === null ? "" : String(val);
  }
  const modules = form.modules.map((m) => ({
    ...m,
    status: defaults.module_statuses[m.code] ?? m.status,
  }));
  return { limits, modules };
}

export function PlanCreateScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: form, isLoading, isError, error, refetch } = useQuery({
    queryKey: superAdminQueryKeys.plansCreateForm(),
    queryFn: fetchPlansCreateForm,
  });

  const [code, setCode] = useState("");
  const [codeTouched, setCodeTouched] = useState(false);
  const [name, setName] = useState("");
  const [tier, setTier] = useState("basic");
  const [description, setDescription] = useState("");
  const [annualInr, setAnnualInr] = useState("");
  const [monthlyInr, setMonthlyInr] = useState("");
  const [trialDays, setTrialDays] = useState(0);
  const [visibility, setVisibility] = useState<"public" | "internal">("public");
  const [limits, setLimits] = useState<Record<string, string>>({});
  const [modules, setModules] = useState<PlanModuleEditorRow[]>([]);
  const [billingPreview, setBillingPreview] = useState<"annual" | "monthly">("annual");
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!form) return;
    setTier(form.tier_options.find((t) => t.value === "basic")?.value ?? form.tier_options[0]?.value ?? "basic");
    setModules(form.modules);
    setTrialDays(form.trial_day_options.includes(14) ? 14 : form.trial_day_options[0] ?? 0);
  }, [form]);

  useEffect(() => {
    if (!form) return;
    const { limits: nextLimits, modules: nextModules } = applyTierDefaults(form, tier);
    setLimits(nextLimits);
    setModules(nextModules);
  }, [form, tier]);

  useEffect(() => {
    if (codeTouched || !name.trim()) return;
    setCode(slugCode(name));
  }, [name, codeTouched]);

  const createMutation = useMutation({
    mutationFn: createCatalogPlan,
    onSuccess: async (plan) => {
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: ["super-admin", "plans-page"] });
      router.push(`/plans/${encodeURIComponent(plan.code)}`);
    },
    onError: (e) => setActionError(e instanceof Error ? e.message : "Could not create plan"),
  });

  const limitFields =
    form && Array.isArray(form.limit_fields) && form.limit_fields.length > 0
      ? form.limit_fields
      : DEFAULT_LIMIT_FIELDS;

  const tierLabel = form?.tier_options.find((t) => t.value === tier)?.label ?? tier;
  const includedCount = modules.filter((m) => m.status === "included").length;
  const codeValid = /^[a-z0-9][a-z0-9-]{1,63}$/.test(code);
  const canSubmit =
    name.trim().length >= 2 && codeValid && tier && !createMutation.isPending;

  const previewModel = useMemo(
    () => ({
      name,
      description,
      billingMode: billingPreview,
      annualCents: centsFromRupeeInput(annualInr),
      monthlyCents: centsFromRupeeInput(monthlyInr),
      trialDays,
      visibility,
      limits,
      modules,
      modulesTotal: form?.modules_total_count ?? modules.length,
      tierLabel,
    }),
    [
      name,
      description,
      billingPreview,
      annualInr,
      monthlyInr,
      trialDays,
      visibility,
      limits,
      modules,
      form?.modules_total_count,
      tierLabel,
    ],
  );

  const buildPayload = (): PlanCatalogCreatePayload => {
    const annualCents = centsFromRupeeInput(annualInr);
    const monthlyCents = centsFromRupeeInput(monthlyInr);
    const primaryCents = billingPreview === "annual" ? annualCents : monthlyCents;
    return {
      code,
      name: name.trim(),
      tier,
      billing_interval: billingPreview === "annual" ? "yearly" : "monthly",
      price_cents: primaryCents,
      currency: form?.default_currency ?? "INR",
      trial_days: trialDays,
      description: description.trim(),
      annual_price_cents: annualCents,
      monthly_price_cents: monthlyCents,
      visibility,
      max_students: Number(String(limits.max_students ?? "").replace(/,/g, "")) || 0,
      admin_seats: Number(String(limits.admin_seats ?? "").replace(/,/g, "")) || 0,
      storage_gb: Number(String(limits.storage_gb ?? "").replace(/,/g, "")) || 0,
      api_calls_per_month: Number(String(limits.api_calls_per_month ?? "").replace(/,/g, "")) || 0,
      sms_credits_per_month: Number(String(limits.sms_credits_per_month ?? "").replace(/,/g, "")) || 0,
      custom_domains: Number(String(limits.custom_domains ?? "").replace(/,/g, "")) || 0,
      support_sla: limits.support_sla ?? "",
      module_statuses: Object.fromEntries(modules.map((m) => [m.code, m.status])),
    };
  };

  if (isLoading && !form) return <Shimmer className="h-[640px] w-full rounded-xl" />;
  if (isError || !form) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-[#dc2626]">{error instanceof Error ? error.message : "Could not load create form"}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      <Link href="/plans" className="inline-flex text-sm font-medium text-[#2563eb] hover:underline">
        ← Subscription plans
      </Link>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">Create subscription plan</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#64748b]">
            Set pricing, limits, and included modules. The preview on the right updates as you type.
          </p>
        </div>
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => createMutation.mutate(buildPayload())}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-60"
        >
          {createMutation.isPending ? "Creating…" : "Create plan"}
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="min-w-0 space-y-5">
          <section className={cn(saShell.card, "p-5")}>
            <h2 className="border-b border-[#f1f5f9] pb-3 text-[15px] font-semibold text-[#0f172a]">Plan details</h2>
            <div className="mt-5 space-y-4">
              <Field label="Plan name" required>
                <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Professional" />
              </Field>
              <Field label="Plan code" required hint="Used in URLs and billing integrations.">
                <input
                  className={inputCls}
                  value={code}
                  onChange={(e) => {
                    setCodeTouched(true);
                    setCode(slugCode(e.target.value));
                  }}
                  placeholder="e.g. professional"
                />
              </Field>
              <Field label="Tier" required hint="Applies suggested limits and default module bundle.">
                <select className={inputCls} value={tier} onChange={(e) => setTier(e.target.value)}>
                  {form.tier_options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Description">
                <textarea
                  className={cn(inputCls, "min-h-[88px] resize-y py-2.5")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Shown on the plan card and checkout."
                />
              </Field>
              <PreviewBillingToggle value={billingPreview} onChange={setBillingPreview} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Annual price (₹)" required>
                  <input className={inputCls} value={annualInr} onChange={(e) => setAnnualInr(e.target.value)} inputMode="numeric" />
                </Field>
                <Field label="Monthly price (₹)" required>
                  <input className={inputCls} value={monthlyInr} onChange={(e) => setMonthlyInr(e.target.value)} inputMode="numeric" />
                </Field>
              </div>
              <PreviewPriceHint annual={annualInr} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Trial length">
                  <select className={inputCls} value={trialDays} onChange={(e) => setTrialDays(Number(e.target.value))}>
                    {form.trial_day_options.map((d) => (
                      <option key={d} value={d}>
                        {d === 0 ? "No trial" : `${d} days`}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Visibility">
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {(form.visibility_options ?? ["public", "internal"]).map((opt) => {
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
            </div>
          </section>

          <section className={cn(saShell.card, "p-5")}>
            <h2 className="border-b border-[#f1f5f9] pb-3 text-[15px] font-semibold text-[#0f172a]">Limits</h2>
            <p className="mt-2 text-xs text-[#64748b]">Pre-filled from tier; adjust before creating the plan.</p>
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

          <PlanEditModulesPanel
            createMode
            modules={modules}
            includedCount={includedCount}
            totalCount={form.modules_total_count}
            onChange={setModules}
          />
        </div>

        <div className="xl:sticky xl:top-6">
          <PlansCreatePreview model={previewModel} />
        </div>
      </div>

      {actionError ? (
        <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#991b1b]">{actionError}</p>
      ) : null}
    </div>
  );
}

function PreviewBillingToggle({
  value,
  onChange,
}: {
  value: "annual" | "monthly";
  onChange: (v: "annual" | "monthly") => void;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-[#334155]">Preview price display</p>
      <div className="mt-1.5 inline-flex rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-0.5">
        {(["annual", "monthly"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold capitalize",
              value === mode ? "bg-white text-[#0f172a] shadow-sm" : "text-[#64748b]",
            )}
          >
            {mode === "annual" ? "Annual pricing" : "Monthly pricing"}
          </button>
        ))}
      </div>
    </div>
  );
}

function PreviewPriceHint({ annual }: { annual: string }) {
  const a = centsFromRupeeInput(annual);
  if (!a) return null;
  return (
    <p className="text-xs text-[#64748b]">
      ≈ ₹{rupeesFromCents(Math.max(Math.round(a / 12), 0))}/mo if billed monthly
    </p>
  );
}

const inputCls =
  "mt-1.5 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-sm text-[#0f172a] shadow-sm outline-none ring-[#2563eb]/20 transition-shadow focus:ring-2";

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-[#334155]">
      {label}
      {required ? <span className="text-[#dc2626]"> *</span> : null}
      {hint ? <span className="mt-0.5 block text-xs font-normal text-[#64748b]">{hint}</span> : null}
      {children}
    </label>
  );
}