---
description: GitHub push guardrails for Next.js projects and user environment context
---

# Git & Environment Context

- **Next.js / Node.js Git Guardrail:** Before committing or pushing to GitHub, verify that `node_modules/` and `.next/` are listed in `.gitignore` and not tracked in the git index, to avoid `GH001: Large files detected` (>100 MB) rejections.
- **Claude Code Environment:** User runs `Claude Code v2.1.341` (`auto with high effort · API Usage Billing`, `@claude · C:\Users\Nasrul`).
- **GitHub Account:** Authenticated via `gh` CLI as `nasrulahsannayem` (`https` protocol).
