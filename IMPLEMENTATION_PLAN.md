# Super Admin SaaS Backend — Implementation Plan

## Architecture decision

The **College ERP** (`e:\ERPSYSTEM\backend`) already implements most platform capabilities:

| Milestone | ERP module(s) | Super Admin API |
|-----------|---------------|-----------------|
| 1. Platform identity & RBAC | `platform_identity`, `auth` | Exposed |
| 2. Tenant registry & lifecycle | `tenants`, `lifecycle_*` | Exposed |
| 3. Plans & catalog | `subscriptions`, `saas_catalog` (new) | Exposed |
| 4. Entitlement engine | `subscriptions/enforcement` | ERP enforces; platform manages |
| 5. Onboarding & provisioning | `tenants/provisioning_service` | Exposed |
| 6. Subscription lifecycle | `subscriptions/service` | Exposed |
| 7–8. Billing & payments | `subscriptions` (invoices, webhooks) | Extend incrementally |
| 9. Renewals / upgrade / downgrade | `subscriptions/service` | Extend |
| 10. Usage metering | `SubscriptionUsageMetric` | Extend reconciliation |
| 11. White-label & domains | `configuration`, tenants domains | Exposed |
| 12. Notifications | integrations + Celery | Extend |
| **13. CRM & sales** | **`platform_crm` (new)** | Exposed |
| 14–21. Contracts, support, ops, audit, analytics, demo | Partial in ERP | Incremental |

`e:\Super-admin-erp\backend` is the **dedicated Super Admin API process** (port **8001** by default). It imports the shared `app` package from the ERP backend via `PYTHONPATH` so there is a single MongoDB schema and no duplicate business logic.

The **College ERP API** (port 8000) remains unchanged for institutional users; it continues to call `enforce_tenant_entitlements` / `assert_module_entitled` on protected routes.

## API surface (Super Admin)

Base URL: `http://localhost:8001/api/v1`

| Prefix | Purpose |
|--------|---------|
| `/auth` | Login (platform users omit `tenant_code`) |
| `/tenants` | College registration, onboarding, lifecycle |
| `/platform` | Dashboard, operators, subscriptions, CRM, ops, security |
| `/audit` | Platform audit (where routed) |

OpenAPI: `/docs` (non-production).

## Environment

Copy `backend/.env.example` to `backend/.env`. Point `MONGODB_URL`, `REDIS_URL`, and `RABBITMQ_URL` at the same stack as the ERP (`e:\ERPSYSTEM\docker-compose.yml`).

## Milestone completion criteria

A milestone is **complete** only when:

1. Persistence models and indexes exist in MongoDB  
2. Authorization checks use platform permissions  
3. API schemas and routes are documented in OpenAPI  
4. Automated tests pass (`pytest` from ERP backend with Super Admin tests symlinked or run from `Super-admin-erp/backend/tests`)

## Current sprint (this change set)

- [x] Super Admin API scaffold  
- [x] Sales CRM: leads, activities, demos, quotations (pricing snapshots)  
- [x] SaaS ERP module catalog API  
- [x] CRM permissions and sales platform role  
- [ ] Full acceptance scenario (§40) — multi-milestone; CRM is one step  

## Next recommended milestones

1. Commercial contracts linked to quotations  
2. Invoice numbering series and GST tax configuration  
3. Payment provider adapters (Razorpay boundary)  
4. Entitlement cache (Redis) with invalidation  
5. Celery jobs: renewal, usage aggregation, CRM follow-up reminders  