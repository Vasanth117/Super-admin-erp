import { apiRequest } from "@/lib/api/client";

export type TenantRead = {
  id: string;
  code: string;
  name: string;
  status: string;
  created_at: string;
  primary_domain?: string | null;
};

export type Page<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
};

export type TenantListQuery = {
  limit?: number;
  offset?: number;
  status?: string;
};

export async function fetchTenants(
  query: TenantListQuery = {},
): Promise<Page<TenantRead>> {
  const params = new URLSearchParams();
  if (query.limit != null) params.set("limit", String(query.limit));
  if (query.offset != null) params.set("offset", String(query.offset));
  if (query.status) params.set("status", query.status);
  const qs = params.toString();
  return apiRequest<Page<TenantRead>>(`/tenants${qs ? `?${qs}` : ""}`);
}