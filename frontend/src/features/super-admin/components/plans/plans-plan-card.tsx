"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";

import type { PlansPagePlanCard } from "@/features/super-admin/types/plans-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export function PlansPlanCardView({ plan }: { plan: PlansPagePlanCard }) {
  return (
    <article
      className={cn(
        saShell.card,
        "flex flex-col p-5",
        plan.highlight && "border-[#2563eb] ring-2 ring-[#2563eb]/15",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-semibold text-[#0f172a]">{plan.name}</h2>
        <span className="shrink-0 rounded-full bg-[#f1f5f9] px-2 py-0.5 text-[10px] font-medium text-[#64748b]">
          {plan.subscriber_label}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-[#64748b]">{plan.description || "—"}</p>
      <p className="mt-4 text-2xl font-bold text-[#0f172a]">
        {plan.price_display}
        <span className="text-sm font-normal text-[#64748b]"> {plan.price_suffix}</span>
      </p>
      <dl className="mt-4 space-y-1 text-sm text-[#64748b]">
        <div className="flex justify-between">
          <dt>Students</dt>
          <dd className="font-medium text-[#334155]">{plan.students_display}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Storage</dt>
          <dd className="font-medium text-[#334155]">{plan.storage_display}</dd>
        </div>
      </dl>
      <ul className="mt-4 flex-1 space-y-2">
        {plan.features.map((f) => (
          <li key={f.label} className="flex items-start gap-2 text-sm text-[#475569]">
            {f.included ? (
              <Check className="mt-0.5 size-4 shrink-0 text-[#22c55e]" />
            ) : (
              <X className="mt-0.5 size-4 shrink-0 text-[#cbd5e1]" />
            )}
            {f.label}
          </li>
        ))}
      </ul>
      <Link
        href={`/plans/${encodeURIComponent(plan.code)}`}
        className={cn(
          "mt-5 inline-flex h-10 items-center justify-center rounded-lg text-sm font-semibold",
          plan.highlight
            ? "bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
            : "border border-[#e2e8f0] text-[#334155] hover:bg-[#f8fafc]",
        )}
      >
        Edit plan
      </Link>
    </article>
  );
}