import type {
  GlobalSettingsPage,
  GlobalSettingsProfilePage,
  GlobalSettingsProfileSaveRequest,
  GlobalSettingsSaveRequest,
} from "@/features/super-admin/types/platform-global-settings-page";
import { applyAuthHeaders } from "@/lib/api/auth-headers";
import { apiRequest } from "@/lib/api/client";
import { apiBaseUrl } from "@/lib/env";

export async function fetchGlobalSettingsPage(section?: string): Promise<GlobalSettingsPage> {
  const query = section ? `?section=${encodeURIComponent(section)}` : "";
  return apiRequest<GlobalSettingsPage>(`/platform/settings/page${query}`);
}

export async function saveGlobalSettings(
  body: GlobalSettingsSaveRequest,
  section?: string,
): Promise<GlobalSettingsPage> {
  const query = section ? `?section=${encodeURIComponent(section)}` : "";
  return apiRequest<GlobalSettingsPage>(`/platform/settings/page${query}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function fetchGlobalSettingsProfilePage(): Promise<GlobalSettingsProfilePage> {
  return apiRequest<GlobalSettingsProfilePage>("/platform/settings/profile/page");
}

export async function saveGlobalSettingsProfile(
  body: GlobalSettingsProfileSaveRequest,
): Promise<GlobalSettingsProfilePage> {
  return apiRequest<GlobalSettingsProfilePage>("/platform/settings/profile/page", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function fetchPlatformProfilePhotoBlob(): Promise<Blob> {
  const headers = new Headers();
  applyAuthHeaders(headers);
  const res = await fetch(`${apiBaseUrl()}/platform/settings/profile/photo`, {
    method: "GET",
    headers,
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(`Could not load profile photo (${res.status})`);
  }
  return res.blob();
}

export async function uploadPlatformProfilePhoto(file: File): Promise<GlobalSettingsProfilePage> {
  const form = new FormData();
  form.append("file", file);
  return apiRequest<GlobalSettingsProfilePage>("/platform/settings/profile/photo", {
    method: "POST",
    rawBody: form,
  });
}

export async function removePlatformProfilePhoto(): Promise<GlobalSettingsProfilePage> {
  return apiRequest<GlobalSettingsProfilePage>("/platform/settings/profile/photo", {
    method: "DELETE",
  });
}