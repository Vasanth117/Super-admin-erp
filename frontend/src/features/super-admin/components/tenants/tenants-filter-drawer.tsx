"use client";

import { X } from "lucide-react";

import type { TenantsPage } from "@/features/super-admin/types/tenants-page";
import { humanizeApiToken, optionLabel } from "@/features/super-admin/components/tenants/tenants-format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type TenantsDrawerFilters = {
  plan_code: string | null;
  status: string | null;
  state: string | null;
  institution_type: string | null;
  renewal_window: string | null;
};

type Props = {
  open: boolean;
  onClose: () => void;
  totalHint: number;
  options: TenantsPage["filter_options"];
  draft: TenantsDrawerFilters;
  onChange: (next: TenantsDrawerFilters) => void;
  onApply: () => void;
  onClear: () => void;
};

function PillToggle({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors",
        selected
          ? "border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]"
          : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-[#f8fafc]",
      )}
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded border text-[10px]",
          selected ? "border-[#2563eb] bg-[#2563eb] text-white" : "border-[#cbd5e1] bg-white",
        )}
        aria-hidden
      >
        {selected ? "✓" : ""}
      </span>
      {label}
    </button>
  );
}

export function TenantsFilterDrawer({
  open,
  onClose,
  totalHint,
  options,
  draft,
  onChange,
  onApply,
  onClear,
}: Props) {
  if (!open) return null;

  const togglePlan = (code: string) => {
    onChange({
      ...draft,
      plan_code: draft.plan_code === code ? null : code,
    });
  };

  const toggleStatus = (status: string) => {
    onChange({
      ...draft,
      status: draft.status === status ? null : status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-[#0f172a]/40"
        aria-label="Close filters"
        onClick={onClose}
      />
      <aside className="relative flex h-full w-full max-w-[400px] flex-col border-l border-[#e8ecf2] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#f1f5f9] px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[#0f172a]">Filters</h2>
            <p className="mt-0.5 text-sm text-[#64748b]">
              Narrow down {totalHint.toLocaleString()} colleges
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#64748b] hover:bg-[#f8fafc]"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">
              Subscription plan
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {options.plans.map((code) => (
                <PillToggle
                  key={code}
                  label={humanizeApiToken(code)}
                  selected={draft.plan_code === code}
                  onClick={() => togglePlan(code)}
                />
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">
              Tenant status
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {options.statuses.map((status) => (
                <PillToggle
                  key={status}
                  label={humanizeApiToken(status)}
                  selected={draft.status === status}
                  onClick={() => toggleStatus(status)}
                />
              ))}
            </div>
          </section>

          <FilterSelectField
            label="State"
            value={draft.state ?? ""}
            emptyLabel="Any state"
            options={options.states}
            onChange={(state) => onChange({ ...draft, state: state || null })}
          />

          <FilterSelectField
            label="Institution type"
            value={draft.institution_type ?? ""}
            emptyLabel="Any type"
            options={options.institution_types}
            onChange={(institution_type) =>
              onChange({ ...draft, institution_type: institution_type || null })
            }
          />

          <FilterSelectField
            label="Renewal window"
            value={draft.renewal_window ?? ""}
            emptyLabel="Any renewal"
            options={options.renewal_windows}
            onChange={(renewal_window) =>
              onChange({ ...draft, renewal_window: renewal_window || null })
            }
          />
        </div>

        <div className="flex gap-2 border-t border-[#f1f5f9] px-5 py-4">
          <Button type="button" variant="outline" className="flex-1" onClick={onClear}>
            Clear
          </Button>
          <Button
            type="button"
            className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8]"
            onClick={onApply}
          >
            Apply filters
          </Button>
        </div>
      </aside>
    </div>
  );
}

function FilterSelectField({
  label,
  value,
  emptyLabel,
  options,
  onChange,
}: {
  label: string;
  value: string;
  emptyLabel: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <section>
      <label className="text-xs font-semibold uppercase tracking-wide text-[#94a3b8]">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-10 w-full rounded-lg border border-[#e2e8f0] bg-white px-3 text-[13px] text-[#0f172a]"
      >
        <option value="">{emptyLabel}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {optionLabel(opt, emptyLabel)}
          </option>
        ))}
      </select>
    </section>
  );
}