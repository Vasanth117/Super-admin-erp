import type { TenantsPage, TenantsPageFilters } from "@/features/super-admin/types/tenants-page";
import type { TenantDetailPage } from "@/features/super-admin/types/tenant-detail-page";
import { DEFAULT_TENANT_ACTIVE_USERS } from "@/features/super-admin/types/tenant-detail-page";
import { apiRequest } from "@/lib/api/client";

export function tenantsPageQueryString(filters: TenantsPageFilters): string {
  const params = new URLSearchParams();
  const limit = filters.limit ?? 10;
  const offset = filters.offset ?? 0;
  params.set("limit", String(limit));
  params.set("offset", String(offset));
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status_tab && filters.status_tab !== "all") {
    params.set("status_tab", filters.status_tab);
  }
  if (filters.plan_code) params.set("plan_code", filters.plan_code);
  if (filters.status) params.set("status", filters.status);
  if (filters.state) params.set("state", filters.state);
  if (filters.institution_type) params.set("institution_type", filters.institution_type);
  if (filters.renewal_window) params.set("renewal_window", filters.renewal_window);
  return `?${params.toString()}`;
}

export async function fetchTenantsPage(filters: TenantsPageFilters): Promise<TenantsPage> {
  return apiRequest<TenantsPage>(`/platform/tenants/page${tenantsPageQueryString(filters)}`);
}

export async function fetchTenantDetailPage(tenantId: string): Promise<TenantDetailPage> {
  const raw = await apiRequest<TenantDetailPage>(`/platform/tenants/${tenantId}/page`);
  return {
    ...raw,
    active_users: raw.active_users ?? DEFAULT_TENANT_ACTIVE_USERS,
    primary_contacts: raw.primary_contacts ?? [],
    usage_limits: raw.usage_limits ?? [],
    activity: raw.activity ?? [],
    modules: raw.modules ?? [],
    audit_log: raw.audit_log ?? [],
  };
}

export type LifecycleTransitionPayload = {
  reason: string;
  confirmation?: {
    acknowledged?: boolean;
    confirmation_phrase?: string | null;
  };
};

export async function suspendTenant(
  tenantId: string,
  payload: LifecycleTransitionPayload,
): Promise<unknown> {
  return apiRequest(`/tenants/${tenantId}/lifecycle/suspend`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type TenantMetadataUpdate = {
  name?: string;
  institution_email?: string | null;
  contact_phone?: string | null;
};

export async function updateTenantMetadata(
  tenantId: string,
  payload: TenantMetadataUpdate,
): Promise<unknown> {
  return apiRequest(`/tenants/${tenantId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}