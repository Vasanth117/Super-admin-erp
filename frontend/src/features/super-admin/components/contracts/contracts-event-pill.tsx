"use client";

import Link from "next/link";

import type { ContractsCalendarEvent } from "@/features/super-admin/types/contracts-page";
import { cn } from "@/lib/utils";

const TONE_CLASS: Record<string, string> = {
  danger: "bg-[#fee2e2] text-[#b91c1c]",
  warning: "bg-[#ffedd5] text-[#c2410c]",
  info: "bg-[#dbeafe] text-[#1d4ed8]",
  neutral: "bg-[#f1f5f9] text-[#475569]",
};

export function ContractsEventPill({ event }: { event: ContractsCalendarEvent }) {
  const className = cn(
    "block max-w-full truncate rounded px-1.5 py-0.5 text-[11px] font-medium leading-tight",
    TONE_CLASS[event.tone] ?? TONE_CLASS.neutral,
  );
  if (event.contract_id) {
    return (
      <Link href={`/contracts/${encodeURIComponent(event.contract_id)}`} className={className} title={event.label}>
        {event.label}
      </Link>
    );
  }
  return (
    <span className={className} title={event.label}>
      {event.label}
    </span>
  );
}