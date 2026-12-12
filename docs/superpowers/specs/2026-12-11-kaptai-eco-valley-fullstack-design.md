# Kaptai Eco Valley — Full-Stack Redesign Design

**Date:** 2026-12-11
**Status:** Approved — ready for implementation
**Stack (chosen by owner):** Next.js full-stack (frontend + API + admin panel in one app), PostgreSQL, Drizzle ORM

---

## 1. Why (intent)

Today the site is static: `tools/build.py` generates HTML from `tools/data.py`, and settings live hard-coded in `assets/js/config.js`. Every price/photo/FAQ change needs a rebuild and re-upload, and bookings happen only by phone/WhatsApp/Google Form with no record anywhere.

Goal: a full-stack app where staff can manage **all content and bookings from an admin panel** (no code changes), guests can submit a **booking request online**, and the public site keeps its current look, Bengali/English toggle, and SEO (same URLs, sitemap, JSON-LD).

---

**Owner-approved answers (critical questions):**

| Question | Answer |
|---|---|
| **Admin users** | 3 accounts: `nasrul@kaptaiecovalley.com`, `info@kaptaiecovalley.com`, `manager@kaptaiecovalley.com` |
| **Photo migration** | 153 photos NOT yet uploaded to Cloudinary — scripted upload from current Pillow pipeline required |
| **Bengali numerals** | Store as Unicode text directly in DB (same columns with Bengali chars) |
| **WhatsApp integration** | Deep link format `https://wa.me/8801712345678?text=Booking%20confirmation:%20...` |
| **SEO schemas** | Current schemas in static site header — port exactly |
| **Hosting** | **Vercel confirmed** (free tier initially, upgrade later); no VPS needed |
| **Payment future-proofing** | Add `payment_status` (pending/paid/failed) and `transaction_id` (string nullable) to `bookings` table |
| **Static site cutover** | Keep on cPanel during build, point DNS to Vercel at cutover |
| **Admin panel UX** | Sidebar navigation (collapsible on mobile) |
| **Photo upload limits** | Max 5MB, JPG/PNG/WebP only |
| **Bilingual toggle** | Persist across page reloads via `localStorage` (current behavior) |
| **Booking notifications** | **WhatsApp-only** (no email notifications) |
| **CSS** | Port existing CSS (keep pixel parity, avoid redesign risk) |
| **Database indexing** | Build composite indexes for common queries (status+created_at, slug+is_published, type_id+sort_order) |

## 2. Goals / Non-goals

**Goals (v1)**
- Public site parity with the current design: home (hero, stays, packages, experience, gallery, reels/videos, reach, booking, FAQ, team, licenses), 12 stay detail pages, 404.
- Bilingual BN/EN preserved exactly as today (both languages rendered, CSS toggle, `kev-lang` localStorage, Bengali numerals).
- Admin panel behind login: manage stays, types, prices, photos, gallery, posters, experiences, meals, FAQs, team, licenses, videos, and site settings (the current `config.js` fields).
- Booking requests stored in DB; admin sees a bookings inbox with status workflow.
- Photo uploads from admin panel with automatic resizing (replaces the Pillow `_opt` pipeline).
- SEO preserved: `/`, `/stays/[slug]` (same 12 slugs), generated `sitemap.xml`, `robots.txt`, `LodgingBusiness` + `BreadcrumbList` JSON-LD, canonical domain `www.kaptaiecovalley.com`.

**Non-goals (v1)**
- Online payment gateway (bKash/SSLCommerz) — v1 keeps the manual 50% advance rule; the booking status flow leaves room to add payment later.
- Guest accounts/login.
- Live availability calendar / per-unit date blocking — bookings are requests reviewed manually by staff.
- Multi-property / multi-tenant.

## 3. Approaches considered

1. **Next.js full-stack — CHOSEN.** One codebase: public site + API route handlers + `/admin`. SSR/SSG+ISR for SEO. Stack: Next.js (App Router, TypeScript) + PostgreSQL (Neon serverless; Supabase Postgres is the alternative) + Drizzle ORM + Auth.js (credentials, admin users in DB) + Cloudinary for photos (transforms `w_900` / `w_2200` replace the old Pillow `-s`/`-l` variants). Deploy on Vercel (or VPS + Docker).
   - *Tradeoff accepted:* needs Node hosting — cannot stay on the old shared cPanel hosting.
2. **Static frontend + Supabase backend.** Cheap/fast hosting, but two apps to maintain and booking logic split across them. Rejected.
3. **Python FastAPI.** Reuses `build.py` experience, but auth/admin/uploads would all be hand-built. Rejected.

## 4. Architecture

```
Browser
 ├─ Public site pages (Next.js App Router, SSR + ISR; revalidate on admin save)
 ├─ /admin/*        (login-protected panel)
 └─ API route handlers (/api/*)
        ├── Drizzle ORM ──► PostgreSQL (Neon)
        ├── Cloudinary ───► photo storage + transforms
        └── Auth.js ──────► admin credential login
```

- **Language:** DB stores `*_bn` / `*_en` columns. Server renders both spans and the existing CSS toggle hides one — same as today, instant switch, no re-render. `kev-lang` persistence and the pre-paint inline script carry over.
- **Caching:** ISR with on-demand revalidation when an admin saves content.
- **Styling (builder's call):** port the existing `assets/css/style.css` design system (same class names/palette/fonts) into the Next.js app rather than rewriting with Tailwind — keeps pixel parity with the live site and avoids redesign risk. **Port is recommended; flag if a redesign is wanted instead.**

## 5. Data model (PostgreSQL via Drizzle)

Migrated from `tools/data.py` (content) + `assets/js/config.js` (settings):

| Table | Key fields |
|---|---|
| `admin_users` | id, email (unique), password_hash, name, created_at |
| `site_settings` (singleton) | phone_display, phone_intl, whatsapp, email, facebook_url, youtube_channel_url, booking_form_url (fallback), maps_url, open_hour, close_hour, open_label_bn/en, close_label_bn/en, hero_video_url, includes_bn/en (jsonb arrays), know_bn/en (jsonb arrays), wifi_note_bn/en |
| `stay_types` | slug (`tree`/`cottage`/`twin`/`premium`/`jumghor`/`tent`), name_bn/en, capacity_label_bn/en, per_person_price, extra_know_bn/en, sort_order |
| `stays` | slug, type_id FK, name_bn/en, capacity_override, has_attached_washroom, power_available (nullable bool), fan_note_bn/en, sort_order, is_published |
| `stay_prices` | type_id FK (nullable), stay_id FK (nullable, for tent overrides), guests_label_bn/en, guests_min, guests_max, price_bdt, is_highlighted, sort_order |
| `stay_photos` | stay_id FK, url, alt_bn/en, sort_order (first = cover), |
| `posters` | slug, title_bn/en, hint_bn/en, price_label, image_url, sort_order |
| `experiences` | slug, title_bn/en, desc_bn/en, image_url, sort_order |
| `meals` | name_bn/en, time_bn/en, items_bn/en, sort_order |
| `gallery_photos` | category (`lake`/`stays`/`activities`/`camping`/`journey`), url, caption_bn/en, sort_order |
| `faq_categories` | slug, name_bn/en, sort_order |
| `faqs` | category_id FK, anchor_id, question_bn/en, answer_bn/en (sanitized HTML), sort_order |
| `team_members` | name_bn/en, role_bn/en, photo_url, sort_order |
| `licenses` | title_bn/en, file_url, file_type (`image`/`pdf`), sort_order |
| `videos` | kind (`reel`/`video`), youtube_url, title_bn/en, sort_order |
| `bookings` | id, stay_id FK (nullable = general inquiry), guest_name, phone, email, check_in, check_out, guests_count, message, source (`web`/`whatsapp`), status (`pending`/`confirmed`/`cancelled`/`completed`), admin_notes, created_at, updated_at, payment_status (`pending`/`paid`/`failed`), transaction_id (string nullable) |

`bnum()` Bengali-numeral helper ported from `data.py` to a shared util. Seed script converts existing `data.py` content into DB rows; the 153 existing photos are uploaded to Cloudinary once and URLs stored.

## 6. API routes

**Public**
- `POST /api/bookings` — validate, basic rate-limit/honeypot, creates `pending` booking.
- Page data (stays, FAQs, gallery, settings) is fetched server-side from DB — no public GET API needed in v1.

**Admin (login required)**
- CRUD: `/api/admin/stays`, `/types`, `/prices`, `/faqs`, `/gallery`, `/posters`, `/experiences`, `/meals`, `/team`, `/licenses`, `/videos`, `/settings`
- `POST /api/admin/uploads` — image/PDF → Cloudinary, returns URL (+ transforms).
- Bookings: `GET /api/admin/bookings` (filter by status, search by phone/name), `PATCH` status/notes.

## 7. Admin panel

- `/admin/login`
- `/admin` — dashboard: booking counts by status, latest bookings.
- `/admin/bookings` — table + status filter + phone/name search; detail view; status change; "Reply on WhatsApp" deep link with prefilled message.
- `/admin/stays` — unit list; edit type, capacity, prices; photo manager (upload, reorder, set cover).
- `/admin/content` — FAQs (by category), meals, experiences, posters, gallery.
- `/admin/media` — team members, licenses (image/PDF), reels/videos (YouTube URL).
- `/admin/settings` — form mirroring today's `config.js` fields exactly.

## 8. Booking flow (v1)

Guest submits the booking form (on stay page / booking section) → `POST /api/bookings` → row with status `pending` → admin reviews → confirms by phone/WhatsApp ("Reply on WhatsApp" button) → status updated. Existing WhatsApp "Book now" buttons with prefilled messages stay as-is. 50% advance rule and check-in/out info shown as today. No payment collection in v1.

## 9. SEO & go-live

- URLs unchanged: `/`, `/stays/[slug]` (same 12 slugs), 404 page.
- `sitemap.xml` generated from published stays; `robots.txt` same as today; JSON-LD ported (`LodgingBusiness` on home, `BreadcrumbList` on stays).
- Deploy to Vercel, point `www.kaptaiecovalley.com` DNS to it at cutover. The static site stays live until the new app is verified — no downtime switch.
- Google Form link becomes a fallback only (setting `booking_form_url`).

**Carried-over pre-live questions** (defaults seeded from current `data.py`; admin panel lets staff fix without code):
- Premium Cottage: chat price ৳2,700/person vs poster ৳3,500 — confirm.
- Twin Cottage has no poster — currently uses Exclusive rates; confirm.
- Speedboat ৳750 — per person or per boat? Confirm.
- FAQ currently publishes bank/bKash account numbers publicly — **recommendation: remove account numbers from public FAQ in v1**, show them only in booking confirmation. Owner to confirm.

## 10. Build roadmap

1. **Scaffold** Next.js + TypeScript app; port existing CSS design system + fonts + language toggle.
2. **Database**: Drizzle schema + migrations; seed from `data.py`; upload photos to Cloudinary.
3. **Public site**: home sections + stay detail pages reading DB; preserve SEO (sitemap/robots/JSON-LD); lightbox, FAQ search, filters ported from `main.js`.
4. **Admin**: Auth.js login; CRUD panels; photo upload/reorder; settings form.
5. **Bookings**: public form + API; admin inbox with status workflow + WhatsApp reply.
6. **Verify & launch**: Playwright browser QA (BN/EN, mobile, booking flow, console errors), deploy to Vercel, DNS cutover, go-live checklist (language, phone/WhatsApp, prices, FAQ, photos).

## 11. Risks / constraints

- **Hosting change required:** Node hosting (Vercel free/pro or VPS). Neon free tier likely sufficient; Cloudinary free tier covers current photo volume, monitor usage.
- **Photo migration:** 153 images to upload — scripted, one-time.
- **No SEO breakage:** cutover only after parity QA; static site remains live during the build.
- **Admin security:** bcrypt-hashed passwords, login required for all `/admin` + `/api/admin/*`, no public signup.
- `.remember/` session junk in the current folder is excluded from the new project.
