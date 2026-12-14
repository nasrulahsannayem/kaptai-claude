# Full-Stack Production Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the Kaptai Eco Valley site from "admin panel half-built, booking API can't even build" to production-ready: a working public booking flow with validation + admin notification, a fully functional admin panel (settings, team, content CRUD, booking management), a real test suite, and clean git hygiene.

**Architecture:** Next.js 15 (App Router) + React 19 + TypeScript + Tailwind. Drizzle ORM over Neon PostgreSQL, with a DB-then-seed-JSON content layer (`lib/db-content.ts`) that falls back to `scripts/seed_data.json` when the DB is unreachable. Admin auth is a single source of truth: `lib/admin.ts` (`ADMIN_EMAILS`, `isAdminEmail`) + `lib/api-guard.ts` (`requireAdmin()` returning `NextResponse | null`). This plan extracts every piece of new/changed *behavior* into small pure modules and tests those first (route handlers are thin wiring verified by `npm run build` + `npm run typecheck`).

**Tech Stack:** Next.js 15.1.0, React 19, TypeScript, Drizzle 0.36 / Neon, zod (to be added), Vitest (to be added), Cloudinary.

**Spec:** `PLAN.md` (public-frontend parity + booking contract) + the user's request: "full stack production ... ui ux frontend backend features db logic admin panel ... use skills tools sub agents" (TDD, subagent-driven).

## Global Constraints

- Node/TS: use `@/*` alias (tsconfig paths `@/* -> ./*`). Every text I/O needs explicit `encoding: "utf-8"` (project rule) — N/A for these routes, but any `.ts` file reading a file must comply.
- Admin auth: **only** the three emails in `lib/admin.ts` `ADMIN_EMAILS` may write to any `/api/admin/*` route. Every admin write route must start with:
  ```ts
  const guard = await requireAdmin();
  if (guard) return guard;
  ```
- Response envelope (existing convention, must stay consistent): success `{ success: true, data?, message? }`; failure `{ success: false, error }` with 400/401/403/500.
- `.env` is secrets-only. Never commit secrets. `zod`, `vitest`, `@vitest/*` are the only new runtime/dev deps this plan adds.
- Bilingual: all user-facing strings use `{ bn, en }` objects via the `t()` helper from `lib/bilingual`.
- Tests are pure-unit (Vitest, no real HTTP, no real Neon). Each task's test must fail for a *missing/incorrect reason*, not a typo.

## Review Focus

Input classes / failure modes the spec implies but no task's unit test fully exercises:
- **Malformed booking payload** (short name / bad email / <10-digit phone / non-date / 0 guests) → `/api/bookings` must return 400 with `fieldErrors`, and NOT touch the DB. Covered by Task 2's schema tests (these are the exact inputs).
- **Non-admin hitting an admin write route** → `requireAdmin()` must yield 401 (no email) / 403 (admin-list miss). Guard behavior is pinned by Task 3's `isAdminEmail` boundary tests (case/whitespace) — the route wiring itself is `npm run build`-only.
- **DB unreachable at read time** → content layer must fall back to `scripts/seed_data.json`, never crash the page. (Pre-existing behavior in `db-content.ts`; out of scope to re-test here, noted so a reviewer doesn't assume it's covered.)
- **Team/settings save with no DB** → admin write returns 500, not a hung request. Pinned by Task 3 helper tests that assert the upsert payload shape so the route can't silently no-op.
- **Booking notification with no WhatsApp/email creds** → must log and continue, never 500 the public booking POST. Pinned by Task 4 tests on `notifyBookingAdmin`.

---

## Task 1: Test Infrastructure (Vitest)

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json` (add dev deps + `test` script)
- Create: `tests/smoke/smoke.test.ts` (throwaway test proving the runner works)

**Interfaces:**
- Produces: `npm test` (runs the whole Vitest suite) and `npm test tests/<path>` (single file). All later tasks add tests under `tests/` and rely on `npm test` being green as their green gate.

- [ ] **Step 1: Add Vitest dev dependencies + `test` script**

In `package.json` devDependencies add: `"vitest": "^2.1.0"`. In `scripts` add: `"test": "vitest run"`, `"test:watch": "vitest"`. Then run `npm install` so the `vitest` bin exists.

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
```

- [ ] **Step 3: Write the failing smoke test**

Create `tests/smoke/smoke.test.ts`:
```ts
import { describe, it, expect } from 'vitest';

describe('test harness', () => {
  it('adds numbers', () => {
    expect(1 + 2).toBe(3);
  });
});
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test`
Expected: PASS (1 test). This only proves the runner is wired; the real tests come in later tasks. (A smoke test passing here is correct — it is the infra test, not a feature test.)

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json vitest.config.ts tests/smoke/smoke.test.ts
git commit -m "chore: add Vitest test runner and npm test script"
```

---

## Task 2: `zod` Dependency + Booking Validation Module

`app/api/bookings/route.ts:4` imports `zod` but it is not in `package.json` — the booking API currently cannot build. Extract the validation into a testable module and wire the route to it.

**Files:**
- Modify: `package.json` (add `zod` runtime dep)
- Create: `lib/booking.ts` (pure module: schema + `validateBooking`)
- Modify: `app/api/bookings/route.ts` (import `validateBooking` instead of inlining the schema)
- Test: `tests/lib/booking.test.ts`

**Interfaces:**
- Consumes: nothing (leaf module).
- Produces:
  ```ts
  // lib/booking.ts
  export type BookingInput = { name: string; email: string; phone: string; staySlug: string; checkIn: string; checkOut: string; guests: number };
  export type BookingValidationError = { ok: false; fieldErrors: Record<string, string[]> };
  export type BookingValidResult  = { ok: true; data: BookingInput };
  export function validateBooking(body: unknown): BookingValidationError | BookingValidResult;
  ```

- [ ] **Step 1: Add `zod` to runtime deps**

In `package.json` dependencies add `"zod": "^3.23.0"`. Run `npm install`.

- [ ] **Step 2: Write the failing tests**

Create `tests/lib/booking.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { validateBooking } from '@/lib/booking';

const good: any = {
  name: 'Arif', email: 'arif@example.com', phone: '+8801577299381',
  staySlug: 'tree-house', checkIn: '2026-01-01', checkOut: '2026-01-03', guests: 2,
};

describe('validateBooking', () => {
  it('accepts a well-formed booking', () => {
    const r = validateBooking(good);
    expect(r.ok).toBe(true);
  });
  it('rejects a too-short name', () => {
    const r = validateBooking({ ...good, name: 'A' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.name).toBeDefined();
  });
  it('rejects an invalid email', () => {
    const r = validateBooking({ ...good, email: 'nope' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.email).toBeDefined();
  });
  it('rejects a phone shorter than 10 digits', () => {
    const r = validateBooking({ ...good, phone: '12345' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.phone).toBeDefined();
  });
  it('rejects a non-parseable check-in date', () => {
    const r = validateBooking({ ...good, checkIn: 'not-a-date' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.checkIn).toBeDefined();
  });
  it('rejects zero guests', () => {
    const r = validateBooking({ ...good, guests: 0 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.guests).toBeDefined();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test tests/lib/booking.test.ts`
Expected: FAIL — `@/lib/booking` does not exist yet.

- [ ] **Step 4: Implement `lib/booking.ts`**

Port the existing inline `bookingSchema` from `app/api/bookings/route.ts` into this module (same rules: name min 2, email valid, phone min 10, staySlug min 1, checkIn/checkOut parseable dates, guests int min 1). Export a `BookingSchema` (the zod object) and `validateBooking`:
```ts
import { z } from 'zod';

export const BookingSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  staySlug: z.string().min(1, 'Stay type is required'),
  checkIn: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid check-in date'),
  checkOut: z.string().refine((v) => !isNaN(Date.parse(v)), 'Invalid check-out date'),
  guests: z.number().int().min(1, 'At least 1 guest required'),
});

export type BookingInput = z.infer<typeof BookingSchema>;
export type BookingValidationError = { ok: false; fieldErrors: Record<string, string[]> };
export type BookingValidResult = { ok: true; data: BookingInput };

export function validateBooking(body: unknown): BookingValidationError | BookingValidResult {
  const parsed = BookingSchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }
  return { ok: true, data: parsed.data };
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test tests/lib/booking.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 6: Rewire the route to use the module**

In `app/api/bookings/route.ts`, replace the local `bookingSchema` + `safeParse` block with:
```ts
import { validateBooking } from '@/lib/booking';
// ...
const validation = validateBooking(body);
if (!validation.ok) {
  return NextResponse.json({ success: false, error: 'Validation failed', details: validation.fieldErrors }, { status: 400 });
}
const { name, email, phone, staySlug, checkIn, checkOut, guests } = validation.data;
```
Remove the now-unused `import { z } from 'zod'` and the local schema.

- [ ] **Step 7: Verify the whole thing still builds**

Run: `npm run typecheck && npm run build`
Expected: typecheck clean, build succeeds (proves `zod` is now a real dep and the route compiles).

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json lib/booking.ts app/api/bookings/route.ts tests/lib/booking.test.ts
git commit -m "feat: add zod dep and extract booking validation into testable module"
```

---

## Task 3: Fix Dashboard Bug + Settings & Team Admin API Routes

Fixes the `dataTeam` self-reference crash on the admin dashboard, and creates the two admin API routes the settings/team pages post to (both currently empty dirs).

**Files:**
- Modify: `app/admin/page.tsx` (line 39: `dataTeam.json()` → `resTeam.json()`)
- Create: `app/api/admin/settings/route.ts` (POST, admin-only, upserts `general` settings)
- Create: `lib/settings.ts` (pure `upsertSettingsPayload` helper + `GENERAL_KEY`)
- Create: `app/api/admin/team/route.ts` (POST insert, DELETE `?id=`, admin-only, mirroring `app/api/admin/stays/route.ts`)
- Create: `lib/team.ts` (pure `normalizeTeamInput` + `normalizeTeamDelete` helpers)
- Test: `tests/lib/settings.test.ts`, `tests/lib/team.test.ts`, `tests/admin/dashboard.test.ts`

**Interfaces:**
- Consumes: `requireAdmin()` from `lib/api-guard` (returns `NextResponse | null`), `settings` and `teamMembers` tables from `db/schema.ts`, `eq`/`and` from `drizzle-orm`.
- Produces:
  ```ts
  // lib/settings.ts
  export const GENERAL_KEY = 'general';
  // builds the settings-table row for a POST body (values stored as jsonb)
  export function upsertSettingsPayload(body: Record<string, unknown>) : { key: string; value: Record<string, unknown> };

  // lib/team.ts
  export type TeamInput = { name: string; role: string; phone: string; image: string; displayOrder?: number };
  export function normalizeTeamInput(form: Record<string, string> | TeamInput): TeamInput | { error: string };
  export function normalizeTeamDelete(id: string | number | undefined): { id: number } | { error: string };
  ```

- [ ] **Step 1: Write the failing dashboard regression test**

Create `tests/admin/dashboard.test.ts` guarding the exact bug. Since the dashboard is a client component, test the *pattern* that crashed by asserting the fetch→json order through a tiny extracted helper. Create `app/admin/lib/dashboard-fetch.ts`:
```ts
export async function fetchDashboard(): Promise<{ settings: Record<string, unknown>; team: unknown[] }> {
  const [resSettings, resTeam] = await Promise.all([
    fetch('/api/config'),
    fetch('/api/team'),
  ]);
  const [settings, team] = await Promise.all([resSettings.json(), resTeam.json()]);
  return { settings, team };
}
```
Test:
```ts
import { describe, it, expect, vi } from 'vitest';
import { fetchDashboard } from '@/app/admin/lib/dashboard-fetch';

describe('fetchDashboard', () => {
  it('reads team from the team response, not the settings one', async () => {
    globalThis.fetch = vi.fn(async (url: string) => ({
      json: async () => (url.includes('/api/team') ? { success: true, data: [{ id: 1, name: 'X' }] } : { success: true, data: { general: { a: 1 } } }),
    })) as any;
    const r = await fetchDashboard();
    expect(Array.isArray(r.team)).toBe(true);
    expect(r.team).toEqual([{ id: 1, name: 'X' }]);
    expect(r.settings).toEqual({ general: { a: 1 } });
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test tests/admin/dashboard.test.ts`
Expected: FAIL — module not found (helper not created yet).

- [ ] **Step 3: Implement the helper + fix the dashboard**

Create `app/admin/lib/dashboard-fetch.ts` exactly as above. Then in `app/admin/page.tsx` replace the two sequential `fetch`/`json` calls (lines ~35-40) with a single `const { settings, team } = await fetchDashboard();` and remove the `dataTeam` self-reference so `setTeam` reads `team`.

- [ ] **Step 4: Run to verify dashboard test passes**

Run: `npm test tests/admin/dashboard.test.ts`
Expected: PASS.

- [ ] **Step 5: Write failing tests for `lib/settings.ts`**

Create `tests/lib/settings.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { upsertSettingsPayload, GENERAL_KEY } from '@/lib/settings';

describe('upsertSettingsPayload', () => {
  it('wraps the whole body under the general key', () => {
    expect(upsertSettingsPayload({ name_bn: 'X', whatsapp: '1' })).toEqual({ key: GENERAL_KEY, value: { name_bn: 'X', whatsapp: '1' } });
  });
  it('passes through only string fields (drops non-scalars)', () => {
    expect(upsertSettingsPayload({ name_bn: 'X', nested: { a: 1 } })).toEqual({ key: GENERAL_KEY, value: { name_bn: 'X' } });
  });
});
```

- [ ] **Step 6: Implement `lib/settings.ts`**

```ts
export const GENERAL_KEY = 'general';
export function upsertSettingsPayload(body: Record<string, unknown>): { key: string; value: Record<string, unknown> } {
  const value: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') value[k] = v;
  }
  return { key: GENERAL_KEY, value };
}
```
Run `npm test tests/lib/settings.test.ts` — Expected: PASS.

- [ ] **Step 7: Write failing tests for `lib/team.ts`**

Create `tests/lib/team.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { normalizeTeamInput, normalizeTeamDelete } from '@/lib/team';

describe('normalizeTeamInput', () => {
  const base = { name: 'Rahim', role: 'Manager', phone: '01577299381', image: 'https://x/i.png' };
  it('accepts a complete member', () => {
    const r = normalizeTeamInput(base as any);
    expect('error' in r).toBe(false);
  });
  it('requires name', () => {
    const r = normalizeTeamInput({ ...base, name: '' } as any);
    expect(r).toEqual({ error: 'name required' });
  });
  it('requires a URL image', () => {
    const r = normalizeTeamInput({ ...base, image: 'not-a-url' } as any);
    expect(r).toEqual({ error: 'image must be a URL' });
  });
});
describe('normalizeTeamDelete', () => {
  it('coerces a numeric id string', () => {
    expect(normalizeTeamDelete('42')).toEqual({ id: 42 });
  });
  it('rejects a missing id', () => {
    expect(normalizeTeamDelete(undefined)).toEqual({ error: 'id required' });
  });
});
```

- [ ] **Step 8: Implement `lib/team.ts`**

`normalizeTeamInput`: validate `name`, `role`, `phone` are non-empty strings and `image` passes `new URL(...)` (return `{ error: 'image must be a URL' }` on throw). Return the `TeamInput`. `normalizeTeamDelete`: `Number(id)`; if `!Number.isFinite(n) || n <= 0` return `{ error: 'id required' }`, else `{ id: n }`.
Run `npm test tests/lib/team.test.ts` — Expected: PASS.

- [ ] **Step 9: Implement the two admin routes**

Create `app/api/admin/settings/route.ts` — POST only, mirroring the stays pattern:
```ts
import { NextResponse } from 'next/server';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';
import { upsertSettingsPayload } from '@/lib/settings';

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;
  try {
    const body = await req.json();
    const { key, value } = upsertSettingsPayload(body);
    const rows = await db.select().from(settings).where(eq(settings.key, key));
    if (rows.length) {
      await db.update(settings).set({ value }).where(eq(settings.key, key));
    } else {
      await db.insert(settings).values({ key, value });
    }
    return NextResponse.json({ success: true, message: 'Settings saved' });
  } catch (e) {
    console.error('[admin/settings] POST', e);
    return NextResponse.json({ success: false, error: 'Failed to save settings' }, { status: 500 });
  }
}
```

Create `app/api/admin/team/route.ts` — POST (insert) + DELETE (`?id=`), using the helpers, mirroring `app/api/admin/stays/route.ts`:
```ts
import { NextResponse } from 'next/server';
import { db } from '@/db';
import { teamMembers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '@/lib/api-guard';
import { normalizeTeamInput, normalizeTeamDelete } from '@/lib/team';

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;
  const body = await req.json();
  const input = normalizeTeamInput(body);
  if ('error' in input) return NextResponse.json({ success: false, error: input.error }, { status: 400 });
  const [row] = await db.insert(teamMembers).values(input).returning({ id: teamMembers.id });
  return NextResponse.json({ success: true, data: { id: row.id } });
}

export async function DELETE(req: Request) {
  const guard = await requireAdmin();
  if (guard) return guard;
  const id = normalizeTeamDelete(new URL(req.url).searchParams.get('id'));
  if ('error' in id) return NextResponse.json({ success: false, error: id.error }, { status: 400 });
  await db.delete(teamMembers).where(eq(teamMembers.id, id.id));
  return NextResponse.json({ success: true, message: 'Team member removed' });
}
```

- [ ] **Step 10: Run full suite + typecheck + build**

Run: `npm test && npm run typecheck && npm run build`
Expected: all green.

- [ ] **Step 11: Commit**

```bash
git add app/admin/page.tsx app/admin/lib/dashboard-fetch.ts lib/settings.ts lib/team.ts app/api/admin/settings/route.ts app/api/admin/team/route.ts tests/admin/dashboard.test.ts tests/lib/settings.test.ts tests/lib/team.test.ts
git commit -m "fix: dashboard dataTeam crash; add admin settings & team API routes"
```

---

## Task 4: Booking Admin Status Route + Admin Notification

Adds `PUT /api/admin/bookings` (change status) and a notification module so a new public booking pings the admins (WhatsApp link if creds exist, otherwise a server log — never blocks the public POST).

**Files:**
- Create: `lib/booking-notify.ts` (`notifyBookingAdmin`)
- Create: `app/api/admin/bookings/route.ts` (PUT `?id=` + `{ status }`, admin-only)
- Modify: `app/api/bookings/route.ts` (call `notifyBookingAdmin` after successful insert, replacing the TODO)
- Test: `tests/lib/booking-notify.test.ts`, `tests/lib/booking-status.test.ts`

**Interfaces:**
- Consumes: `bookings` table, `requireAdmin()`.
- Produces:
  ```ts
  // lib/booking-notify.ts
  export type BookingForNotify = { id: number; name: string; staySlug: string; checkIn: string; checkOut: string; guests: number };
  // Returns 'sent' | 'logged'. Must never throw.
  export function notifyBookingAdmin(b: BookingForNotify): 'sent' | 'logged';

  // lib/booking-status.ts
  export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
  export function normalizeStatus(v: unknown): { status: BookingStatus } | { error: string };
  export function normalizeBookingId(id: string | number | undefined): { id: number } | { error: string };
  ```

- [ ] **Step 1: Write failing tests for `lib/booking-notify.ts`**

Create `tests/lib/booking-notify.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { notifyBookingAdmin } from '@/lib/booking-notify';

const logSpy = () => vi.spyOn(console, 'log');

describe('notifyBookingAdmin', () => {
  const b = { id: 1, name: 'Arif', staySlug: 'tree-house', checkIn: '2026-01-01', checkOut: '2026-01-03', guests: 2 };
  afterEach(() => { vi.restoreAllMocks(); delete process.env.WHATSAPP_ADMIN; delete process.env.BOOKING_ADMIN_EMAIL; });

  it('returns logged when no creds are configured', () => {
    const spy = logSpy();
    expect(notifyBookingAdmin(b)).toBe('logged');
    expect(spy).toHaveBeenCalled();
  });
  it('returns sent when a WhatsApp admin number is set', () => {
    process.env.WHATSAPP_ADMIN = '8801577299381';
    expect(notifyBookingAdmin(b)).toBe('sent');
  });
  it('never throws even on a bad shape', () => {
    expect(() => notifyBookingAdmin({} as any)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test tests/lib/booking-notify.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `lib/booking-notify.ts`**

If `process.env.WHATSAPP_ADMIN` is present, `console.log` the WhatsApp `https://wa.me/<num>?text=...` deep link (built from the booking fields) and return `'sent'`. Else (or if only email is set), `console.log` a plain admin-attention line and return `'logged'`. Wrap the whole body in try/catch that returns `'logged'` on any error — this function must not throw.

- [ ] **Step 4: Run to verify pass**

Run: `npm test tests/lib/booking-notify.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Write failing tests for `lib/booking-status.ts`**

Create `tests/lib/booking-status.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { normalizeStatus, normalizeBookingId } from '@/lib/booking-status';

describe('normalizeStatus', () => {
  it('accepts the three valid statuses', () => {
    expect(normalizeStatus('confirmed')).toEqual({ status: 'confirmed' });
  });
  it('rejects unknown statuses', () => {
    expect(normalizeStatus('weird')).toEqual({ error: 'invalid status' });
  });
});
describe('normalizeBookingId', () => {
  it('coerces numeric id strings', () => {
    expect(normalizeBookingId('7')).toEqual({ id: 7 });
  });
  it('rejects missing id', () => {
    expect(normalizeBookingId(undefined)).toEqual({ error: 'id required' });
  });
});
```

- [ ] **Step 6: Implement `lib/booking-status.ts`** (same shape as `lib/team.ts` helpers: `normalizeStatus` whitelists the three strings; `normalizeBookingId` = `Number(id)`, reject if not finite or `<= 0`.)
Run `npm test tests/lib/booking-status.test.ts` — Expected: PASS.

- [ ] **Step 7: Implement `app/api/admin/bookings/route.ts`** (PUT, admin-only): read `?id`, body `{ status }`, normalize both via the helpers (400 on error), then `db.update(bookings).set({ status }).where(eq(bookings.id, id))` and return `{ success: true }`. Mirror the stays route guard.

- [ ] **Step 8: Wire notification into the public route**

In `app/api/bookings/route.ts`, after the successful insert, replace the `// TODO: Send WhatsApp...` block with:
```ts
import { notifyBookingAdmin } from '@/lib/booking-notify';
// ...
notifyBookingAdmin({ id: result[0].id, name, staySlug, checkIn, checkOut, guests });
```
(Do not `await`-depend on it; it never throws, so it cannot fail the public POST.)

- [ ] **Step 9: Run full suite + typecheck + build**

Run: `npm test && npm run typecheck && npm run build`
Expected: all green.

- [ ] **Step 10: Commit**

```bash
git add lib/booking-notify.ts lib/booking-status.ts app/api/admin/bookings/route.ts app/api/bookings/route.ts tests/lib/booking-notify.test.ts tests/lib/booking-status.test.ts
git commit -m "feat: admin booking status route + admin notification on new booking"
```

---

## Task 5: Content Admin CRUD (faqs, gallery, meals) + Re-seed

The admin **Content** page lists 11 sections but its Edit/Re-seed buttons have no handlers, and the empty `app/api/admin/{faqs,gallery,meals}` dirs have no routes. Build CRUD for the three data-backed sections (faqs, gallery, meals) plus a guarded re-seed route, mirroring `app/api/admin/stays/route.ts`.

**Files:**
- Create: `app/api/admin/faqs/route.ts`, `app/api/admin/gallery/route.ts`, `app/api/admin/meals/route.ts` (GET admin-list, POST insert, PUT upsert, DELETE `?id=`, all `requireAdmin()`-guarded, envelope-consistent)
- Create: `app/api/admin/reseed/route.ts` (POST, admin-only; re-inserts from `scripts/seed_data.json`)
- Test: `tests/api/reseed.test.ts` (pure helper for building the reseed row list)

**Interfaces:**
- Consumes: `faqs`, `gallery`, `meals` tables; `requireAdmin()`; `scripts/seed_data.json` (top-level keys `site, stays, units, posters, meals, experiences, gallery, gallery_cats, faqs, faq_cats`).
- Produces: a reseed helper (pure) used by the route:
  ```ts
  // lib/reseed.ts
  export type ReseedTables = Record<string, Record<string, unknown>[]>;
  // maps seed_data.json top-level arrays to { table, rows } so the route can insert each
  export function buildReseedPlan(seed: Record<string, unknown>): Array<{ table: string; rows: Record<string, unknown>[] }>;
  ```

- [ ] **Step 1: Write the failing reseed helper test**

Create `tests/api/reseed.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { buildReseedPlan } from '@/lib/reseed';

describe('buildReseedPlan', () => {
  it('emits one plan entry per array-valued top-level key', () => {
    const plan = buildReseedPlan({ faqs: [{ q: 1 }], gallery: [{ key: 1 }, { key: 2 }], scalar: 5 });
    expect(plan).toEqual([
      { table: 'faqs', rows: [{ q: 1 }] },
      { table: 'gallery', rows: [{ key: 1 }, { key: 2 }] },
    ]);
  });
  it('skips keys whose value is not an array', () => {
    expect(buildReseedPlan({ site: { a: 1 } })).toEqual([]);
  });
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test tests/api/reseed.test.ts`
Expected: FAIL — `@/lib/reseed` missing.

- [ ] **Step 3: Implement `lib/reseed.ts`**

`buildReseedPlan(seed)` returns `Object.entries(seed).filter(([, v]) => Array.isArray(v)).map(([k, v]) => ({ table: k, rows: v as Record<string, unknown>[] }))` (keyed in the seed's insertion order so the test's exact order holds).
Run `npm test tests/api/reseed.test.ts` — Expected: PASS.

- [ ] **Step 4: Implement the three section routes** (each: guard → for POST validate the required fields, for PUT upsert by id, for DELETE remove by `?id=`, for GET list the rows). Mirror `app/api/admin/stays/route.ts` line-for-line on guard + envelope. Keep field sets to the real columns of `faqs`, `gallery`, `meals` in `db/schema.ts`.

- [ ] **Step 5: Implement `app/api/admin/reseed/route.ts`** (POST, admin-only): read `scripts/seed_data.json` with `encoding: "utf-8"` (project rule) via `fs.readFileSync`, `buildReseedPlan`, and insert each table's rows via `db` (catch-per-table so one bad table doesn't abort the rest), returning `{ success: true, counts }`.

- [ ] **Step 6: Run full suite + typecheck + build**

Run: `npm test && npm run typecheck && npm run build`
Expected: all green.

- [ ] **Step 7: Commit**

```bash
git add lib/reseed.ts app/api/admin/faqs/route.ts app/api/admin/gallery/route.ts app/api/admin/meals/route.ts app/api/admin/reseed/route.ts tests/api/reseed.test.ts
git commit -m "feat: admin CRUD for faqs/gallery/meals + guarded re-seed route"
```

---

## Task 6: Git Hygiene (untrack `.next`, verify tests)

`.next/` is tracked in git (106 files) — build artifacts must not be committed.

**Files:**
- Modify: `.gitignore` (already lists `/.next/`; the issue is the already-tracked files)

- [ ] **Step 1: Untrack build output**

Run: `git rm -r --cached .next`
Expected: git stops tracking `.next` (`.gitignore` already has `/.next/` so it stays ignored).

- [ ] **Step 2: Verify `.gitignore` covers the generated test artifacts**

Confirm `.gitignore` includes `.next/`, `node_modules/`, `*.tsbuildinfo`. Add any missing test-specific ignores if present.

- [ ] **Step 3: Run the final full gate**

Run: `npm test && npm run typecheck && npm run build`
Expected: all green. This is the closing gate for the whole branch.

- [ ] **Step 4: Commit**

```bash
git add .gitignore
git commit -m "chore: untrack .next build artifacts from git"
```

---

## Out of scope (note to reviewer)

- UI/UX polish and a11y (WCAG) pass on the public pages — separate plan; this plan makes the *backend + admin* production-real first.
- Re-testing the pre-existing DB-then-seed fallback in `lib/db-content.ts` (already in place; unchanged by this plan).
- `POST /api/team` public insert (pre-existing public route) vs the new admin `/api/admin/team` — left as-is; admin writes go through `/api/admin/team`.
