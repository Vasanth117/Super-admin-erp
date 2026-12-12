export type SuperAdminModuleId =
  | "onboarding"
  | "lifecycle"
  | "crm"
  | "plans"
  | "entitlements"
  | "billing"
  | "payments"
  | "contracts"
  | "users"
  | "branding"
  | "integrations"
  | "api-developer"
  | "monitoring"
  | "incidents"
  | "helpdesk"
  | "backup"
  | "security"
  | "support-access"
  | "audit"
  | "compliance"
  | "notifications"
  | "analytics"
  | "demo"
  | "settings";

export type ModuleWorkbenchMeta = {
  title: string;
  description: string;
  figmaPage: string;
  apiHints: string[];
};

export const moduleWorkbench: Record<SuperAdminModuleId, ModuleWorkbenchMeta> = {
  onboarding: {
    title: "College onboarding & provisioning",
    description: "Registration, verification, provisioning jobs, and admin invitations.",
    figmaPage: "05 – College Onboarding & Provisioning",
    apiHints: ["/tenants/register", "/tenants/{id}/onboarding", "/tenants/{id}/provisioning/*"],
  },
  lifecycle: {
    title: "Tenant lifecycle",
    description: "Suspend, reactivate, and track lifecycle operations.",
    figmaPage: "06 – Tenant Lifecycle Management",
    apiHints: [
      "/platform/lifecycle/page",
      "/tenants/{id}/lifecycle/extend-trial",
      "/tenants/{id}/lifecycle/reactivate",
    ],
  },
  crm: {
    title: "Leads & CRM",
    description: "Pipeline, demos, quotations, and lead conversion.",
    figmaPage: "07 – CRM & College Leads",
    apiHints: [
      "/platform/crm/page",
      "/platform/crm/columns/{column_key}",
      "/platform/crm/leads/{id}/page",
      "/platform/crm/leads",
      "/platform/crm/leads/{id}/convert",
    ],
  },
  plans: {
    title: "Subscription plans",
    description: "Plan catalog, pricing, publication, and versioning.",
    figmaPage: "08 – Subscription Plans",
    apiHints: [
      "/platform/catalog/plans/page",
      "/platform/catalog/plans/analytics/page",
      "/platform/catalog/plans/{code}/page",
      "/platform/catalog/plans/{code}/versions/page",
      "/platform/catalog/plans/{code}/draft",
      "/platform/catalog/plans/{code}/publish",
    ],
  },
  entitlements: {
    title: "Module entitlements",
    description: "ERP modules, features, and subscription overrides.",
    figmaPage: "09 – Module & Feature Entitlements",
    apiHints: ["/platform/catalog/modules", "/platform/entitlements/*"],
  },
  billing: {
    title: "Billing & invoices",
    description: "SaaS invoices, credit notes, and adjustments.",
    figmaPage: "10 – Subscription Billing & Invoicing",
    apiHints: ["/platform/commerce/invoices"],
  },
  payments: {
    title: "Payments & revenue",
    description: "Transactions, reconciliation, and refunds.",
    figmaPage: "11 – Payments & Revenue",
    apiHints: ["/platform/commerce/payments"],
  },
  contracts: {
    title: "Contracts & renewals",
    description: "Commercial agreements from accepted quotations.",
    figmaPage: "12 – Contracts & Renewals",
    apiHints: ["/platform/commerce/contracts"],
  },
  users: {
    title: "Platform users & access",
    description: "Operators, roles, permissions, and sessions.",
    figmaPage: "13 – Platform User & Access Management",
    apiHints: ["/platform/operators", "/platform/roles"],
  },
  branding: {
    title: "Branding & white label",
    description: "Logos, colors, and custom domains.",
    figmaPage: "14 – Branding & White Label",
    apiHints: ["/platform/configuration/branding", "/platform/domains"],
  },
  integrations: {
    title: "Integrations",
    description: "Provider health and connection status.",
    figmaPage: "16 – Integration & Provider Management",
    apiHints: ["/platform/integrations"],
  },
  "api-developer": {
    title: "API & developer",
    description: "API clients, keys, webhooks, and usage.",
    figmaPage: "17 – API & Developer Management",
    apiHints: ["/platform/api-developer"],
  },
  monitoring: {
    title: "Monitoring",
    description: "Service health, workers, and tenant health summary.",
    figmaPage: "18 – Platform Monitoring & Infrastructure",
    apiHints: ["/platform/monitoring/page", "/platform/operations/health"],
  },
  incidents: {
    title: "Incidents & maintenance",
    description: "Incident timeline and planned maintenance.",
    figmaPage: "19 – Incidents & Maintenance",
    apiHints: ["/platform/incidents/page", "/platform/operations/incidents"],
  },
  helpdesk: {
    title: "Support & helpdesk",
    description: "Platform support tickets and SLAs.",
    figmaPage: "25 – Support & Helpdesk",
    apiHints: [
      "/platform/helpdesk/page",
      "/platform/helpdesk/{ticketId}/page",
      "/platform/helpdesk/page/tickets",
      "/platform/helpdesk/{ticketId}/reply",
      "/platform/helpdesk/{ticketId}/resolve",
      "/platform/helpdesk/{ticketId}/support-access",
    ],
  },
  backup: {
    title: "Backup & recovery",
    description: "Backup jobs, restore requests, and retention.",
    figmaPage: "23 – Backup & Disaster Recovery",
    apiHints: [
      "/platform/backup/page",
      "/platform/backup/policy",
      "/platform/backup/run",
      "/platform/backup/{backupId}/restore-form",
      "/platform/backup/{backupId}/restore",
    ],
  },
  security: {
    title: "Security & governance",
    description: "Security events and privileged actions.",
    figmaPage: "20 – Security & Access Governance",
    apiHints: ["/platform/security/page", "/platform/security/events"],
  },
  "support-access": {
    title: "Controlled support access",
    description: "Time-bound tenant access requests and approvals.",
    figmaPage: "21 – Controlled Tenant Support Access",
    apiHints: [
      "/platform/support-access/page",
      "/platform/support-access/request-form",
      "/platform/support-access/page/requests",
      "/platform/support-access/page/requests/{id}/decision",
      "/platform/support-access/page/requests/{id}/start",
      "/platform/support-access/sessions/{id}/page",
      "/platform/support-access/sessions/{id}/end",
    ],
  },
  audit: {
    title: "Audit logs",
    description: "Platform audit trail and exports.",
    figmaPage: "22 – Audit & Activity Management",
    apiHints: ["/platform/audit/page", "/platform/audit/page/events/{event_id}"],
  },
  compliance: {
    title: "Policies & compliance",
    description: "Compliance policies and attestations.",
    figmaPage: "27 – Policies & Compliance",
    apiHints: [
      "/platform/compliance/page",
      "/platform/compliance/policies",
      "/platform/compliance/pending/{id}/remind",
      "/platform/compliance/policies/{id}/acceptances",
    ],
  },
  notifications: {
    title: "Notifications & announcements",
    description: "Templates, delivery, and tenant announcements.",
    figmaPage: "24 – Platform Notifications & Announcements",
    apiHints: [
      "/platform/notifications/page",
      "/platform/notifications/create/form",
      "/platform/notifications/announcements/new/form",
      "/platform/notifications/announcements/preview",
      "/platform/notifications/announcements/save",
      "/platform/notifications/announcements",
      "/platform/notifications/announcements/{id}/publish",
      "/platform/notifications/templates/{id}",
    ],
  },
  analytics: {
    title: "Business intelligence",
    description: "Revenue, growth, churn, and adoption analytics.",
    figmaPage: "26 – Platform Analytics & Business Intelligence",
    apiHints: ["/platform/analytics/page", "/platform/analytics/tenants", "/platform/analytics/revenue"],
  },
  demo: {
    title: "Demo mode management",
    description: "Demo tenants, expiry, and conversion.",
    figmaPage: "28 – Demo Mode Management",
    apiHints: ["/platform/demo/*"],
  },
  settings: {
    title: "Global settings",
    description: "Billing defaults, trials, security, and retention.",
    figmaPage: "29 – Global Settings & System States",
    apiHints: ["/platform/settings/page", "/platform/settings/profile/page"],
  },
};