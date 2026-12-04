import { apiRequest } from "@/lib/api/client";
import type { PlatformDashboard } from "@/features/super-admin/types/platform-dashboard";

export type PlatformDashboardQuery = {
  created_from?: string;
  created_to?: string;
  tenant_status?: string;
};

export async function fetchPlatformDashboard(
  query: PlatformDashboardQuery = {},
): Promise<PlatformDashboard> {
  const params = new URLSearchParams();
  if (query.created_from) params.set("created_from", query.created_from);
  if (query.created_to) params.set("created_to", query.created_to);
  if (query.tenant_status) params.set("tenant_status", query.tenant_status);
  const qs = params.toString();
  return apiRequest<PlatformDashboard>(
    `/platform/dashboard${qs ? `?${qs}` : ""}`,
  );
}