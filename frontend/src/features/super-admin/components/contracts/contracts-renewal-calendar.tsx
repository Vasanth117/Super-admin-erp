"use client";

import type { ContractsCalendarBlock } from "@/features/super-admin/types/contracts-page";
import { ContractsEventPill } from "@/features/super-admin/components/contracts/contracts-event-pill";
import { cn } from "@/lib/utils";

export function ContractsRenewalCalendar({ calendar }: { calendar: ContractsCalendarBlock }) {
  return (
    <div className="overflow-x-auto">
        <div className="min-w-[640px] rounded-lg border border-[#e8ecf2]">
          <div className="grid grid-cols-7 border-b border-[#e8ecf2] bg-[#f8fafc]">
            {calendar.weekday_labels.map((d) => (
              <div key={d} className="px-2.5 py-2 text-xs font-medium text-[#64748b]">
                {d}
              </div>
            ))}
          </div>
          {calendar.weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 border-b border-[#f1f5f9] last:border-b-0">
              {week.map((cell, ci) => (
                <div
                  key={`${wi}-${ci}`}
                  className={cn(
                    "min-h-[80px] border-r border-[#f1f5f9] p-1.5 last:border-r-0",
                    cell.day === null ? "bg-[#fafbfc]" : "bg-white",
                  )}
                >
                  {cell.day !== null ? (
                    <>
                      <span
                        className={cn(
                          "inline-flex size-[22px] items-center justify-center rounded-full text-xs font-medium",
                          cell.is_today ? "bg-[#2563eb] text-white" : "text-[#334155]",
                        )}
                      >
                        {cell.day}
                      </span>
                      <div className="mt-1 space-y-0.5">
                        {cell.events.map((ev, i) => (
                          <ContractsEventPill key={`${ev.contract_id ?? ev.label}-${i}`} event={ev} />
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </div>
    </div>
  );
}