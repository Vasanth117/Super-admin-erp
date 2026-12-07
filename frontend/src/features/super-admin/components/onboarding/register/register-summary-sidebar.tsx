"use client";

import { Info } from "lucide-react";

import type { RegistrationDraftSummary } from "@/features/super-admin/types/registration-wizard";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function SummaryRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <dt className="text-[#64748b]">{label}</dt>
      <dd className="text-right font-medium text-[#0f172a]">{value ?? "—"}</dd>
    </div>
  );
}

export function RegisterSummarySidebar({ summary }: { summary: RegistrationDraftSummary }) {
  const specialist = summary.assigned_specialist_name;
  return (
    <div className="space-y-4">
      <div className={cn(saShell.card, "p-5")}>
        <h2 className="text-[15px] font-semibold text-[#0f172a]">Onboarding summary</h2>
        <dl className="mt-4 space-y-3">
          <SummaryRow label="College" value={summary.college_name} />
          <SummaryRow label="Plan" value={summary.plan_label} />
          <SummaryRow label="Estimated students" value={summary.estimated_students_display} />
          <SummaryRow label="Target go-live" value={summary.target_go_live_display} />
        </dl>
      </div>
      <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
        <p className="flex gap-2 text-sm text-[#1e40af]">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <span className="font-semibold">Need help?</span>{" "}
            {specialist ? (
              <>
                Onboarding specialist <span className="font-medium">{specialist}</span> is assigned to this college.
              </>
            ) : (
              <>Your onboarding specialist will be assigned in the Contacts step.</>
            )}
          </span>
        </p>
      </div>
    </div>
  );
}