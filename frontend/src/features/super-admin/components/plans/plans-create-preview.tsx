"use client";

import { Check, Info, X } from "lucide-react";

import type { PlanModuleEditorRow } from "@/features/super-admin/types/plans-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export type PlanCreatePreviewModel = {
  name: string;
  description: string;
  billingMode: "annual" | "monthly";
  annualCents: number;
  monthlyCents: number;
  trialDays: number;
  visibility: "public" | "internal";
  limits: Record<string, string>;
  modules: PlanModuleEditorRow[];
  modulesTotal: number;
  tierLabel: string;
};

function formatInr(cents: number): string {
  if (!cents || cents <= 0) return "₹—";
  const rupees = cents / 100;
  if (rupees >= 100_000) return `₹${(rupees / 100_000).toFixed(1)} L`;
  return `₹${Math.round(rupees).toLocaleString("en-IN")}`;
}

function studentsDisplay(maxRaw: string, tierLabel: string): string {
  const n = Number(String(maxRaw).replace(/,/g, ""));
  if (n > 0) return n.toLocaleString("en-IN");
  if (/enterprise/i.test(tierLabel)) return "Unlimited";
  return "—";
}

function storageDisplay(gbRaw: string): string {
  const gb = Number(String(gbRaw).replace(/,/g, ""));
  if (!gb) return "—";
  if (gb >= 1024) return `${Math.floor(gb / 1024)} TB`;
  return `${gb} GB`;
}

function adminSeatsLabel(seatsRaw: string, tierLabel: string): string {
  const n = Number(String(seatsRaw).replace(/,/g, ""));
  if (n > 0) return `${n} admin seats`;
  if (/enterprise/i.test(tierLabel)) return "Unlimited admin seats";
  return "Admin seats per limits";
}

function buildFeatures(model: PlanCreatePreviewModel): { label: string; included: boolean }[] {
  const included = model.modules.filter((m) => m.status === "included");
  const addon = model.modules.filter((m) => m.status === "addon");
  const domains = Number(String(model.limits.custom_domains ?? "0").replace(/,/g, "")) || 0;
  const sla = (model.limits.support_sla ?? "").trim();
  const items: { label: string; included: boolean }[] = [
    {
      label: `${included.length} modules included`,
      included: included.length > 0,
    },
  ];
  if (addon.length > 0) {
    items.push({ label: `${addon.length} modules as add-ons`, included: true });
  }
  items.push({
    label: adminSeatsLabel(model.limits.admin_seats ?? "", model.tierLabel),
    included: Boolean(model.limits.admin_seats) || /enterprise/i.test(model.tierLabel),
  });
  items.push({ label: domains > 0 ? "Custom domain included" : "Custom domain", included: domains > 0 });
  items.push({
    label: sla || "Support SLA",
    included: Boolean(sla),
  });
  if (model.trialDays > 0) {
    items.push({ label: `${model.trialDays}-day trial`, included: true });
  }
  if (model.visibility === "internal") {
    items.push({ label: "Internal-only visibility", included: true });
  }
  return items;
}

type Props = {
  model: PlanCreatePreviewModel;
};

export function PlansCreatePreview({ model }: Props) {
  const included = model.modules.filter((m) => m.status === "included");
  const priceCents = model.billingMode === "annual" ? model.annualCents : model.monthlyCents;
  const priceSuffix = model.billingMode === "annual" ? "/ year" : "/ month";
  const features = buildFeatures(model);
  const modulesLine = features[0];

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">Live preview</p>
      <article className={cn(saShell.card, "flex flex-col border-[#2563eb] p-5 ring-2 ring-[#2563eb]/10")}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#0f172a]">{model.name.trim() || "Plan name"}</h2>
          <span className="shrink-0 rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10px] font-semibold text-[#2563eb]">
            New
          </span>
        </div>
        <p className="mt-2 line-clamp-3 text-sm text-[#64748b]">
          {model.description.trim() || "Description appears on the plan card and marketing pages."}
        </p>
        <p className="mt-4 text-2xl font-bold text-[#0f172a]">
          {formatInr(priceCents)}
          <span className="text-sm font-normal text-[#64748b]">{priceSuffix}</span>
        </p>
        <dl className="mt-4 space-y-1 text-sm text-[#64748b]">
          <div className="flex justify-between gap-2">
            <dt>Students</dt>
            <dd className="font-medium text-[#334155]">{studentsDisplay(model.limits.max_students ?? "", model.tierLabel)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>Storage</dt>
            <dd className="font-medium text-[#334155]">{storageDisplay(model.limits.storage_gb ?? "")}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1">
              Modules
              <ModuleModulesTooltip included={included} total={model.modulesTotal} />
            </dt>
            <dd className="font-medium text-[#334155]">
              {included.length} of {model.modulesTotal}
            </dd>
          </div>
        </dl>
        <ul className="mt-4 flex-1 space-y-2">
          {features.map((f) => (
            <li key={f.label} className="flex items-start gap-2 text-sm text-[#475569]">
              {f.included ? (
                <Check className="mt-0.5 size-4 shrink-0 text-[#22c55e]" />
              ) : (
                <X className="mt-0.5 size-4 shrink-0 text-[#cbd5e1]" />
              )}
              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                {f.label}
                {f.label === modulesLine.label ? (
                  <ModuleModulesTooltip included={included} total={model.modulesTotal} compact />
                ) : null}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 rounded-lg bg-[#f8fafc] px-3 py-2 text-center text-xs text-[#64748b]">
          Preview updates as you edit. Create to save, then publish from the edit screen.
        </p>
      </article>
    </div>
  );
}

function ModuleModulesTooltip({
  included,
  total,
  compact,
}: {
  included: PlanModuleEditorRow[];
  total: number;
  compact?: boolean;
}) {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        className={cn(
          "rounded-full text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#2563eb]",
          compact ? "p-0.5" : "p-1",
        )}
        aria-label="Attached modules"
      >
        <Info className={compact ? "size-3.5" : "size-4"} />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg border border-[#e2e8f0] bg-white p-3 text-left text-xs font-normal text-[#334155] opacity-0 shadow-lg transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:opacity-100"
      >
        <span className="mb-2 block font-semibold text-[#0f172a]">Attached modules ({included.length}/{total})</span>
        {included.length === 0 ? (
          <span className="text-[#64748b]">No modules marked as included yet.</span>
        ) : (
          <ul className="max-h-40 space-y-1 overflow-y-auto">
            {included.map((m) => (
              <li key={m.code} className="text-[#475569]">
                {m.name}
              </li>
            ))}
          </ul>
        )}
      </span>
    </span>
  );
}