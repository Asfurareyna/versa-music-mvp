---
name: netlify-function
description: Generate a new Netlify Function — standard (10s), background (-background suffix, 15 min), or scheduled (cron) — with a Hono handler, typed env access, and pooled DB connection. Use when adding a backend entry point.
argument-hint: "[name] [kind] [route-or-cron]"
allowed-tools: Read, Write, Edit
---

# New Netlify Function

Create a Function named `$0` of kind `$1` (`standard` | `background` | `scheduled`), wired to `$2` (route or cron).

## Kinds
- **standard** — default 10s timeout. For fast request/response (API routes, webhook receivers). **Never block on generation.**
- **background** — file MUST end in `-background`; runs async up to 15 min, returns `202`, auto-retries (1 min, then 2 min). For polling-only provider flows.
- **scheduled** — cron via `netlify.toml` `[functions.<name>] schedule = "..."`. For reconcile/reminder sweeps.

## Steps
1. Create `netlify/functions/<name>.ts` with a Hono handler (or raw handler for webhooks).
2. Add the route redirect or `[functions]` schedule to `netlify.toml`.
3. Access secrets via env (see `manage-env-vars`); DB via the pooler.
4. Use the shared `error-envelope`.

## Docs
- Functions: https://docs.netlify.com/build/functions/overview/
- Background: https://docs.netlify.com/build/functions/background-functions/
- Scheduled: https://docs.netlify.com/build/functions/scheduled-functions/

## Handoff
Used by `backend-api-agent` and `generation-pipeline-agent`. Register env-var names with `manage-env-vars`.
