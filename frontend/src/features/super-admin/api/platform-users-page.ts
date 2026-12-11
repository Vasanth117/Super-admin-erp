import type {
  PlatformRoleDetailPage,
  PlatformUserInviteForm,
  PlatformUserInvitePayload,
  PlatformUserInviteResult,
  PlatformUsersTab,
  RolePermissionArea,
  UsersPage,
} from "@/features/super-admin/types/platform-users-page";
import { apiRequest } from "@/lib/api/client";

export async function fetchPlatformUsersPage(options?: {
  tab?: PlatformUsersTab;
  search?: string;
  role_code?: string;
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<UsersPage> {
  const params = new URLSearchParams();
  if (options?.tab) params.set("tab", options.tab);
  if (options?.search) params.set("search", options.search);
  if (options?.role_code) params.set("role_code", options.role_code);
  if (options?.status) params.set("status", options.status);
  if (options?.limit != null) params.set("limit", String(options.limit));
  if (options?.offset != null) params.set("offset", String(options.offset));
  const qs = params.toString();
  return apiRequest<UsersPage>(`/platform/users/page${qs ? `?${qs}` : ""}`);
}

export async function fetchPlatformRoleDetailPage(roleCode: string): Promise<PlatformRoleDetailPage> {
  return apiRequest<PlatformRoleDetailPage>(
    `/platform/users/roles/${encodeURIComponent(roleCode)}/page`,
  );
}

export async function savePlatformRolePermissions(
  roleCode: string,
  areas: RolePermissionArea[],
): Promise<{ role_code: string; message: string }> {
  return apiRequest(`/platform/users/roles/${encodeURIComponent(roleCode)}`, {
    method: "PATCH",
    body: JSON.stringify({ areas }),
  });
}

export async function fetchPlatformUserInviteForm(): Promise<PlatformUserInviteForm> {
  return apiRequest<PlatformUserInviteForm>("/platform/users/invite/form");
}

export async function sendPlatformUserInvite(
  payload: PlatformUserInvitePayload,
): Promise<PlatformUserInviteResult> {
  return apiRequest<PlatformUserInviteResult>("/platform/users/invite", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function revokePlatformUserSessions(userId: string): Promise<{ revoked: number }> {
  return apiRequest(`/platform/operators/${encodeURIComponent(userId)}/sessions/revoke`, {
    method: "POST",
  });
}

export async function reactivatePlatformUser(userId: string): Promise<unknown> {
  return apiRequest(`/platform/operators/${encodeURIComponent(userId)}/reactivate`, { method: "POST" });
}

export async function suspendPlatformUser(
  userId: string,
  payload: { reason: string; reauth_password: string },
): Promise<unknown> {
  return apiRequest(`/platform/operators/${encodeURIComponent(userId)}/suspend`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function revokePlatformInvitation(invitationId: string): Promise<{ message: string }> {
  return apiRequest(`/platform/users/invitations/${encodeURIComponent(invitationId)}/revoke`, {
    method: "POST",
  });
}

export async function resendPlatformInvitation(invitationId: string): Promise<{ message: string }> {
  return apiRequest(`/platform/users/invitations/${encodeURIComponent(invitationId)}/resend`, {
    method: "POST",
  });
}