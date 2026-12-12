import type {
  IntegrationEditorPage,
  IntegrationEditorSaveRequest,
  IntegrationEditorSaveResult,
  IntegrationTestConnectionResult,
  IntegrationsPage,
} from "@/features/super-admin/types/platform-integrations-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchIntegrationsPage(tab: string): Promise<IntegrationsPage> {
  const params = new URLSearchParams({ tab });
  return apiRequest<IntegrationsPage>(`/platform/integrations/page?${params.toString()}`);
}

export async function fetchIntegrationEditor(providerCode: string): Promise<IntegrationEditorPage> {
  return apiRequest<IntegrationEditorPage>(
    `/platform/integrations/providers/${encodeURIComponent(providerCode)}/editor`,
  );
}

export async function saveIntegrationEditor(
  providerCode: string,
  body: IntegrationEditorSaveRequest,
): Promise<IntegrationEditorSaveResult> {
  return apiRequest<IntegrationEditorSaveResult>(
    `/platform/integrations/providers/${encodeURIComponent(providerCode)}/editor`,
    { method: "PATCH", body },
  );
}

export async function testIntegrationConnection(
  providerCode: string,
): Promise<IntegrationTestConnectionResult> {
  return apiRequest<IntegrationTestConnectionResult>(
    `/platform/integrations/providers/${encodeURIComponent(providerCode)}/test-connection`,
    { method: "POST" },
  );
}