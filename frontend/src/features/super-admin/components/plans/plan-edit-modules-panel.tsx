"use client";

import Link from "next/link";

import { PlanModuleIcon } from "@/features/super-admin/components/plans/plan-module-icon";
import type { PlanModuleEditorRow } from "@/features/super-admin/types/plans-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: { value: PlanModuleEditorRow["status"]; label: string }[] = [
  { value: "included", label: "Included" },
  { value: "addon", label: "Add-on" },
  { value: "excluded", label: "Excluded" },
];

type Props = {
  planCode?: string;
  createMode?: boolean;
  modules: PlanModuleEditorRow[];
  includedCount: number;
  totalCount: number;
  onChange: (modules: PlanModuleEditorRow[]) => void;
};

export function PlanEditModulesPanel({
  planCode,
  createMode,
  modules,
  includedCount,
  totalCount,
  onChange,
}: Props) {
  const setStatus = (idx: number, status: PlanModuleEditorRow["status"]) => {
    const next = [...modules];
    next[idx] = { ...next[idx], status };
    onChange(next);
  };

  return (
    <section className={cn(saShell.card, "flex max-h-[calc(100vh-8rem)] flex-col p-5 lg:sticky lg:top-6")}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">Included modules</h2>
          <p className="mt-0.5 text-xs text-[#64748b]">
            {includedCount} of {totalCount} modules
          </p>
        </div>
        {!createMode && planCode ? (
          <Link
            href={`/plans/${encodeURIComponent(planCode)}/versions`}
            className="shrink-0 text-xs font-semibold text-[#2563eb] hover:underline"
          >
            Version history
          </Link>
        ) : null}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-[#94a3b8]">
        {createMode
          ? "Choose Included, Add-on, or Excluded for each module. The live preview updates module counts and the attached-modules tooltip."
          : "Choose Included, Add-on, or Excluded for each module. Save draft, then publish to create a new plan version."}
      </p>
      <ul className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
        {modules.map((mod, idx) => (
          <li
            key={mod.code}
            className={cn(
              "rounded-xl border px-3 py-3 transition-colors",
              mod.status === "excluded" ? "border-[#f1f5f9] bg-[#fafbfc]" : "border-[#e8ecf2] bg-white",
            )}
          >
            <div className="flex gap-3">
              <PlanModuleIcon code={mod.code} />
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "text-sm font-semibold leading-snug",
                    mod.status === "excluded" ? "text-[#94a3b8]" : "text-[#0f172a]",
                  )}
                >
                  {mod.name}
                </p>
                {mod.description ? (
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#64748b]">{mod.description}</p>
                ) : null}
                <ModuleStatusSegment value={mod.status} onChange={(status) => setStatus(idx, status)} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ModuleStatusSegment({
  value,
  onChange,
}: {
  value: PlanModuleEditorRow["status"];
  onChange: (status: PlanModuleEditorRow["status"]) => void;
}) {
  return (
    <div
      className="mt-2.5 grid grid-cols-3 gap-0.5 rounded-lg border border-[#e2e8f0] bg-[#f1f5f9] p-0.5"
      role="group"
      aria-label="Module availability"
    >
      {STATUS_OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex h-8 cursor-pointer items-center justify-center gap-1 rounded-md px-1 text-[11px] font-semibold transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/40",
              active ? segmentActive(opt.value) : "text-[#64748b] hover:bg-white/80 hover:text-[#334155]",
            )}
          >
            <span className={cn("size-1.5 shrink-0 rounded-full", statusDot(opt.value))} aria-hidden />
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function statusDot(status: PlanModuleEditorRow["status"]): string {
  if (status === "included") return "bg-[#22c55e]";
  if (status === "addon") return "bg-[#a855f7]";
  return "bg-[#94a3b8]";
}

function segmentActive(status: PlanModuleEditorRow["status"]): string {
  if (status === "included") {
    return "bg-white text-[#16a34a] shadow-sm ring-1 ring-[#bbf7d0]";
  }
  if (status === "addon") {
    return "bg-white text-[#7c3aed] shadow-sm ring-1 ring-[#e9d5ff]";
  }
  return "bg-white text-[#475569] shadow-sm ring-1 ring-[#e2e8f0]";
}