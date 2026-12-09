import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  GraduationCap,
  Layers,
  LayoutGrid,
  Users,
  Wallet,
} from "lucide-react";

const BY_CODE: Record<string, LucideIcon> = {
  students: GraduationCap,
  faculty: Users,
  parents: Users,
  academics: BookOpen,
  attendance: Layers,
  examinations: BookOpen,
  finance: Wallet,
  accounts_finance: Wallet,
  hr: Briefcase,
  library: BookOpen,
  hostel: Building2,
  transport: Bus,
  college_admin: LayoutGrid,
};

export function PlanModuleIcon({ code }: { code: string }) {
  const Icon = BY_CODE[code.toLowerCase()] ?? LayoutGrid;
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb]">
      <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
    </span>
  );
}