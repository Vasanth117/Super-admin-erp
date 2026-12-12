import { Calendar } from "lucide-react";

import { cn } from "@/lib/utils";

export const AVATAR_BG: Record<string, string> = {
  emerald: "bg-[#d1fae5] text-[#047857]",
  teal: "bg-[#ccfbf1] text-[#0f766e]",
  blue: "bg-[#dbeafe] text-[#1d4ed8]",
  violet: "bg-[#ede9fe] text-[#6d28d9]",
  amber: "bg-[#fef3c7] text-[#b45309]",
  slate: "bg-[#f1f5f9] text-[#475569]",
  rose: "bg-[#ffe4e6] text-[#be123c]",
};

export function StatusPill({ label, tone }: { label: string; tone: string }) {
  const styles: Record<string, string> = {
    success: "bg-[#ecfdf5] text-[#15803d]",
    warning: "bg-[#fff7ed] text-[#c2410c]",
    danger: "bg-[#fef2f2] text-[#b91c1c]",
    info: "bg-[#eff6ff] text-[#1d4ed8]",
    muted: "bg-[#f1f5f9] text-[#64748b]",
  };
  const dot: Record<string, string> = {
    success: "bg-[#22c55e]",
    warning: "bg-[#f97316]",
    danger: "bg-[#ef4444]",
    info: "bg-[#3b82f6]",
    muted: "bg-[#94a3b8]",
  };
  const bg = styles[tone] ?? styles.muted;
  const d = dot[tone] ?? dot.muted;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", bg)}>
      <span className={cn("size-2 rounded-full", d)} />
      {label}
    </span>
  );
}

export function CommanderAvatar({
  initials,
  tone,
  name,
}: {
  initials: string;
  tone: string;
  name: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-full text-xs font-semibold",
          AVATAR_BG[tone] ?? AVATAR_BG.slate,
        )}
      >
        {initials}
      </span>
      <span className="text-sm text-[#334155] group-hover:text-[#2563eb]">{name}</span>
    </span>
  );
}

export function MaintenanceCalendarIcon() {
  return (
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
      <Calendar className="size-5" />
    </span>
  );
}