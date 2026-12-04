# Super Admin SaaS Backend — Implementation Plan

## Architecture

- **Super Admin API:** `e:\Super-admin-erp\backend` (port **8002**) — platform-only routes.
- **Shared domain logic:** `e:\ERPSYSTEM\backend\app\modules\*` — single MongoDB schema with College ERP.

## Milestone status (updated)

| # | Area | Status |
|---|------|--------|
| 1 | Platform identity & RBAC | **Partial** — existing `platform_identity` + new permissions |
| 2 | Tenant registry & lifecycle | **Partial** — existing; provisioning onboarding transition **fixed** |
| 3 | Plans & catalog | **Partial** — subscriptions + `saas_catalog` + add-on models |
| 4 | Entitlement engine | **Partial** — `platform_entitlements` resolver + Redis cache; ERP `enforcement` delegates |
| 5 | Onboarding & provisioning | **Partial** — existing; triggered after verified platform payment |
| 6 | Subscription lifecycle | **Partial** — existing service + `commercial_snapshot` on assign |
| 7 | Billing | **Partial** — `platform_commerce` invoices, GST tax helper, credit notes, numbering |
| 8 | Payments | **Partial** — offline verify, Razorpay **adapter** (needs env creds), reconciliation records |
| 9 | Renewals / changes | **Partial** — existing + Celery overdue/expiry jobs |
| 10 | Usage metering | **Partial** — existing metric model; aggregation jobs TBD |
| 11 | White-label / domains | **Partial** — existing configuration modules |
| 12 | Notifications | **Not complete** |
| 13 | CRM | **Partial** — leads, demos, quotations, convert → tenant |
| 14 | Contracts | **Partial** — `PlatformCommercialContract` from quotation |
| 15 | SaaS helpdesk | **Partial** — `platform_helpdesk` tickets + internal/customer replies |
| 16 | Support access | **Existing** in ERP `support_access` |
| 17–21 | Ops, audit, demo, backup, dev APIs | **Partial / existing** |
| 19 | Analytics | **Partial** — `platform_analytics` tenant/sub/revenue/sales/plan APIs |
| 28 | Celery | **Partial** — `platform.jobs.check_overdue_invoices`, `check_subscription_expiry` |

## Key new API prefixes (under `/api/v1/platform`)

| Prefix | Module |
|--------|--------|
| `/crm` | Sales CRM |
| `/catalog` | ERP module catalog |
| `/commerce` | Contracts, invoices, payments, **sale-pipeline** |
| `/helpdesk` | Platform support tickets |
| `/analytics` | SaaS BI aggregates |

## Acceptance test

`e:\Super-admin-erp\backend\tests\test_acceptance_sale_pipeline.py` — lead → quotation → contract → subscription → invoice → payment → entitlements.

Run:

```powershell
cd e:\ERPSYSTEM\backend
$env:PYTHONPATH="e:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -m pytest e:\Super-admin-erp\backend\tests -q
```

## Still required for “full” master prompt

- Notification templates & delivery automation
- Full plan versioning UI/API (publish/archive/duplicate all pricing models)
- Wire `assert_module_entitled` on **every** ERP router
- SaaS demo-tenant lifecycle separate from college demo seed
- Credit-note application to invoice balances
- Payment webhook → `PlatformSaasInvoice` (today: subscription webhook + commerce offline path)
- Comprehensive security/financial test matrix (§37)
- Per-endpoint integration handbook (§38)