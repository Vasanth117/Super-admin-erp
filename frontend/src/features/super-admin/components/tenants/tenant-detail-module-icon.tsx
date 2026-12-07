"use client";

import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookOpen,
  Bus,
  Building2,
  Calculator,
  ClipboardList,
  GraduationCap,
  LayoutGrid,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";

const MODULE_ICONS: Record<string, LucideIcon> = {
  student_management: GraduationCap,
  finance_fees: Calculator,
  examination: ClipboardList,
  hr_payroll: Users,
  library: BookOpen,
  advanced_analytics: BarChart3,
  transport: Bus,
  hostel: Building2,
};

export function TenantDetailModuleIcon({
  iconKey,
  className,
}: {
  iconKey: string;
  className?: string;
}) {
  const Icon = MODULE_ICONS[iconKey] ?? LayoutGrid;
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f1f5f9] text-[#475569]",
        className,
      )}
    >
      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
    </span>
  );
}