export type TenantSubscriptionOverview = {
  plan_code: string | null;
  plan_label: string | null;
  plan_tone: string;
  plan_tier: string | null;
  status_label: string;
  status_tone: string;
  billing_cycle: string | null;
  price_display: string | null;
  currency: string | null;
  contract_value_display: string | null;
  renewal_display: string | null;
  trial_ends_display: string | null;
  period_start_display: string | null;
  period_end_display: string | null;
  auto_renew: boolean;
  cancel_at_period_end: boolean;
  payment_status_label: string;
  payment_status_tone: string;
  external_customer_ref: string | null;
  subscription_id: string | null;
};

export type TenantSubscriptionContract = {
  contract_number: string | null;
  status_label: string | null;
  contract_value_display: string | null;
  start_display: string | null;
  end_display: string | null;
  billing_terms: string | null;
  payment_terms: string | null;
  renewal_terms: string | null;
};

export type TenantSubscriptionLimitRow = {
  key: string;
  label: string;
  display_value: string;
};

export type TenantSubscriptionModuleRow = {
  module_key: string;
  label: string;
};

export type TenantSubscriptionAddonRow = {
  addon_code: string;
  quantity: number;
  effective_from_display: string;
  effective_to_display: string | null;
};

export type TenantSubscriptionHistoryRow = {
  id: string;
  change_label: string;
  from_plan: string | null;
  to_plan: string | null;
  actor_name: string | null;
  created_at_display: string;
};

export type TenantSubscriptionInvoiceRow = {
  invoice_id: string;
  status_label: string;
  status_tone: string;
  amount_display: string;
  period_display: string;
  created_at_display: string;
};

export type TenantSubscriptionPage = {
  generated_at: string;
  overview: TenantSubscriptionOverview;
  contract: TenantSubscriptionContract | null;
  limits: TenantSubscriptionLimitRow[];
  modules: TenantSubscriptionModuleRow[];
  addons: TenantSubscriptionAddonRow[];
  history: TenantSubscriptionHistoryRow[];
  invoices: TenantSubscriptionInvoiceRow[];
};