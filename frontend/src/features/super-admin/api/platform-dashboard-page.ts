import { normalizePlatformDashboardPage } from "@/features/super-admin/api/normalize-platform-dashboard-page";
import type { DashboardAppliedFilters } from "@/features/super-admin/types/dashboard-filters";
import { filtersToQueryString } from "@/features/super-admin/types/dashboard-filters";
import type { PlatformDashboardPage } from "@/features/super-admin/types/platform-dashboard-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchPlatformDashboardPage(
  filters: DashboardAppliedFilters,
): Promise<PlatformDashboardPage> {
  const raw = await apiRequest<Partial<PlatformDashboardPage>>(
    `/platform/dashboard/page${filtersToQueryString(filters)}`,
  );
  return normalizePlatformDashboardPage(raw);
}