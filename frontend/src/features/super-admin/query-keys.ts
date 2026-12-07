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
  tenantUsersPage: (
    tenantId: string,
    filters: Record<string, string | number | undefined>,
  ) => ["super-admin", "tenant-users-page", tenantId, filters] as const,
  tenantBillingPage: (tenantId: string) => ["super-admin", "tenant-billing-page", tenantId] as const,
  tenantUsagePage: (tenantId: string) => ["super-admin", "tenant-usage-page", tenantId] as const,
  tenantBillingDetail: (
    tenantId: string,
    activityId: string | undefined,
    activityType: string | undefined,
  ) => ["super-admin", "tenant-billing-detail", tenantId, activityId, activityType] as const,
  currentUser: () => ["super-admin", "me"] as const,
};