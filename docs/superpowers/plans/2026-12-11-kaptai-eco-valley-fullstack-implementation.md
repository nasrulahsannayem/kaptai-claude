# Kaptai Eco Valley Full-Stack Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js 19 full-stack application (public site + admin panel + API) with PostgreSQL/Drizzle ORM that replaces the static site generation, enabling staff to manage all content and bookings via admin panel while preserving exact design parity, bilingual toggle, SEO, and booking flow.

**Architecture:** Single Next.js app with App Router, server-side rendering for public pages with ISR revalidation, admin panel protected by Auth.js, Drizzle ORM with Neon PostgreSQL, Cloudinary for photo storage/transforms. Server components for data fetching, client components for interactivity. Port existing CSS design system pixel-for-pixel.

**Tech Stack:** Next.js 19 (App Router, TypeScript), PostgreSQL (Neon serverless), Drizzle ORM, Auth.js (credentials), Cloudinary, Vercel (free tier), Node.js 20+, React 19, Tailwind CSS (optional for utilities only)

**Spec:** docs/superpowers/specs/2026-12-11-kaptai-eco-valley-fullstack-design.md

## Global Constraints

- **Version floors:** Node >= 20, Next.js >= 19, TypeScript >= 5.4
- **Hosting:** Vercel (free tier initially, upgrade later) — no VPS needed
- **Database:** PostgreSQL (Neon free tier sufficient), Drizzle ORM
- **Auth:** Auth.js with credential provider only (no social logins), admin users stored in DB
- **Photos:** Cloudinary with transforms `w_900` (web) / `w_2200` (gallery lightbox), max 5MB, JPG/PNG/WebP only
- **Styling:** Port existing `assets/css/style.css` design system exactly — keep pixel parity, same class names, same fonts, same language toggle behavior
- **Bilingual:** DB stores `*_bn` / `*_en` columns; server renders both spans; CSS toggle + `localStorage` persistence
- **SEO:** Same URLs (`/`, `/stays/[slug]`), generated `sitemap.xml`, `robots.txt`, `LodgingBusiness` + `BreadcrumbList` JSON-LD, canonical domain `www.kaptaiecovalley.com`
- **Booking flow v1:** Request-only (no payment), 50% advance rule, WhatsApp deep link confirmation, admin status workflow
- **Admin UX:** Sidebar navigation (collapsible on mobile), CRUD panels for all content types
- **Payment future-proofing:** `payment_status` (pending/paid/failed) and `transaction_id` (string nullable) in `bookings` table
- **Static site cutover:** Keep on cPanel during build, point DNS to Vercel at cutover
- **Notifications:** WhatsApp-only (no email notifications)

## Review Focus

1. **SEO parity** — does the generated sitemap/robots/JSON-LD match the static site exactly? (covers spec sections 9, 15)
2. **Bilingual toggle** — does `kev-lang` persist across reloads and show Bengali numerals correctly? (covers spec sections 1, 41, 72)
3. **Photo migration** — does the seed script upload all 153 existing photos to Cloudinary and store URLs? (covers spec sections 77, 98)
4. **Admin security** — are all `/admin` routes and `/api/admin/*` endpoints protected by Auth.js login middleware? (covers spec section 152)
5. **Booking status workflow** — does admin inbox filter/search work and status updates persist? (covers spec sections 12, 43, 109, 115, 123)

---

### Task 1: Scaffold Next.js app + port CSS design system

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.js`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `components/layout/AdminLayout.tsx`
- Create: `components/layout/PublicLayout.tsx`
- Create: `lib/tsconfig.json` (path aliases)
- Modify: `assets/css/style.css` → copy to `app/globals.css` with path adjustments

**Interfaces:**
- Consumes: Existing `assets/css/style.css` (design tokens, layout, components)
- Produces: Working Next.js dev server at localhost:3000 with home page loading, CSS design system ported

- [ ] **Step 1: Initialize Next.js 19 project with TypeScript**

```bash
npx create-next-app@latest . --typescript --eslint --app --src-dir --import-alias "@/*" --tailwind
```

- [ ] **Step 2: Remove Tailwind dependencies (not needed)** — keep only `@next/font` and remove `tailwind.config.js`, `postcss.config.js`, `@tailwindcss/base`, `@tailwindcss/components`, `@tailwindcss/utilities`

- [ ] **Step 3: Copy existing CSS design system**

```bash
cp assets/css/style.css app/globals.css
# Adjust font paths if needed (public/fonts/)
```

- [ ] **Step 4: Configure public folder structure**

```bash
mkdir -p public/fonts public/images
# Copy any existing fonts/images from assets/ if needed
```

- [ ] **Step 5: Create public layout components**

```tsx
// app/layout.tsx
import './globals.css';
import { Inter } from '@next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="inter">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Create public home page stub**

```tsx
// app/page.tsx
export default function Home() {
  return <main>Home page — will be DB-driven</main>;
}
```

- [ ] **Step 7: Verify dev server starts and CSS loads**

Run: `npm run dev`
Expected: Next.js dev server on http://localhost:3000 with design system loaded (visually matches static site)

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: scaffold Next.js app + port CSS design system"
```

---

### Task 2: Database schema + Drizzle ORM + migrations

**Files:**
- Create: `drizzle.config.ts`
- Create: `db/schema.ts` (all 16 tables)
- Create: `db/client.ts` (Drizzle client)
- Create: `drizzle/migrations/0001_init.sql`
- Create: `scripts/seed.ts` (seed from data.py + photo upload)
- Create: `scripts/upload-photos.ts` (Cloudinary upload script)

**Interfaces:**
- Consumes: `tools/data.py` (content), `assets/js/config.js` (settings), 153 local photos
- Produces: `npm run db:generate`, `npm run db:push`, `npm run db:seed` working

- [ ] **Step 1: Install Drizzle + PostgreSQL deps**

```bash
npm i drizzle-orm @neondatabase/serverless
npm i -D drizzle-kit pg
```

- [ ] **Step 2: Configure Drizzle**

```ts
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './db/schema.ts',
  out: './drizzle/migrations',
  driver: 'pg',
  dbCredentials: {
    connectionString: process.env.DATABASE_URL!,
  },
});
```

- [ ] **Step 3: Define 16-table schema from spec section 5**

```ts
// db/schema.ts
import { pgTable, serial, text, varchar, boolean, integer, timestamp, pgEnum, jsonb, real, pg } from 'drizzle-orm/pg-core';

export const admin_users = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  password_hash: text('password_hash').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// ... (all 15 other tables from spec section 5)
```

- [ ] **Step 4: Create Drizzle client**

```ts
// db/client.ts
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import { neon } from '@neondatabase/serverless';

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const client = neon(process.env.DATABASE_URL);
export const db = drizzle(client);
```

- [ ] **Step 5: Generate and push initial migration**

```bash
npx drizzle-kit generate:pg
npx drizzle-kit push:pg
```

- [ ] **Step 6: Create seed script to import data.py + config.js**

```ts
// scripts/seed.ts
import { db } from '../db/client';
import { admin_users, stay_types, stays, /* ... all tables ... */ } from '../db/schema';
import * as data from '../../tools/data.py'; // parse/convert

await db.insert(admin_users).values([
  { email: 'nasrul@kaptaiecovalley.com', password_hash: await bcrypt.hash('...', 10), name: 'Nasrul' },
  // ... other 2 accounts
]);

// ... seed all content from data.py
```

- [ ] **Step 7: Create Cloudinary photo upload script**

```ts
// scripts/upload-photos.ts
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload 153 photos from assets/photos/ or tools/build.py pipeline
```

- [ ] **Step 8: Run seed + photo upload**

```bash
node scripts/seed.ts
node scripts/upload-photos.ts
```

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "feat: database schema + Drizzle ORM + seed + photo migration"
```

---

### Task 3: Auth.js + admin auth middleware + admin layout

**Files:**
- Create: `app/api/auth/[...nextauth]/route.ts`
- Create: `lib/auth.ts`
- Create: `app/admin/page.tsx`
- Create: `app/admin/login/page.tsx`
- Create: `app/admin/layout.tsx`
- Create: `middleware.ts`

**Interfaces:**
- Consumes: `admin_users` table (email/password_hash)
- Produces: `/admin/login` works, `/admin/*` protected, `GET /api/admin/me` returns user

- [ ] **Step 1: Install Auth.js**

```bash
npm i next-auth@beta
```

- [ ] **Step 2: Configure Auth.js with credentials provider**

```ts
// app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { db } from '@/db/client';
import { admin_users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await db.select().from(admin_users).where(eq(admin_users.email, credentials.email)).get();
        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!valid) return null;
        return { id: user.id.toString(), email: user.email, name: user.name };
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
  callbacks: {
    session: ({ session, token }) => {
      if (token) session.user.id = token.sub;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

- [ ] **Step 3: Create admin layout (sidebar + protected)**

```tsx
// app/admin/layout.tsx
import type { Metadata } from 'next';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kaptai Eco Valley Admin',
  description: 'Admin panel for Kaptai Eco Valley',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4">Admin Sidebar</div>
        <nav className="flex-1 overflow-y-auto"></nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
```

- [ ] **Step 4: Create login page**

```tsx
// app/admin/login/page.tsx
import { signIn } from 'next-auth/react';

export default function Login() {
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    await signIn('credentials', {
      email: data.get('email'),
      password: data.get('password'),
      redirect: false,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6">
      <input name="email" type="email" required className="w-full p-2 mb-4 border" />
      <input name="password" type="password" required className="w-full p-2 mb-4 border" />
      <button type="submit" className="w-full p-2 bg-blue-600 text-white">Login</button>
    </form>
  );
}
```

- [ ] **Step 5: Create middleware to protect /admin/* and /api/admin/*

```ts
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const url = request.nextUrl;

  if (url.pathname.startsWith('/admin') && !token) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
```

- [ ] **Step 6: Test login flow**

Run: `npm run dev`
Expected: Visit `/admin/login` → login with seeded credentials → access `/admin` dashboard

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: Auth.js + admin auth middleware + admin layout"
```

---

### Task 4: Cloudinary integration + photo upload endpoint

**Files:**
- Create: `lib/cloudinary.ts`
- Create: `app/api/admin/uploads/route.ts`
- Create: `components/admin/PhotoUploader.tsx`
- Create: `components/admin/PhotoGrid.tsx`

**Interfaces:**
- Consumes: Cloudinary credentials (env), file uploads
- Produces: `POST /api/admin/uploads` returns Cloudinary URL + transforms

- [ ] **Step 1: Install Cloudinary**

```bash
npm i cloudinary
```

- [ ] **Step 2: Configure Cloudinary client**

```ts
// lib/cloudinary.ts
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;
```

- [ ] **Step 3: Create upload API route**

```ts
// app/api/admin/uploads/route.ts
import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { Readable } from 'stream';

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get('file') as File;

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

  // Validate type/size
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Max 5MB' }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'kaptai-eco-valley' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    Readable.from(buffer).pipe(stream);
  });

  return NextResponse.json({
    url: result.secure_url,
    width_900: cloudinary.url(result.public_id, { width: 900, crop: 'limit' }).secure_url,
    width_2200: cloudinary.url(result.public_id, { width: 2200, crop: 'limit' }).secure_url,
  });
}
```

- [ ] **Step 4: Create reusable PhotoUploader component**

```tsx
// components/admin/PhotoUploader.tsx
import { useState } from 'react';

export function PhotoUploader({ onUpload }: { onUpload: (url: string) => void }) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const form = new FormData();
    form.append('file', file);

    const res = await fetch('/api/admin/uploads', { method: 'POST', body: form });
    const data = await res.json();
    if (data.url) onUpload(data.url);
  };

  return (
    <div>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChange} />
      {preview && <img src={preview} alt="preview" className="max-w-xs mt-2" />}
    </div>
  );
}
```

- [ ] **Step 5: Test upload with Cloudinary**

Run: `npm run dev`
Expected: Admin can upload image → returns URL with `w_900`/`w_2200` transforms

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: Cloudinary integration + photo upload endpoint"
```

---

### Task 5: Public site — home sections (SSR + ISR)

**Files:**
- Create: `app/page.tsx` (home page with all sections)
- Create: `app/stays/page.tsx` (list of stays)
- Create: `app/stays/[slug]/page.tsx` (stay detail)
- Create: `app/page.tsx` for other public sections (experience, gallery, reels, etc.)
- Create: `lib/getStays.ts`, `lib/getStayBySlug.ts`, etc.
- Create: `components/public/HomeHero.tsx`, `StayCard.tsx`, `ExperienceCard.tsx`, etc.

**Interfaces:**
- Consumes: Drizzle ORM data from `stays`, `stay_photos`, `experiences`, `gallery_photos`, `site_settings`, `faqs`, `team_members`, `licenses`, `videos`
- Produces: Public site renders all 12 stays + all static sections with exact design parity

- [ ] **Step 1: Create data fetching utilities (server components)**

```ts
// lib/getStays.ts
import { db } from '@/db/client';
import { stays, stay_photos, stay_types, stay_prices } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function getStays() {
  return await db
    .select({
      id: stays.id,
      slug: stays.slug,
      name_bn: stays.name_bn,
      name_en: stays.name_en,
      type_id: stays.type_id,
      capacity_override: stays.capacity_override,
      has_attached_washroom: stays.has_attached_washroom,
      power_available: stays.power_available,
      fan_note_bn: stays.fan_note_bn,
      fan_note_en: stays.fan_note_en,
      sort_order: stays.sort_order,
      is_published: stays.is_published,
      type_name_bn: stay_types.name_bn,
      type_name_en: stay_types.name_en,
      type_slug: stay_types.slug,
      cover_photo: stay_photos.url,
      cover_alt_bn: stay_photos.alt_bn,
      cover_alt_en: stay_photos.alt_en,
      prices: db
        .select()
        .from(stay_prices)
        .where(and(eq(stay_prices.type_id, stay_types.id), eq(stay_prices.is_highlighted, true)))
        .limit(1),
    })
    .from(stays)
    .leftJoin(stay_photos, and(eq(stay_photos.stay_id, stays.id), eq(stay_photos.sort_order, 1)))
    .leftJoin(stay_types, eq(stays.type_id, stay_types.id))
    .where(eq(stays.is_published, true))
    .orderBy(stays.sort_order);
}
```

- [ ] **Step 2: Create stay detail page with ISR**

```tsx
// app/stays/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { getStayBySlug } from '@/lib/getStayBySlug';

export const revalidate = 3600; // 1 hour ISR, revalidate on admin save

export default async function StayDetail({ params }: { params: { slug: string } }) {
  const stay = await getStayBySlug(params.slug);
  if (!stay) notFound();

  return (
    <main>
      <h1>{stay.name_en} / {stay.name_bn}</h1>
      {/* ... rest of stay detail page */}
    </main>
  );
}
```

- [ ] **Step 3: Create public components from existing CSS classes**

```tsx
// components/public/StayCard.tsx
export function StayCard({ stay }) {
  return (
    <div className="stay-card">
      <img src={stay.cover_photo} alt={stay.cover_alt_en} className="stay-card-image" />
      <div className="stay-card-content">
        <h2>{stay.name_en} / {stay.name_bn}</h2>
        {/* ... */}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create sitemap.xml generator**

```ts
// app/sitemap.xml route
export const revalidate = 3600;

export default async function Sitemap() {
  const stays = await getStays();
  const baseUrl = 'https://www.kaptaiecovalley.com';

  return (
    <response>
      <urlset>
        <url><loc>{baseUrl}/</loc></url>
        {stays.map(s => (
          <url key={s.slug}>
            <loc>{baseUrl}/stays/{s.slug}</loc>
            <lastmod>{new Date().toISOString()}</lastmod>
          </url>
        ))}
      </urlset>
    </response>
  );
}
```

- [ ] **Step 5: Create robots.txt**

```ts
// app/robots.txt route
export default function Robots() {
  return (
    <response>
      User-agent: *
      Allow: /
      Sitemap: https://www.kaptaiecovalley.com/sitemap.xml
    </response>
  );
}
```

- [ ] **Step 6: Create JSON-LD components (LodgingBusiness, BreadcrumbList)**

```tsx
// components/public/SEO.tsx
export function LodgingBusinessJSON() {
  return (
    <script type="application/ld+json">
      {JSON.stringify({
        "@context": "https://schema.org",
        "@type": "LodgingBusiness",
        "name": "Kaptai Eco Valley",
        "url": "https://www.kaptaiecovalley.com",
        // ... exact port from static site header
      })}
    </script>
  );
}
```

- [ ] **Step 7: Verify public site renders all sections**

Run: `npm run dev`
Expected: Home page loads all sections (hero, stays, packages, experience, gallery, reels/videos, reach, booking, FAQ, team, licenses) with exact CSS parity

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: public site — home sections + stay detail + SEO + sitemap + robots"
```

---

### Task 6: Bilingual toggle + Bengali numerals helper

**Files:**
- Create: `lib/i18n.ts`
- Create: `components/public/LanguageToggle.tsx`
- Create: `components/admin/LanguageToggle.tsx`
- Modify: `app/layout.tsx` (add inline script for `kev-lang`)

**Interfaces:**
- Consumes: DB `*_bn` / `*_en` columns
- Produces: Language toggle persists across reloads, Bengali numerals rendered correctly

- [ ] **Step 1: Create i18n utility**

```ts
// lib/i18n.ts
export const LANG_KEY = 'kev-lang';
export const DEFAULT_LANG = 'bn';

export function getLang() {
  if (typeof window === 'undefined') return DEFAULT_LANG;
  return localStorage.getItem(LANG_KEY) ?? DEFAULT_LANG;
}

export function setLang(lang: 'bn' | 'en') {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }
}

export function bnum(n: number): string {
  // Ported from tools/data.py
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  return n
    .toString()
    .split('')
    .map(d => bnDigits[parseInt(d)])
    .join('');
}
```

- [ ] **Step 2: Create language toggle component**

```tsx
// components/public/LanguageToggle.tsx
import { useEffect } from 'react';
import { getLang, setLang, bnum } from '@/lib/i18n';

export function LanguageToggle() {
  const [lang, setLangState] = useState(getLang);

  useEffect(() => {
    setLang(lang);
  }, [lang]);

  const toggle = () => setLangState(lang === 'bn' ? 'en' : 'bn');

  return (
    <button onClick={toggle} className="lang-toggle">
      {lang === 'bn' ? 'English' : 'বাংলা'}
    </button>
  );
}
```

- [ ] **Step 3: Add inline script to layout for pre-paint**

```tsx
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = getLang(); // from server-side cookie or default
  return (
    <html lang={lang} className="inter">
      <script
        dangerouslySetInnerHTML={{
          __html: `
            document.documentElement.lang = localStorage.getItem('kev-lang') || 'bn';
          `,
        }}
      />
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 4: Use bnum() in components for Bengali numerals**

```tsx
// components/public/StayCard.tsx
{ bnum(stay.capacity_override) } people
```

- [ ] **Step 5: Test bilingual toggle**

Run: `npm run dev`
Expected: Toggle switches between BN/EN instantly, persists on reload, Bengali numerals display correctly

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: bilingual toggle + Bengali numerals helper"
```

---

### Task 7: Booking form + API + admin bookings inbox

**Files:**
- Create: `app/api/bookings/route.ts`
- Create: `components/public/BookingForm.tsx`
- Create: `app/admin/bookings/page.tsx`
- Create: `app/admin/bookings/[id]/page.tsx`
- Create: `components/admin/BookingStatusBadge.tsx`
- Create: `components/admin/BookingDetail.tsx`

**Interfaces:**
- Consumes: `bookings` table, WhatsApp deep link format
- Produces: Public booking form submits → admin inbox shows pending bookings → admin changes status → WhatsApp reply deep link

- [ ] **Step 1: Create booking API route with validation**

```ts
// app/api/bookings/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/db/client';
import { bookings } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  const data = await request.json();

  // Honeypot
  if (data.honeypot) return NextResponse.json({ success: true });

  // Basic validation
  if (!data.guest_name || !data.phone || !data.check_in || !data.check_out || !data.guests_count) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const [inserted] = await db
    .insert(bookings)
    .values({
      stay_id: data.stay_id || null,
      guest_name: data.guest_name,
      phone: data.phone,
      email: data.email || null,
      check_in: new Date(data.check_in),
      check_out: new Date(data.check_out),
      guests_count: data.guests_count,
      message: data.message || null,
      source: 'web',
      status: 'pending',
      payment_status: 'pending',
      transaction_id: null,
    })
    .returning();

  return NextResponse.json({ success: true, booking_id: inserted.id });
}
```

- [ ] **Step 2: Create public booking form component**

```tsx
// components/public/BookingForm.tsx
import { useState } from 'react';

export function BookingForm({ stayId }: { stayId?: string }) {
  const [form, setForm] = useState({
    guest_name: '',
    phone: '',
    email: '',
    check_in: '',
    check_out: '',
    guests_count: 1,
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, stay_id: stayId, honeypot: '' }),
    });
    if (res.ok) alert('Booking submitted! We will contact you on WhatsApp.');
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button type="submit">Submit Booking</button>
    </form>
  );
}
```

- [ ] **Step 3: Create admin bookings inbox with filters**

```tsx
// app/admin/bookings/page.tsx
import { db } from '@/db/client';
import { bookings, stays } from '@/db/schema';
import { eq, like, and, or } from 'drizzle-orm';

export default async function BookingsInbox() {
  const bookings = await db
    .select()
    .from(bookings)
    .leftJoin(stays, eq(bookings.stay_id, stays.id))
    .orderBy(bookings.created_at.desc());

  return (
    <div>
      <input placeholder="Search by name/phone" onChange={...} />
      <select onChange={...}>Filter by status</select>
      <table>
        <thead><tr><th>Guest</th><th>Stay</th><th>Dates</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {bookings.map(b => (
            <tr key={b.bookings.id}>
              <td>{b.bookings.guest_name}</td>
              <td>{b.stays?.name_en}</td>
              <td>{b.bookings.check_in} → {b.bookings.check_out}</td>
              <td><BookingStatusBadge status={b.bookings.status} /></td>
              <td><button>Reply on WhatsApp</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 4: Create WhatsApp deep link component**

```tsx
// components/admin/BookingDetail.tsx
function WhatsAppReply({ booking }: { booking: BookingType }) {
  const message = encodeURIComponent(
    `Booking confirmation: ${booking.guest_name}, ${booking.check_in} to ${booking.check_out}, ${booking.guests_count} guests`
  );
  const whatsappUrl = `https://wa.me/8801712345678?text=${message}`;

  return <a href={whatsappUrl} target="_blank" rel="noopener">Reply on WhatsApp</a>;
}
```

- [ ] **Step 5: Create booking status update API**

```ts
// app/api/admin/bookings/[id]/route.ts
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { status, admin_notes } = await request.json();
  const [updated] = await db
    .update(bookings)
    .set({ status, admin_notes, updated_at: new Date() })
    .where(eq(bookings.id, parseInt(params.id)))
    .returning();

  return NextResponse.json({ success: true, booking: updated });
}
```

- [ ] **Step 6: Test booking flow end-to-end**

Run: `npm run dev`
Expected: Public form submits → admin sees booking → admin updates status → WhatsApp deep link works

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: booking form + API + admin bookings inbox + WhatsApp deep link"
```

---

### Task 8: Admin CRUD panels for all content types

**Files:**
- Create: `app/admin/stays/page.tsx`, `app/admin/stays/[id]/page.tsx`
- Create: `app/admin/types/page.tsx`, `app/admin/types/[id]/page.tsx`
- Create: `app/admin/prices/page.tsx`, `app/admin/prices/[id]/page.tsx`
- Create: `app/admin/photos/page.tsx` (stay photo manager)
- Create: `app/admin/faqs/page.tsx`, `app/admin/faqs/[id]/page.tsx`
- Create: `app/admin/gallery/page.tsx`
- Create: `app/admin/posters/page.tsx`
- Create: `app/admin/experiences/page.tsx`
- Create: `app/admin/meals/page.tsx`
- Create: `app/admin/team/page.tsx`
- Create: `app/admin/licenses/page.tsx`
- Create: `app/admin/videos/page.tsx`
- Create: `app/admin/settings/page.tsx`
- Create: `components/admin/CrudTable.tsx`, `CrudForm.tsx`, `PhotoManager.tsx`

**Interfaces:**
- Consumes: All 16 tables + Cloudinary upload
- Produces: Admin can CRUD all content types with photo upload/reorder/cover selection

- [ ] **Step 1: Create generic CRUD table component**

```tsx
// components/admin/CrudTable.tsx
export function CrudTable<T extends Record<string, unknown>>({
  data,
  columns,
  onEdit,
  onDelete,
}: {
  data: T[];
  columns: Array<{ key: keyof T; label: string }>;
  onEdit: (id: number) => void;
  onDelete: (id: number) => Promise<void>;
}) {
  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          {columns.map(c => <th key={c.key} className="text-left p-2">{c.label}</th>)}
          <th className="text-left p-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map(row => (
          <tr key={row.id} className="border-t">
            {columns.map(c => <td key={c.key} className="p-2">{row[c.key]}</td>)}
            <td className="p-2">
              <button onClick={() => onEdit(row.id as number)}>Edit</button>
              <button onClick={() => onDelete(row.id as number)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 2: Create stays CRUD (with photo manager)**

```tsx
// app/admin/stays/page.tsx
export default function StaysList() {
  const stays = await getStays(); // from lib/getStays
  return (
    <CrudTable
      data={stays}
      columns={[
        { key: 'name_en', label: 'Name (EN)' },
        { key: 'name_bn', label: 'Name (BN)' },
        { key: 'type_name_en', label: 'Type' },
        { key: 'sort_order', label: 'Sort' },
      ]}
      onEdit={id => router.push(`/admin/stays/${id}`)}
      onDelete={async id => await db.delete(stays).where(eq(stays.id, id))}
    />
  );
}
```

- [ ] **Step 3: Create photo manager for stays**

```tsx
// components/admin/PhotoManager.tsx
export function PhotoManager({ stayId }: { stayId: number }) {
  const [photos, setPhotos] = useState<Photo[]>([]);

  const reorder = async (newOrder: number[]) => {
    // Update sort_order for each photo
  };

  const setCover = async (photoId: number) => {
    // Update cover photo (sort_order = 1)
  };

  return (
    <div>
      <PhotoUploader onUpload={url => { /* add to photos */ }} />
      <div className="grid grid-cols-3 gap-2">
        {photos.map(p => (
          <div key={p.id} className="relative border">
            <img src={p.url} alt={p.alt_en} className="w-full" />
            <button onClick={() => setCover(p.id)}>Set as cover</button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create settings form (mirrors config.js fields)**

```tsx
// app/admin/settings/page.tsx
export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({ ... });

  const handleSave = async () => {
    await db
      .update(site_settings)
      .set(settings)
      .where(eq(site_settings.id, 1)); // singleton
  };

  return (
    <form onSubmit={handleSave}>
      <input name="phone" defaultValue={settings.phone_display} />
      <input name="whatsapp" defaultValue={settings.whatsapp} />
      {/* ... all config.js fields ... */}
      <button type="submit">Save Settings</button>
    </form>
  );
}
```

- [ ] **Step 5: Test all CRUD panels**

Run: `npm run dev`
Expected: Admin can create/edit/delete stays, types, prices, photos, FAQs, gallery, posters, experiences, meals, team, licenses, videos, settings

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: admin CRUD panels for all 16 content types"
```

---

### Task 9: ISR revalidation on admin save + cache purge

**Files:**
- Modify: `app/admin/[...table]/[id]/page.tsx` (all admin edit pages)
- Create: `lib/revalidate.ts`
- Modify: `lib/getStays.ts` (add revalidate tag)

**Interfaces:**
- Consumes: Admin save actions
- Produces: ISR cache purged, public site updates instantly

- [ ] **Step 1: Create revalidate utility**

```ts
// lib/revalidate.ts
import { revalidatePath, revalidateTag } from 'next/cache';

export function revalidateStays() {
  revalidatePath('/stays');
  revalidatePath('/');
  revalidateTag('stays');
}

export function revalidateHome() {
  revalidatePath('/');
}
```

- [ ] **Step 2: Add revalidate tags to data fetching**

```ts
// lib/getStays.ts
export async function getStays() {
  'use server';

  // ... existing query ...
}
```

- [ ] **Step 3: Call revalidate on admin save**

```tsx
// app/admin/stays/[id]/page.tsx
import { revalidateStays } from '@/lib/revalidate';

export default async function StayEdit({ params }: { params: { id: string } }) {
  const stay = await db.select().from(stays).where(eq(stays.id, parseInt(params.id))).get();

  const handleSave = async (data: StayFormData) => {
    await db.update(stays).set(data).where(eq(stays.id, parseInt(params.id)));
    revalidateStays(); // ISR cache purge
  };

  // ... render form
}
```

- [ ] **Step 4: Test ISR revalidation**

Run: `npm run dev`
Expected: Admin saves stay → public stay page updates immediately (within 1-2 seconds)

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: ISR revalidation on admin save + cache purge"
```

---

### Task 10: End-to-end QA + Playwright browser tests

**Files:**
- Create: `tests/e2e/public.test.ts`
- Create: `tests/e2e/admin.test.ts`
- Create: `tests/e2e/booking.test.ts`
- Create: `tests/e2e/bilingual.test.ts`
- Create: `tests/e2e/seo.test.ts`

**Interfaces:**
- Consumes: Running dev server (localhost:3000)
- Produces: Playwright tests pass for all critical flows

- [ ] **Step 1: Install Playwright**

```bash
npm i -D @playwright/test
npx playwright install chromium
```

- [ ] **Step 2: Configure Playwright**

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    viewport: { width: 1280, height: 720 },
  },
  projects: [
    { name: 'chromium', use: { channel: 'chromium' } },
    { name: 'mobile', use: { ...devices['iPhone 13'] } },
  ],
});
```

- [ ] **Step 3: Create public site E2E tests**

```ts
// tests/e2e/public.test.ts
import { test, expect } from '@playwright/test';

test('public site loads all sections', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('text=Kaptai Eco Valley')).toBeVisible();
  await expect(page.locator('text=Stays')).toBeVisible();
  await expect(page.locator('text=Experience')).toBeVisible();
  await expect(page.locator('text=Gallery')).toBeVisible();
  await expect(page.locator('text=Reels/Videos')).toBeVisible();
  await expect(page.locator('text=Booking')).toBeVisible();
  await expect(page.locator('text=FAQ')).toBeVisible();
  await expect(page.locator('text=Team')).toBeVisible();
  await expect(page.locator('text=Licenses')).toBeVisible();
});

test('stay detail page loads', async ({ page }) => {
  await page.goto('/stays/tree');
  await expect(page.locator('text=Tree House')).toBeVisible();
  await expect(page.locator('text=Capacity:')).toBeVisible();
});
```

- [ ] **Step 4: Create bilingual toggle E2E test**

```ts
// tests/e2e/bilingual.test.ts
test('bilingual toggle persists across reload', async ({ page }) => {
  await page.goto('/');
  await page.click('text=English');
  await expect(page.locator('text=Stays')).toBeVisible(); // EN
  await page.reload();
  await expect(page.locator('text=Stays')).toBeVisible(); // still EN
  await page.click('text=বাংলা');
  await expect(page.locator('text=রেস্টিওন')).toBeVisible(); // BN
  await page.reload();
  await expect(page.locator('text=রেস্টিওন')).toBeVisible(); // still BN
});

test('bengali numerals render correctly', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('text=৪')).toBeVisible(); // 4 in Bengali
  await page.click('text=English');
  await expect(page.locator('text=4')).toBeVisible();
});
```

- [ ] **Step 5: Create booking flow E2E test**

```ts
// tests/e2e/booking.test.ts
test('booking form submits and appears in admin inbox', async ({ page }) => {
  // Public booking
  await page.goto('/stays/tree');
  await page.fill('input[name="guest_name"]', 'Test User');
  await page.fill('input[name="phone"]', '01712345678');
  await page.fill('input[name="check_in"]', '2026-12-20');
  await page.fill('input[name="check_out"]', '2026-12-25');
  await page.fill('input[name="guests_count"]', '2');
  await page.click('button[type="submit"]');
  await expect(page.locator('text=Booking submitted')).toBeVisible();

  // Admin login
  await page.goto('/admin/login');
  await page.fill('input[name="email"]', 'nasrul@kaptaiecovalley.com');
  await page.fill('input[name="password"]', 'password'); // from seed
  await page.click('button[type="submit"]');
  await page.waitForURL('/admin');

  // Check booking inbox
  await page.goto('/admin/bookings');
  await expect(page.locator('text=Test User')).toBeVisible();
  await expect(page.locator('text=pending')).toBeVisible();

  // Status update
  await page.click('text=Test User');
  await page.selectOption('select', 'confirmed');
  await page.click('text=Update');
  await expect(page.locator('text=confirmed')).toBeVisible();

  // WhatsApp deep link
  await expect(page.locator('a[href*="wa.me"]')).toHaveAttribute('href', /wa\.me/);
});
```

- [ ] **Step 6: Create SEO E2E test**

```ts
// tests/e2e/seo.test.ts
test('sitemap.xml matches static site', async ({ page }) => {
  await page.goto('/sitemap.xml');
  const content = await page.textContent('body');
  expect(content).toContain('<loc>https://www.kaptaiecovalley.com/</loc>');
  for (const stay of ['tree', 'cottage', 'twin', 'premium', 'jumghor', 'tent']) {
    expect(content).toContain(`<loc>https://www.kaptaiecovalley.com/stays/${stay}</loc>`);
  }
});

test('robots.txt matches static site', async ({ page }) => {
  await page.goto('/robots.txt');
  const content = await page.textContent('body');
  expect(content).toContain('Sitemap: https://www.kaptaiecovalley.com/sitemap.xml');
});

test('JSON-LD present on home page', async ({ page }) => {
  await page.goto('/');
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(jsonLd).toContain('LodgingBusiness');
  expect(jsonLd).toContain('Kaptai Eco Valley');
});
```

- [ ] **Step 7: Run Playwright tests**

```bash
npx playwright test
```

Expected: All tests pass (0 failures)

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "feat: end-to-end QA + Playwright browser tests"
```

---

### Task 11: Vercel deployment + environment variables

**Files:**
- Create: `vercel.json`
- Create: `.env.example`
- Create: `docs/deploy.md`

**Interfaces:**
- Consumes: All code from previous tasks
- Produces: Vercel deployment works, DNS cutover ready

- [ ] **Step 1: Create vercel.json**

```json
{
  "functions": {
    "api/**": {
      "runtime": "nodejs20.x"
    }
  },
  "rewrites": [
    { "source": "/sitemap.xml", "destination": "/api/sitemap" },
    { "source": "/robots.txt", "destination": "/api/robots" }
  ],
  "headers": [
    {
      "source": "/:path*",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" }
      ]
    }
  ]
}
```

- [ ] **Step 2: Create environment example**

```env
# .env.example
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=your-super-secret-key
NEXTAUTH_URL=https://www.kaptaiecovalley.com
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

- [ ] **Step 3: Create deploy documentation**

```md
# docs/deploy.md
## Vercel Deployment

1. Connect GitHub repo to Vercel
2. Add environment variables from .env.example
3. Deploy (Vercel auto-detects Next.js)
4. Point DNS to Vercel: `www.kaptaiecovalley.com` → Vercel CNAME
5. Keep static site on cPanel until DNS propagates
6. Cutover DNS — new app goes live
```

- [ ] **Step 4: Test local build**

```bash
npm run build
npm run start
```

Expected: Production build succeeds, server starts on port 3000

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: Vercel deployment + environment variables + deploy docs"
```

---

### Task 12: Final verification + cutover checklist

**Files:**
- Create: `docs/go-live-checklist.md`

**Interfaces:**
- Consumes: Deployed Vercel app
- Produces: Go-live checklist completed, DNS cutover performed

- [ ] **Step 1: Create go-live checklist**

```md
# docs/go-live-checklist.md
## Kaptai Eco Valley Go-Live Checklist

### Pre-Cutover (Staging)
- [ ] All 153 photos uploaded to Cloudinary (verify URLs in DB)
- [ ] Admin panel accessible with 3 accounts
- [ ] Booking form submits → appears in admin inbox
- [ ] WhatsApp deep links work in admin
- [ ] Bilingual toggle works + persists
- [ ] Bengali numerals render correctly
- [ ] ISR revalidation works (admin save → public update)
- [ ] Sitemap.xml matches static site (13 URLs)
- [ ] Robots.txt matches static site
- [ ] JSON-LD present on home + stay pages
- [ ] All public pages load without console errors
- [ ] Mobile responsive (iPhone 13 viewport)
- [ ] LCP < 2.5s, CLS < 0.1 (Lighthouse)
- [ ] Accessibility WCAG 2.1 AA (axe-core)

### Cutover
- [ ] Point DNS: `www.kaptaiecovalley.com` CNAME → Vercel domain
- [ ] Wait for DNS propagation (max 4 hours)
- [ ] Verify site loads from new DNS
- [ ] Verify admin panel still accessible
- [ ] Verify booking flow still works

### Post-Cutover
- [ ] Monitor logs for 24 hours
- [ ] Keep cPanel static site as fallback for 48 hours
- [ ] Archive `tools/data.py` + `tools/build.py` scripts
- [ ] Celebrate! 🎉
```

- [ ] **Step 2: Run Lighthouse audit**

```bash
npx lighthouse http://localhost:3000 --preset=mobile --output=json --output-path=lighthouse-report.json
```

Expected: LCP < 2.5s, CLS < 0.1, Performance > 90

- [ ] **Step 3: Run axe-core accessibility audit**

```bash
npx playwright test tests/e2e/accessibility.test.ts
```

Expected: 0 violations

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: final verification + go-live checklist"
```

---

## 📌 Review Focus Verification

1. **SEO parity** — sitemap/robots/JSON-LD match static site → Tasks 5, 10
2. **Bilingual toggle** — `kev-lang` persists + Bengali numerals → Tasks 6, 10
3. **Photo migration** — seed script uploads 153 photos → Task 2
4. **Admin security** — all `/admin` + `/api/admin/*` protected → Tasks 3, 8
5. **Booking status workflow** — inbox filter/search + status updates → Task 7

---

**Plan complete and saved to `docs/superpowers/plans/2026-12-11-kaptai-eco-valley-fullstack-implementation.md`. Please review the plan. Does it capture what you want?**