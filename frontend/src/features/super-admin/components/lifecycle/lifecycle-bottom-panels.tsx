"use client";

import type { LucideIcon } from "lucide-react";
import { Archive, Circle, Clock3, PauseCircle } from "lucide-react";

import type { LifecycleRuleRow, LifecycleTransitionRow } from "@/features/super-admin/types/lifecycle-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const RULE_ICONS: Record<string, LucideIcon> = {
  trial: Clock3,
  grace: Circle,
  auto_suspend: PauseCircle,
  suspended: PauseCircle,
  archived: Archive,
};

const TRANSITION_DOT: Record<string, string> = {
  suspended: "border-[#ef4444]",
  active: "border-[#22c55e]",
  trial: "border-[#f59e0b]",
  archived: "border-[#94a3b8]",
  grace_period: "border-[#eab308]",
  muted: "border-[#2563eb]",
};

function RuleIcon({ iconKey }: { iconKey: string }) {
  const Icon = RULE_ICONS[iconKey] ?? Circle;
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
      <Icon className="size-[18px] stroke-[2px]" aria-hidden />
    </span>
  );
}

function LifecycleRulesList({ rules }: { rules: LifecycleRuleRow[] }) {
  return (
    <ul className="divide-y divide-[#f1f5f9]">
      {rules.length === 0 ? (
        <li className="py-6 text-sm text-[#94a3b8]">No lifecycle rules configured.</li>
      ) : (
        rules.map((rule) => (
          <li key={rule.key} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
            <RuleIcon iconKey={rule.icon_key} />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#0f172a]">{rule.label}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-[#64748b]">{rule.description}</p>
            </div>
          </li>
        ))
      )}
    </ul>
  );
}

export function LifecycleRulesPanel({
  rules,
  embedded = false,
}: {
  rules: LifecycleRuleRow[];
  embedded?: boolean;
}) {
  if (embedded) {
    return (
      <div className="px-5 py-4">
        <LifecycleRulesList rules={rules} />
      </div>
    );
  }
  return (
    <div className={cn(saShell.card, "p-5")} aria-labelledby="lifecycle-rules-heading">
      <h3 id="lifecycle-rules-heading" className="text-[15px] font-semibold text-[#0f172a]">
        Lifecycle rules
      </h3>
      <div className="mt-4">
        <LifecycleRulesList rules={rules} />
      </div>
    </div>
  );
}

export function LifecycleTransitionsPanel({ transitions }: { transitions: LifecycleTransitionRow[] }) {
  return (
    <div className={cn(saShell.card, "p-5")} aria-labelledby="lifecycle-transitions-heading">
      <h3 id="lifecycle-transitions-heading" className="text-[15px] font-semibold text-[#0f172a]">
        Recent transitions
      </h3>
      <ul className="relative mt-4">
        {transitions.length === 0 ? (
          <li className="text-sm text-[#94a3b8]">No lifecycle transitions recorded yet.</li>
        ) : (
          transitions.map((row, index) => {
            const ring = TRANSITION_DOT[row.tone] ?? TRANSITION_DOT.muted;
            return (
              <li key={row.id} className="relative flex gap-3 pb-6 last:pb-0">
                {index < transitions.length - 1 ? (
                  <span className="absolute left-[9px] top-4 h-[calc(100%-8px)] w-px bg-[#e2e8f0]" aria-hidden />
                ) : null}
                <span
                  className={cn(
                    "relative z-[1] mt-1 size-[18px] shrink-0 rounded-full border-2 bg-white",
                    ring,
                  )}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0f172a]">{row.title}</p>
                    <time
                      dateTime={row.occurred_at}
                      className="shrink-0 whitespace-nowrap text-sm text-[#94a3b8]"
                    >
                      {row.occurred_at_display}
                    </time>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#64748b]">{row.detail}</p>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}