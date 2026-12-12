import type {
  CustomDomainCreateRequest,
  CustomDomainsPage,
  DomainDnsCheckResult,
  TenantBrandingActionResult,
  TenantBrandingDraftUpdate,
  TenantBrandingEditorPage,
} from "@/features/super-admin/types/platform-branding-page";
import { apiRequest } from "@/lib/api/client";
import { applyAuthHeaders } from "@/lib/api/auth-headers";
import { apiBaseUrl } from "@/lib/env";

export async function fetchCustomDomainsPage(selectedDomainId?: string): Promise<CustomDomainsPage> {
  const params = new URLSearchParams();
  if (selectedDomainId) params.set("selected_domain_id", selectedDomainId);
  const qs = params.toString();
  return apiRequest<CustomDomainsPage>(`/platform/branding/domains/page${qs ? `?${qs}` : ""}`);
}

export async function createCustomDomain(payload: {
  tenant_id: string;
  domain: string;
}): Promise<{ domain_id: string; domain: string; message: string }> {
  return apiRequest("/platform/branding/domains", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function checkDomainDns(domainId: string): Promise<DomainDnsCheckResult> {
  return apiRequest<DomainDnsCheckResult>(
    `/platform/branding/domains/${encodeURIComponent(domainId)}/check-dns`,
    { method: "POST" },
  );
}

export async function fetchTenantBrandingPage(tenantId: string): Promise<TenantBrandingEditorPage> {
  return apiRequest<TenantBrandingEditorPage>(
    `/platform/branding/tenants/${encodeURIComponent(tenantId)}/page`,
  );
}

export async function saveTenantBrandingDraft(
  tenantId: string,
  payload: TenantBrandingDraftUpdate,
): Promise<TenantBrandingEditorPage> {
  return apiRequest<TenantBrandingEditorPage>(
    `/platform/branding/tenants/${encodeURIComponent(tenantId)}/draft`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
}

export async function publishTenantBranding(
  tenantId: string,
  payload: TenantBrandingDraftUpdate,
): Promise<TenantBrandingActionResult> {
  return apiRequest<TenantBrandingActionResult>(
    `/platform/branding/tenants/${encodeURIComponent(tenantId)}/publish`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}

export async function resetTenantBranding(tenantId: string): Promise<TenantBrandingActionResult> {
  return apiRequest<TenantBrandingActionResult>(
    `/platform/branding/tenants/${encodeURIComponent(tenantId)}/reset`,
    { method: "POST" },
  );
}

export async function fetchBrandingAssetBlob(tenantId: string, storageKey: string): Promise<Blob> {
  const headers = new Headers();
  applyAuthHeaders(headers);
  const params = new URLSearchParams({ storage_key: storageKey });
  const path = `/platform/branding/tenants/${encodeURIComponent(tenantId)}/file?${params.toString()}`;
  const res = await fetch(`${apiBaseUrl()}${path}`, { method: "GET", headers, credentials: "include" });
  if (!res.ok) {
    throw new Error(`Could not load branding asset (${res.status})`);
  }
  return res.blob();
}

export async function uploadTenantBrandingAsset(
  tenantId: string,
  assetKind: "logo" | "favicon",
  file: File,
): Promise<TenantBrandingEditorPage> {
  const form = new FormData();
  form.append("file", file);
  return apiRequest<TenantBrandingEditorPage>(
    `/platform/branding/tenants/${encodeURIComponent(tenantId)}/assets/${assetKind}`,
    { method: "POST", rawBody: form },
  );
}