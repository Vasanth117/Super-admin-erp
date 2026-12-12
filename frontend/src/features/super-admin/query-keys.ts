export function platformUsersPageKey(filters: Record<string, string | number | undefined>) {
  return ["super-admin", "platform-users-page", filters] as const;
}

export function platformRoleDetailKey(roleCode: string) {
  return ["super-admin", "platform-role-detail", roleCode] as const;
}

export function platformUserInviteFormKey() {
  return ["super-admin", "platform-user-invite-form"] as const;
}

export function platformBrandingDomainsKey(selectedDomainId?: string) {
  return ["super-admin", "branding-domains", selectedDomainId ?? ""] as const;
}

export function platformBrandingTenantKey(tenantId: string) {
  return ["super-admin", "branding-tenant", tenantId] as const;
}

export function integrationsPageKey(tab: string) {
  return ["super-admin", "integrations-page", tab] as const;
}

export function integrationEditorKey(providerCode: string) {
  return ["super-admin", "integration-editor", providerCode] as const;
}

export function apiDeveloperPageKey(tab: string) {
  return ["super-admin", "api-developer-page", tab] as const;
}

export function apiKeyCreateFormKey() {
  return ["super-admin", "api-key-create-form"] as const;
}

export function monitoringPageKey(filters: Record<string, string>) {
  return ["super-admin", "monitoring-page", filters] as const;
}

export function incidentsPageKey(tab: string) {
  return ["super-admin", "incidents-page", tab] as const;
}

export function incidentDetailPageKey(incidentId: string) {
  return ["super-admin", "incident-detail-page", incidentId] as const;
}

export function securityPageKey() {
  return ["super-admin", "security-page"] as const;
}

export function helpdeskPageKey(filters: Record<string, string | undefined>) {
  return ["super-admin", "helpdesk-page", filters] as const;
}

export function helpdeskTicketDetailKey(ticketId: string) {
  return ["super-admin", "helpdesk-ticket-detail", ticketId] as const;
}

export function backupPageKey() {
  return ["super-admin", "backup-page"] as const;
}

export function backupPolicyKey() {
  return ["super-admin", "backup-policy"] as const;
}

export function supportAccessPageKey(tab: string) {
  return ["super-admin", "support-access-page", tab] as const;
}

export function supportAccessRequestFormKey() {
  return ["super-admin", "support-access-request-form"] as const;
}

export function supportAccessSessionKey(sessionId: string) {
  return ["super-admin", "support-access-session", sessionId] as const;
}

export function auditPageKey(filters: Record<string, string | number | null | undefined>) {
  return ["super-admin", "audit-page", filters] as const;
}

export function auditEventDetailKey(eventId: string | null | undefined) {
  return ["super-admin", "audit-event", eventId ?? "none"] as const;
}

export function compliancePageKey() {
  return ["super-admin", "compliance-page"] as const;
}

export function demoPageKey() {
  return ["super-admin", "demo-page"] as const;
}

export function demoCreateFormKey() {
  return ["super-admin", "demo-create-form"] as const;
}

export function globalSettingsPageKey(section: string) {
  return ["super-admin", "global-settings-page", section] as const;
}

export function globalSettingsProfilePageKey() {
  return ["super-admin", "global-settings-profile-page"] as const;
}

export function notificationsPageKey(tab: string) {
  return ["super-admin", "notifications-page", tab] as const;
}

export function notificationNewFormKey() {
  return ["super-admin", "notifications-new-form"] as const;
}

export function analyticsBiPageKey(fiscalYear?: string) {
  return ["super-admin", "analytics-bi-page", fiscalYear ?? ""] as const;
}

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
  onboardingPage: (filters: Record<string, string | number | undefined> = {}) =>
    ["super-admin", "onboarding-page", filters] as const,
  lifecyclePage: () => ["super-admin", "lifecycle-page"] as const,
  lifecycleColumn: (columnKey: string, limit: number, offset: number) =>
    ["super-admin", "lifecycle-column", columnKey, limit, offset] as const,
  crmPage: (filters: Record<string, string | number | undefined>) =>
    ["super-admin", "crm-page", filters] as const,
  crmColumn: (columnKey: string, filters: Record<string, string | number | undefined>) =>
    ["super-admin", "crm-column", columnKey, filters] as const,
  crmLeadDetail: (leadId: string) => ["super-admin", "crm-lead-detail", leadId] as const,
  plansPage: (billing: string, limit?: number) =>
    ["super-admin", "plans-page", billing, limit ?? 4] as const,
  plansCreateForm: () => ["super-admin", "plans-create-form"] as const,
  entitlementsPage: (filters: Record<string, string | number | undefined>) =>
    ["super-admin", "entitlements-page", filters] as const,
  entitlementsGrantForm: () => ["super-admin", "entitlements-grant-form"] as const,
  billingPage: (filters: Record<string, string | number | undefined>) =>
    ["super-admin", "billing-page", filters] as const,
  billingGenerateForm: () => ["super-admin", "billing-generate-form"] as const,
  billingInvoiceDetail: (invoiceId: string) => ["super-admin", "billing-invoice-detail", invoiceId] as const,
  paymentsPage: (limit?: number) => ["super-admin", "payments-page", limit ?? 20] as const,
  paymentsOfflineForm: () => ["super-admin", "payments-offline-form"] as const,
  contractsPage: (year: number, month: number, view: string) =>
    ["super-admin", "contracts-page", year, month, view] as const,
  contractsCreateForm: () => ["super-admin", "contracts-create-form"] as const,
  platformUsersPage: platformUsersPageKey,
  platformRoleDetail: platformRoleDetailKey,
  platformUserInviteForm: platformUserInviteFormKey,
  contractDetailPage: (contractId: string) => ["super-admin", "contract-detail-page", contractId] as const,
  plansAnalyticsPage: () => ["super-admin", "plans-analytics-page"] as const,
  planEditPage: (code: string) => ["super-admin", "plan-edit-page", code] as const,
  planVersionsPage: (code: string) => ["super-admin", "plan-versions-page", code] as const,
  registrationWizardConfig: () => ["super-admin", "registration-wizard-config"] as const,
  registrationLocationCountries: () => ["super-admin", "registration-locations", "countries"] as const,
  registrationLocationStates: (country: string) =>
    ["super-admin", "registration-locations", "states", country] as const,
  registrationLocationDistricts: (country: string, state: string) =>
    ["super-admin", "registration-locations", "districts", country, state] as const,
  registrationLocationCities: (country: string, state: string, district: string) =>
    ["super-admin", "registration-locations", "cities", country, state, district] as const,
  registrationDraft: (draftId: string) => ["super-admin", "registration-draft", draftId] as const,
  registrationProvisioning: (tenantId: string) =>
    ["super-admin", "registration-provisioning", tenantId] as const,
  registrationComplete: (tenantId: string) => ["super-admin", "registration-complete", tenantId] as const,
  tenantDetailPage: (tenantId: string) =>
    ["super-admin", "tenant-detail-page", tenantId] as const,
  tenantUsersPage: (
    tenantId: string,
    filters: Record<string, string | number | undefined>,
  ) => ["super-admin", "tenant-users-page", tenantId, filters] as const,
  tenantBillingPage: (tenantId: string) => ["super-admin", "tenant-billing-page", tenantId] as const,
  tenantUsagePage: (tenantId: string) => ["super-admin", "tenant-usage-page", tenantId] as const,
  tenantSubscriptionPage: (tenantId: string) =>
    ["super-admin", "tenant-subscription-page", tenantId] as const,
  tenantAuditPage: (tenantId: string) => ["super-admin", "tenant-audit-page", tenantId] as const,
  tenantAuditQueryDetail: (
    tenantId: string,
    queryId: string | undefined,
    source: string | undefined,
  ) => ["super-admin", "tenant-audit-query", tenantId, queryId, source] as const,
  tenantAuditLogDetail: (tenantId: string, entryId: string | undefined) =>
    ["super-admin", "tenant-audit-log", tenantId, entryId] as const,
  tenantBillingDetail: (
    tenantId: string,
    activityId: string | undefined,
    activityType: string | undefined,
  ) => ["super-admin", "tenant-billing-detail", tenantId, activityId, activityType] as const,
  currentUser: () => ["super-admin", "me"] as const,
};