"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useRef } from "react";

import {
  WizardField,
  wizardInputClass,
} from "@/features/super-admin/components/onboarding/register/register-wizard-fields";
import type {
  RegistrationWizardConfig,
  RegistrationWizardPlanCard,
  RegistrationWizardPlanFeature,
} from "@/features/super-admin/types/registration-wizard";
import { cn } from "@/lib/utils";

const inputClass = wizardInputClass;

const PLAN_TAGLINES: Record<string, string> = {
  trial: "Evaluate the platform before you commit.",
  starter: "For colleges up to 5,000 students.",
  basic: "Essential modules for smaller campuses.",
  standard: "Balanced coverage for growing colleges.",
  professional: "Most chosen by engineering colleges.",
  enterprise: "Universities and multi-campus groups.",
};

const PLAN_FEATURES_FALLBACK: Record<string, RegistrationWizardPlanFeature[]> = {
  trial: [
    { label: "Full platform trial", included: true },
    { label: "Up to 500 students", included: true },
    { label: "2 admin seats", included: true },
  ],
  starter: [
    { label: "Core academics", included: true },
    { label: "Fees & finance", included: true },
    { label: "5 admin seats", included: true },
    { label: "HR & Payroll", included: false },
    { label: "Advanced analytics", included: false },
  ],
  basic: [
    { label: "Core academics", included: true },
    { label: "Fees & finance", included: true },
    { label: "8 admin seats", included: true },
    { label: "HR & Payroll", included: false },
    { label: "Advanced analytics", included: false },
  ],
  standard: [
    { label: "Everything in Basic", included: true },
    { label: "Library module", included: true },
    { label: "15 admin seats", included: true },
    { label: "HR & Payroll", included: true },
    { label: "Advanced analytics", included: false },
  ],
  professional: [
    { label: "Everything in Starter", included: true },
    { label: "HR & Payroll", included: true },
    { label: "Library & Hostel", included: true },
    { label: "25 admin seats", included: true },
    { label: "Advanced analytics", included: false },
  ],
  enterprise: [
    { label: "Everything in Professional", included: true },
    { label: "Advanced analytics", included: true },
    { label: "SSO & custom domain", included: true },
    { label: "Dedicated success manager", included: true },
    { label: "99.95% SLA", included: true },
  ],
};

function planTagline(plan: RegistrationWizardPlanCard): string {
  if (plan.description?.trim()) return plan.description.trim();
  return PLAN_TAGLINES[plan.code.toLowerCase()] ?? `${plan.tier} tier · billed in INR`;
}

function planFeatures(plan: RegistrationWizardPlanCard): RegistrationWizardPlanFeature[] {
  if (plan.feature_items?.length > 0) return plan.feature_items;
  const preset = PLAN_FEATURES_FALLBACK[plan.code.toLowerCase()];
  if (preset) return preset;
  if (plan.feature_lines?.length) {
    return plan.feature_lines.map((label) => ({ label, included: true }));
  }
  if (plan.included_module_codes?.length) {
    return plan.included_module_codes.slice(0, 6).map((code) => ({
      label: code.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      included: true,
    }));
  }
  return [{ label: "Core platform access", included: true }];
}

function planPriceDisplay(plan: RegistrationWizardPlanCard, billing: string): string {
  if (plan.is_custom_pricing) return "Custom";
  const annualCents = plan.annual_price_cents ?? plan.price_cents;
  const monthlyCents =
    plan.monthly_price_cents ?? Math.max(Math.round((plan.price_cents || 0) / 12), 0);
  if (billing === "annual") {
    const fromApi = plan.annual_price_display;
    if (fromApi && !fromApi.startsWith("USD")) return fromApi;
    return formatInrFromCents(annualCents, "/ year");
  }
  const fromApi = plan.monthly_price_display;
  if (fromApi && !fromApi.startsWith("USD")) return fromApi;
  return formatInrFromCents(monthlyCents, "/ month");
}

function formatInrFromCents(cents: number, suffix: string): string {
  if (cents <= 0) return `₹0 ${suffix.replace("/", "").trim()}`;
  const rupees = cents / 100;
  if (rupees >= 100_000) return `₹${(rupees / 100_000).toFixed(1)} L ${suffix}`;
  return `₹${rupees.toLocaleString("en-IN")} ${suffix}`;
}

type PlanStepProps = {
  config: RegistrationWizardConfig;
  data: Record<string, unknown>;
  fieldErrors?: Record<string, string>;
  onChange: (patch: Record<string, unknown>) => void;
};

export function RegisterPlanStep({ config, data, fieldErrors = {}, onChange }: PlanStepProps) {
  const billing = (data.billing_interval as string) ?? "annual";
  const selected = (data.plan_code as string) ?? "";
  const scrollerRef = useRef<HTMLDivElement>(null);

  const visiblePlans = [...config.plans].sort((a, b) => {
    if (a.recommended !== b.recommended) return a.recommended ? -1 : 1;
    return (a.annual_price_cents ?? a.price_cents) - (b.annual_price_cents ?? b.price_cents);
  });

  const scrollPlans = useCallback((direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const delta = direction === "left" ? -320 : 320;
    el.scrollBy({ left: delta, behavior: "smooth" });
  }, []);

  return (
    <div>
      <h2 className="text-lg font-semibold text-[#0f172a]">Choose a subscription plan</h2>
      <p className="mt-1 text-sm text-[#64748b]">Plans can be changed later. Prices exclude 18% GST.</p>

      <div className="mt-5 inline-flex rounded-full border border-[#e2e8f0] bg-[#f1f5f9] p-1 text-sm">
        {(["monthly", "annual"] as const).map((interval) => (
          <button
            key={interval}
            type="button"
            className={cn(
              "rounded-full px-4 py-1.5 font-medium capitalize transition-colors",
              billing === interval ? "bg-white text-[#0f172a] shadow-sm" : "text-[#64748b] hover:text-[#334155]",
            )}
            onClick={() => onChange({ billing_interval: interval })}
          >
            {interval}
            {interval === "annual" ? " · save 15%" : ""}
          </button>
        ))}
      </div>

      {fieldErrors.plan_code ? (
        <p className="mt-3 text-sm font-medium text-[#dc2626]">{fieldErrors.plan_code}</p>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-2">
        <p className="text-xs text-[#64748b]">Scroll horizontally to compare plans and features.</p>
        <div className="hidden shrink-0 gap-1 sm:flex">
          <button
            type="button"
            aria-label="Scroll plans left"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:bg-[#f8fafc]"
            onClick={() => scrollPlans("left")}
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll plans right"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] hover:bg-[#f8fafc]"
            onClick={() => scrollPlans("right")}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        dir="rtl"
        className="mt-3 -mx-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-1 pb-3 scroll-smooth [scrollbar-width:thin]"
      >
        <div dir="ltr" className="flex w-max min-w-full gap-4 pr-1">
          {visiblePlans.map((plan) => (
            <PlanOptionCard
              key={plan.code}
              plan={plan}
              billing={billing}
              isSelected={selected === plan.code}
              onSelect={() => onChange({ plan_code: plan.code, plan_name: plan.name, billing_interval: billing })}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <WizardField label="Estimated students">
          <input
            type="number"
            className={inputClass}
            value={(data.estimated_students as string) ?? ""}
            onChange={(e) => onChange({ estimated_students: e.target.value })}
          />
        </WizardField>
        <WizardField label="Target go-live">
          <input
            type="date"
            className={inputClass}
            value={(data.target_go_live_iso as string)?.slice(0, 10) ?? ""}
            onChange={(e) => onChange({ target_go_live_iso: e.target.value })}
          />
        </WizardField>
      </div>
    </div>
  );
}

function PlanOptionCard({
  plan,
  billing,
  isSelected,
  onSelect,
}: {
  plan: RegistrationWizardPlanCard;
  billing: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const price = planPriceDisplay(plan, billing);
  const features = planFeatures(plan);
  const tagline = planTagline(plan);

  return (
    <div
      className={cn(
        "flex w-[min(300px,calc(100vw-3rem))] shrink-0 snap-start flex-col rounded-xl border bg-white p-5 transition-shadow sm:w-[300px]",
        isSelected ? "border-[#2563eb] shadow-[0_0_0_1px_#2563eb]" : "border-[#e2e8f0]",
        plan.recommended && !isSelected && "border-[#93c5fd]",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-base font-semibold text-[#0f172a]">{plan.name}</h3>
        {plan.recommended ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#2563eb]">
            <span className="size-1.5 rounded-full bg-[#2563eb]" aria-hidden />
            Recommended
          </span>
        ) : null}
      </div>

      <p className="mt-2 min-h-[2.5rem] text-sm leading-relaxed text-[#64748b]">{tagline}</p>

      <p className="mt-3 text-2xl font-bold tracking-tight text-[#0f172a]">{price}</p>

      <ul className="mt-4 flex-1 space-y-2.5 border-t border-[#f1f5f9] pt-4">
        {features.map((item) => (
          <li
            key={item.label}
            className={cn(
              "flex items-start gap-2 text-sm leading-snug",
              item.included ? "text-[#334155]" : "text-[#94a3b8]",
            )}
          >
            {item.included ? (
              <Check className="mt-0.5 size-4 shrink-0 text-[#16a34a]" strokeWidth={2.25} aria-hidden />
            ) : (
              <X className="mt-0.5 size-4 shrink-0 text-[#cbd5e1]" strokeWidth={2.25} aria-hidden />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onSelect}
        className={cn(
          "mt-5 w-full shrink-0 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors",
          isSelected
            ? "border-[#2563eb] bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
            : "border-[#e2e8f0] bg-white text-[#334155] hover:bg-[#f8fafc]",
        )}
      >
        {isSelected ? "Selected" : plan.cta_label ?? "Select"}
      </button>
    </div>
  );
}