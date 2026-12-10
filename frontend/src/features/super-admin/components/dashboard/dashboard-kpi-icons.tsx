import type { LucideIcon } from "lucide-react";
import {
  BadgeIndianRupee,
  Building2,
  Briefcase,
  ClipboardList,
  GraduationCap,
  Layers,
  RefreshCw,
  Rocket,
  UserRound,
  Users,
  Wallet,
  XCircle,
  CheckCircle2,
  Clock3,
  Archive,
  Activity,
} from "lucide-react";

const KPI_ICONS: Record<string, LucideIcon> = {
  active: CheckCircle2,
  trial: Clock3,
  provisioning: Activity,
  in_progress: Activity,
  avg_go_live: Clock3,
  failed_jobs_7d: XCircle,
  went_live_month: Rocket,
  suspended: XCircle,
  archived: Archive,
  grace_period: Activity,
  grace: Activity,
  total_colleges: Building2,
  active_colleges: CheckCircle2,
  trial_colleges: Clock3,
  students: GraduationCap,
  faculty: UserRound,
  employees: Briefcase,
  active_subscriptions: Layers,
  mrr: Wallet,
  arr: BadgeIndianRupee,
  outstanding_invoices: ClipboardList,
  renewals_due: RefreshCw,
  billed_this_month: ClipboardList,
  collected: CheckCircle2,
  outstanding: Clock3,
  overdue_30: XCircle,
  nrr: BadgeIndianRupee,
  failed_payments: XCircle,
};

export function kpiIconForKey(key: string): LucideIcon {
  return KPI_ICONS[key] ?? Users;
}