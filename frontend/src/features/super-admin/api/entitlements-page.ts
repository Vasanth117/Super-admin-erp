import type {
  EntitlementsGrantForm,
  EntitlementsGrantPayload,
  EntitlementsGrantResult,
  EntitlementsPage,
  EntitlementsPageQuery,
} from "@/features/super-admin/types/entitlements-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchEntitlementsPage(query: EntitlementsPageQuery = {}): Promise<EntitlementsPage> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.plan_code) params.set("plan_code", query.plan_code);
  if (query.module_code) params.set("module_code", query.module_code);
  if (query.tenant_id) params.set("tenant_id", query.tenant_id);
  if (query.limit != null) params.set("limit", String(query.limit));
  if (query.offset != null) params.set("offset", String(query.offset));
  const qs = params.toString();
  return apiRequest<EntitlementsPage>(`/platform/entitlements/page${qs ? `?${qs}` : ""}`);
}

export async function fetchEntitlementsGrantForm(): Promise<EntitlementsGrantForm> {
  return apiRequest<EntitlementsGrantForm>("/platform/entitlements/grant/form");
}

export async function grantEntitlementOverride(payload: EntitlementsGrantPayload): Promise<EntitlementsGrantResult> {
  return apiRequest<EntitlementsGrantResult>("/platform/entitlements/overrides", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function revokeEntitlementOverride(overrideId: string): Promise<EntitlementsGrantResult> {
  return apiRequest<EntitlementsGrantResult>(`/platform/entitlements/overrides/${encodeURIComponent(overrideId)}`, {
    method: "DELETE",
  });
}