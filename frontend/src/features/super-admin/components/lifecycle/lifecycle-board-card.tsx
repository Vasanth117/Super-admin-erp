"use client";

import Link from "next/link";

import {
  avatarColorForKey,
  DotPill,
} from "@/features/super-admin/components/dashboard/dashboard-table-ui";
import { StorageUsageBar } from "@/features/super-admin/components/tenants/storage-usage-bar";
import type { LifecycleBoardCard } from "@/features/super-admin/types/lifecycle-page";
import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

function badgeTone(tone: string): string {
  if (tone === "danger") return "overdue";
  return tone;
}

export function LifecycleBoardCardView({
  card,
  onExtend,
  onReactivate,
  compact,
}: {
  card: LifecycleBoardCard;
  onExtend: (card: LifecycleBoardCard) => void;
  onReactivate: (card: LifecycleBoardCard) => void;
  compact?: boolean;
}) {
  const href = `/tenants/${encodeURIComponent(card.tenant_id)}`;
  return (
    <article className={cn(saShell.card, "flex flex-col gap-2.5 shadow-none", compact ? "p-3" : "p-3.5")}>
      <div className="flex items-start gap-2.5">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
          style={{ backgroundColor: avatarColorForKey(card.tenant_id) }}
        >
          {card.avatar_initials}
        </span>
        <div className="min-w-0 flex-1">
          <Link href={href} className="block truncate text-sm font-semibold text-[#0f172a] hover:text-[#2563eb]">
            {card.college_name}
          </Link>
          <p className="truncate text-xs text-[#64748b]">{card.primary_line}</p>
          {card.secondary_line ? <p className="truncate text-xs text-[#94a3b8]">{card.secondary_line}</p> : null}
        </div>
      </div>
      {card.progress_percent != null ? <StorageUsageBar percent={card.progress_percent} /> : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {card.plan_label !== "—" ? <DotPill label={card.plan_label} tone={card.plan_tone} variant="plan" /> : null}
          {card.owner_name ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#64748b]">
              <span
                className="flex size-6 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                style={{ backgroundColor: avatarColorForKey(card.owner_user_id ?? card.owner_name) }}
              >
                {card.owner_initials}
              </span>
              <span className="max-w-[72px] truncate">{card.owner_name.split(" ")[0]}</span>
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {card.countdown_label ? <span className="text-xs font-medium text-[#64748b]">{card.countdown_label}</span> : null}
          <DotPill label={card.status_badge_label} tone={badgeTone(card.status_badge_tone)} />
        </div>
      </div>
      {card.primary_action === "extend_trial" && card.trial_can_extend ? (
        <button
          type="button"
          onClick={() => onExtend(card)}
          className="mt-1 h-8 w-full rounded-lg border border-[#e2e8f0] text-xs font-semibold text-[#334155] hover:bg-[#f8fafc]"
        >
          Extend trial
        </button>
      ) : null}
      {card.primary_action === "reactivate" ? (
        <button
          type="button"
          onClick={() => onReactivate(card)}
          className="mt-1 h-8 w-full rounded-lg bg-[#2563eb] text-xs font-semibold text-white hover:bg-[#1d4ed8]"
        >
          Reactivate
        </button>
      ) : null}
    </article>
  );
}