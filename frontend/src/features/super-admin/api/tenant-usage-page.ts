import { DEFAULT_TENANT_ACTIVE_USERS } from "@/features/super-admin/types/tenant-detail-page";
import type { TenantUsagePage } from "@/features/super-admin/types/tenant-usage-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchTenantUsagePage(tenantId: string): Promise<TenantUsagePage> {
  const raw = await apiRequest<TenantUsagePage>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/usage/page`,
  );
  return {
    ...raw,
    milestones: raw.milestones ?? [],
    meters: raw.meters ?? [],
    active_users: raw.active_users ?? DEFAULT_TENANT_ACTIVE_USERS,
    module_usage: raw.module_usage ?? [],
    recorded_metrics: raw.recorded_metrics ?? [],
    timeline: raw.timeline ?? [],
  };
}