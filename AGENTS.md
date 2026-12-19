# AGENTS.md — Kaptai Eco Valley Site

> **MANDATORY SELF-UPDATING DOCUMENTATION PROTOCOL (READ FIRST):**
> 1. Before editing code, inspect `docs/PROJECT_ARCHITECTURE.md` to trace how the UI, API routes, auth/RBAC guards, helpers, and MySQL tables connect.
> 2. **After every code change** (pages, components, API routes, RBAC rules, database schema, environment variables, npm scripts, or VPS/deploy config), you **MUST automatically update `docs/PROJECT_ARCHITECTURE.md` and `AGENTS.md`** (and `README.md` / `.env.example` if env, scripts, or deployment changed) in the same task before finishing — never wait for the user to ask.
> 3. **Security Guardrails:** Never hardcode credentials, passwords, or API keys in source files, seed scripts, or docs. Never track `node_modules/`, `.next/`, or `.env` in Git.

Bilingual (`bn` / `en`) resort & eco-tourism web application for **Kaptai Eco Valley**, built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, **Drizzle ORM + MySQL/MariaDB (`mysql2`)**, **NextAuth v5 (Credentials + RBAC)**, and **Cloudinary**.

Full architecture & data-flow reference: [`docs/PROJECT_ARCHITECTURE.md`](./docs/PROJECT_ARCHITECTURE.md).

---

## 1. Pages & Routes

### Public Pages
| Route | File | Rendering | Notes |
|---|---|---|---|
| `/` | `app/page.tsx` | Dynamic (`force-dynamic`) | Reads `kev-lang` cookie via `getLocale()` (`lib/bilingual.server.ts`) and fetches all section data via `getPageContent()` (`lib/db-content.ts`). Passes DB-backed data to `Navbar`, `Hero`, `Stays`, `Packages`, `Experience`, `Meals`, `Gallery`, `Videos`, `GettingHere`, `Booking`, `FAQ`, `Team`, `Documents`, and `Footer`. |
| `/stays/[slug]` | `app/stays/[slug]/page.tsx` | Dynamic (`force-dynamic`) | Fetches `getStayTypes()`, `getStayUnits()`, `getSettings()`, and `getLocale()`. Renders `StayDetailClient.tsx` with dynamic stay details, 5-photo mosaic + lightbox, pricing table, WhatsApp booking URL, and related stays. |

### Admin Pages
All `/admin/*` routes (except `/admin/login`) are protected by `middleware.ts`, `auth.config.ts`, `lib/api-guard.ts`, and `lib/rbac.ts`.

| Route | File | Module Key | Purpose |
|---|---|---|---|
| `/admin/login` | `app/admin/login/page.tsx` | Public | Email + password sign-in (`Credentials` provider + rate limiter). |
| `/admin` | `app/admin/page.tsx` | `dashboard` | Live dashboard overview with DB counts, recent bookings, and role-aware shortcuts. |
| `/admin/bookings` | `app/admin/bookings/page.tsx` | `bookings` | View, search, filter, edit payments/NID/address, update status, and delete bookings. |
| `/admin/content` | `app/admin/content/page.tsx` | `content` | Tabbed CMS for stays, stay units, posters, experiences, meals, gallery, FAQs, Hero/CTA sections, and database re-seed. |
| `/admin/team` | `app/admin/team/page.tsx` | `team` | Manage team members (add, edit, reorder, delete, optional Cloudinary photo upload). |
| `/admin/settings` | `app/admin/settings/page.tsx` | `settings` | Manage site settings (`settings.site` JSON). |
| `/admin/users` | `app/admin/users/page.tsx` | `users` (Super Admin) | Create/edit/deactivate/delete admin users, assign roles/module permissions, reset passwords, view audit logs. |
| `/admin/account` | `app/admin/account/page.tsx` | Any authenticated admin | Update own display name, email, and password. |

---

## 2. Admin Panel, Authentication & RBAC

- **NextAuth v5 (`next-auth@5.0.0-beta.25`)**:
  - `auth.config.ts`: Edge-safe config (`trustHost: true`, `session: { strategy: 'jwt' }`, `pages: { signIn: '/admin/login' }`) with JWT/session callbacks carrying `id`, `role`, `permissions`, `tokenVersion`, and `isActive`.
  - `auth.ts`: Node-runtime config extending `authConfig` with `Credentials` provider (`email` + `password`), `scrypt` verification (`lib/password.ts`), per-IP/email rate limiting (`lib/login-rate-limit.ts`), and DB lookup against `admin_users`.
  - `lib/rbac.ts`: Roles (`super_admin`, `manager`, `editor`, `viewer`), module permission matrix (`view` / `manage` across `dashboard`, `bookings`, `content`, `team`, `settings`, `users`), `hasPermission()`, `sanitizePermissions()`, `canMutateTargetUser()`.
  - `lib/api-guard.ts`: `requireAdmin(module?, level?)` verifies active DB session + `tokenVersion` + module permission, returning `401` (unauthenticated) or `403` (forbidden).
  - `lib/admin-callback.ts`: `getSafeAdminCallbackUrl()` normalizes `/admin/...` & same-origin `callbackUrl` targets while blocking loops and external redirects; `app/admin/login/page.tsx` auto-redirects authenticated admins and `AdminLoginClient.tsx` uses `window.location.assign()` post-login to avoid RSC cache races.
  - `middleware.ts`: Protects `/admin/:path*` (sending unauthenticated requests to `/admin/login?callbackUrl=...`) and `/api/admin/:path*`.

---

## 3. Core Connections & Data Flow

- **Bilingual System (`bn` / `en`)**: Server `getLocale()` (`lib/bilingual.server.ts`) reads `kev-lang` cookie; client `useLang()` (`lib/bilingual.tsx`) syncs `<html lang>`, `localStorage`, and cookie.
- **DB-Content Layer with Seed Fallback (`lib/db-content.ts`)**: `getPageContent()` & section getters normalize legacy JSON rows (`normalizeSiteSettings`, `normalizeKeyLabelList`, `normalizeUnitRows`), sanitize FAQ HTML (`lib/safe-html.ts`), and fall back cleanly to `lib/content.ts` if MySQL is offline.
- **Booking Flow & Live Price Estimate**: `BookingForm.tsx` & `StayDetailClient.tsx` share `lib/booking-estimate.ts` with `POST /api/bookings`; the server validates inputs (`lib/booking.ts`), recomputes total & 50% advance server-side, saves to `bookings`, and triggers `lib/booking-notify.ts`.

---

## 4. API Routes (`app/api/*`)

| Route | Methods | Auth / RBAC | Purpose |
|---|---|---|---|
| `/api/health` | `GET` | Public | Server & MySQL health status. |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public (NextAuth) | NextAuth v5 session & credentials handlers. |
| `/api/bookings` | `POST` | Public | Submit guest booking request. |
| `/api/config` | `GET`, `POST` | Public `GET` / `settings:manage` `POST` | Read/update public site config. |
| `/api/team` | `GET`, `POST` | Public `GET` / `team:manage` `POST` | List or upsert team members. |
| `/api/upload` | `POST` | `team:manage` or `content:manage` | Stream upload to Cloudinary (`kaptai-eco-valley`). |
| `/api/admin/account` | `GET`, `PATCH` | Authenticated admin | Update own profile, email, and password. |
| `/api/admin/users` | `GET`, `POST` | `users:manage` | List/create admin users. |
| `/api/admin/users/[id]` | `PATCH`, `DELETE` | `users:manage` | Update/delete admin user. |
| `/api/admin/users/[id]/reset-password` | `POST` | `users:manage` | Super Admin password reset. |
| `/api/admin/audit-logs` | `GET` | `users:view` | Read recent admin audit logs. |
| `/api/admin/bookings` | `GET`, `PUT`, `DELETE` | `bookings:view` / `bookings:manage` | Manage guest bookings & payments. |
| `/api/admin/stays` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD for stay types. |
| `/api/admin/stay-units` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD for individual stay units. |
| `/api/admin/posters` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD for package posters. |
| `/api/admin/experiences` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD for experiences. |
| `/api/admin/meals` | `GET`, `POST` | `content:view` / `content:manage` | List and update meals. |
| `/api/admin/gallery` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD for gallery items. |
| `/api/admin/faqs` | `GET`, `POST`, `PUT`, `DELETE` | `content:view` / `content:manage` | CRUD for FAQs (with HTML sanitization). |
| `/api/admin/team` | `POST`, `DELETE` | `team:manage` | Create/update/delete team members. |
| `/api/admin/settings` | `POST` | `settings:manage` | Update `settings` key/value pairs. |
| `/api/admin/reseed` | `POST` | `content:manage` + `confirm: true` | Reseed database from `scripts/seed_data.json`. |

---

## 5. Production VPS & Database Operations

- **Target VPS Port & Process:** Port **`3009`** via PM2 (`ecosystem.config.cjs`, process name `kaptai`).
- **One-Command Deploy:** `npm run deploy` (`scripts/deploy-vps.sh`) pulls `main` safely, installs deps, runs `db:seed-admin`, builds Next.js, and restarts PM2 on port `3009`.
- **Nginx Reverse Proxy:** `deploy/nginx-kaptai.conf` proxies `kaptaiecovalley.com` to `http://127.0.0.1:3009`.
- **Database Alignment & Bootstrap:** `scripts/migrations/align_ecovalley.sql` and `lib/bootstrap-admin.ts` (`db:seed-admin` / `prebuild --if-configured`) upgrade legacy `ecovalley` tables non-destructively and sync Super Admin from `.env` (quote passwords containing `#` or `$`).
- **NPM Scripts:** `dev`, `prebuild`, `build`, `deploy`, `start`, `lint`, `typecheck`, `db:generate`, `db:migrate`, `db:push`, `db:seed`, `db:seed-admin`, `test`, `test:watch`.
