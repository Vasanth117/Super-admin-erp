import type { TenantsPage, TenantsPageFilters } from "@/features/super-admin/types/tenants-page";
import {
  DEFAULT_TENANT_ACTIVE_USERS,
  DEFAULT_TENANT_MODULES_SUMMARY,
  type TenantDetailPage,
} from "@/features/super-admin/types/tenant-detail-page";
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

function normalizeModulesSummary(
  modules: TenantDetailPage["modules"],
  summary: TenantDetailPage["modules_summary"] | undefined | null,
): TenantDetailPage["modules_summary"] {
  if (summary?.subtitle) {
    return summary;
  }
  const list = modules ?? [];
  const enabled_count = list.filter((m) => m.status_tone === "enabled").length;
  const addon_count = list.filter((m) => m.source === "Add-on").length;
  return {
    ...DEFAULT_TENANT_MODULES_SUMMARY,
    enabled_count,
    addon_count,
  };
}

export async function fetchTenantDetailPage(tenantId: string): Promise<TenantDetailPage> {
  const raw = await apiRequest<TenantDetailPage>(`/platform/tenants/${tenantId}/page`);
  const modules = raw.modules ?? [];
  return {
    ...raw,
    active_users: raw.active_users ?? DEFAULT_TENANT_ACTIVE_USERS,
    primary_contacts: raw.primary_contacts ?? [],
    usage_limits: raw.usage_limits ?? [],
    activity: raw.activity ?? [],
    modules,
    modules_summary: normalizeModulesSummary(modules, raw.modules_summary),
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
  institution_type?: string;
  timezone?: string;
  address?: {
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    country: string;
    postal_code?: string | null;
  };
  academic_settings?: {
    default_academic_year_label?: string | null;
    grading_scheme?: string | null;
    metadata?: Record<string, string | null | undefined>;
  };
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