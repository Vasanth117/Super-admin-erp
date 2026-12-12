export type GlobalSettingsNavItem = {
  key: string;
  label: string;
  icon_key: string;
  href: string | null;
};

export type GlobalSettingsFieldOption = {
  value: string;
  label: string;
};

export type GlobalSettingsEnvironmentRow = {
  environment_key: string;
  environment_label: string;
  url: string;
  label_colour: string;
  label_colour_tone: string;
  tenant_count: number;
};

export type GlobalSettingsPage = {
  page_title: string;
  active_section: string;
  nav_items: GlobalSettingsNavItem[];
  can_manage: boolean;
  organisation: {
    title: string;
    company_legal_name: string;
    support_email: string;
    gstin: string;
    registered_address: string;
  } | null;
  tax_invoicing: {
    title: string;
    invoice_prefix: string;
    default_payment_terms: string;
    gst_rate_percent: number;
    send_invoice_copy_to_finance: boolean;
    payment_term_options: GlobalSettingsFieldOption[];
    gst_rate_options: GlobalSettingsFieldOption[];
  } | null;
  security: {
    title: string;
    require_mfa_platform_admins: boolean;
    session_timeout_minutes: number;
  } | null;
  email_sms: {
    title: string;
    email_sender_name: string;
    email_sender_address: string;
    sms_sender_id: string;
  } | null;
  data_retention: {
    title: string;
    audit_log_retention_days: number;
    tenant_data_retention_days: number;
  } | null;
  environments: {
    title: string;
    table_headers: string[];
    rows: GlobalSettingsEnvironmentRow[];
  } | null;
};

export type GlobalSettingsSaveRequest = {
  company_legal_name?: string;
  support_email?: string;
  gstin?: string;
  registered_address?: string;
  invoice_prefix?: string;
  default_payment_terms?: string;
  gst_rate_percent?: number;
  send_invoice_copy_to_finance?: boolean;
  require_mfa_platform_admins?: boolean;
  session_timeout_minutes?: number;
  email_sender_name?: string;
  email_sender_address?: string;
  sms_sender_id?: string;
  audit_log_retention_days?: number;
  tenant_data_retention_days?: number;
};

export type GlobalSettingsSecurityRow = {
  key: string;
  title: string;
  description: string;
  status_label: string | null;
  status_tone: string | null;
  action_label: string;
  action_href: string | null;
};

export type GlobalSettingsProfilePage = {
  page_title: string;
  summary: {
    initials: string;
    full_name: string;
    role_label: string;
    email: string;
    profile_photo_ref?: string | null;
  };
  full_name: string;
  phone: string | null;
  timezone: string;
  language_code: string;
  timezone_options: GlobalSettingsFieldOption[];
  language_options: GlobalSettingsFieldOption[];
  security_rows: GlobalSettingsSecurityRow[];
  can_edit: boolean;
};

export type GlobalSettingsProfileSaveRequest = {
  full_name?: string;
  phone?: string | null;
  timezone?: string;
  language_code?: string;
};