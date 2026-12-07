import type {
  TenantUsersPage,
  TenantUsersPageFilters,
} from "@/features/super-admin/types/tenant-users-page";
import { apiRequest } from "@/lib/api/client";

export function tenantUsersPageQueryString(
  tenantId: string,
  filters: TenantUsersPageFilters,
): string {
  const params = new URLSearchParams();
  const limit = filters.limit ?? 20;
  const offset = filters.offset ?? 0;
  params.set("limit", String(limit));
  params.set("offset", String(offset));
  if (filters.segment && filters.segment !== "all") {
    params.set("segment", filters.segment);
  }
  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }
  if (filters.summary_only) {
    params.set("summary_only", "true");
    params.set("limit", "0");
    params.set("offset", "0");
  }
  return `?${params.toString()}`;
}

export async function fetchTenantUsersPage(
  tenantId: string,
  filters: TenantUsersPageFilters,
): Promise<TenantUsersPage> {
  const raw = await apiRequest<TenantUsersPage>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/users/page${tenantUsersPageQueryString(tenantId, filters)}`,
  );
  return {
    ...raw,
    summary: raw.summary ?? { metrics: [], groups: [], total_users: 0, active_users: 0 },
    rows: raw.rows ?? [],
  };
}

export async function fetchTenantUsersSummary(
  tenantId: string,
): Promise<TenantUsersPage["summary"]> {
  const page = await fetchTenantUsersPage(tenantId, { summary_only: true, limit: 0 });
  return page.summary;
}