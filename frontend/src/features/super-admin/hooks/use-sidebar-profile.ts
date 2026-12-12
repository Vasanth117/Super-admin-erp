"use client";

import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { usePlatformProfilePhotoUrl } from "@/features/super-admin/hooks/use-platform-profile-photo-url";

export function formatPlatformRoleLabel(role: string | undefined): string {
  if (!role) return "Platform Admin";
  const normalized = role.toLowerCase();
  if (normalized === "platform_admin") return "Platform Admin";
  if (normalized === "super_admin") return "Super Admin";
  return role
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function profileInitials(
  fullName: string | undefined,
  email: string | undefined,
): string {
  const name = (fullName ?? "").trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
    }
    return name.slice(0, 1).toUpperCase();
  }
  return (email?.[0] ?? "P").toUpperCase();
}

function isHttpUrl(ref: string): boolean {
  return ref.startsWith("http://") || ref.startsWith("https://");
}

export function useSidebarProfile() {
  const query = useCurrentUser();
  const user = query.data;
  const photoRef = user?.profile_photo_ref ?? null;
  const storedPhotoUrl = usePlatformProfilePhotoUrl(
    photoRef && !isHttpUrl(photoRef) ? photoRef : null,
  );

  const displayName = user?.full_name?.trim() || user?.email || "Platform account";
  const subtitle = query.isLoading
    ? "Loading…"
    : query.isError
      ? "Profile unavailable"
      : formatPlatformRoleLabel(user?.role);
  const email = user?.email ?? "";
  const initials = profileInitials(user?.full_name, user?.email);
  const avatarUrl =
    photoRef && isHttpUrl(photoRef) ? photoRef : storedPhotoUrl;

  return {
    user,
    displayName,
    subtitle,
    email,
    initials,
    avatarUrl,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}