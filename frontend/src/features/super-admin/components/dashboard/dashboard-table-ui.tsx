"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { saShell } from "@/features/super-admin/styles/tokens";
import { cn } from "@/lib/utils";

const AVATAR_COLORS = ["#64748b", "#ec4899", "#a855f7", "#22c55e", "#2563eb", "#f59e0b"];

export function avatarColorForKey(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash + key.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[hash];
}

export function formatDashboardDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const PLAN_PILL: Record<string, { bg: string; text: string; dot: string }> = {
  professional: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#2563eb]" },
  enterprise: { bg: "bg-[#f5f3ff]", text: "text-[#7c3aed]", dot: "bg-[#7c3aed]" },
  starter: { bg: "bg-[#f1f5f9]", text: "text-[#64748b]", dot: "bg-[#94a3b8]" },
  custom: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  default: { bg: "bg-[#f1f5f9]", text: "text-[#64748b]", dot: "bg-[#94a3b8]" },
};

const STATUS_PILL: Record<string, { bg: string; text: string; dot: string }> = {
  active: { bg: "bg-[#ecfdf5]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  trial: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  progress: { bg: "bg-[#fff7ed]", text: "text-[#c2410c]", dot: "bg-[#ea580c]" },
  warning: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  due_soon: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  negotiation: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  proposal: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  upcoming: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  muted: { bg: "bg-[#f1f5f9]", text: "text-[#64748b]", dot: "bg-[#94a3b8]" },
  paid: { bg: "bg-[#ecfdf5]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  success: { bg: "bg-[#ecfdf5]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  issued: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#2563eb]" },
  overdue: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]" },
  high: { bg: "bg-[#fff7ed]", text: "text-[#ea580c]", dot: "bg-[#f59e0b]" },
  monitoring: { bg: "bg-[#fefce8]", text: "text-[#ca8a04]", dot: "bg-[#eab308]" },
  resolved: { bg: "bg-[#ecfdf5]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  scheduled: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#2563eb]" },
  published: { bg: "bg-[#ecfdf5]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  draft: { bg: "bg-[#f1f5f9]", text: "text-[#64748b]", dot: "bg-[#94a3b8]" },
  invited: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#2563eb]" },
  deactivated: { bg: "bg-[#f1f5f9]", text: "text-[#64748b]", dot: "bg-[#94a3b8]" },
  provisioning: { bg: "bg-[#eff6ff]", text: "text-[#2563eb]", dot: "bg-[#3b82f6]" },
  suspended: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]" },
  archived: { bg: "bg-[#f1f5f9]", text: "text-[#475569]", dot: "bg-[#64748b]" },
  enabled: { bg: "bg-[#ecfdf5]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  locked: { bg: "bg-[#fef2f2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]" },
  updated: { bg: "bg-[#f1f5f9]", text: "text-[#64748b]", dot: "bg-[#94a3b8]" },
};

export function DotPill({
  label,
  tone,
  variant = "status",
}: {
  label: string;
  tone: string;
  variant?: "plan" | "status";
}) {
  const styles =
    variant === "plan"
      ? (PLAN_PILL[tone] ?? PLAN_PILL.default)
      : (STATUS_PILL[tone] ?? STATUS_PILL.muted);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        styles.bg,
        styles.text,
      )}
    >
      <span className={cn("size-1.5 rounded-full", styles.dot)} aria-hidden />
      {label}
    </span>
  );
}

export function CollegeCell({
  tenantId,
  name,
  subtitle,
  initials,
  href,
}: {
  tenantId: string;
  name: string;
  subtitle?: string | null;
  initials: string;
  href?: string;
}) {
  const bg = avatarColorForKey(tenantId);
  const inner = (
    <CollegeIdentity bg={bg} initials={initials} name={name} subtitle={subtitle} />
  );
  if (href) {
    return (
      <Link href={href} className="block min-w-0 rounded-md outline-offset-2 hover:opacity-95">
        {inner}
      </Link>
    );
  }
  return inner;
}

function CollegeIdentity({
  bg,
  initials,
  name,
  subtitle,
}: {
  bg: string;
  initials: string;
  name: string;
  subtitle?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
        style={{ backgroundColor: bg }}
      >
        {initials}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-[#0f172a]">{name}</span>
        {subtitle ? (
          <span className="mt-0.5 block truncate text-xs text-[#94a3b8]">{subtitle}</span>
        ) : null}
      </span>
    </div>
  );
}

export function DashboardDataTable({
  title,
  subtitle,
  actionHref,
  actionLabel,
  headers,
  children,
  empty,
  isEmpty,
}: {
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
  headers: string[];
  children: ReactNode;
  empty: string;
  isEmpty: boolean;
}) {
  return (
    <div className={cn(saShell.card, "h-full")}>
      <div className="flex items-start justify-between gap-2 border-b border-[#f1f5f9] px-5 py-3.5">
        <div>
          <h2 className="text-[15px] font-semibold text-[#0f172a]">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-[#64748b]">{subtitle}</p> : null}
        </div>
        {actionHref && actionLabel ? (
          <Link href={actionHref} className="shrink-0 text-xs font-medium text-[#2563eb] hover:underline">
            {actionLabel}
          </Link>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#f1f5f9] text-xs text-[#64748b]">
              {headers.map((header) => (
                <th key={header} className="px-5 py-2.5 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isEmpty ? (
              <tr>
                <td colSpan={headers.length} className="px-5 py-8 text-[#64748b]">
                  {empty}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}