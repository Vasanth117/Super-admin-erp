import type {
  TenantAuditLogDetail,
  TenantAuditPage,
  TenantAuditQueryDetail,
} from "@/features/super-admin/types/tenant-audit-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchTenantAuditPage(tenantId: string): Promise<TenantAuditPage> {
  const raw = await apiRequest<TenantAuditPage>(`/platform/tenants/${encodeURIComponent(tenantId)}/audit/page`);
  return {
    ...raw,
    summary: raw.summary ?? [],
    college_queries: raw.college_queries ?? [],
    platform_queries: raw.platform_queries ?? [],
    audit_log: raw.audit_log ?? [],
  };
}

export async function fetchTenantAuditQueryDetail(
  tenantId: string,
  queryId: string,
  source: string,
): Promise<TenantAuditQueryDetail> {
  const params = new URLSearchParams({ query_id: queryId, source });
  return apiRequest<TenantAuditQueryDetail>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/audit/queries/detail?${params.toString()}`,
  );
}

export async function fetchTenantAuditLogDetail(
  tenantId: string,
  entryId: string,
): Promise<TenantAuditLogDetail> {
  const params = new URLSearchParams({ entry_id: entryId });
  return apiRequest<TenantAuditLogDetail>(
    `/platform/tenants/${encodeURIComponent(tenantId)}/audit/entries/detail?${params.toString()}`,
  );
}