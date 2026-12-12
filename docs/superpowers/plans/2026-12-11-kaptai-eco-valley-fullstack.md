# Kaptai Eco Valley — Full-Stack Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current static-site generator with a dynamic Next.js full-stack app featuring an admin panel for content/booking management while preserving 100% SEO and UI parity.

**Architecture:** Next.js App Router with Server Components for public pages (ISR/SSG) and a password-protected `/admin` dashboard. Drizzle ORM connects to a Neon PostgreSQL database. Auth.js handles admin authentication. Cloudinary manages photo storage and transformations.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS (for new admin UI), Ported CSS (for public UI), Drizzle ORM, PostgreSQL (Neon), Auth.js v5, Cloudinary.

**Spec:** [2026-12-11-kaptai-eco-valley-fullstack-design.md](../../specs/2026-12-11-kaptai-eco-valley-fullstack-design.md)

## Global Constraints

- **SEO Parity:** URLs must remain `/` and `/stays/[slug]`. Canonical tags, OG meta, and JSON-LD (`LodgingBusiness`, `BreadcrumbList`) must be ported exactly from `tools/build.py`.
- **Bilingual Support:** DB columns must use `*_bn` and `*_en`. UI must use the existing `<span class="bn">`/`<span class="en">` pattern with `localStorage` persistence (`kev-lang`).
- **Admin Security:** Only 3 hardcoded emails allowed: `nasrul@kaptaiecovalley.com`, `info@kaptaiecovalley.com`, `manager@kaptaiecovalley.com`. No public registration.
- **Photo Migration:** 153 existing photos must be scripted into Cloudinary; Pillow-style resizing replaced by Cloudinary URL transforms (e.g., `w_900`).
- **Payment Future-Proofing:** `bookings` table must include `payment_status` and `transaction_id` from the start.

## Review Focus

- **Bilingual Toggle Persistence:** Confirm `localStorage` correctly sets `document.documentElement.lang` on initial load to prevent hydration flashes (Task 1).
- **SEO Metadata Integrity:** Verify stay-page meta tags and JSON-LD match `build.py` exactly for all 12 units (Task 5).
- **Admin Photo Reordering:** Verify that changing photo order in the admin updates the `sort_order` and the public "cover" photo (Task 7).
- **Booking Rate Limiting:** Verify that the public `POST /api/bookings` has basic honeypot and rate-limiting to prevent spam (Task 8).
- **Slug Collision Safety:** Verify that the admin prevents creating stays with duplicate slugs or slugs that conflict with static routes (Task 6).

---

## File Structure Map

### Public Site (App Router)
- `app/layout.tsx`: Root layout with ported fonts and pre-paint lang script.
- `app/page.tsx`: Home page with all sections (Hero, Stays, etc.).
- `app/stays/[slug]/page.tsx`: Dynamic stay detail pages.
- `app/sitemap.ts`: Dynamic sitemap generation (replaces `sitemap.xml`).
- `app/robots.ts`: Dynamic robots.txt generation (replaces `robots.txt`).
- `app/404.tsx`: Ported 404 page.

### Admin Panel
- `app/admin/layout.tsx`: Admin dashboard layout with sidebar.
- `app/admin/login/page.tsx`: Auth.js login page.
- `app/admin/bookings/page.tsx`: Booking inbox.
- `app/admin/stays/page.tsx`: Stay/Type/Price management.
- `app/admin/content/page.tsx`: FAQs, Experience, Meals, Posters.
- `app/admin/settings/page.tsx`: Global site settings CRUD.

### Core & Data
- `db/schema.ts`: Drizzle schema with 16 tables.
- `db/index.ts`: Neon/Postgres client.
- `lib/auth.ts`: Auth.js configuration.
- `lib/cloudinary.ts`: Cloudinary client and transform helpers.
- `lib/utils/bnum.ts`: Ported `bnum()` and `money()` Bengali numeral helpers.
- `assets/css/style.css`: Existing design system (imported into root layout).

---

## Implementation Tasks

### Task 1: Scaffolding & Design System Port

**Files:**
- Create: `app/layout.tsx`, `app/globals.css`
- Modify: `package.json`
- Test: `tests/ui-parity.test.ts`

**Interfaces:**
- Produces: `RootLayout` component, global CSS setup.

- [ ] **Step 1: Initialize Next.js app with TypeScript and Tailwind (for admin)**
- [ ] **Step 2: Port existing `assets/css/style.css` to `app/styles/site.css`**
- [ ] **Step 3: Implement `RootLayout` with Google Fonts and Pre-paint Script**
  - Use fonts: Fraunces, Hind Siliguri, Plus Jakarta Sans, Tiro Bangla.
  - Script must check `localStorage.getItem('kev-lang')` and set `document.documentElement.lang`.
- [ ] **Step 4: Verify font loading and language toggle persistence**
- [ ] **Step 5: Commit**

### Task 2: Database Schema & Drizzle Setup

**Files:**
- Create: `db/schema.ts`, `db/index.ts`, `drizzle.config.ts`
- Test: `tests/db-schema.test.ts`

**Interfaces:**
- Produces: `db` client, `adminUsers`, `stays`, `bookings`, etc. schemas.

- [ ] **Step 1: Define 16 tables in `db/schema.ts`**
  - Include `payment_status` and `transaction_id` in `bookings`.
  - Use `jsonb` for array fields like `includes` and `know`.
- [ ] **Step 2: Setup Drizzle config for Neon Postgres**
- [ ] **Step 3: Run migration to create tables**
- [ ] **Step 4: Commit**

### Task 3: Data Migration & Photo Upload Script

**Files:**
- Create: `scripts/migrate-data.ts`, `scripts/upload-photos.ts`
- Test: `tests/migration.test.ts`

**Interfaces:**
- Consumes: `tools/data.py`, existing local images.
- Produces: Seeded database, Cloudinary-hosted images.

- [ ] **Step 1: Implement Cloudinary upload script for 153 photos**
  - Map local paths to Cloudinary folder `kaptai-eco-valley/`.
- [ ] **Step 2: Implement data migration script parsing `data.py`**
  - Convert `TYPES`, `UNITS`, `FAQ`, etc. to DB rows.
- [ ] **Step 3: Run migration and verify row counts**
- [ ] **Step 4: Commit**

### Task 4: Public Home Page Parity

**Files:**
- Create: `app/page.tsx`, `components/sections/*.tsx`
- Test: `tests/home-parity.test.ts`

**Interfaces:**
- Consumes: `db` tables.
- Produces: Public home page with all 12 sections.

- [ ] **Step 1: Implement Hero and Stays sections using DB data**
- [ ] **Step 2: Port Lightbox and FAQ search logic from `main.js` to React components**
- [ ] **Step 3: Implement `LodgingBusiness` JSON-LD exactly as in `build.py:842`**
- [ ] **Step 4: Verify section order and UI parity with live site**
- [ ] **Step 5: Commit**

### Task 5: Public Stay Detail Pages & SEO

**Files:**
- Create: `app/stays/[slug]/page.tsx`
- Test: `tests/seo.test.ts`

**Interfaces:**
- Consumes: `stays`, `stay_prices`, `stay_photos`.
- Produces: Dynamic stay pages with correct SEO meta.

- [ ] **Step 1: Implement `generateMetadata` for exact OG/Meta/Title parity**
  - Use `build.py:533-541` as reference.
- [ ] **Step 2: Implement `BreadcrumbList` JSON-LD**
- [ ] **Step 3: Render stay details, capacity, prices, and photo gallery**
- [ ] **Step 4: Verify canonical URLs and meta tags**
- [ ] **Step 5: Commit**

### Task 6: Admin Authentication & Dashboard

**Files:**
- Create: `lib/auth.ts`, `app/admin/login/page.tsx`, `app/admin/page.tsx`
- Test: `tests/admin-auth.test.ts`

**Interfaces:**
- Produces: Admin login flow, protected routes.

- [ ] **Step 1: Setup Auth.js with Credentials provider**
  - Restrict to the 3 approved emails.
- [ ] **Step 2: Create login page and dashboard with basic stats**
- [ ] **Step 3: Verify protected route redirection**
- [ ] **Step 4: Commit**

### Task 7: Admin Content Management (CRUD)

**Files:**
- Create: `app/admin/stays/[id]/page.tsx`, `app/admin/content/page.tsx`, `app/admin/media/page.tsx`, `app/admin/settings/page.tsx`, `app/api/admin/uploads/route.ts`
- Test: `tests/admin-crud.test.ts`

**Interfaces:**
- Produces: Admin forms for Stays, FAQs, Meals, Posters, Team, Licenses, Videos, and Site Settings.

- [ ] **Step 1: Implement Cloudinary upload route with 5MB limit**
- [ ] **Step 2: Implement Stay editor with photo reordering (DndKit or similar)**
- [ ] **Step 3: Implement Content CRUD (FAQs by category, Meals, Experiences, Posters)**
- [ ] **Step 4: Implement Media & Team CRUD (Team members, Licenses, Reels/Videos)**
- [ ] **Step 5: Implement Site Settings CRUD (Phone, WhatsApp, Hero Video, etc.)**
- [ ] **Step 6: Verify that "Save" triggers `revalidatePath('/')`**
- [ ] **Step 7: Commit**

### Task 8: Booking System (Public & Admin)

**Files:**
- Create: `app/api/bookings/route.ts`, `app/admin/bookings/page.tsx`
- Test: `tests/bookings.test.ts`

**Interfaces:**
- Produces: Public booking API, Admin booking inbox.

- [ ] **Step 1: Implement `POST /api/bookings` with validation and honeypot**
- [ ] **Step 2: Implement Admin booking table with status filters**
- [ ] **Step 3: Implement "Reply on WhatsApp" deep link helper**
- [ ] **Step 4: Verify booking status transitions (Pending -> Confirmed)**
- [ ] **Step 5: Commit**

### Task 9: Final SEO & Sitemap Parity

**Files:**
- Create: `app/sitemap.ts`, `app/robots.ts`
- Test: `tests/final-seo.test.ts`

**Interfaces:**
- Produces: Dynamic sitemap.xml and robots.txt.

- [ ] **Step 1: Implement `sitemap.ts` matching `build.py:895-903` logic**
- [ ] **Step 2: Implement `robots.ts` matching `build.py:906-909`**
- [ ] **Step 3: Verify sitemap URLs match live site exactly**
- [ ] **Step 4: Commit**
