import type { LucideIcon } from "lucide-react";
import {
  BadgeIndianRupee,
  Building2,
  Briefcase,
  ClipboardList,
  GraduationCap,
  Layers,
  RefreshCw,
  UserRound,
  Users,
  Wallet,
  XCircle,
  CheckCircle2,
  Clock3,
} from "lucide-react";

const KPI_ICONS: Record<string, LucideIcon> = {
  total_colleges: Building2,
  active_colleges: CheckCircle2,
  trial_colleges: Clock3,
  suspended: XCircle,
  students: GraduationCap,
  faculty: UserRound,
  employees: Briefcase,
  active_subscriptions: Layers,
  mrr: Wallet,
  arr: BadgeIndianRupee,
  outstanding_invoices: ClipboardList,
  renewals_due: RefreshCw,
};

export function kpiIconForKey(key: string): LucideIcon {
  return KPI_ICONS[key] ?? Users;
}