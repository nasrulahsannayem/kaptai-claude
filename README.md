# Kaptai Eco Valley

Official web application for **Kaptai Eco Valley**, a lakeside eco-resort in Kaptai, Bangladesh. Features a bilingual (English / Bangla) public showcase, online booking requests, and an authenticated admin dashboard for managing stays, bookings, content, team members, and site settings.

---

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) with React 19 & TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) & Lucide Icons (`lucide-react`)
- **Database & ORM:** MySQL (`mysql2`) with [Drizzle ORM](https://orm.drizzle.team/) (`drizzle-kit` for migrations & schema push)
- **Authentication:** [NextAuth v5](https://authjs.dev/) (`next-auth@5.0.0-beta.25`) with JWT sessions & middleware route protection
- **Media Uploads:** [Cloudinary](https://cloudinary.com/)
- **Validation:** [Zod](https://zod.dev/)
- **Testing:** [Vitest](https://vitest.dev/) (unit/integration) & [Playwright](https://playwright.dev/) + `@axe-core/playwright` (E2E & accessibility)

---

## Features

### Public Site (`/`)
- **Bilingual Support (EN / BN):** Language toggle persisted across sections (`lib/bilingual.tsx`, `lib/bilingual.server.ts`).
- **Landing Sections (`components/sections/`):**
  - `Hero` & `EcoStrip`
  - `Stays` & dedicated stay detail pages (`/stays/[slug]`)
  - `Packages` (package posters)
  - `Experience` (activities)
  - `Meals` (dining options)
  - `Gallery` & `Videos` (with `Lightbox` viewer)
  - `GettingHere` (route cards)
  - `Team` & `Documents` (licenses/documents)
  - `FAQ` (accordion)
  - `Booking` (online booking request form submitting to `/api/bookings`)
- **Fallback Content:** When `DATABASE_URL` is not configured, public pages gracefully fall back to `scripts/seed_data.json`.

### Admin Dashboard (`/admin`)
Protected by NextAuth v5 (`middleware.ts`, `auth.config.ts`, `auth.ts`) with an admin email whitelist:
- **Overview (`/admin`):** Dashboard summary.
- **Bookings (`/admin/bookings`):** View and manage guest booking requests and statuses (`/api/admin/bookings`).
- **Content (`/admin/content`):** Manage stays, meals, gallery items, and FAQs (`/api/admin/stays`, `/api/admin/meals`, `/api/admin/gallery`, `/api/admin/faqs`, `/api/admin/reseed`).
- **Team (`/admin/team`):** Manage team members (`/api/admin/team`).
- **Settings (`/admin/settings`):** Configure site-wide settings (`/api/admin/settings`).
- **Media Upload (`/api/upload`):** Cloudinary-backed image uploads.

---

## Database Schema (`db/schema.ts`)

MySQL tables managed via Drizzle ORM:
- `settings` — Site configuration key/value pairs
- `stays` & `stay_units` — Accommodation types and individual units
- `posters` — Package posters
- `meals` — Meal plans and dining items
- `gallery` — Categorized resort photos
- `faqs` — Bilingual frequently asked questions
- `team_members` — Management & team profiles
- `experiences` — Resort activities
- `bookings` — Guest booking requests
- `admin_users` — Admin user accounts

---

## Environment Variables

Copy `.env.example` to `.env` and configure the following variables:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | MySQL connection string (required for `db:migrate`, `db:push`, `db:seed`, and live DB persistence) |
| `AUTH_SECRET` | Secret used to sign NextAuth JWT sessions (e.g. `openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Google OAuth Client ID (if using Google OAuth) |
| `AUTH_GOOGLE_SECRET` | Google OAuth Client Secret (if using Google OAuth) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for admin image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

---

## Available Scripts

```bash
# Development
npm run dev          # Start Next.js development server
npm run build        # Build production bundle
npm run start        # Start production server

# Code Quality & Testing
npm run lint         # Run ESLint (next lint)
npm run typecheck    # Run TypeScript type checking (tsc --noEmit)
npm run test         # Run Vitest unit/integration tests
npm run test:watch   # Run Vitest in watch mode

# Database (Drizzle ORM)
npm run db:generate  # Generate Drizzle SQL migrations
npm run db:migrate   # Run Drizzle migrations
npm run db:push      # Push schema directly to the database
npm run db:seed      # Seed database via tsx scripts/seed.ts
```

---

## Project Structure

```text
├── app/
│   ├── admin/           # Admin dashboard pages (bookings, content, settings, team, login)
│   ├── api/             # Route handlers (auth, bookings, config, team, upload, admin/*)
│   ├── stays/[slug]/    # Dynamic stay detail pages
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Public home page
├── components/
│   ├── admin/           # Admin UI components
│   ├── sections/        # Public landing page sections
│   └── ui/              # Reusable UI components (Navbar, Footer, Cards, Forms, Lightbox)
├── db/
│   ├── index.ts         # Drizzle + MySQL connection
│   └── schema.ts        # MySQL table definitions
├── lib/                 # Helpers (admin auth, bilingual utils, booking logic, settings)
├── scripts/             # Database seeding scripts
├── tests/               # Vitest & Playwright tests
├── auth.ts              # NextAuth configuration
├── auth.config.ts       # Edge-safe NextAuth config for middleware
├── drizzle.config.ts    # Drizzle Kit configuration
└── middleware.ts        # Route protection for /admin
```
