# Kaptai Eco Valley

Official full-stack web application for **Kaptai Eco Valley**, a 100% solar-powered lakeside eco-resort in Langadu, Rangamati, Bangladesh. Features a bilingual (Bangla / English) public showcase, live-estimate online booking requests, and an email/password + role-based (RBAC) admin CMS backed by MySQL/MariaDB.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, `force-dynamic` public + admin SSR) with React 19 & TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + Custom Design System (`app/styles/site.css`) + Lucide Icons
- **Database & ORM:** MySQL / MariaDB (`mysql2`) with [Drizzle ORM](https://orm.drizzle.team/)
- **Authentication & RBAC:** [NextAuth v5](https://authjs.dev/) (`next-auth@5.0.0-beta.25`) Credentials provider (`scrypt` salted password hashing, session token versioning, login rate-limiting) + preset roles (`super_admin`, `manager`, `editor`, `viewer`) & granular module permissions
- **Media Uploads:** [Cloudinary](https://cloudinary.com/) (optional; external URLs also supported)
- **Validation:** [Zod](https://zod.dev/) + HTML Sanitization (`lib/safe-html.ts`)
- **Testing:** `node:test`, [Vitest](https://vitest.dev/), & [Playwright](https://playwright.dev/)

---

## Features

### Public Site (`/` & `/stays/[slug]`)
- **Bilingual Support (`bn` / `en`):** Instant Bangla/English language switch persisted in cookie and `localStorage` (`lib/bilingual.tsx`, `lib/bilingual.server.ts`).
- **Dynamic CMS Sections (`app/page.tsx` & `app/stays/[slug]/page.tsx`):** Hero & slides, Stays & Stay Units, Package Posters, Experiences & Eco Strip, Meals, Gallery, Videos, Getting Here, Live-Estimate Booking Request Form (`POST /api/bookings` + WhatsApp URL builder), FAQ Accordion, Team, Documents, and Footer CTA/Contacts — all reading live from MySQL with automatic seed fallback (`lib/content.ts`, `scripts/seed_data.json`).
- **Health Check (`GET /api/health`):** Reports server and MySQL connectivity status (`{ ok, dbConfigured, dbReachable, timestamp }`).

### Admin Dashboard (`/admin`)
Protected by NextAuth v5 Credentials (`middleware.ts`, `auth.config.ts`, `auth.ts`) and granular RBAC (`lib/rbac.ts`, `lib/api-guard.ts`):
- **Login (`/admin/login`):** Email + password sign-in with brute-force rate limiting (`lib/login-rate-limit.ts`).
- **Overview (`/admin`):** Live booking/content metrics and role-aware module shortcuts.
- **Bookings (`/admin/bookings`):** Search/filter guest bookings, update status, record payment/discount/TRX ID/NID/address, and delete entries (`/api/admin/bookings`).
- **Content CMS (`/admin/content`):** Manage stays, stay units, package posters, experiences, meals, gallery items, FAQs, Hero/CTA sections, and database re-seeding (`/api/admin/*`).
- **Team (`/admin/team`):** Add, edit, reorder, and delete team members with optional Cloudinary upload (`/api/admin/team`, `/api/upload`).
- **Users & RBAC (`/admin/users`):** Super Admin user management — create/edit/deactivate/delete admin accounts, assign roles/custom module permissions, and reset passwords (`/api/admin/users/**`).
- **Account (`/admin/account`):** Self-service profile name, email, and password update (`/api/admin/account`).
- **Settings (`/admin/settings`):** Configure site name, phone, WhatsApp, email, address, domain, Google Maps link, and social channels (`/api/admin/settings`).

---

## Database Schema & Live `ecovalley` Migration

MySQL / MariaDB tables defined in `db/schema.ts`:
- `bookings`, `stays`, `stay_units`, `posters`, `meals`, `gallery`, `faqs`, `team_members`, `experiences`, `settings`
- `admin_users`, `admin_audit_logs`

For an existing phpMyAdmin `ecovalley` database (preserving all existing bookings and legacy columns), import the idempotent migration script before running `npm run db:seed`:
```bash
# Via phpMyAdmin Import tab or CLI:
mysql -u <user> -p ecovalley < scripts/migrations/align_ecovalley.sql
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | MySQL/MariaDB connection string (e.g. `mysql://user:pass@127.0.0.1:3306/ecovalley`) |
| `AUTH_SECRET` | Random secret signing NextAuth JWT sessions (`openssl rand -base64 32`) |
| `AUTH_URL` | Public origin URL in production (e.g. `https://kaptaiecovalley.com`) |
| `AUTH_TRUST_HOST` | Set to `true` behind Nginx / Cloudflare reverse proxies |
| `SUPER_ADMIN_EMAIL` | Initial Super Admin login email (used by `db:seed` & `db:seed-admin`) |
| `SUPER_ADMIN_PASSWORD` | Initial Super Admin password (min 8 chars; wrap in quotes `"..."` if it contains `#` or `$`) |
| `SUPER_ADMIN_NAME` | Initial Super Admin display name (optional) |
| `SUPER_ADMIN_SYNC_PASSWORD` | Set to `true` (or pass `--sync-password`) to overwrite existing Super Admin password on deploy |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for image uploads (optional) |
| `CLOUDINARY_API_KEY` | Cloudinary API key (optional) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (optional) |

---

## Available Scripts

```bash
# Development & Production
npm run dev          # Start Next.js development server
npm run build        # Build production bundle (auto-runs prebuild schema/admin sync when .env is set)
npm run deploy       # Pull main, install, sync Super Admin/schema, build, and restart PM2 on port 3009
npm run start        # Start production server (next start)

# Code Quality & Testing
npm run lint         # Run ESLint (next lint)
npm run typecheck    # Run TypeScript type checking (tsc --noEmit)
npm run test         # Run Vitest unit/integration tests

# Database (Drizzle ORM)
npm run db:generate  # Generate Drizzle SQL migrations
npm run db:migrate   # Run Drizzle migrations
npm run db:push      # Push schema directly to MySQL
npm run db:seed      # Initial seed of CMS tables + Super Admin (resets CMS tables)
npm run db:seed-admin # Safe deploy-time schema align + Super Admin sync (preserves all CMS/booking data)
```

---

## Production VPS Deployment (Port 3009 + PM2 + Nginx / aaPanel)

1. **Import Database Migration (phpMyAdmin / MySQL):**
   - Import `scripts/migrations/align_ecovalley.sql` into the `ecovalley` database (safe & idempotent — keeps all existing bookings; `db:seed-admin` also aligns `admin_users` columns automatically).
2. **Configure `.env` in `/www/wwwroot/kaptaiecovalley.com`:**
   - Set `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL=https://kaptaiecovalley.com`, `AUTH_TRUST_HOST=true`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` (quoted if it contains `#`), and `SUPER_ADMIN_NAME`.
3. **One-Command Deploy (or Manual Steps):**
   ```bash
   cd /www/wwwroot/kaptaiecovalley.com
   npm run deploy
   ```
   *(This pulls `main`, runs `npm install`, aligns `admin_users`/`bookings` columns and syncs the `.env` Super Admin without wiping CMS data, runs `npm run build`, and restarts PM2 `kaptai` on port `3009`. Note: `npm run build` also automatically runs `prebuild` schema/admin sync whenever `.env` DB & Super Admin variables are configured.)*
4. **Or Start/Restart PM2 Manually on Port `3009`:**
   ```bash
   pm2 flush kaptai 2>/dev/null || true
   pm2 delete kaptai 2>/dev/null || true
   pm2 start ecosystem.config.cjs
   pm2 save
   ```
5. **Nginx Reverse Proxy (`127.0.0.1:3009`):**
   - Reference config: `deploy/nginx-kaptai.conf` (already targets `http://127.0.0.1:3009`).
   - On **aaPanel**, update the site's Reverse Proxy target (`proxy_pass`) in aaPanel → Website → `kaptaiecovalley.com` → Reverse Proxy (or check `/www/server/panel/vhost/nginx/` with `grep -rn "300" /www/server/panel/vhost/nginx/*kaptai*`) to `http://127.0.0.1:3009` and reload Nginx (`nginx -t && systemctl reload nginx`).
6. **Verify Deployment:**
   ```bash
   curl -s http://127.0.0.1:3009/api/health
   curl -I -s https://kaptaiecovalley.com | head -n 8
   ```

---

## Architecture & AI Agent Documentation

- **Full Technical Map:** [`docs/PROJECT_ARCHITECTURE.md`](./docs/PROJECT_ARCHITECTURE.md) (complete file map, Frontend ↔ Backend ↔ DB connections, API reference, and schema guide)
- **Agent Instructions:** [`AGENTS.md`](./AGENTS.md) & [`CLAUDE.md`](./CLAUDE.md) (includes mandatory auto-sync rules so any AI agent keeps documentation updated after every change)
