# FRONTEND_BACKEND_INTEGRATION_GUIDE.md

## Purpose

Use this guide when connecting an existing frontend application to an existing backend.

The goal is to make the frontend and backend work together correctly, securely and reliably, using the actual API contracts and project structure.

**Important:** Inspect both projects before making changes. Do not guess API endpoints, request fields, response formats, authentication methods or database behaviour.

---

## 1. Inspect both projects

Before integration, inspect:

### Frontend
- Framework, folder structure and routing.
- Existing pages, components, forms and state management.
- Current API client or HTTP request utilities.
- Environment configuration.
- Authentication and token/session handling.
- Existing loading, success and error handling.

### Backend
- Framework, folder structure and application entry point.
- Available API routes and HTTP methods.
- Request and response schemas.
- Authentication and authorization.
- Validation and error response formats.
- Database models, services and repositories.
- CORS and environment configuration.
- Existing API documentation and tests.

Trace at least one similar feature from the frontend action through the backend to the database and back.

Summarize what already exists, what can be reused and what is missing.

## 2. Define the API contract

Before connecting a feature, confirm the API contract.

For every endpoint, identify:

- HTTP method and exact URL.
- Purpose.
- Authentication requirements.
- Required permissions.
- Path and query parameters.
- Request body and content type.
- Required and optional fields.
- Response structure and data types.
- Success status codes.
- Possible error codes and response format.
- Pagination, filtering and sorting rules.

Use the backend implementation or its OpenAPI documentation as the source of truth. If the frontend and backend contracts disagree, identify the mismatch and agree on the correct contract before changing either side.

Do not invent endpoints or silently rename fields.

## 3. Configure the API connection

- Create or reuse one centralized API client.
- Keep the backend base URL in environment configuration.
- Use the correct development, staging and production URLs.
- Set appropriate request headers and content types.
- Configure request timeouts.
- Handle network errors consistently.
- Avoid hardcoding URLs throughout components.
- Never put backend secrets or private API keys in frontend code.

Keep environment files and examples free of real credentials.

## 4. Connect authentication and authorization

Verify the actual authentication design before implementation.

- Connect login, logout and session restoration.
- Send credentials or tokens using the agreed secure method.
- Handle token expiry and refresh according to backend behaviour.
- Prevent repeated or conflicting refresh requests.
- Clear invalid sessions safely.
- Protect frontend routes for user experience.
- Enforce all permissions again on the backend.
- Handle `401 Unauthorized` and `403 Forbidden` consistently.
- Never rely on frontend role checks as the only security control.
- Do not store sensitive tokens in insecure browser storage without reviewing the security implications.

For cookie-based authentication, configure credentials, CORS, cookie attributes and CSRF protection correctly.

## 5. Connect frontend features to backend APIs

For each feature:

1. Identify the user action.
2. Identify the corresponding backend endpoint.
3. Map frontend fields to the API request schema.
4. Validate inputs on the frontend for usability.
5. Submit the request through the centralized API client.
6. Validate and map the backend response.
7. Update the relevant page or application state.
8. Display the correct success or error feedback.

Keep API communication separate from presentation components where appropriate. Reuse existing hooks, services or data-fetching patterns.

Do not duplicate business rules in the frontend. The backend remains responsible for authoritative validation and business logic.

## 6. Handle application states

Every API-connected feature should handle the relevant states:

- **Loading:** show an appropriate loading indicator.
- **Success:** display or update the returned data.
- **Empty:** show a useful empty state when no records exist.
- **Validation error:** show field-level messages where possible.
- **Unauthorized:** handle expired or missing authentication.
- **Forbidden:** explain that the action is not permitted.
- **Not found:** handle missing resources.
- **Conflict:** handle duplicate or conflicting updates.
- **Server error:** show a safe message and allow appropriate recovery.
- **Network error:** explain connection failure and provide retry where safe.

Prevent duplicate submissions when an operation is in progress. Do not show success before the backend confirms the operation.

## 7. Data mapping and consistency

- Match frontend field names and data types to the API contract.
- Handle nullable and optional values correctly.
- Handle dates and timezones consistently.
- Handle money and numeric precision safely.
- Handle pagination metadata and total counts correctly.
- Do not assume response arrays or objects are always populated.
- Avoid overwriting newer state with stale responses.
- Refresh or invalidate cached data after successful mutations.
- Do not expose internal database fields unnecessarily in the UI.

## 8. CORS, files and external requests

- Configure backend CORS for the actual frontend origins.
- Do not use permissive wildcard CORS with credentials.
- Use the correct content type for JSON, forms and multipart uploads.
- Enforce file type and size rules on both frontend and backend.
- Show upload progress when appropriate.
- Handle upload failures and retries safely.
- Authorize file downloads on the backend.
- Do not expose private storage locations or long-lived public links.
- Ensure webhooks are verified by the backend, not trusted from frontend requests.

## 9. Verify the integration

Test the complete flow, not just whether the API returns a response.

### Basic checks
- Frontend can reach the correct backend environment.
- API base URL and routes are correct.
- Requests contain the expected headers and body.
- Responses are parsed and displayed correctly.
- CORS works from the actual frontend origin.

### Functional checks
- Create, read, update and delete operations work where applicable.
- Forms send the correct data.
- Search, filters, sorting and pagination work.
- Navigation and page state update correctly.
- Empty, loading and success states work.
- Refreshing the page preserves the expected session and data behaviour.

### Security checks
- Unauthenticated requests are rejected where required.
- Users without permission cannot perform protected actions.
- Users cannot access another user's or tenant's data.
- Protected fields cannot be changed through manipulated requests.
- Tokens, secrets and sensitive information are not exposed in frontend code, logs or responses.
- Backend validation remains effective even when frontend validation is bypassed.

### Failure checks
- Invalid input is handled correctly.
- Missing records are handled correctly.
- Server errors do not break the application.
- Network disconnection is handled.
- Expired authentication is handled.
- Duplicate submissions do not create unintended duplicate records.
- Safe retry behaviour is verified.

Use browser developer tools, network inspection, backend logs, API tests and automated tests as appropriate.

## 10. Review and document

Before completing:

- Review frontend and backend changes.
- Check that the API contract matches on both sides.
- Check environment configuration.
- Check CORS and authentication settings.
- Remove temporary debugging code.
- Confirm no secrets were committed.
- Run relevant frontend and backend tests.
- Run lint, type-check and build commands where available.
- Update API documentation if the contract changed.

Report:
- Features integrated.
- Endpoints connected.
- Frontend and backend files changed.
- Authentication and permission behaviour.
- Environment variables or configuration required.
- Tests and exact results.
- Known issues or incomplete integration work.

---

## Master Prompt

Read and follow `FRONTEND_BACKEND_INTEGRATION_GUIDE.md`.

I want to integrate the existing frontend with the existing backend. Make the integration work according to the real project implementation and API contracts.

Follow these steps:

1. Inspect the frontend and backend repositories and understand their structure.
2. Identify the frontend framework, backend framework, API client, routes, schemas, authentication and database flow.
3. Trace existing features end-to-end and identify reusable patterns.
4. List the APIs required for each frontend feature.
5. Verify every endpoint, method, request field, response field, status code and permission from the backend implementation or API documentation.
6. Identify mismatches between frontend expectations and backend contracts.
7. Present an integration plan, including the files to create or modify.
8. Configure the centralized API client and environment-specific base URLs.
9. Integrate authentication, session handling and permissions using the existing backend design.
10. Connect each page, form and action to the correct API.
11. Implement loading, success, empty, validation, unauthorized, forbidden, network and server-error states.
12. Handle pagination, filtering, sorting, file uploads and data mapping where required.
13. Verify CORS and other cross-origin settings.
14. Test complete user workflows and security boundaries.
15. Run relevant frontend and backend tests, linting, type checks and builds.
16. Review all changes and update relevant API documentation.
17. Report connected features, endpoints, changed files, configuration, actual test results and remaining issues.

Important:
- Do not invent API endpoints or response fields.
- Do not assume the frontend and backend contracts match.
- Do not bypass backend validation or authorization.
- Do not expose secrets in frontend code.
- Do not hardcode environment-specific URLs.
- Do not show success before the backend confirms the operation.
- Do not modify unrelated functionality.
- Do not claim integration is complete without testing the actual request/response flow.
- If an API is missing or incomplete, report it and propose the required backend change rather than creating a fake integration.

## Appendix — Local MongoDB (no Atlas)

When `MONGODB_URL` in `backend/.env` points at `mongodb://127.0.0.1:27017/erp`, the database starts empty. One-shot seed (roles, plans, Super Admin operator, demo college):

```powershell
cd e:\Super-admin-erp\backend
.\scripts\seed-local-superadmin.ps1
```

Requires **mongod** on `127.0.0.1:27017`. ERP scripts live under `E:\ERPSYSTEM\backend` via `PYTHONPATH`.

| What | Details |
|------|---------|
| Super Admin login | `http://localhost:3002/login` — `vasanth@bench.in` / `Vasanth@1119` (override with `PLATFORM_BOOTSTRAP_EMAIL` / `PLATFORM_BOOTSTRAP_PASSWORD`). Sign in **without** `tenant_code`. |
| Demo tenant | Code `ghit-demo` — ~2400 students, 520 faculty (quick profile). College admin: `admin@ghit-demo.edu` / `DemoCollege123!` |
| Re-seed college only | From `backend` with same `PYTHONPATH`: `py -3 E:\ERPSYSTEM\backend\scripts\seed_demo_college.py --reset --profile quick` |

Atlas data cannot be copied from the college network if port 27017 is blocked; use this seed locally, or `mongodump` / `mongorestore` from a machine that can reach Atlas.

### Login breaks after running tests?

Integration tests under `backend/tests/` used to call `delete_many({})` on **every** Beanie collection in whatever database `MONGODB_URL` pointed at (usually `erp`). That removes the platform operator (`vasanth@bench.in`), so `POST /api/auth/login` returns **401 INVALID_CREDENTIALS** until you seed again.

**Fix (in repo):** `backend/tests/conftest.py` forces tests onto **`erp_pytest`** (`mongodb://127.0.0.1:27017/erp_pytest`) unless you set `ERP_TESTS_USE_DEV_DB=true` (avoid that on your dev DB).

**If login already fails**, re-create the operator:

```powershell
cd e:\Super-admin-erp\backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 E:\ERPSYSTEM\backend\scripts\bootstrap_platform_operator.py
```

Or run the full seed: `.\scripts\seed-local-superadmin.ps1`

### Payments & revenue (`/payments`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/commerce/payments/page` | GET | `PLATFORM_BILLING_READ` | KPIs (MRR, ARR, NRR, failed payments), collections chart, method mix, recent transactions |
| `/platform/commerce/payments/offline-record/form` | GET | `PLATFORM_BILLING_READ` | Open invoices + method options for **Record offline payment** |
| `/platform/commerce/payments/offline-record` | POST (multipart) | `PLATFORM_BILLING_MANAGE` | Record NEFT/cheque payment; optional `proof` file (PDF/image, ≤15 MB) |
| `/platform/commerce/payments/{payment_id}/proof` | GET | `PLATFORM_BILLING_READ` | Download saved proof attachment |

Frontend: `PaymentsPageScreen`, `payments-page.ts` API client. Restart API if ERP `platform_commerce` code changed outside Super Admin reload path.

**Commerce tests** (from `e:\Super-admin-erp\backend`, `PYTHONPATH=E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend`):

```powershell
py -3 -m pytest tests/test_saas_invoice_pdf.py tests/test_platform_billing_invoices.py tests/test_platform_payments_page.py tests/test_platform_payments_integration.py tests/test_platform_entitlements.py -q
```

Covers invoice PDF (tax template + plan modules), billing list/detail, payments KPIs/charts/transactions, offline payment → paid invoice, entitlements module grants.

### Platform users & access (`/users`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/users/page` | GET | `PLATFORM_USER_READ` | Tabbed page: **users** (search, role/status filters, pagination), **roles** list, **invitations** list; counts for tab badges |
| `/platform/users/roles/{role_code}/page` | GET | `PLATFORM_USER_READ` | Role permission matrix (Figma areas × view/create/edit/delete/approve) + support-access banner |
| `/platform/users/roles/{role_code}` | PATCH | `PLATFORM_USER_MANAGE` | Save matrix → `platform_roles.permission_codes`; effective permissions use DB override when set |
| `/platform/users/invite/form` | GET | `PLATFORM_USER_READ` | Role + access-expiry options; invitation TTL (hours) |
| `/platform/users/invite` | POST | `PLATFORM_USER_MANAGE` | Send invitation (`email`, `full_name`, `platform_role_code`, optional `access_expires_option`, `personal_message`) |

Legacy low-level operator CRUD remains under `/platform/operators/*` (create, suspend, sessions, access reviews).

Frontend: `PlatformUsersScreen`, `PlatformUsersInviteModal`, `PlatformRolePermissionsScreen`, `platform-users-page.ts`. Routes: `/users`, `/users/roles/[roleCode]`.

Seed role catalog (once per environment): `py scripts/bootstrap_platform_roles.py` from `E:\ERPSYSTEM\backend` with Mongo connected.

### Branding & white label (`/branding`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/branding/domains/page` | GET | `PLATFORM_CONFIG_READ` | Custom domains table (DNS/SSL badges, college link), verification panel with CNAME row |
| `/platform/branding/domains` | POST | `PLATFORM_CONFIG_MANAGE` | Register custom domain for a college |
| `/platform/branding/domains/{domain_id}/check-dns` | POST | `PLATFORM_CONFIG_MANAGE` | Re-check DNS; updates last-checked message |
| `/platform/branding/tenants/{tenant_id}/page` | GET | `PLATFORM_CONFIG_READ` | Brand identity form + live login preview fields |
| `/platform/branding/tenants/{tenant_id}/draft` | PATCH | `PLATFORM_CONFIG_MANAGE` | Save draft branding values |
| `/platform/branding/tenants/{tenant_id}/publish` | POST | `PLATFORM_CONFIG_MANAGE` | Publish colours, login background, email footer, assets |
| `/platform/branding/tenants/{tenant_id}/reset` | POST | `PLATFORM_CONFIG_MANAGE` | Reset draft to platform defaults |
| `/platform/branding/tenants/{tenant_id}/assets/{logo\|favicon}` | POST (multipart) | `PLATFORM_CONFIG_MANAGE` | Upload logo or favicon |
| `/platform/branding/tenants/{tenant_id}/files/{storage_key}` | GET | `PLATFORM_CONFIG_READ` | Stream uploaded logo/favicon (path form) |
| `/platform/branding/tenants/{tenant_id}/file?storage_key=` | GET | `PLATFORM_CONFIG_READ` | Same asset; preferred for preview (avoids path encoding issues) |

Primary domains on existing colleges are auto-synced into `tenant_domains` on first page load. CNAME target default: `tenants.collegeerp.io`.

Frontend: `BrandingDomainsScreen` (`/branding`), `BrandingEditorScreen` (`/branding/[tenantId]`), `branding-page.ts`.

```powershell
py -3 -m pytest tests/test_platform_branding_page.py -q
```

### Platform configuration (`/configuration`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/configuration/page?tab=` | GET | `PLATFORM_CONFIG_READ` | Tabbed UI payload: **General**, Academic defaults, Localization, Limits & quotas, **Feature flags**, Email & SMS |
| `/platform/configuration/page` | PATCH | `PLATFORM_CONFIG_MANAGE` | Save allowlisted global platform defaults (timezone, currency, session/MFA defaults, quotas, email/SMS toggles) |
| `/platform/configuration/feature-flags` | POST | `PLATFORM_CONFIG_MANAGE` | Create a new global rollout flag (`code`, description, environment, rollout mode) |
| `/platform/configuration/feature-flags/{code}` | PATCH | `PLATFORM_CONFIG_MANAGE` | Enable/disable a platform feature flag |
| `/platform/configuration/history` | GET | `PLATFORM_CONFIG_READ` | Version history for platform settings (Change history modal) |
| `/platform/configuration` | GET/PATCH | `PLATFORM_CONFIG_*` | Legacy raw settings document (same allowlist as page save) |

Frontend: `PlatformConfigurationScreen` (`/configuration?tab=general|feature_flags|…`), `platform-configuration-page.ts`. Seeded flags match Figma samples (`new_fee_engine`, `ai_timetable`, `whatsapp_alerts`, `legacy_reports`).

```powershell
py -3 -m pytest tests/test_platform_configuration_page.py -q
```

### Integrations (`/integrations`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/integrations/page?tab=` | GET | `INTEGRATION_READ` | Tabbed catalogue (All, Payments, Messaging, Identity, Storage, Accounting) with Figma-style cards |
| `/platform/integrations/providers/{code}/editor` | GET | `INTEGRATION_READ` | Configure drawer fields + connection health banner |
| `/platform/integrations/providers/{code}/editor` | PATCH | `INTEGRATION_MANAGE` | Save mode, keys (encrypted refs), webhook URL/secret, connect provider |
| `/platform/integrations/providers/{code}/test-connection` | POST | `INTEGRATION_MANAGE` | Test configured webhook/connection URL |

Frontend: `IntegrationsPageScreen`, `IntegrationConfigureDrawer`, `integrations-page.ts`.

**Data model:** `integration_providers` stores catalogue metadata (`ui_category`, `icon_key`, `card_layout`, `webhook_path`). Global `integration_configurations` + `integration_health` + tenant-scoped configs drive status, metrics, and footers. Card metrics use configuration `metadata` (e.g. `delivery_rate`, `sent_30d`, `protocol`) and live tenant counts — no demo placeholders at runtime. **Connected** requires Super Admin save plus stored credential refs (`platform_configured_at`).

Optional env: `PLATFORM_WEBHOOK_BASE_URL` — public API base used to suggest webhook URLs when saving providers that define `webhook_path`.

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_platform_integrations_page.py -q
```

Covers: catalogue/tab counts, per-category editor field templates, legacy demo sanitization, save→connected flow, degraded health, tenant usage counts, role permissions (ops read-only, sales denied), and test-connection validation.

### Monitoring (`/monitoring`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/monitoring/page?tab=` | GET | `PLATFORM_OPS_READ` | **overview** — KPIs, incident banner, latency chart (from request logs), services table (live probes) |
| `/platform/monitoring/page?tab=tenants` | GET | `PLATFORM_OPS_READ` | **Tenant performance** — search + region/plan filters, per-tenant 24h metrics from `platform_api_request_logs` |

Frontend: `MonitoringPageScreen`, `monitoring-page.ts`. Tabs: Overview · Tenant performance. Auto-refresh every 30s on overview.

**Data sources (no demo placeholders):** `platform_ops` probes (MongoDB, Redis, RabbitMQ, Celery), `service_health_snapshots` (30d uptime), `platform_incidents` / queue depth banner, `platform_api_request_logs`, `refresh_tokens` (active sessions). CPU/memory and platform storage gauges stay empty until infra metrics are ingested. Optional env: `PLATFORM_GRAFANA_URL`, `PLATFORM_MONITORING_REGION`, `PLATFORM_QUEUE_DEPTH_THRESHOLD`.

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_platform_monitoring_page.py -q
```

### Incidents & maintenance (`/incidents`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/incidents/page?tab=` | GET | `PLATFORM_OPS_READ` | **open** / **resolved** — incident table; **maintenance** — windows; **status** — component health + active incidents |
| `/platform/incidents/{id}/page` | GET | `PLATFORM_OPS_READ` | Detail: timeline, commander, affected scope, info banner |
| `/platform/incidents/page/declare` | POST | `PLATFORM_OPS_MANAGE` | Declare incident (timeline + assign commander) |
| `/platform/incidents/page/maintenance` | POST | `PLATFORM_OPS_MANAGE` | Schedule maintenance window (notifies tenant count) |
| `/platform/incidents/{id}/status-update` | POST | `PLATFORM_OPS_MANAGE` | Public status timeline entry |
| `/platform/incidents/{id}/resolve` | POST | `PLATFORM_OPS_MANAGE` | Resolve incident |

Also available: `/platform/operations/incidents` CRUD (core `platform_ops` API).

Frontend: `IncidentsPageScreen`, `IncidentDetailScreen`, declare modal + schedule drawer, `incidents-page.ts`. Routes: `/incidents`, `/incidents/[incidentId]`.

**Collections:** `platform_incidents`, `incident_history`, `platform_maintenance_windows`. No seeded demo rows — empty states until you declare/schedule.

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_platform_incidents_page.py -q
```

### API & developer (`/api-developer`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/api-developer/page?tab=` | GET | `PLATFORM_API_DEVELOPER_READ` | Tabs: API keys, Webhooks, Usage, Request logs (Figma layout payloads) |
| `/platform/api-developer/keys/create-form` | GET | `PLATFORM_API_DEVELOPER_MANAGE` | Scope + tenant options for create-key modal |
| `/platform/api-developer/keys` | POST | `PLATFORM_API_DEVELOPER_MANAGE` | Create key — returns **full key once** (SHA-256 hash stored) |
| `/platform/api-developer/keys/{id}/revoke` | POST | `PLATFORM_API_DEVELOPER_MANAGE` | Revoke when body `confirm` is `REVOKE` |
| `/platform/api-developer/webhooks` | POST | `PLATFORM_API_DEVELOPER_MANAGE` | Register outbound webhook endpoint |

Frontend: `ApiDeveloperPageScreen`, `api-developer-modals.tsx`, `api-developer-page.ts`.

**Collections:** `platform_api_keys`, `platform_developer_webhooks`, `platform_webhook_delivery_logs`, `platform_api_request_logs`, `platform_api_usage_daily` (chart seed when empty). Top endpoints aggregate from request logs when present.

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_platform_api_developer_page.py -q
```

### Security & governance (`/security`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/security/page` | GET | `PLATFORM_SECURITY_READ` | Posture score, MFA / login KPIs, security alerts, active admin sessions |
| `/platform/security/sessions/{id}/revoke` | POST | `AUTH_SESSION_MANAGE` | Revoke one platform operator session |
| `/platform/security/sessions/revoke-others` | POST | `AUTH_SESSION_MANAGE` | Sign out all other platform sessions (keeps current) |
| `/platform/security/alerts/{id}/review` | POST | `PLATFORM_SECURITY_MANAGE` | Mark alert investigating |
| `/platform/security/alerts/{id}/block-ip` | POST | `PLATFORM_SECURITY_MANAGE` | Block IP from alert metadata |

Also available: `/platform/security/events` (list/detail/patch), `/platform/audit`.

Frontend: `SecurityPageScreen`, `security-page.ts`. Route: `/security`.

**Collections:** `security_events`, `platform_sessions`, `platform_operator_profiles`, `integration_configurations`, `refresh_tokens`.

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_platform_security_page.py -q
```

### Support & helpdesk (`/helpdesk`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/helpdesk/page` | GET | `PLATFORM_HELPDESK_READ` | KPIs, tabs, filters, ticket table. Query: `tab` (`my_queue` \| `unassigned` \| `all_open` \| `waiting_college` \| `resolved`), `q`, `priority`, `college_id`, `category` |
| `/platform/helpdesk/{ticket_id}/page` | GET | `PLATFORM_HELPDESK_READ` | Ticket thread, sidebar metadata, related tickets |
| `/platform/helpdesk/page/tickets` | POST | `PLATFORM_HELPDESK_MANAGE` | Create ticket (`tenant_id`, `subject`, `description`, optional `category`, `priority`, `requester_email`) → detail payload |
| `/platform/helpdesk/{ticket_id}/reply` | POST | `PLATFORM_HELPDESK_MANAGE` | Reply / internal note (`body`, `is_internal`) |
| `/platform/helpdesk/{ticket_id}/resolve` | POST | `PLATFORM_HELPDESK_MANAGE` | Mark ticket resolved |
| `/platform/helpdesk/{ticket_id}/support-access` | POST | `SUPPORT_ACCESS_REQUEST` | Request read-only support access for ticket's college (updates sidebar badge) |
| `/platform/helpdesk/tickets` | GET/POST | `PLATFORM_HELPDESK_*` | Legacy list/create API (module router) |

**Ticket fields (Mongo):** `ticket_number` (`SUP-####`), `sla_resolve_at`, `sla_breached`, `first_response_at`, `csat_rating`.

Frontend: `HelpdeskPageScreen`, `HelpdeskTicketDetailScreen`, `HelpdeskNewTicketModal`, `helpdesk-page.ts`. Routes: `/helpdesk`, `/helpdesk/[ticketId]`.

**Collections:** `platform_support_tickets`, `platform_ticket_messages`.

**Module tests (service layer):** list tabs/filters/KPIs, create → reply (public + internal) → resolve, detail messages (`customer` / `staff` / `internal`), support-access request, permission denial.

```powershell
cd backend
py -3 -m pytest tests/test_platform_helpdesk_page.py -q
cd ../frontend
npm run typecheck
```

### Backup & recovery (`/backup`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/backup/page` | GET | `PLATFORM_OPS_READ` | KPIs (last full backup, RPO, stored count/size, last restore test) + job table |
| `/platform/backup/policy` | GET | `PLATFORM_OPS_READ` | RPO minutes, schedule label, last restore test |
| `/platform/backup/policy` | PATCH | `PLATFORM_OPS_MANAGE` | Update RPO + full backup schedule |
| `/platform/backup/run` | POST | `PLATFORM_OPS_MANAGE` | Run platform backup job (all tenants) → refreshed page |
| `/platform/backup/{backup_id}/restore-form` | GET | `PLATFORM_OPS_READ` | Restore modal: tenant, confirm code, approvers |
| `/platform/backup/{backup_id}/restore` | POST | `PLATFORM_OPS_MANAGE` | Queue tenant restore (`scope`, `approver_id`, `confirm_code` = college `code`) |

Frontend: `BackupPageScreen`, `BackupPolicyModal`, `BackupRestoreModal`, `backup-page.ts`. Route: `/backup`.

**Collections:** `platform_backup_policies`, `platform_backup_jobs`, `platform_backup_restores`.

```powershell
cd backend
py -3 -m pytest tests/test_platform_backup_page.py -q

### Controlled support access (`/support-access`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/support-access/page` | GET | `SUPPORT_ACCESS_REQUEST` | Tabs (pending/active/expired/denied), info banner, request list. Query: `tab` |
| `/platform/support-access/request-form` | GET | `SUPPORT_ACCESS_REQUEST` | Colleges, tickets by tenant, module chips, duration options, safeguards |
| `/platform/support-access/page/requests` | POST | `SUPPORT_ACCESS_REQUEST` | Submit request (`tenant_id`, `ticket_id`, `access_mode`, `module_keys`, `duration_minutes`, `justification`) → pending tab page |
| `/platform/support-access/page/requests/{request_id}/decision` | POST | `SUPPORT_ACCESS_APPROVE` | Approve or deny (`decision`, optional `notes`) → pending tab page |
| `/platform/support-access/page/requests/{request_id}/start` | POST | `SUPPORT_ACCESS_EXECUTE` | Start approved session (requester) → session page payload |
| `/platform/support-access/sessions/{session_id}/page` | GET | `SUPPORT_ACCESS_EXECUTE` | Session metadata, expiry warning, recorded actions table |
| `/platform/support-access/sessions/{session_id}/end` | POST | `SUPPORT_ACCESS_EXECUTE` | End active session (operator who owns session) |
| `/platform/support-access/requests` (module router) | POST | `SUPPORT_ACCESS_REQUEST` | Legacy create API |
| `/platform/support-access/requests/{id}/decision` | POST | `SUPPORT_ACCESS_APPROVE` | Approve/deny pending request (UI optional) |

Frontend: `SupportAccessPageScreen`, `SupportAccessRequestScreen`, `SupportAccessSessionScreen`, `support-access-page.ts`. Routes: `/support-access`, `/support-access/request`, `/support-access/sessions/[sessionId]`.

**Module tests (service layer):** page tabs/rows, request form shape, submit → pending row, session detail + end session, permission denial.

```powershell
cd backend
py -3 -m pytest tests/test_platform_support_access_page.py -q
```

### Audit logs (`/audit`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/audit/page` | GET | `PLATFORM_AUDIT_READ` | Tamper-evident event table + filters. Query: `q`, `date_range` (`last_7_days` \| `last_30_days` \| `last_90_days` \| `all`), `actor_id`, `action`, `college_id`, `offset`, `limit`, `event_id` |
| `/platform/audit/page/events/{event_id}` | GET | `PLATFORM_AUDIT_READ` | Event detail fields + JSON metadata (`evt_p_*` platform, `evt_t_*` tenant, `evt_s_*` security) |

**Sources merged:** `platform_audit_logs`, tenant `audit_logs`, selected `security_events` (e.g. login failures).

**Routing:** Page routes are registered **before** `platform_security`’s legacy `GET /platform/audit/{audit_id}` so `/platform/audit/page` is not parsed as `audit_id=page` (which returned `Invalid audit id`).

Frontend: `AuditPageScreen`, `AuditEventDetailPanel`, `audit-page.ts`. Routes: `/audit` — all actors (no `actor_id` filter; click a name to drill down), `/audit/actors/[actorId]` — one actor only. Event detail panel when `?event=evt_*`.

**Module tests:** page shape, filters, merged rows, event detail, 404, permission denial.

```powershell
cd backend
py -3 -m pytest tests/test_platform_audit_page.py -q
```

### Business intelligence (`/analytics`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/analytics/page` | GET | `PLATFORM_ANALYTICS_READ` | BI dashboard: KPIs (ARR, NRR, churn, CAC payback, module adoption), ARR-by-quarter (new/expansion), lead→live funnel, revenue by state, cohort retention (`?fiscal_year=`) |
| `/platform/analytics/revenue` | GET | `PLATFORM_ANALYTICS_READ` | Raw revenue/MRR aggregates (used by dashboard) |
| `/platform/analytics/tenants` | GET | `PLATFORM_ANALYTICS_READ` | Tenant counts |
| `/platform/analytics/sales` | GET | `PLATFORM_ANALYTICS_READ` | CRM lead totals |
| `/platform/analytics/subscriptions` | GET | `PLATFORM_ANALYTICS_READ` | Subscription status counts |

**Business logic:** `platform_bi_page_settings` stores page/chart section copy. `get_analytics_bi_page` composes live data from `platform_analytics.service` (MRR/ARR), `SalesLead` stages (funnel), active `Tenant` + subscription snapshots (state revenue — real `address.state` or **Unassigned**), cohort retention by tenant `created_at` year, and plan entitlements (module adoption). ARR quarter **New** from subscriptions created in quarter; **Expansion** from paid invoice proceeds exceeding new ARR when present. Churn KPI uses 12‑month suspensions with 90‑day trend; CAC payback derived from lead/win ratio when wins exist, else **—**.

**Frontend:** `AnalyticsBiPageScreen`, `analytics-bi-page.ts`, route `/analytics`. FY selector, Export / New report actions when `can_export` / `can_new_report`. Charts: stacked ARR bars (#2563eb / #8b5cf6), funnel pills, state bars, cohort SVG lines.

```powershell
py -3 -m pytest tests/test_platform_analytics_bi_page.py -q
```

### Notifications & announcements (`/notifications`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/notifications/page` | GET | `PLATFORM_CONFIG_READ` | KPIs, tabs, announcements or templates (query `tab=announcements\|templates`), table headers from settings |
| `/platform/notifications/create/form` | GET | `PLATFORM_CONFIG_MANAGE` | Legacy compact form (kind/audience) |
| `/platform/notifications/announcements/new/form` | GET | `PLATFORM_CONFIG_MANAGE` | Full **New announcement** page: audience/recipient/priority options, channel defaults, schedule default |
| `/platform/notifications/announcements/preview` | POST | `PLATFORM_CONFIG_MANAGE` | Live preview panel (banner, recipients, SMS cost estimate) |
| `/platform/notifications/announcements/save` | POST | `PLATFORM_CONFIG_MANAGE` | Save draft, schedule, or send test (`intent`: `draft` \| `schedule` \| `test`) |
| `/platform/notifications/announcements` | POST | `PLATFORM_CONFIG_MANAGE` | Create draft `PlatformAnnouncement` (`title`, `audience_line`, `kind`, `body`) |
| `/platform/notifications/announcements/{record_id}/publish` | POST | `PLATFORM_CONFIG_MANAGE` | Publish draft; sets `recipient_count` from active colleges when applicable |
| `/platform/notifications/templates/{template_id}` | PATCH | `PLATFORM_CONFIG_MANAGE` | Enable/disable non-system templates (`is_active`) |

**Business logic:** `platform_notification_page_settings` (copy/headers), `platform_notification_templates` (module-scoped catalog seeded once — onboarding, billing, subscriptions, helpdesk, security, compliance, incidents, backup, analytics), existing `platform_announcements` for broadcasts (also surfaced on dashboard). Pending delivery automation remains future work; templates are configuration records for operators.

**Frontend:** `NotificationsPageScreen`, `NotificationsNewAnnouncementScreen`, route `/notifications/new` (Figma composer: form + preview, Save draft / Send test / Schedule). List at `/notifications?tab=`. Dashboard links to `/notifications/new`.

```powershell
py -3 -m pytest tests/test_platform_notifications_page.py -q
```

### Global settings (`/settings`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/settings/page` | GET | `PLATFORM_CONFIG_READ` | Sidebar nav + section payload. Query: `section` (`organisation` default shows Organisation + Tax + Environments; also `security`, `email_sms`, `tax_invoicing`, `data_retention`, `environments`) |
| `/platform/settings/page` | PATCH | `PLATFORM_CONFIG_MANAGE` | Persist organisation, tax, security, email/SMS, retention fields |
| `/platform/settings/profile/page` | GET | `PLATFORM_CONFIG_READ` | My profile summary, personal details, security rows |
| `/platform/settings/profile/page` | PATCH | `PLATFORM_CONFIG_READ` | Save own name, phone, timezone, language (scoped to current operator) |

**Business logic (ERPSYSTEM):** `platform_global_settings` singleton (legal entity, tax, senders, retention, admin host URLs). Environment table counts live `tenants` (production / demo / staging domain match). `platform_operator_preferences` stores per-operator phone, timezone, language; MFA/recovery copy from `platform_users` + preferences. Distinct from tabbed `/platform/configuration/page` (academic limits & feature flags).

**Frontend:** `GlobalSettingsPageScreen`, `GlobalSettingsProfileScreen`, `global-settings-page.ts`, routes `/settings`, `/settings/profile`.

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_platform_global_settings_page.py -q
cd ../frontend
npm run typecheck
```

### Demo mode management (`/demo`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/demo/page` | GET | `PLATFORM_TENANT_READ` | DEMO environment badge, purple banner, demo tenant table (host, prepared for, dataset, owner, expires, status); `can_manage` for create |
| `/platform/demo/create/form` | GET | `PLATFORM_TENANT_MANAGE` | Create drawer: linked leads, sample datasets, module catalogue, expiry presets, defaults |
| `/platform/demo/tenants` | POST | `PLATFORM_TENANT_MANAGE` | Provision demo college (`demo_name`, optional `linked_lead_id`, `dataset_key`, `module_codes`, `expires_after_days`, `reset_nightly`) → refreshed page |

**Business logic (ERPSYSTEM):** Copy and table headers from `platform_demo_page_settings` (singleton). Each demo is a real `tenants` row with `is_demo=True` and a companion `platform_saas_demo_tenants` registry (slug, dataset, `module_codes`, `seed_profile`, expiry, nightly reset, owner, lead link). Hosts use `{slug}.demo.collegeerp.io`. On create, `demo_provisioning` ensures shared plan `demo_sandbox` + `tenant_subscriptions` trial and applies a **module template** via `tenant_entitlement_overrides` (only selected SaaS catalog modules stay enabled). Dataset maps to generator scale: university → `enterprise`, engineering → `standard`, others → `quick` (for optional `/platform/demo-college/seed` use). Legacy demo tenants are backfilled on page load. **Expired** when `expires_at` is past (unless **Resets nightly**). Links `platform_product_demos.demo_tenant_id`, lead activity, and platform audit. Pure helpers: `demo_page_logic.py`.

**Frontend:** `DemoPageScreen`, `CreateDemoTenantDrawer`, route `(platform)/demo/page.tsx`, client `demo-page.ts`, types `platform-demo-page.ts`, query keys `demoPageKey()`, `demoCreateFormKey()`.

**Collections:** `platform_demo_page_settings`, `platform_saas_demo_tenants`, plus `tenants` (`is_demo`, `primary_domain`).

```powershell
cd backend
$env:PYTHONPATH = "E:\ERPSYSTEM\backend;e:\Super-admin-erp\backend"
py -3 -m pytest tests/test_demo_page_logic.py tests/test_platform_demo_page.py -q
cd ../frontend
npm run typecheck
```

### Policies & compliance (`/compliance`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/compliance/page` | GET | `PLATFORM_RETENTION_READ` | Page payload: DPDP legal notice, policy table (version, owner, last reviewed, acceptance progress, status), pending acceptance list, control checklist; `can_manage` for create/remind |
| `/platform/compliance/policies` | POST | `PLATFORM_RETENTION_MANAGE` | Create policy row (`title`, `version_label`); new rows start as **In review** |
| `/platform/compliance/pending/{pending_id}/remind` | POST | `PLATFORM_RETENTION_MANAGE` | Record reminder for pending college acceptance |
| `/platform/compliance/policies/{policy_id}/acceptances` | POST | `PLATFORM_RETENTION_MANAGE` | Record college acceptance (`tenant_id`); updates live acceptance counts and clears pending for that college |

**Business logic (ERPSYSTEM):** Page copy and table/section labels come from `platform_compliance_page_settings` (seeded once). Policies and controls are catalog documents; **acceptance bars are computed** from `platform_compliance_tenant_acceptances` vs active `tenants` (not stored counters). Pending rows are **synced on each page load** from active colleges missing acceptance on policies with `track_pending_acceptance` (DPA). Control checklist detail lines are **computed from** `due_at` / `verified_at` / `completed_at` (legacy `detail` text still supported). Reminder updates `last_reminder_at` and writes platform audit.

**Frontend:** `CompliancePageScreen`, `ComplianceNewPolicyModal`, route `(platform)/compliance/page.tsx`, client `compliance-page.ts`, types `platform-compliance-page.ts`, query key `compliancePageKey()`. Renders API-driven headers, section titles, pending status pills, and row data. **New policy** → `POST …/policies`; **Reminder** → `POST …/pending/{id}/remind` when `can_manage`.

```powershell
py -3 -m pytest tests/test_platform_compliance_page.py -q
```

### Contracts & renewals (`/contracts`)

| Endpoint | Method | Permission | Purpose |
|----------|--------|------------|---------|
| `/platform/commerce/contracts/page` | GET | `PLATFORM_CONTRACT_READ` | KPIs (30d renewals, auto-renew %, at-risk, gross renewal rate), renewal calendar/list, at-risk sidebar |
| `/platform/commerce/contracts/create/form` | GET | `PLATFORM_CONTRACT_MANAGE` | Quotations eligible for contract (sent/approved/accepted, no existing contract) + tenant link options |
| `/platform/commerce/contracts/create` | POST | `PLATFORM_CONTRACT_MANAGE` | Create draft contract from quotation (`quotation_id`, optional `tenant_id`) |
| `/platform/commerce/contracts/{id}/page` | GET | `PLATFORM_CONTRACT_READ` | Contract terms, documents, history timeline, action flags |
| `/platform/commerce/contracts/{id}/auto-renew` | PATCH | `PLATFORM_CONTRACT_MANAGE` | Toggle subscription `cancel_at_period_end` for linked college |
| `/platform/commerce/contracts/{id}/start-renewal` | POST | `PLATFORM_CONTRACT_MANAGE` | Start renewal workflow (audit + renewal notice events) |
| `/platform/commerce/contracts/{id}/pdf?inline=true` | GET | `PLATFORM_CONTRACT_READ` | Commercial agreement PDF (terms + **platform modules** from plan entitlements) |

Frontend: `ContractsPageScreen`, `ContractsNewContractModal`, `ContractDetailScreen`, `ContractPdfModal`, `contracts-page.ts`. Detail route: `/contracts/[contractId]`. **New contract** modal: `GET /platform/commerce/contracts/create/form`, `POST /platform/commerce/contracts/create` (body: `quotation_id`, optional `tenant_id`). Legacy: `POST /platform/commerce/contracts/from-quotation/{quotation_id}`.

```powershell
py -3 -m pytest tests/test_saas_contract_pdf.py tests/test_platform_contracts_page.py tests/test_platform_contracts_integration.py -q
```

**Project details:**
Frontend location: `frontend/` (`NEXT_PUBLIC_API_URL` → `http://localhost:8002`)
Backend location: `backend/superadmin_api` + `E:\ERPSYSTEM\backend`
Backend API base URL: `http://localhost:8002/api/v1` (run `backend/scripts/run-api-dev.ps1`)
Task/features to integrate: Super Admin platform UI ↔ platform routes in ERP backend
