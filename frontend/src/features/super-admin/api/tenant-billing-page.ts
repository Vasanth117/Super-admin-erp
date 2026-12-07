import type {
  TenantBillingActivityDetail,
  TenantBillingPage,
} from "@/features/super-admin/types/tenant-billing-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchTenantBillingPage(tenantId: string): Promise<TenantBillingPage> {
  const raw = await apiRequest<TenantBillingPage>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/billing/page`,
  );
  return {
    ...raw,
    summary: raw.summary ?? { metrics: [], payment_status_label: "—", payment_status_tone: "muted" },
    channels: raw.channels ?? [],
    activities: raw.activities ?? [],
  };
}

export async function fetchTenantBillingActivityDetail(
  tenantId: string,
  activityId: string,
  activityType: string,
): Promise<TenantBillingActivityDetail> {
  const params = new URLSearchParams({
    activity_id: activityId,
    activity_type: activityType,
  });
  return apiRequest<TenantBillingActivityDetail>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/billing/activities/detail?${params.toString()}`,
  );
}