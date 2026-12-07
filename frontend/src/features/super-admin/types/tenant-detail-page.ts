export type TenantDetailActiveUsers = {
  title: string;
  subtitle: string;
  students_label: string;
  staff_label: string;
  points: { date_label: string; students: number; staff: number }[];
};

export const DEFAULT_TENANT_ACTIVE_USERS: TenantDetailActiveUsers = {
  title: "Active users",
  subtitle: "Daily active users, last 30 days",
  students_label: "Students",
  staff_label: "Staff",
  points: [],
};

export type TenantDetailModulesSummary = {
  subtitle: string;
  enabled_count: number;
  addon_count: number;
};

export const DEFAULT_TENANT_MODULES_SUMMARY: TenantDetailModulesSummary = {
  subtitle: "Entitlements from the active subscription plan",
  enabled_count: 0,
  addon_count: 0,
};

export type TenantDetailPage = {
  generated_at: string;
  header: {
    tenant_id: string;
    name: string;
    code: string;
    code_display?: string | null;
    avatar_initials: string;
    status_label: string;
    status_tone: string;
    plan_label?: string | null;
    plan_tone: string;
    environment_label: string;
    location_line?: string | null;
    domain?: string | null;
    customer_since?: string | null;
    principal_line?: string | null;
  };
  metrics: { key: string; label: string; display_value: string }[];
  active_users: TenantDetailActiveUsers;
  primary_contacts: {
    user_id: string;
    name: string;
    title_line?: string | null;
    email?: string | null;
    role_label: string;
    role_tone: string;
    avatar_initials: string;
  }[];
  subscription: {
    plan_label?: string | null;
    plan_tone: string;
    billing_cycle?: string | null;
    contract_value_display?: string | null;
    renewal_display?: string | null;
    auto_renew: boolean;
    payment_status_label: string;
    payment_status_tone: string;
  };
  usage_limits: {
    key: string;
    label: string;
    detail: string;
    percent: number;
    tone: "normal" | "warning";
  }[];
  modules: {
    module_key: string;
    label: string;
    source: string;
    usage_display: string;
    limit_display: string;
    enabled_on?: string | null;
    status_label: string;
    status_tone: string;
    icon_key: string;
  }[];
  modules_summary: TenantDetailModulesSummary;
  activity: {
    id: string;
    headline: string;
    detail?: string | null;
    time_label: string;
    tone: string;
  }[];
  audit_log: {
    id: string;
    timestamp_display: string;
    actor_name: string;
    actor_role?: string | null;
    action_label: string;
    action_tone: string;
    change_summary: string;
    ip_address?: string | null;
  }[];
  module_count: number;
  billing_open_count: number;
  support_open_count: number;
  user_count?: number;
  edit_form?: TenantDetailEditForm | null;
};

export type TenantDetailEditForm = {
  code_display: string;
  college_name: string;
  short_code?: string | null;
  institution_type?: string | null;
  affiliated_university?: string | null;
  principal_name?: string | null;
  institution_email?: string | null;
  contact_phone?: string | null;
  address_line: string;
  address: {
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    country: string;
    postal_code?: string | null;
  };
  timezone: string;
  institution_type_options: string[];
  timezone_options: { value: string; label: string }[];
};