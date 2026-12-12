# Super Admin frontend — implementation progress

**Figma file:** [College ERP – Super Admin Platform Management](https://www.figma.com/design/S0D99ljzxusLTWVMcRQH9l/College-ERP-%E2%80%93-Super-Admin-Platform-Management) (`S0D99ljzxusLTWVMcRQH9l`)

**Frontend app:** `e:\Super-admin-erp\frontend` (Next.js 16, separate from College ERP UI in `e:\ERPSYSTEM\frontend`)

**API:** Super Admin FastAPI (`e:\Super-admin-erp\backend`, port **8002**) → shared modules under `e:\ERPSYSTEM\backend\app\modules`

## Figma pages catalog (31)

| # | Figma page | Node | Route prefix | Status |
|---|------------|------|--------------|--------|
| 00 | Cover & Product Overview | `0:1` | — | Inspected |
| 01 | Design System | `2:2` | — | Tokens + shell in code |
| 02 | Super Admin Authentication | `2:3` | `/login` | **Implemented** (primary login) |
| 03 | Platform Dashboard | `2:4` | `/dashboard` | **API connected** |
| 04 | Tenant & College Management | `2:5` | `/tenants` | **API connected** (list) |
| 05 | College Onboarding & Provisioning | `2:6` | `/onboarding` | Route + backlog |
| 06 | Tenant Lifecycle Management | `2:7` | `/lifecycle` | Route + backlog |
| 07 | CRM & College Leads | `2:8` | `/crm` | Route + backlog |
| 08 | Subscription Plans | `2:9` | `/plans` | Route + backlog |
| 09 | Module & Feature Entitlements | `2:10` | `/entitlements` | Route + backlog |
| 10 | Subscription Billing & Invoicing | `2:11` | `/billing` | Route + backlog |
| 11 | Payments & Revenue | `2:12` | `/payments` | Route + backlog |
| 12 | Contracts & Renewals | `2:13` | `/contracts` | Route + backlog |
| 13 | Platform User & Access Management | `2:14` | `/users` | Route + backlog |
| 14 | Branding & White Label | `2:15` | `/branding` | Route + backlog |
| 15 | Platform Configuration | `2:16` | `/configuration` | Route + backlog |
| 16 | Integration & Provider Management | `2:17` | `/integrations` | Route + catalogue + configure drawer (API-backed) |
| 17 | API & Developer Management | `2:18` | `/api-developer` | Route + keys / webhooks / usage / logs (API-backed) |
| 18 | Platform Monitoring & Infrastructure | `2:19` | `/monitoring` | Overview + tenant performance (API-backed) |
| 19 | Incidents & Maintenance | `2:20` | `/incidents`, `/incidents/[id]` | List, detail, declare, schedule maintenance |
| 20 | Security & Access Governance | `2:21` | `/security` | Route + backlog |
| 21 | Controlled Tenant Support Access | `2:22` | `/support-access` | Route + backlog |
| 22 | Audit & Activity Management | `2:23` | `/audit` | Route + backlog |
| 23 | Backup & Disaster Recovery | `2:24` | `/backup` | Route + backlog |
| 24 | Platform Notifications & Announcements | `2:25` | `/notifications` | **Done** — page API, templates catalog, announcements CRUD/publish |
| 25 | Support & Helpdesk | `2:26` | `/helpdesk` | Route + backlog |
| 26 | Platform Analytics & BI | `2:27` | `/analytics` | **Done** — BI page API + charts (ARR, funnel, state, cohort) |
| 27 | Policies & Compliance | `2:28` | `/compliance` | Route + backlog |
| 28 | Demo Mode Management | `2:29` | `/demo` | Route + backlog |
| 29 | Global Settings & System States | `2:30` | `/settings` | Route + backlog |
| 30 | Interactive Prototype & User Flows | `2:31` | — | Reference only |

**Legend:** *Route + backlog* = shell navigation, page chrome, and documented API mapping; screen-level Figma fidelity and workflows in progress.

## Components created (foundation)

- Application shell: sidebar (250px), top bar (72px), navigation groups from Figma `Sidebar / Expanded` (`4:252`)
- Design tokens: `src/features/super-admin/styles/tokens.ts`
- Auth: Figma `02.01 – Super Admin Login` (`10:5`), BFF `/api/auth/*`
- Data: TanStack Query hooks for dashboard and tenants

## Missing / partial backend (track integration)

See `IMPLEMENTATION_PLAN.md` — notifications, full plan versioning, demo tenant lifecycle, payment webhooks for commerce invoices, etc.

## Verify locally

```powershell
cd e:\Super-admin-erp\backend
docker compose up -d   # if applicable
# Start API with PYTHONPATH including ERPSYSTEM backend (see README)

cd e:\Super-admin-erp\frontend
npm install
copy .env.example .env.local
npm run dev
```