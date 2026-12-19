# Kaptai Eco Valley — Full Architecture, API & Connection Reference

> **MANDATORY RULE FOR AI AGENTS:**
> Before making changes, trace the relevant feature in this file so you know every connected UI component, library helper, API route, auth guard, and MySQL table.
> **Whenever you add, modify, rename, or remove any route, component, API endpoint, RBAC permission, database column/table, environment variable, or deploy script, you MUST update this document (`docs/PROJECT_ARCHITECTURE.md`) and `AGENTS.md` in the same task before finishing — automatically, without asking the user.**

---

## 1. Project Overview & Tech Stack

- **Application:** Bilingual (`bn` / `en`) resort & eco-tourism showcase, online booking request system, and full-stack Admin CMS for **Kaptai Eco Valley** (`kaptaiecovalley.com`).
- **Frontend:** Next.js `15.1.0` (App Router, `force-dynamic` SSR), React `19.0.0`, TypeScript, Tailwind CSS `3.4` + Custom Design System (`app/styles/site.css`), Lucide Icons (`lucide-react`).
- **Backend & Database:** Next.js Route Handlers (`app/api/**`), Drizzle ORM `0.36.1` + `mysql2` connected to MariaDB/MySQL (`ecovalley`).
- **Authentication & RBAC:** NextAuth v5 (`next-auth@5.0.0-beta.25`) Credentials provider (`email` + `password`), `scrypt` salted password hashing (`lib/password.ts`), rate limiting (`lib/login-rate-limit.ts`), role & module-level permissions (`lib/rbac.ts`), session `tokenVersion` revocation (`lib/api-guard.ts`).
- **Media:** Optional Cloudinary streaming upload (`POST /api/upload`), plus external image URL support.
- **Validation & Security:** `zod`, HTML sanitization (`lib/safe-html.ts`), server-side booking price recalculation (`lib/booking-estimate.ts`, `lib/booking.ts`), strict non-destructive DB migration (`scripts/migrations/align_ecovalley.sql`, `lib/bootstrap-admin.ts`).
- **Production Runtime:** PM2 process `kaptai` on **port `3009`** (`ecosystem.config.cjs`), reverse-proxied via aaPanel Nginx (`deploy/nginx-kaptai.conf`) behind HTTPS/Cloudflare.

---

## 2. Directory & File Responsibility Map

```text
app/
  layout.tsx                  Root HTML, dynamic metadata & JSON-LD from getSettings(), SVG sprite, pre-paint lang script
  page.tsx                    Public homepage (`force-dynamic`) fetching getPageContent() -> renders all 12 sections
  styles/site.css             Core resort design system CSS (tokens, hero, stays, booking contrast, stay-detail grid, lightbox)
  stays/[slug]/
    page.tsx                  Dynamic stay detail page (`force-dynamic`) fetching stays, units, settings, locale
    StayDetailClient.tsx      Stay hero, 5-photo mosaic + lightbox, pricing table, facilities, WhatsApp CTA, related stays
  admin/
    layout.tsx                Admin route wrapper (`force-dynamic`, auth check / shell context)
    login/page.tsx            Redirects authenticated admins -> safe callbackUrl; passes DB status to AdminLoginClient
    login/AdminLoginClient.tsx Email + password sign-in form with show/hide password, rate-limit errors, `window.location.assign` post-login redirect, bilingual toggle
    page.tsx                  Admin dashboard overview (KPIs, recent bookings, quick module links)
    bookings/page.tsx         Booking management page (module: `bookings`)
    content/page.tsx          CMS management tabs page (module: `content`)
    team/page.tsx             Team CRUD + upload page (module: `team`)
    settings/page.tsx         Site config page (module: `settings`)
    users/page.tsx            Super Admin user/RBAC & audit logs page (module: `users`)
    account/page.tsx          Self-service profile & password page (any authenticated admin)
  api/                        All backend REST endpoints (see Section 4)

components/
  sections/                   Public page sections: Hero, Stays, Packages, Experience, Meals, Gallery, Videos, GettingHere, Booking, FAQ, Team, Documents
  ui/                         Reusable public UI widgets: Navbar, Footer, LanguageToggle, BookingForm, StayCard, GalleryItem, VideoCard, TeamCard, MealCard, ExperienceCard, EcoStrip, FaqAccordion, DocumentCard, RouteCard, Lightbox, Reveal
  admin/                      Admin client consoles: AdminShell, AdminAccessDenied, BookingsClient, ContentManagerClient, TeamManagerClient, SettingsFormClient, UsersClient, AccountClient

db/
  index.ts                    mysql2 connection pool from DATABASE_URL + Drizzle ORM instance
  schema.ts                   12 MySQL/MariaDB tables (bookings, stays, stay_units, posters, meals, gallery, faqs, team_members, experiences, settings, admin_users, admin_audit_logs)

lib/
  content.ts                  Static seed defaults (`SITE`, `TYPES`, `UNITS`, `POSTERS`, `MEALS`, `EXPERIENCES`, `GALLERY`, `FAQS`, etc.) used as offline/empty-DB fallback
  db-content.ts               Server data access layer (`getPageContent`, `getSettings`, `getStayTypes`, etc.) normalizing DB rows & falling back to `lib/content.ts`
  db-error.ts                 `isDbConfigured()`, `isDbUnavailableError()` helpers
  bilingual.tsx               Client `useLang()` context syncing `document.documentElement.lang`, `localStorage`, and `kev-lang` cookie
  bilingual.server.ts         Server `getLocale()` / `setLocale()` reading/writing `kev-lang` cookie
  booking-estimate.ts         Shared stay price & 50% advance calculation, date helpers (`calculateNights`), localized WhatsApp booking URL builder
  booking.ts                  Zod-backed guest booking request & status validation (`validateBooking`)
  booking-status.ts           Canonical booking statuses (`pending`, `confirmed`, `checked_in`, `checked_out`, `cancelled`) & UI metadata
  booking-notify.ts           Optional booking notification webhook/WhatsApp hook
  password.ts                 `hashPassword`, `verifyPassword` (`scrypt`), `validatePasswordStrength` (min 8 chars, letters + numbers)
  rbac.ts                     Roles (`super_admin`, `manager`, `editor`, `viewer`), module permission matrix, `hasPermission`, `canMutateTargetUser`
  api-guard.ts                `requireAdmin(module?, level?)` enforcing DB-backed active status, `tokenVersion`, and RBAC permissions
  admin-callback.ts           `getSafeAdminCallbackUrl()` validating/normalizing internal `/admin...` & same-origin `callbackUrl` redirects
  login-rate-limit.ts         In-memory per-IP + email brute-force login throttle
  bootstrap-admin.ts          `ensureSchemaAligned(pool)` + `ensureSuperAdmin(db, config)` + `resolveBootstrapConfig()`
  safe-html.ts                `sanitizeFaqHtml()` stripping `<script>`, event handlers, and `javascript:` URLs
  settings.ts                 Allowed site setting keys (`ALLOWED_SETTING_KEYS`) & `sanitizeSiteSettings()` URL validation
  team.ts                     Team payload validation & normalization
  reseed.ts                   Database reseed helper used by `POST /api/admin/reseed`

scripts/
  seed_data.json              Canonical JSON seed dataset for CMS tables
  seed.ts                     Full CMS reset & seed + schema align + Super Admin bootstrap (`npm run db:seed`)
  seed-admin.ts               Non-destructive schema align + Super Admin sync (`npm run db:seed-admin`, also runs in `prebuild` via `--if-configured`)
  deploy-vps.sh               One-command production VPS deploy script (`npm run deploy`)
  migrations/align_ecovalley.sql  Idempotent SQL migration preserving legacy `ecovalley` bookings & columns

auth.config.ts                Edge-safe NextAuth v5 config (JWT strategy, `/admin/login`, `trustHost: true`, token/session callbacks)
auth.ts                       Node-runtime NextAuth v5 Credentials provider (`admin_users` lookup, `scrypt` check, rate limit, `lastLoginAt` update)
middleware.ts                 Edge middleware guarding `/admin/:path*` and `/api/admin/:path*`
ecosystem.config.cjs          PM2 config (`name: 'kaptai'`, port `3009`, auto-loads `.env`)
deploy/nginx-kaptai.conf      Reference Nginx reverse proxy config targeting `http://127.0.0.1:3009`
```

---

## 3. End-to-End Frontend ↔ Backend ↔ Database Connections

### A. Public Homepage (`/`)
1. `app/page.tsx` (`export const dynamic = 'force-dynamic'`) runs `getLocale()` (`lib/bilingual.server.ts`) and `getPageContent()` (`lib/db-content.ts`).
2. `getPageContent()` queries `settings`, `stays`, `stay_units`, `posters`, `meals`, `experiences`, `gallery`, `faqs`, `team_members`.
   - Normalizes legacy JSON shapes (`normalizeSiteSettings`, `normalizeKeyLabelList`, `normalizeUnitRows`), sanitizes FAQ HTML (`sanitizeFaqHtml`), and falls back cleanly to `lib/content.ts` if DB is unconfigured/empty/unreachable.
3. Data flows via props into `Navbar`, `Hero`, `Stays`, `Packages`, `Experience`, `Meals`, `Gallery`, `Videos`, `GettingHere`, `Booking`, `FAQ`, `Team`, `Documents`, and `Footer`.

### B. Dynamic Stay Detail (`/stays/[slug]`)
1. `app/stays/[slug]/page.tsx` (`force-dynamic`) fetches `getStayTypes()`, `getStayUnits()`, `getSettings()`, and `getLocale()`.
2. Passes props to `StayDetailClient.tsx`:
   - `Hero`, 5-photo mosaic (`allImages.slice(0, 5)` with `+N photos` nested inside tile 5), `Lightbox` viewer, description, facilities, pricing table (`rows`), `Good to Know` / `What's Included`, `Book on WhatsApp` link (computed dynamically via `calculateBookingEstimate` + `buildWhatsAppBookingUrl` using `site.whatsapp`), and related stays.

### C. Guest Booking Request & Live Price Estimate
1. **Client (`components/ui/BookingForm.tsx`):**
   - Uses `calculateBookingEstimate()` (`lib/booking-estimate.ts`) with live `stays` & `site.whatsapp` props to show nightly rate, total, 50% advance, minimum-guest notice (e.g. Jumghor/Camping min 5 guests), and instant WhatsApp booking link.
2. **Backend (`app/api/bookings/route.ts` `POST`):**
   - Validates fields with `validateBooking()` (`lib/booking.ts`).
   - Recomputes room price and 50% advance **server-side** from live DB/seed stays (`calculateBookingEstimate`) — never trusting client-submitted prices.
   - Inserts into `bookings` (`status: 'pending'`) and triggers `notifyBookingAdmin()`.
   - Returns `503 DB_UNAVAILABLE` with WhatsApp fallback details if MySQL is disconnected.

### D. Bilingual Language System (`bn` / `en`)
- `LanguageToggle.tsx` calls `useLang()` (`lib/bilingual.tsx`), which updates React state, `<html lang="...">`, `localStorage`, and the `kev-lang` cookie.
- Server Components read `kev-lang` via `getLocale()` (`lib/bilingual.server.ts`) so SSR HTML matches client state without hydration flicker.
- `app/styles/site.css` toggles `.bn` / `.en` visibility via `html[lang=en] .bn` and `html[lang=bn] .en`.

### E. Admin Authentication, Session & RBAC Flow
1. **Login (`app/admin/login/page.tsx` & `AdminLoginClient.tsx` -> `POST /api/auth/[...nextauth]`):**
   - If already signed in, `app/admin/login/page.tsx` checks `resolveCurrentAdmin()` server-side and immediately redirects to `getSafeAdminCallbackUrl(callbackUrl)`.
   - `AdminLoginClient.tsx` sends `{ email, password }` via NextAuth `signIn('credentials', { redirect: false })`, then uses `window.location.assign(callbackUrl)` (validated by `lib/admin-callback.ts`) so the browser performs a clean navigation with the fresh session cookie and avoids stale RSC layout cache bounces.
   - `auth.ts` enforces `checkLoginRateLimit()` (`lib/login-rate-limit.ts`), fetches `admin_users` by lowercase email, checks `isActive`, verifies `passwordHash` via `verifyPassword()` (`scrypt` + `timingSafeEqual`), updates `lastLoginAt`, and embeds `{ id, role, permissions, tokenVersion, isActive }` into the encrypted JWT cookie.
   - **Important HTTPS requirement:** Behind Nginx/Cloudflare (`AUTH_URL=https://kaptaiecovalley.com`), NextAuth sets `__Secure-authjs.session-token` and `__Host-authjs.csrf-token`, so login requests must go through HTTPS (`https://kaptaiecovalley.com`), not plain `http://127.0.0.1:3009`.
2. **Route & API Protection (`middleware.ts` + `lib/api-guard.ts`):**
   - `middleware.ts` guards `/admin/:path*` (excluding `/admin/login`) and `/api/admin/:path*`, automatically redirecting signed-out visitors to `/admin/login?callbackUrl=<requested-url>`.
   - Every `/api/admin/**` route and admin Server Component (`force-dynamic`) calls `resolveCurrentAdmin()` / `requireAdmin(module, level)` (`lib/api-guard.ts`), which **re-queries `admin_users` in MySQL** to confirm the account is still active and `jwt.tokenVersion === db.tokenVersion` (instant revocation on password reset, role change, or suspension), then checks `hasPermission(role, permissions, module, level)`.

### F. Admin CMS Modules & API Wiring
- **Overview (`/admin`):** `app/admin/page.tsx` + `app/admin/lib/dashboard-fetch.ts` -> live counts & recent bookings.
- **Bookings (`/admin/bookings`):** `BookingsClient.tsx` <-> `GET/PUT/DELETE /api/admin/bookings` (status, payment, discount, due amount, TRX ID, NID, address, delete).
- **Content CMS (`/admin/content`):** `ContentManagerClient.tsx` <-> `/api/admin/stays`, `/api/admin/stay-units`, `/api/admin/posters`, `/api/admin/experiences`, `/api/admin/meals`, `/api/admin/gallery`, `/api/admin/faqs`, `/api/admin/settings` (hero/CTA/category overrides), `/api/admin/reseed` + `/api/upload`.
- **Team (`/admin/team`):** `TeamManagerClient.tsx` <-> `GET /api/team`, `POST/DELETE /api/admin/team` + `POST /api/upload`.
- **Settings (`/admin/settings`):** `SettingsFormClient.tsx` <-> `POST /api/admin/settings` (`ALLOWED_SETTING_KEYS` + `sanitizeSiteSettings()`).
- **Users & Audit Logs (`/admin/users`):** `UsersClient.tsx` <-> `/api/admin/users`, `/api/admin/users/[id]`, `/api/admin/users/[id]/reset-password`, `/api/admin/audit-logs`. Prevents self-deletion/demotion or removing the last active `super_admin` (`canMutateTargetUser`).
- **Account (`/admin/account`):** `AccountClient.tsx` <-> `GET/PATCH /api/admin/account` (self-service name, email, password change; bumps `tokenVersion`).

---

## 4. Complete API Route Reference

| Route | Methods | Auth / RBAC Guard | Purpose & DB Tables |
|---|---|---|---|
| `/api/health` | `GET` | Public | Returns `{ ok, dbConfigured, dbReachable, timestamp }` |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public (NextAuth) | CSRF, session, Credentials login & signout (`admin_users`) |
| `/api/bookings` | `POST` | Public | Validates booking, recalculates price server-side, inserts into `bookings` |
| `/api/config` | `GET`, `POST` | Public `GET` / `settings:manage` `POST` | Reads/updates `settings` |
| `/api/team` | `GET`, `POST` | Public `GET` / `team:manage` `POST` | Lists or upserts `team_members` |
| `/api/upload` | `POST` | `team:manage` or `content:manage` | Streams `multipart/form-data` image to Cloudinary (`kaptai-eco-valley`) |
| `/api/admin/account` | `GET`, `PATCH` | Any active admin | View/update own profile & password (`admin_users`) |
| `/api/admin/users` | `GET`, `POST` | `users:manage` (Super Admin) | List/create admin accounts + write `admin_audit_logs` |
| `/api/admin/users/[id]` | `PATCH`, `DELETE` | `users:manage` (Super Admin) | Update role/permissions/status or delete admin (`admin_users`, `admin_audit_logs`) |
| `/api/admin/users/[id]/reset-password` | `POST` | `users:manage` (Super Admin) | Reset admin password + bump `tokenVersion` (`admin_users`, `admin_audit_logs`) |
| `/api/admin/audit-logs` | `GET` | `users:view` (Super Admin) | Read recent entries from `admin_audit_logs` |
| `/api/admin/bookings` | `GET`, `PUT`, `DELETE` | `bookings:view` / `bookings:manage` | List, update status/payments/fields, or delete `bookings` |
| `/api/admin/stays` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD `stays` |
| `/api/admin/stay-units` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD `stay_units` |
| `/api/admin/posters` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD `posters` |
| `/api/admin/experiences` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD `experiences` |
| `/api/admin/meals` | `GET`, `POST` | `content:view` / `content:manage` | List and replace `meals` |
| `/api/admin/gallery` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD `gallery` |
| `/api/admin/faqs` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD `faqs` (sanitized via `sanitizeFaqHtml`) |
| `/api/admin/team` | `POST`, `DELETE` | `team:manage` | Create/update/delete `team_members` |
| `/api/admin/settings` | `POST` | `settings:manage` | Validate & upsert `settings` (`ALLOWED_SETTING_KEYS`) |
| `/api/admin/reseed` | `POST` | `content:manage` + `{ confirm: true }` | Reset CMS tables from `scripts/seed_data.json` |

---

## 5. Database Schema & Safe Operations (`db/schema.ts`)

- **CMS Tables:** `settings`, `stays`, `stay_units` (`stay_id -> stays.id`), `posters`, `meals`, `gallery`, `faqs`, `team_members`, `experiences`.
- **Operational & Auth Tables:** `bookings`, `admin_users`, `admin_audit_logs`.
- **Non-Destructive Alignment:**
  - `scripts/migrations/align_ecovalley.sql` and `ensureSchemaAligned()` (`lib/bootstrap-admin.ts`) safely add missing columns (`admin_users.name`, `password_hash`, `role`, `permissions`, `is_active`, `token_version`, `must_change_password`, `bookings.stay_slug`, `bookings.guests`, and `admin_audit_logs` table) without dropping or truncating existing bookings.
- **`db:seed` vs `db:seed-admin`:**
  - `npm run db:seed` (`scripts/seed.ts`): **Resets CMS tables** (`stays`, `stay_units`, `posters`, `meals`, `experiences`, `gallery`, `faqs`, core `settings`) from `scripts/seed_data.json` and bootstraps Super Admin. Only run for initial setup or intentional CMS reset.
  - `npm run db:seed-admin` (`scripts/seed-admin.ts`): **Safe for every deploy.** Aligns schema columns and creates/syncs `.env` Super Admin without touching CMS content or bookings, and preserves `tokenVersion` (preventing forced logouts) unless the `.env` password actually changed. Runs automatically during `prebuild` (`--if-configured`) whenever DB & Super Admin env vars are set.

---

## 6. Environment, Build, Test & Production VPS Pipeline

- **Required `.env` on VPS (`/www/wwwroot/kaptaiecovalley.com/.env`):**
  - `DATABASE_URL="mysql://user:pass@127.0.0.1:3306/ecovalley"`
  - `AUTH_SECRET` (`openssl rand -base64 32`)
  - `AUTH_URL="https://kaptaiecovalley.com"`
  - `AUTH_TRUST_HOST=true`
  - `SUPER_ADMIN_EMAIL="..."`
  - `SUPER_ADMIN_PASSWORD="..."` *(always wrap in double quotes if password contains `#` or `$` so `dotenv` does not treat `#` as a comment)*
  - `SUPER_ADMIN_NAME="..."`, `SUPER_ADMIN_SYNC_PASSWORD=true` (optional; forces password sync on deploy)
  - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **PM2 & Nginx (Port `3009`):**
  - `ecosystem.config.cjs` runs Next.js on port **`3009`** with process name **`kaptai`** and loads `.env`.
  - `deploy/nginx-kaptai.conf` / aaPanel site vhost proxies `kaptaiecovalley.com` -> `http://127.0.0.1:3009`.
  - `npm run deploy` runs `scripts/deploy-vps.sh` (`git -c safe.directory=... pull origin main`, `npm install`, `npm run db:seed-admin`, `npm run build`, `pm2 restart kaptai --update-env` / `start`, `pm2 save`).
- **Verification Commands:**
  - `npx tsx --test lib/auth-rbac.test.ts lib/booking-estimate.test.ts lib/db-content-normalize.test.ts`
  - `npm run test` (Vitest)
  - `npm run lint` & `npm run typecheck` & `npm run build`

---

## 7. Auto-Maintenance Checklist for AI Agents

| Change Made | Required Documentation Updates |
|---|---|
| Added/changed public or admin page (`app/**`) | Update Section 2 & 3 in `docs/PROJECT_ARCHITECTURE.md` + Section 1 in `AGENTS.md` |
| Added/changed UI/Admin component (`components/**`) | Update Section 2 & 3 in `docs/PROJECT_ARCHITECTURE.md` |
| Added/changed API route or RBAC permission (`app/api/**`, `lib/rbac.ts`) | Update Section 3 & 4 in `docs/PROJECT_ARCHITECTURE.md` + Section 4 in `AGENTS.md` |
| Added/changed DB table or column (`db/schema.ts`, `scripts/migrations/*`) | Update Section 5 in `docs/PROJECT_ARCHITECTURE.md` + `scripts/migrations/align_ecovalley.sql` + `lib/bootstrap-admin.ts` |
| Added/changed `.env` vars, npm scripts, PM2, or Nginx | Update Section 6 in `docs/PROJECT_ARCHITECTURE.md`, `.env.example`, `README.md`, and Section 5 in `AGENTS.md` |
