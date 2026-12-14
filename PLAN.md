# Plan: Public Frontend for Kaptai Eco Valley

## Objectives
- 100% visual and content parity with the static site.
- Bilingual (EN/BN) support without flicker.
- Content layer with DB-then-seed-JSON fallback.
- Working booking form.

## Tech Stack
- Next.js 15 (App Router), React 19, TypeScript, Tailwind.
- Drizzle ORM (with seed JSON fallback).

## Checklist
1. [ ] Setup bilingual helpers (`lib/bilingual.ts`).
2. [ ] Setup content read layer with fallback (`lib/content.ts`).
3. [ ] Implement `app/layout.tsx` (SVG sprite, JSON-LD, pre-paint script).
4. [ ] Build components (`Navbar`, `Footer`, `LanguageToggle`, `StayCard`, `FaqAccordion`, `BookingForm`, `Lightbox`, etc.).
5. [ ] Build `app/page.tsx` (replicate static sections).
6. [ ] Build `app/stays/[slug]/page.tsx`.
7. [ ] Verify parity and accessibility.
8. [ ] Booking form POST endpoint contract validation.

## Risks
- DB connectivity issues in dev (mitigated by seed JSON fallback).
- CSS component style porting (using existing `site.css` and `style.css`).
