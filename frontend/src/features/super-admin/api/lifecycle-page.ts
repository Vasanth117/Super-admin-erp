import type { LifecycleColumnKey, LifecycleColumnPage, LifecyclePage } from "@/features/super-admin/types/lifecycle-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchLifecyclePage(): Promise<LifecyclePage> {
  return apiRequest<LifecyclePage>("/platform/lifecycle/page");
}

export async function fetchLifecycleColumnPage(
  columnKey: LifecycleColumnKey,
  options?: { limit?: number; offset?: number },
): Promise<LifecycleColumnPage> {
  const params = new URLSearchParams();
  params.set("limit", String(options?.limit ?? 100));
  params.set("offset", String(options?.offset ?? 0));
  return apiRequest<LifecycleColumnPage>(
    `/platform/lifecycle/columns/${encodeURIComponent(columnKey)}?${params.toString()}`,
  );
}

export type ExtendTrialPayload = {
  extend_days: number;
  reason: string;
};

export type ExtendTrialResult = {
  tenant_id: string;
  trial_ends_at: string;
  trial_ends_at_display: string;
  extended_days: number;
};

export async function extendTenantTrial(
  tenantId: string,
  payload: ExtendTrialPayload,
): Promise<ExtendTrialResult> {
  return apiRequest<ExtendTrialResult>(`/tenants/${encodeURIComponent(tenantId)}/lifecycle/extend-trial`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type ReactivateTenantPayload = {
  reason: string;
  confirmation?: { acknowledged?: boolean };
};

export async function reactivateTenant(
  tenantId: string,
  payload: ReactivateTenantPayload,
): Promise<unknown> {
  return apiRequest(`/tenants/${encodeURIComponent(tenantId)}/lifecycle/reactivate`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}