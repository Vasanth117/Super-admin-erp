"use client";

import { Calendar, ChevronDown, Search } from "lucide-react";
import { useEffect, useState } from "react";

import type {
  DashboardAppliedFilters,
  DashboardFilterOptions,
} from "@/features/super-admin/types/dashboard-filters";
import { cn } from "@/lib/utils";

const filterControlClass =
  "h-10 w-full appearance-none rounded-lg border border-[#e2e8f0] bg-white text-[13px] leading-5 text-[#0f172a] shadow-sm";

function FilterSelect({
  label,
  value,
  options,
  onChange,
  withCalendar,
  widthClass,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  withCalendar?: boolean;
  widthClass: string;
}) {
  const selected = options.find((opt) => opt.value === value);
  const title = selected?.label ?? label;

  return (
    <label className={cn("relative block shrink-0", widthClass)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        title={title}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          filterControlClass,
          "cursor-pointer py-2 pr-9",
          withCalendar ? "pl-9" : "pl-3.5",
        )}
      >
        {options.map((opt) => (
          <option key={opt.value || "__all"} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {withCalendar ? (
        <Calendar
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748b]"
          aria-hidden
        />
      ) : null}
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-[#94a3b8]"
        aria-hidden
      />
    </label>
  );
}

function CollegeSearchField({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = draft.trim();
      const current = value.trim();
      if (trimmed !== current) {
        onChange(trimmed);
      }
    }, 350);
    return () => window.clearTimeout(handle);
  }, [draft, onChange, value]);

  return (
    <label
      className={cn(
        "relative block w-full min-w-0 sm:max-w-[300px] sm:flex-[1.2] lg:max-w-[280px]",
        className,
      )}
    >
      <span className="sr-only">Search college</span>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748b]"
        aria-hidden
      />
      <input
        type="search"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Search college…"
        autoComplete="off"
        className={cn(
          filterControlClass,
          "py-2 pl-9 pr-3 placeholder:text-[#94a3b8] focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20",
        )}
      />
    </label>
  );
}

type DashboardFiltersBarProps = {
  applied: DashboardAppliedFilters;
  options: DashboardFilterOptions;
  onChange: (next: DashboardAppliedFilters) => void;
};

export function DashboardFiltersBar({
  applied,
  options,
  onChange,
}: DashboardFiltersBarProps) {
  const periodChoices = options.period_months.length
    ? options.period_months
    : [3, 6, 12];

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-2.5 min-[520px]:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
      <CollegeSearchField
        className="order-first min-[520px]:col-span-2 lg:order-last lg:col-span-1"
        value={applied.college_search ?? ""}
        onChange={(college_search) =>
          onChange({ ...applied, college_search: college_search || null })
        }
      />
      <FilterSelect
        label="Period"
        withCalendar
        widthClass="w-full lg:w-[172px]"
        value={String(applied.months)}
        onChange={(months) => onChange({ ...applied, months: Number(months) })}
        options={periodChoices.map((m) => ({
          value: String(m),
          label: m === 12 ? "Last 12 months" : `Last ${m} months`,
        }))}
      />
      <FilterSelect
        label="Plan"
        widthClass="w-full lg:w-[132px]"
        value={applied.plan_code ?? ""}
        onChange={(plan_code) => onChange({ ...applied, plan_code: plan_code || null })}
        options={[
          { value: "", label: "All plans" },
          ...options.plans.map((p) => ({ value: p, label: p })),
        ]}
      />
      <FilterSelect
        label="Tenant status"
        widthClass="w-full lg:w-[152px]"
        value={applied.tenant_status ?? ""}
        onChange={(tenant_status) =>
          onChange({ ...applied, tenant_status: tenant_status || null })
        }
        options={[
          { value: "", label: "All statuses" },
          ...options.tenant_statuses.map((s) => ({
            value: s,
            label: s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          })),
        ]}
      />
      <FilterSelect
        label="Region"
        widthClass="w-full lg:w-[136px]"
        value={applied.region ?? ""}
        onChange={(region) => onChange({ ...applied, region: region || null })}
        options={[
          { value: "", label: "All regions" },
          ...options.regions.map((r) => ({ value: r, label: r })),
        ]}
      />
      <FilterSelect
        label="Institution type"
        widthClass="w-full min-[520px]:col-span-2 lg:col-span-1 lg:w-[184px]"
        value={applied.institution_type ?? ""}
        onChange={(institution_type) =>
          onChange({ ...applied, institution_type: institution_type || null })
        }
        options={[
          { value: "", label: "All institution types" },
          ...options.institution_types.map((t) => ({ value: t, label: t })),
        ]}
      />
    </div>
  );
}