import type { AnalyticsBiPage } from "@/features/super-admin/types/platform-analytics-bi-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchAnalyticsBiPage(fiscalYear?: string): Promise<AnalyticsBiPage> {
  const qs = fiscalYear ? `?fiscal_year=${encodeURIComponent(fiscalYear)}` : "";
  return apiRequest<AnalyticsBiPage>(`/platform/analytics/page${qs}`);
}