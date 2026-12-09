import type {
  PlatformUserRow,
  RegistrationCompletePage,
  RegistrationDraft,
  RegistrationProvisionResult,
  RegistrationProvisioningPage,
  RegistrationWizardConfig,
  RegistrationWizardOption,
} from "@/features/super-admin/types/registration-wizard";
import { apiRequest } from "@/lib/api/client";

type DraftCreateResponse = { draft: RegistrationDraft; resumed?: boolean };
type LocationOptionsResponse = { options: RegistrationWizardOption[] };

async function fetchRegistrationLocationOptions(path: string): Promise<RegistrationWizardOption[]> {
  const res = await apiRequest<LocationOptionsResponse>(path);
  return res.options ?? [];
}

export async function fetchRegistrationLocationCountries(): Promise<RegistrationWizardOption[]> {
  return fetchRegistrationLocationOptions("/platform/onboarding/register/locations/countries");
}

export async function fetchRegistrationLocationStates(country: string): Promise<RegistrationWizardOption[]> {
  const qs = new URLSearchParams({ country });
  return fetchRegistrationLocationOptions(`/platform/onboarding/register/locations/states?${qs}`);
}

export async function fetchRegistrationLocationDistricts(
  country: string,
  state: string,
): Promise<RegistrationWizardOption[]> {
  const qs = new URLSearchParams({ country, state });
  return fetchRegistrationLocationOptions(`/platform/onboarding/register/locations/districts?${qs}`);
}

export async function fetchRegistrationLocationCities(
  country: string,
  state: string,
  district: string,
): Promise<RegistrationWizardOption[]> {
  const qs = new URLSearchParams({ country, state, district });
  return fetchRegistrationLocationOptions(`/platform/onboarding/register/locations/cities?${qs}`);
}

export async function fetchRegistrationWizardConfig(): Promise<RegistrationWizardConfig> {
  const raw = await apiRequest<RegistrationWizardConfig>("/platform/onboarding/register/wizard");
  let country_options = raw.country_options ?? [];
  if (country_options.length <= 1) {
    try {
      country_options = await fetchRegistrationLocationCountries();
    } catch {
      country_options = country_options.length ? country_options : [{ value: "IN", label: "India" }];
    }
  }
  return {
    ...raw,
    country_options,
    state_options: raw.state_options ?? [],
  };
}

export async function createRegistrationDraft(options?: {
  forceNew?: boolean;
}): Promise<{ draft: RegistrationDraft; resumed: boolean }> {
  const qs =
    options?.forceNew === true ? `?${new URLSearchParams({ force_new: "true" }).toString()}` : "";
  const res = await apiRequest<DraftCreateResponse>(`/platform/onboarding/register/drafts${qs}`, {
    method: "POST",
  });
  return { draft: res.draft, resumed: res.resumed ?? false };
}

export async function fetchRegistrationDraft(draftId: string): Promise<RegistrationDraft> {
  return apiRequest<RegistrationDraft>(`/platform/onboarding/register/drafts/${encodeURIComponent(draftId)}`);
}

export async function deleteRegistrationDraft(draftId: string): Promise<{ deleted: boolean; id: string }> {
  return apiRequest<{ deleted: boolean; id: string }>(
    `/platform/onboarding/register/drafts/${encodeURIComponent(draftId)}`,
    { method: "DELETE" },
  );
}

export async function patchRegistrationDraft(
  draftId: string,
  body: {
    current_step?: number;
    step_key?: string;
    step_data?: Record<string, unknown>;
  },
): Promise<RegistrationDraft> {
  return apiRequest<RegistrationDraft>(`/platform/onboarding/register/drafts/${encodeURIComponent(draftId)}`, {
    method: "PATCH",
    body,
  });
}

export async function provisionRegistrationDraft(draftId: string): Promise<RegistrationProvisionResult> {
  return apiRequest<RegistrationProvisionResult>(
    `/platform/onboarding/register/drafts/${encodeURIComponent(draftId)}/provision`,
    { method: "POST" },
  );
}

export async function fetchRegistrationProvisioningPage(tenantId: string): Promise<RegistrationProvisioningPage> {
  return apiRequest<RegistrationProvisioningPage>(
    `/platform/onboarding/register/provisioning/${encodeURIComponent(tenantId)}/page`,
  );
}

export async function retryRegistrationProvisioning(tenantId: string): Promise<RegistrationProvisionResult> {
  return apiRequest<RegistrationProvisionResult>(
    `/platform/onboarding/register/provisioning/${encodeURIComponent(tenantId)}/retry`,
    { method: "POST" },
  );
}

export async function fetchRegistrationCompletePage(tenantId: string): Promise<RegistrationCompletePage> {
  return apiRequest<RegistrationCompletePage>(
    `/platform/onboarding/register/complete/${encodeURIComponent(tenantId)}/page`,
  );
}

export async function checkTenantCodeAvailability(code: string): Promise<{ available: boolean; normalized_value: string }> {
  return apiRequest(`/tenants/availability/code/${encodeURIComponent(code)}`);
}

export async function checkTenantDomainAvailability(
  domain: string,
): Promise<{ available: boolean; normalized_value: string }> {
  return apiRequest(`/tenants/availability/domain/${encodeURIComponent(domain)}`);
}

export async function fetchPlatformOperators(limit = 50): Promise<PlatformUserRow[]> {
  const page = await apiRequest<{ items: PlatformUserRow[] }>(`/platform/operators?limit=${limit}&offset=0`);
  return page.items ?? [];
}