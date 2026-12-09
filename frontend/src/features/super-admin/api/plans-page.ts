import type {
  PlanCatalogCreatePayload,
  PlanCreated,
  PlanDeleteResult,
  PlanEditDraftUpdate,
  PlanEditPage,
  PlansAnalyticsPage,
  PlansCreateForm,
  PlansPage,
  PlanVersionsPage,
} from "@/features/super-admin/types/plans-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchPlansCreateForm(): Promise<PlansCreateForm> {
  return apiRequest<PlansCreateForm>("/platform/catalog/plans/create/form");
}

export async function createCatalogPlan(payload: PlanCatalogCreatePayload): Promise<PlanCreated> {
  return apiRequest<PlanCreated>("/platform/catalog/plans", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchPlansPage(
  billing: "annual" | "monthly" = "annual",
  limit = 4,
): Promise<PlansPage> {
  const params = new URLSearchParams({ billing, limit: String(limit) });
  return apiRequest<PlansPage>(`/platform/catalog/plans/page?${params.toString()}`);
}

export async function fetchPlansAnalyticsPage(): Promise<PlansAnalyticsPage> {
  return apiRequest<PlansAnalyticsPage>("/platform/catalog/plans/analytics/page");
}

export async function fetchPlanEditPage(code: string): Promise<PlanEditPage> {
  return apiRequest<PlanEditPage>(`/platform/catalog/plans/${encodeURIComponent(code)}/page`);
}

export async function fetchPlanVersionsPage(code: string): Promise<PlanVersionsPage> {
  return apiRequest<PlanVersionsPage>(`/platform/catalog/plans/${encodeURIComponent(code)}/versions/page`);
}

export async function savePlanDraft(code: string, payload: PlanEditDraftUpdate): Promise<PlanEditPage> {
  return apiRequest<PlanEditPage>(`/platform/catalog/plans/${encodeURIComponent(code)}/draft`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function publishPlan(code: string, changeSummary?: string): Promise<PlanEditPage> {
  return apiRequest<PlanEditPage>(`/platform/catalog/plans/${encodeURIComponent(code)}/publish`, {
    method: "POST",
    body: JSON.stringify({ change_summary: changeSummary ?? null }),
  });
}

export async function deleteCatalogPlan(code: string): Promise<PlanDeleteResult> {
  return apiRequest<PlanDeleteResult>(`/platform/catalog/plans/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
}