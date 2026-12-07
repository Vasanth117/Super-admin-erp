import type { TenantSubscriptionPage } from "@/features/super-admin/types/tenant-subscription-page";
import { apiRequest } from "@/lib/api/client";

const defaultOverview: TenantSubscriptionPage["overview"] = {
  plan_code: null,
  plan_label: null,
  plan_tone: "default",
  plan_tier: null,
  status_label: "—",
  status_tone: "muted",
  billing_cycle: null,
  price_display: null,
  currency: null,
  contract_value_display: null,
  renewal_display: null,
  trial_ends_display: null,
  period_start_display: null,
  period_end_display: null,
  auto_renew: false,
  cancel_at_period_end: false,
  payment_status_label: "—",
  payment_status_tone: "muted",
  external_customer_ref: null,
  subscription_id: null,
};

export async function fetchTenantSubscriptionPage(tenantId: string): Promise<TenantSubscriptionPage> {
  const raw = await apiRequest<TenantSubscriptionPage>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/subscription/page`,
  );
  return {
    ...raw,
    overview: raw.overview ?? defaultOverview,
    limits: raw.limits ?? [],
    modules: raw.modules ?? [],
    addons: raw.addons ?? [],
    history: raw.history ?? [],
    invoices: raw.invoices ?? [],
  };
}