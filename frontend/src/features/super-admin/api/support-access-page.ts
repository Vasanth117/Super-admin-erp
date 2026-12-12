import type {
  SupportAccessDecision,
  SupportAccessPage,
  SupportAccessRequestForm,
  SupportAccessRequestSubmit,
  SupportAccessSessionPage,
} from "@/features/super-admin/types/platform-support-access-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchSupportAccessPage(tab: string): Promise<SupportAccessPage> {
  const search = new URLSearchParams({ tab });
  return apiRequest<SupportAccessPage>(`/platform/support-access/page?${search.toString()}`);
}

export async function fetchSupportAccessRequestForm(): Promise<SupportAccessRequestForm> {
  return apiRequest<SupportAccessRequestForm>("/platform/support-access/request-form");
}

export async function submitSupportAccessRequest(body: SupportAccessRequestSubmit): Promise<SupportAccessPage> {
  return apiRequest<SupportAccessPage>("/platform/support-access/page/requests", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function decideSupportAccessRequest(
  requestId: string,
  body: SupportAccessDecision,
): Promise<SupportAccessPage> {
  return apiRequest<SupportAccessPage>(`/platform/support-access/page/requests/${requestId}/decision`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function startSupportAccessRequest(requestId: string): Promise<SupportAccessSessionPage> {
  return apiRequest<SupportAccessSessionPage>(`/platform/support-access/page/requests/${requestId}/start`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function fetchSupportAccessSessionPage(sessionId: string): Promise<SupportAccessSessionPage> {
  return apiRequest<SupportAccessSessionPage>(`/platform/support-access/sessions/${sessionId}/page`);
}

export async function endSupportAccessSession(sessionId: string): Promise<SupportAccessSessionPage> {
  return apiRequest<SupportAccessSessionPage>(`/platform/support-access/sessions/${sessionId}/end`, {
    method: "POST",
    body: JSON.stringify({}),
  });
}