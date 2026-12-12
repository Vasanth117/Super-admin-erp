import type {
  ApiDeveloperPage,
  ApiKeyCreateForm,
  ApiKeyCreateRequest,
  ApiKeyCreateResult,
} from "@/features/super-admin/types/platform-api-developer-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchApiDeveloperPage(tab: string): Promise<ApiDeveloperPage> {
  const params = new URLSearchParams({ tab });
  return apiRequest<ApiDeveloperPage>(`/platform/api-developer/page?${params.toString()}`);
}

export async function fetchApiKeyCreateForm(): Promise<ApiKeyCreateForm> {
  return apiRequest<ApiKeyCreateForm>("/platform/api-developer/keys/create-form");
}

export async function createApiKey(body: ApiKeyCreateRequest): Promise<ApiKeyCreateResult> {
  return apiRequest<ApiKeyCreateResult>("/platform/api-developer/keys", {
    method: "POST",
    body,
  });
}

export async function revokeApiKey(keyId: string, confirm: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/platform/api-developer/keys/${encodeURIComponent(keyId)}/revoke`,
    { method: "POST", body: { confirm } },
  );
}

export async function createWebhookEndpoint(body: {
  endpoint_url: string;
  event_types: string[];
}): Promise<{ webhook_id: string; message: string }> {
  return apiRequest("/platform/api-developer/webhooks", { method: "POST", body });
}