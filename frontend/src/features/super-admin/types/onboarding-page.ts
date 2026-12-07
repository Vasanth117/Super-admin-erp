import type { PlatformKpiCardModel } from "@/features/super-admin/components/shared/platform-kpi-card";

export type OnboardingActiveRow = {
  row_type?: "active_tenant" | "registration_draft";
  registration_draft_id?: string | null;
  tenant_id: string;
  college_name: string;
  college_code: string;
  avatar_initials: string;
  plan_code: string | null;
  plan_label: string;
  plan_tone: string;
  current_step_label: string;
  wizard_current_step?: number | null;
  progress_percent: number;
  owner_user_id: string | null;
  owner_name: string | null;
  owner_initials: string | null;
  target_go_live_display: string | null;
  target_go_live_iso: string | null;
  status_key: string;
  status_label: string;
  status_tone: string;
  onboarding_stage: string;
};

export type OnboardingPage = {
  generated_at: string;
  in_progress_count: number;
  kpis: PlatformKpiCardModel[];
  rows: OnboardingActiveRow[];
  total: number;
  limit: number;
  offset: number;
};