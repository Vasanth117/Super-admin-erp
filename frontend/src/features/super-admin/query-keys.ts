export const superAdminQueryKeys = {
  all: ["super-admin"] as const,
  dashboard: (filters: Record<string, string | undefined>) =>
    ["super-admin", "dashboard", filters] as const,
  dashboardPage: (filters: Record<string, string | number | null | undefined>) =>
    ["super-admin", "dashboard-page", filters] as const,
  tenants: (filters: Record<string, string | number | undefined>) =>
    ["super-admin", "tenants", filters] as const,
  tenantsPage: (filters: Record<string, string | number | null | undefined>) =>
    ["super-admin", "tenants-page", filters] as const,
  tenantDetailPage: (tenantId: string) =>
    ["super-admin", "tenant-detail-page", tenantId] as const,
  currentUser: () => ["super-admin", "me"] as const,
};