/** Default post-login destination per backend role (Super Admin app). */
const PLATFORM_ROLES = new Set([
  "super_admin",
  "platform_admin",
  "platform_super_admin",
]);

export function isPlatformRole(role: string): boolean {
  return PLATFORM_ROLES.has(role);
}

export function homePathForRole(role: string): string {
  if (isPlatformRole(role)) {
    return "/dashboard";
  }
  return "/login?error=unauthorized";
}