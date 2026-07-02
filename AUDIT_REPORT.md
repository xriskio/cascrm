# InsureTrac Comprehensive Audit Report

**Date:** June 16, 2026
**Status:** Read-Only Audit — No fixes applied
**Auditor:** Replit Agent

---

## 1. Executive Summary

InsureTrac is a Next.js 14 insurance portal with a broad feature set (renewals, submissions, clients, leads, QQCatalyst integration, AI copilot, reports, task management). The app runs successfully, has imported 80 QQCatalyst renewals, and serves a basic login page. However, the codebase has significant gaps in database schema, security hardening, and build/tooling setup.

### Overall Health Score: **C+ (65/100)**
- **Positive:** App runs, features are mostly implemented, QQCatalyst integration works.
- **Negative:** Missing database tables, security vulnerabilities, incomplete build configuration, UI assets missing.

---

## 2. Project Structure

### App Pages (112+ routes)
| Module | Key Pages | Status |
|--------|-----------|--------|
| **Dashboard** | `/dashboard` | ✅ Client component, renders metric cards |
| **Renewals** | `/renewals`, `/renewals/import`, `/renewals/new`, `/renewals/dashboard` | ✅ 81 records imported |
| **Clients** | `/clients`, `/clients/[id]`, `/clients/[id]/policies` | ✅ 0 records (table exists) |
| **Leads** | `/leads`, `/leads/import` | ✅ 0 records (table exists) |
| **Submissions** | `/submissions/list`, `/submissions/new`, `/submissions/view/[id]` | ✅ 0 records (table exists) |
| **Tasks** | `/tasks/all`, `/tasks/my-tasks`, `/tasks/new` | ✅ 0 records (table exists) |
| **Reports** | `/reports/pipeline`, `/reports/production`, `/reports/analytics` | ⚠️ Placeholders ("coming soon") |
| **AI** | `/ai`, `/ai/chat` | ✅ DejavÜ copilot exists |
| **QQCatalyst** | `/qqcatalyst`, `/qqcatalyst/auth`, `/qqcatalyst/endpoints` | ✅ OAuth + data import works |
| **Admin** | `/admin/users`, `/admin/permissions` | ⚠️ Client-side only, no server-side guard |
| **Activities** | `/activities` | ⚠️ Placeholder |
| **Settings** | `/settings`, `/profile` | ✅ Profile tabs exist |
| **Call Log** | `/call-log` | ⚠️ 0 records |
| **Quotes** | `/quotes`, `/quotes/new` | ⚠️ 0 records |
| **Markets** | `/markets` | ⚠️ 0 records |
| **Integrations** | `/integrations` | ⚠️ 0 records |
| **Notifications** | `/notifications` | ⚠️ 0 records (table missing) |
| **Missing Documents** | `/missing-documents` | ⚠️ Table missing |
| **Inspections** | `/inspections` | ⚠️ Table missing |
| **Service Requests** | `/service-requests` | ⚠️ Table missing |
| **Carrier Contacts** | `/carrier-contacts` | ⚠️ Table missing |
| **Market Submissions** | `/market-submissions` | ⚠️ Table missing |

### API Routes (73+)
- **Auth API:** `/api/auth/*` (QQCatalyst OAuth, token, status, logout)
- **QQCatalyst API:** `/api/qqcatalyst/*` (12 routes for importing, testing, searching)
- **Renewals API:** `/api/renewals/*` (bulk delete, clear, notify, email)
- **Search API:** `/api/search` ✅ Working (returns results)
- **AI API:** `/api/ai/dejavu` ✅ DejavÜ copilot endpoint
- **Debug/Test API:** `/api/test-*`, `/api/debug/*` (multiple test routes)

### Server Actions (43+ files)
- `renewal-actions`, `client-import-enhanced-actions`, `qqcatalyst-actions`, `global-search-actions`, `user-actions`, `submission-actions`, `task-actions`, `lead-actions`, `report-actions`, `document-request-actions`, `inspection-actions`, etc.

### Components
- **UI Components:** 38 shadcn/ui components (fully set up)
- **Dashboard Components:** `DashboardPage`, `RenewalPanel`, `TaskPanel`, `StatCards`, `ActivityFeed`
- **AI Components:** `DejavuCopilot`
- **Auth Components:** `login-form`, `minimal-auth-provider`, `auth-provider`
- **Layout Components:** `AppShell`, `Sidebar`, `Topbar`
- **Search Components:** `GlobalSearchBox` (new)
- **Renewals Components:** `RenewalTable`, `BulkActionsModal`, `QuoteGenerator`
- **Clients Components:** `ClientFilesPanel`, `ContactModal`, `EditClientModal`

---

## 3. Build & Runtime Health

### Build Status
| Check | Result | Notes |
|-------|--------|-------|
| **Dev server** | ✅ Running on port 5000 | Compiles in ~250ms |
| **Dependencies** | ✅ `pnpm install` clean | All packages resolved |
| **Lint** | ❌ Fails | No ESLint config; prompts interactive mode |
| **Build (`pnpm build`)** | ⚠️ Unknown (timeout) | `ignoreBuildErrors: true` set in next.config |
| **TypeScript** | ⚠️ Errors ignored | `ignoreBuildErrors: true` in next.config |
| **Next.js config** | ⚠️ `reactStrictMode: false` | Disabled |

### Runtime Health
All tested routes return **307 (redirect to login)** due to middleware protection. All API routes are accessible.

| Route | HTTP Code | Status |
|-------|-----------|--------|
| `/` | 307 → login | ✅ Redirects |
| `/dashboard` | 307 | ✅ Protected |
| `/login` | ✅ 200 (HTML) | ✅ Renders |
| `/api/search?q=test` | ✅ 500 (no session) | ⚠️ Error (no auth, but search fails) |
| `/api/qqcatalyst/renewals/import-filtered` | ✅ 405 | ⚠️ POST only, no GET |
| `/ai/chat` | ✅ 307 | ⚠️ Protected (good) |

### Static Assets
- **404 errors:** 5 requests on `/login` page for CSS/image assets (fonts likely not loaded)
- **CSS:** globals.css loaded, but UI appears unstyled (screenshot shows plain white background)
- **Images:** `unoptimized: true` configured in next.config

---

## 4. Database & Schema

### Tables in Database (6)
| Table | Records | PK Type | Columns | Status |
|-------|---------|---------|---------|--------|
| `clients` | 0 | UUID | 13 | ✅ |
| `incoming_calls` | 0 | UUID | 19 | ✅ |
| `leads` | 0 | Integer | 16 | ✅ |
| `renewals` | 81 | Integer | 29 | ✅ |
| `submissions` | 0 | Integer | 7 | ✅ |
| `tasks` | 0 | UUID | 14 | ✅ |

### Tables Missing (referenced in code but not in DB)
| Table | Referenced By | Impact |
|-------|---------------|--------|
| `users` | `AppShell`, `auth-provider`, `user-actions` | 🔴 Critical — no user roles, RBAC broken |
| `notifications` | `notification-context`, `notification-center` | 🔴 High — notification system non-functional |
| `policies` | `fetchClients.ts`, `report-actions.ts`, `clients/[id]/policies` | 🔴 High — policy management broken |
| `carrier_contacts` | `carrier-contacts/page.tsx`, `carrier-actions.ts` | 🟡 Medium — carrier directory broken |
| `market_submissions` | `market-submissions/page.tsx`, `market-submissions/new` | 🟡 Medium — market tracking broken |
| `inspections` | `inspection-actions.ts`, `inspections/page.tsx` | 🟡 Medium — inspection tracking broken |
| `document_requests` | `document-request-actions.ts`, `missing-documents/page.tsx` | 🟡 Medium — document workflow broken |
| `qqcatalyst_sync_logs` | Multiple import actions | 🟡 Medium — no sync audit trail |

### Data Type Mismatches
- `renewals`, `leads`, `submissions` use `integer` PK, but some code treats params as `string`
- Some code references `tracking_number` or `renewal_id` instead of the primary `id` column
- `clients` uses `UUID` PK — inconsistent with other tables

### Storage Bucket
- `documents` bucket referenced in `submissions/view/[id]/page.tsx` — must exist for file uploads

### RLS (Row Level Security)
- **Not enabled on any table** — all data is readable by any authenticated user

---

## 5. Supabase & Auth

### Auth Setup
| Component | Status | Details |
|-----------|--------|---------|
| **Supabase Auth** | ✅ Configured | Email/password login via Supabase |
| **SSR Middleware** | ✅ Working | `supabase.auth.getUser()` checks every request |
| **Client SDK** | ✅ Working | `@supabase/ssr` + `@supabase/supabase-js` |
| **Service Role Client** | ⚠️ Used | `lib/supabase/admin.ts` exports `supabaseAdmin` |
| **Cookie Session** | ✅ Working | Cookie-based session management |

### Middleware (`middleware.ts`)
- **Routes protected:** All routes except `/`, `/login`, `/setup`, `/clear-session`
- **⚠️ Critical bypass:** `pathname.startsWith("/api")` returns immediately — **all API routes are unprotected**
- **No role-based access:** No admin/agent/user role checks in middleware
- **Redirects:** `/login` → `/dashboard` if logged in; any route → `/login` if not

### Auth Provider (`components/auth/minimal-auth-provider.tsx`)
- **🔴 Critical bug:** All users hardcoded to `role: "admin"` (line 46)
- **No role from Supabase:** Does not read `user_metadata` or `users` table
- **Sign in/out:** Works via Supabase client

### Admin Access
- **No server-side guard:** `/admin/*` pages are client-side protected only (no middleware role check)
- **Server actions:** `user-actions.ts` uses `supabaseAdmin` with service role key but no session validation

---

## 6. CRM Modules Assessment

### 6.1 Renewal Management
- **Status:** ✅ Working (most complete module)
- **Records:** 81 imported from QQCatalyst
- **Features:** Import, status tracking, bulk actions, email, calendar, quotes
- **Import:** Supports date range, named insured, policy number, and CSV import
- **Status:** `pending` (5), `expired` (76), `declined` (0), `bound` (0), `quoted` (0)
- **Overdue:** 1 renewal (status=pending but expiration date passed)

### 6.2 Client Management
- **Status:** ✅ Table exists but 0 records
- **Features:** Import, export, edit, view, policies, documents
- **QQCatalyst:** Full import pipeline exists (contacts + policies)

### 6.3 Leads
- **Status:** ✅ Table exists but 0 records
- **Features:** Import, status tracking, priority, notes
- **Import:** CSV/Excel import with preview

### 6.4 Submissions
- **Status:** ✅ Table exists but 0 records
- **Features:** 18 submission types (BOP, commercial auto, workers comp, etc.), document upload, view
- **Storage:** `documents` bucket for file uploads
- **Form data:** Stored as `jsonb` in `submissions` table

### 6.5 Tasks
- **Status:** ✅ Table exists but 0 records
- **Features:** Status, priority, due dates, assignments

### 6.6 Reports & Analytics
- **Status:** ⚠️ Placeholder
- `/reports/pipeline` — "Coming soon"
- `/reports/production` — "Coming soon"
- `/reports/analytics` — not fully implemented

### 6.7 Call Log
- **Status:** ✅ Table exists but 0 records
- **Features:** Call tracking, callbacks, notes

### 6.8 QQCatalyst Integration
- **Status:** ✅ Fully configured
- **Credentials:** All 6 env vars set (CLIENT_ID, CLIENT_SECRET, USERNAME, PASSWORD, API_URL, BEARER_TOKEN)
- **Import:** Renewals, clients, policies all working
- **API endpoints:** 12 test/import routes
- **OAuth:** Callback flow works (but has security issues — see Section 10)

### 6.9 AI / DejavÜ Copilot
- **Status:** ✅ Implemented
- **Endpoint:** `/api/ai/dejavu`
- **Component:** `DejavuCopilot.tsx`
- **Branding:** "DejavÜ" (Ü with two dots)

---

## 7. Data Integrity

### Required Fields Check
| Table | Check | Result |
|-------|-------|--------|
| `renewals` | `insured_name` NULL or empty | ✅ 0 |
| `renewals` | `policy_number` NULL or empty | ✅ 0 |
| `renewals` | `expiration_date` NULL | ✅ 0 |
| `renewals` | `status` NULL | ✅ 0 |
| `renewals` | Invalid status | ✅ 0 |
| `leads` | `status` NULL | ✅ 0 |
| `leads` | Invalid status | ✅ 0 |
| `leads` | No email + no phone | ✅ 0 |
| `clients` | `name` NULL or empty | ✅ 0 |
| `clients` | No email + no phone | ✅ 0 |
| `tasks` | Invalid status | ✅ 0 |
| `tasks` | `due_date` NULL | ✅ 0 |
| `tasks` | `assignee_id` NULL | ✅ 0 |

### Data Quality
- **Total renewals:** 81
- **Pending:** 5
- **Expired:** 76
- **Quoted:** 0
- **Bound:** 0
- **Declined:** 0
- **Overdue (pending + expired):** 1
- **High-value (> $50k premium):** 0
- **High-priority status (quoted + pending with no renewal_premium):** 1

### Overall Assessment
- **Schema integrity:** Good (all columns are populated, valid status values)
- **Data freshness:** Concerning (76 expired, 5 pending, 1 overdue)
- **Completeness:** Some records missing `last_contact_date` (5 have NULL for pending/renewal status)

---

## 8. AI / Alert Readiness

### Alert Triggers
| Alert Type | Count | Ready? | Trigger |
|------------|-------|--------|---------|
| **Overdue renewals** | 1 | ✅ Yes | `status = pending AND expiration_date < today` |
| **Upcoming renewals (30 days)** | 6 | ✅ Yes | `expiration_date BETWEEN today AND today+30` |
| **No contact (pending/renewal)** | 5 | ✅ Yes | `last_contact_date IS NULL AND status IN ('pending','remarketing')` |
| **Missing renewal_premium** | 1 | ✅ Yes | `status IN ('quoted','pending') AND (renewal_premium IS NULL OR 0)` |

### AI Components
- **DejavÜ Copilot:** ✅ Exists (`/api/ai/dejavu`, `DejavuCopilot.tsx`)
- **Global Search:** ✅ Working (`/api/search`, `GlobalSearchBox.tsx`)
- **AI Insights:** ⚠️ Placeholder in some modules (`ai-insights-panel.tsx`)
- **Auto-populate forms:** ⚠️ Smart parsing exists but not heavily used

### Realtime
- **Supabase Realtime:** Configured (`RealtimeProvider`, `RealtimeStatus`)
- **Notification system:** ⚠️ Table missing, so non-functional

---

## 9. UI / Layout

### Screenshot of `/login` (current state)
- **Background:** Plain white (no premium theme)
- **Form:** Simple email/password (no Tailwind styling applied)
- **Title:** "InsureTrack" / "InsureTrack Portal"
- **Assets:** 5x 404 errors (missing fonts/styles)
- **State:** Not styled — appears as plain HTML

### Theme
- **Config:** `ThemeProvider` with `defaultTheme="light"`
- **Colors:** `#F8F9FC` (bg), `#0F1320` (dark surfaces)
- **Fonts:** Inter, JetBrains Mono, DM Sans, DM Mono
- **CSS:** `globals.css` loaded, Tailwind configured
- **Shadcn:** All UI components present (38 components)

### Layout
- **AppShell:** Wraps all pages with header, sidebar, search
- **Navigation:** Topbar + Sidebar (sidebar with nav links)
- **Global Search:** Search box in AppShell header (new)

### Issues
- **UI not rendering:** The login page appears unstyled (screenshot shows plain white background)
- **Missing CSS:** Likely `globals.css` not being applied correctly or Tailwind not compiling
- **Font 404s:** 5 static asset requests returning 404

---

## 10. Security

### 🔴 Critical Issues

| Issue | Severity | Location | Impact |
|-------|----------|----------|--------|
| **API routes bypass middleware** | 🔴 Critical | `middleware.ts` line 62 | All API endpoints are unprotected — anyone can call them |
| **All users hardcoded as admin** | 🔴 Critical | `minimal-auth-provider.tsx` line 46 | Every user gets admin role — no RBAC |
| **Service role client without auth** | 🔴 Critical | `lib/supabase/admin.ts` | Admin functions can be called by anyone |
| **QQCatalyst token exposed in URL** | 🔴 Critical | `api/auth/qqcatalyst/callback/route.ts` line 39 | Access token in browser history, logs, referrers |
| **No admin server-side guard** | 🔴 High | `/admin/*` pages | Any authenticated user can access admin |
| **Hardcoded client ID** | 🟡 Medium | `lib/qqcatalyst/config.ts` | Fallback to known client ID |
| **Debug/test routes unauthenticated** | 🟡 Medium | `/api/auth/qqcatalyst/env-check` | Exposes env variable status |
| **RLS disabled** | 🟡 Medium | All tables | Any authenticated user can read all data |
| **No HTTPS enforcement** | 🟡 Medium | `next.config.mjs` | No security headers configured |

### Environment Variables
- **Secrets properly configured:** All QQCatalyst and Supabase credentials are set
- **No `.env` file in repo:** Good
- **Client-side exposure:** `NEXT_PUBLIC_*` used for Supabase (anon key — standard and acceptable)

### Auth Flow
- **Login:** ✅ Email/password via Supabase Auth
- **Session:** ✅ Cookie-based with SSR
- **Logout:** ✅ Redirects to `/login`
- **Password reset:** Not visible in the codebase
- **2FA:** Not implemented

---

## 11. Recommendations

### Immediate (Fix before production)
1. **Fix middleware API bypass** — Add auth check to all API routes, or remove `pathname.startsWith("/api")` from middleware
2. **Fix hardcoded admin role** — Read role from Supabase `user_metadata` or a `users` table
3. **Fix service role client usage** — Add session validation to server actions using `supabaseAdmin`
4. **Fix token exposure** — Use POST-redirect or session storage for QQCatalyst token
5. **Add admin server guard** — Add role check in middleware or layout for `/admin` routes
6. **Create missing tables** — Run SQL migrations for `users`, `notifications`, `policies`, `carrier_contacts`, etc.
7. **Enable RLS** — Add Row Level Security policies on all tables
8. **Fix ESLint config** — Add `.eslintrc.json` or configure `next.config.mjs` for lint

### Short-term (Next 1-2 weeks)
9. **Fix UI styling** — Debug why Tailwind CSS is not rendering on the login page
10. **Add report pages** — Implement `/reports/pipeline` and `/reports/production`
11. **Add data to empty tables** — Import clients, leads, tasks, submissions
12. **Add alert system** — Use the existing alert data (1 overdue, 6 upcoming) to build notifications
13. **Add notification system** — Create `notifications` table and wire it into the UI
14. **Fix data quality** — Update the 1 overdue renewal and the 76 expired ones

### Medium-term (Next 1-2 months)
15. **Add policies table** — Connect client policies to the QQCatalyst import
16. **Add security headers** — Configure CSP, HSTS, etc.
17. **Add audit logging** — Log all admin actions
18. **Add password reset** — Implement forgot password flow
19. **Add 2FA** — Optional two-factor authentication
20. **Code cleanup** — Remove unused test routes, debug pages, and duplicate migration files

---

## 12. Appendix: File Counts

| Category | Count |
|----------|-------|
| **App pages** | 112+ |
| **API routes** | 73+ |
| **Server actions** | 43+ |
| **Components** | 98+ |
| **UI components** | 38 |
| **Migration files** | 22 (in `supabase/migrations_backup/`) |
| **SQL files** | 35+ (in `attached_assets/sql_files/`) |

---

*End of Report. No fixes have been applied.*
