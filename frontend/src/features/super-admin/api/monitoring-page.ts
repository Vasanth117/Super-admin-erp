import type { MonitoringPage } from "@/features/super-admin/types/platform-monitoring-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchMonitoringPage(params: {
  tab: string;
  q?: string;
  region?: string;
  plan?: string;
}): Promise<MonitoringPage> {
  const search = new URLSearchParams({ tab: params.tab });
  if (params.q) search.set("q", params.q);
  if (params.region) search.set("region", params.region);
  if (params.plan) search.set("plan", params.plan);
  return apiRequest<MonitoringPage>(`/platform/monitoring/page?${search.toString()}`);
}