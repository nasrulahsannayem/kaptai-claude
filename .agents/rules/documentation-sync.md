---
description: Automatically keep project architecture, API, and agent documentation synced after every code change
---

# Documentation Auto-Sync Rule

- **Before coding:** Consult `docs/PROJECT_ARCHITECTURE.md` and `AGENTS.md` to verify exact frontend, backend, RBAC, and database (`db/schema.ts`) connections.
- **Before finishing any task that alters code or config:** Update `docs/PROJECT_ARCHITECTURE.md` and `AGENTS.md` (and `README.md` / `.env.example` when env vars, scripts, or deployment behavior change) in the same change set so future AI agents always have accurate documentation without the user needing to ask.
