import type { OnboardingPage } from "@/features/super-admin/types/onboarding-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchOnboardingPage(params?: {
  limit?: number;
  offset?: number;
}): Promise<OnboardingPage> {
  const limit = params?.limit ?? 50;
  const offset = params?.offset ?? 0;
  const qs = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  const raw = await apiRequest<OnboardingPage>(`/platform/onboarding/page?${qs.toString()}`);
  return {
    ...raw,
    kpis: raw.kpis ?? [],
    rows: raw.rows ?? [],
  };
}