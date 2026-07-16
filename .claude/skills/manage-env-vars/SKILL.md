---
name: manage-env-vars
description: Add/verify environment variable NAMES across local .env.example and Netlify (via the Netlify MCP), keeping client-safe EXPO_PUBLIC_* separate from server secrets. Never commits values.
argument-hint: "[VAR_NAME] [scope] [env]"
allowed-tools: Read, Write, Edit, Bash
---

# Manage env vars

Register env var `$0` (scope `$1`: client|server; env `$2`: dev|prod).

## Rules
- **Names only in git** — add to `.env.example` with an empty/placeholder value; NEVER commit real values.
- Set actual values in **Netlify** (via the Netlify MCP or dashboard), not in the repo.
- Client-exposed values MUST use the `EXPO_PUBLIC_` prefix; everything else is server-only (e.g. `SUPABASE_SERVICE_ROLE_KEY`, `MUSIC_PROVIDER_API_KEY`, webhook secrets, `DATABASE_URL` pooler:6543).
- Setting/rotating a secret VALUE is a human action — prepare and escalate.

## Docs
- Netlify env vars: https://docs.netlify.com/environment-variables/overview/

## Handoff
Used by `netlify-function`, `scaffold-project`, `deploy-netlify`. Reviewed by `security-agent` (no secret leakage to client).
