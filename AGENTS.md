# AGENTS.md — Kaptai Eco Valley Site

Bilingual (`bn` / `en`) resort & eco-tourism web application for **Kaptai Eco Valley**, built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, **Drizzle ORM + MySQL (`mysql2`)**, **NextAuth v5**, and **Cloudinary**.

---

## 1. Pages & Routes

### Public Pages
| Route | File | Rendering | Notes |
|---|---|---|---|
| `/` | `app/page.tsx` | Dynamic (Server Component) | Reads `kev-lang` cookie via `getLocale()` (`lib/bilingual.server.ts`) and fetches all section data via `getPageContent()` (`lib/db-content.ts`). Renders Navbar, Hero, Stays, Packages, Experience, Meals, Gallery, Videos, GettingHere, Booking, FAQ, Team, Documents, and Footer. |
| `/stays/[slug]` | `app/stays/[slug]/page.tsx` | SSG (`generateStaticParams`) + Dynamic cookie read | Pre-generates static params for every slug in `TYPES` (`lib/content.ts`). Reads `getLocale()` and renders `StayDetailClient.tsx` with stay type details, units, and lightbox images. |

### Admin Pages
All `/admin/*` routes (except `/admin/login`) are protected by `middleware.ts` and `auth.config.ts`.

| Route | File | Rendering | Purpose |
|---|---|---|---|
| `/admin/login` | `app/admin/login/page.tsx` | Client / Auth | Google OAuth sign-in page for whitelisted admins. |
| `/admin` | `app/admin/page.tsx` | Dynamic (Admin) | Admin dashboard overview. |
| `/admin/bookings` | `app/admin/bookings/page.tsx` | Dynamic (Admin) | View and manage guest booking requests (update status). |
| `/admin/content` | `app/admin/content/page.tsx` | Dynamic (Admin) | Manage stays, meals, gallery, FAQs, and reseed content. |
| `/admin/team` | `app/admin/team/page.tsx` | Dynamic (Admin) | Manage team members (add, edit, reorder, delete, upload photos). |
| `/admin/settings` | `app/admin/settings/page.tsx` | Dynamic (Admin) | Manage site settings and configuration. |

---

## 2. Admin Panel & Auth

- **NextAuth v5 (`next-auth@5.0.0-beta.25`)**:
  - `auth.config.ts`: Edge-safe config (`trustHost: true`, `session: { strategy: 'jwt' }`, `pages: { signIn: '/admin/login' }`). Implements `jwt`, `session`, and `authorized` callbacks.
  - `auth.ts`: Node-runtime config extending `authConfig` with `GoogleProvider` (`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`) and a `signIn` callback that rejects any email not in `ADMIN_EMAILS`.
  - `lib/admin.ts`: Single source of truth for `ADMIN_EMAILS` (`nasrulpust@gmail.com`, `kaptaiecovalley@gmail.com`, `mushfiqurrahman2929@gmail.com`) and `isAdminEmail()`.
- **Route Protection**:
  - `middleware.ts`: Runs `NextAuth(authConfig).auth` on `/admin/:path*`, `/api/admin/:path*`, and `/api/bookings/:path*`.
  - `lib/api-guard.ts`: `requireAdmin()` re-verifies the server-side session via `auth()` and `isAdminEmail()`, returning `401` (unauthenticated) or `403` (not whitelisted).

---

## 3. Features & How They Work

### Bilingual System (`bn` / `en`)
- **Server (`lib/bilingual.server.ts`)**: `getLocale()` reads the `kev-lang` cookie (defaults to `'en'`); `setLocale()` writes it.
- **Client (`lib/bilingual.tsx`)**: `useLang()` hook manages locale state, syncs `document.documentElement.lang`, `localStorage`, and the `kev-lang` cookie. Bilingual strings use the `Bi` interface (`{ bn: string; en: string }`) and `bi(bn, en)` helper.

### DB-Content Layer with Seed Fallback (`lib/db-content.ts`)
- `getPageContent()` and section-specific getters (`getSettings()`, `getHeroSlides()`, etc.) query MySQL via Drizzle ORM (`REVALIDATE_TIME = 3600`).
- If a DB query fails or returns empty, each getter falls back to static seed data in `lib/content.ts` (and `scripts/seed_data.json` for seeding).

### Booking Flow
- Public `BookingSection` (`components/sections/Booking.tsx`) submits to `POST /api/bookings`.
- `app/api/bookings/route.ts` validates input with `validateBooking()` (`lib/booking.ts`), inserts into the `bookings` table (`status: 'pending'`), and triggers `notifyBookingAdmin()` (`lib/booking-notify.ts`).
- Admins update booking statuses via `PUT /api/admin/bookings`.

### Cloudinary Image Upload
- `POST /api/upload` (`app/api/upload/route.ts`) is protected by `requireAdmin()`.
- Accepts `multipart/form-data` with a `file` field and streams it to Cloudinary (`folder: 'kaptai-eco-valley'`) using `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.

### Public Sections (`components/sections/`)
- `Hero`, `Stays`, `Packages`, `Experience`, `Meals`, `Gallery`, `Videos`, `GettingHere`, `Booking`, `FAQ`, `Team`, `Documents`.

---

## 4. API Routes (`app/api/*`)

| Route | Methods | Auth | Purpose |
|---|---|---|---|
| `/api/auth/[...nextauth]` | `GET`, `POST` | Public (NextAuth) | NextAuth v5 OAuth & session handlers. |
| `/api/bookings` | `POST` | Public | Submit a new booking request (validated & saved to DB). |
| `/api/config` | `GET` | Public | Read public site configuration. |
| `/api/config` | `POST` | `requireAdmin()` | Update site configuration. |
| `/api/team` | `GET` | Public | List team members. |
| `/api/team` | `POST` | `requireAdmin()` | Create/update team member. |
| `/api/upload` | `POST` | `requireAdmin()` | Upload image to Cloudinary (`kaptai-eco-valley` folder). |
| `/api/admin/bookings` | `PUT` | `requireAdmin()` | Update booking status. |
| `/api/admin/stays` | `GET`, `POST`, `PUT`, `DELETE` | `requireAdmin()` | CRUD for stays/cottages. |
| `/api/admin/meals` | `GET`, `POST` | `requireAdmin()` | List and update meals. |
| `/api/admin/gallery` | `GET`, `POST`, `PUT`, `DELETE` | `requireAdmin()` | CRUD for gallery items. |
| `/api/admin/faqs` | `GET`, `POST`, `PUT`, `DELETE` | `requireAdmin()` | CRUD for FAQs. |
| `/api/admin/team` | `POST`, `DELETE` | `requireAdmin()` | Create/update/delete team members. |
| `/api/admin/settings` | `POST` | `requireAdmin()` | Update admin/site settings. |
| `/api/admin/reseed` | `POST` | `requireAdmin()` | Reseed database from seed data (`lib/reseed.ts`). |

---

## 5. Database & Scripts

### Drizzle ORM + MySQL
- **Connection (`db/index.ts`)**: `mysql2/promise` pool using `DATABASE_URL` (`connectionLimit: 5`), wrapped with `drizzle(pool, { schema, mode: 'default' })`.
- **Schema (`db/schema.ts`)**: `settings`, `stays`, `stayUnits`, `posters`, `meals`, `gallery`, `faqs`, `teamMembers`, `experiences`, `bookings`.
- **Seeding**: `scripts/seed.ts` and `scripts/seed_data.json` populate the database.

### NPM Scripts (`package.json`)
- `npm run dev` — Start Next.js dev server (`next dev`)
- `npm run build` — Production build (`next build`)
- `npm run start` — Start production server (`next start`)
- `npm run lint` — Run ESLint (`next lint`)
- `npm run typecheck` — Run TypeScript type check (`tsc --noEmit`)
- `npm run db:generate` — Generate Drizzle migrations (`drizzle-kit generate`)
- `npm run db:migrate` — Run Drizzle migrations (`drizzle-kit migrate`)
- `npm run db:push` — Push schema directly to MySQL (`drizzle-kit push`)
- `npm run db:seed` — Seed database (`tsx scripts/seed.ts`)
- `npm run test` — Run Vitest unit/integration tests (`vitest run`)
- `npm run test:watch` — Run Vitest in watch mode (`vitest`)
