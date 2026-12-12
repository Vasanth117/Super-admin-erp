import type { SecurityPage } from "@/features/super-admin/types/platform-security-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchSecurityPage(): Promise<SecurityPage> {
  return apiRequest<SecurityPage>("/platform/security/page");
}

export async function revokeAdminSession(sessionId: string): Promise<void> {
  await apiRequest("/platform/security/sessions/" + encodeURIComponent(sessionId) + "/revoke", {
    method: "POST",
    body: {},
  });
}

export async function revokeOtherAdminSessions(): Promise<{ revoked: number }> {
  return apiRequest<{ revoked: number }>("/platform/security/sessions/revoke-others", {
    method: "POST",
    body: {},
  });
}

export async function reviewSecurityAlert(eventId: string): Promise<void> {
  await apiRequest("/platform/security/alerts/" + encodeURIComponent(eventId) + "/review", {
    method: "POST",
    body: {},
  });
}

export async function blockIpFromAlert(eventId: string): Promise<void> {
  await apiRequest("/platform/security/alerts/" + encodeURIComponent(eventId) + "/block-ip", {
    method: "POST",
    body: {},
  });
}