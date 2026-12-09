export type RegistrationWizardOption = { value: string; label: string };

export type RegistrationWizardPlanFeature = {
  label: string;
  included: boolean;
};

export type RegistrationWizardPlanCard = {
  code: string;
  name: string;
  tier: string;
  description: string;
  price_cents: number;
  currency: string;
  billing_interval: string;
  monthly_price_cents: number;
  annual_price_cents: number;
  monthly_price_display: string | null;
  annual_price_display: string | null;
  annual_savings_label: string | null;
  included_module_codes: string[];
  feature_lines: string[];
  feature_items: RegistrationWizardPlanFeature[];
  is_custom_pricing: boolean;
  cta_label: string;
  recommended: boolean;
};

export type RegistrationWizardModuleRow = {
  code: string;
  name: string;
  description: string;
  included_by_default: boolean;
  is_addon: boolean;
  addon_label: string | null;
};

export type RegistrationWizardConfig = {
  institution_type_options: RegistrationWizardOption[];
  country_options: RegistrationWizardOption[];
  state_options: RegistrationWizardOption[];
  university_options: RegistrationWizardOption[];
  accreditation_options: RegistrationWizardOption[];
  timezone_options: RegistrationWizardOption[];
  plans: RegistrationWizardPlanCard[];
  modules: RegistrationWizardModuleRow[];
  contact_role_options: RegistrationWizardOption[];
  college_contact_role_options: RegistrationWizardOption[];
};

export type RegistrationDraftSummary = {
  college_name: string | null;
  plan_label: string | null;
  estimated_students_display: string | null;
  target_go_live_display: string | null;
  assigned_specialist_name: string | null;
};

export type RegistrationDraft = {
  id: string;
  current_step: number;
  status: string;
  data: Record<string, Record<string, unknown>>;
  summary: RegistrationDraftSummary;
  tenant_id: string | null;
  provision_hint?: string | null;
  updated_at: string;
  updated_at_display: string;
};

export type RegistrationProvisionResult = {
  tenant_id: string;
  tenant_code: string;
  tenant_name: string;
  primary_domain: string | null;
  provisioning_job_id: string | null;
  provisioning_status: string | null;
};

export type ProvisioningStepRow = {
  key: string;
  label: string;
  detail: string | null;
  status: "completed" | "running" | "pending" | "failed";
  duration_display: string | null;
  error_code: string | null;
  can_retry: boolean;
};

export type RegistrationProvisioningPage = {
  tenant_id: string;
  college_name: string;
  job_id: string;
  job_display_id: string;
  overall_status: string;
  status_label: string;
  status_tone: string;
  elapsed_display: string | null;
  steps_completed_count: number;
  steps_total: number;
  progress_percent: number;
  steps: ProvisioningStepRow[];
  log_lines: { at_display: string; message: string }[];
  error_banner: string | null;
  tenant_url: string | null;
  can_retry: boolean;
};

export type RegistrationCompletePage = {
  college_name: string;
  tenant_id: string;
  tenant_url: string | null;
  environment_label: string;
  modules_enabled_count: number;
  admin_name: string | null;
  admin_email: string | null;
  provision_duration_display: string | null;
};

export type PlatformUserRow = {
  id: string;
  email: string;
  full_name: string;
};