"use client";

import Link from "next/link";

import { avatarColorForKey, DotPill } from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import type { CrmLeadBoardCard } from "@/features/super-admin/types/crm-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

export function CrmLeadBoardCardView({ card }: { card: CrmLeadBoardCard }) {
  const href = `/crm/${encodeURIComponent(card.lead_id)}`;
  return (
    <Link
      href={href}
      className={cn(saShell.card, "block p-3.5 shadow-none transition-colors hover:border-[#bfdbfe]")}
    >
      <p className="truncate text-sm font-semibold text-[#0f172a]">{card.college_name}</p>
      <p className="mt-1 line-clamp-2 text-xs text-[#64748b]">{card.subtitle}</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {card.owner_initials ? (
            <span
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
              style={{ backgroundColor: avatarColorForKey(card.owner_user_id ?? card.owner_name ?? card.lead_id) }}
            >
              {card.owner_initials}
            </span>
          ) : null}
          <span className="truncate text-xs font-semibold text-[#334155]">{card.value_display}</span>
        </div>
        <DotPill label={card.stage_badge_label} tone={card.stage_badge_tone} />
      </div>
    </Link>
  );
}