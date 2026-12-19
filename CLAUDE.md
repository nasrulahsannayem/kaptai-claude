# CLAUDE.md — Project Instructions for AI Coding Agents

Read [`AGENTS.md`](./AGENTS.md) and [`docs/PROJECT_ARCHITECTURE.md`](./docs/PROJECT_ARCHITECTURE.md) before modifying code in this repository.

## Mandatory Rules for Every Task

1. **Trace Full Connections First:** Before changing any UI, API, DB, or auth code, check `docs/PROJECT_ARCHITECTURE.md` for all connected components, API endpoints, RBAC permissions (`lib/rbac.ts`, `lib/api-guard.ts`), and MariaDB tables (`db/schema.ts`).
2. **Always Auto-Update Documentation:** Whenever you add, rename, modify, or remove any page, component, API route, RBAC rule, database column/table, `.env` variable, npm script, or VPS/deploy configuration, you **MUST automatically update `docs/PROJECT_ARCHITECTURE.md` and `AGENTS.md`** (plus `README.md` and `.env.example` if environment/scripts/deploy changed) in the same turn before concluding — never leave documentation stale.
3. **Production & Security Guardrails:**
   - Never hardcode passwords, secrets, or database credentials in code or docs.
   - Keep Next.js configured for PM2 (`kaptai`) on port **`3009`** (`ecosystem.config.cjs`, `deploy/nginx-kaptai.conf`).
   - Do not modify `scripts/seed.ts` in a way that runs destructive CMS resets during normal deploys (`scripts/seed-admin.ts` / `prebuild` is non-destructive).
   - Before finishing code changes, run relevant tests (`node:test`, `npm run test`), `npm run lint`, and `npm run build` (or `typecheck`).
