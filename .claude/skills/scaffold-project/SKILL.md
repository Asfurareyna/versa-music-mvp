---
name: scaffold-project
description: Bootstrap the Versa monorepo — Expo (React Native) app, Netlify Functions (Hono), Drizzle, and provider layer — wired to the tech-stack decisions. Use once at project start, or when asked to scaffold/initialize the repo.
disable-model-invocation: true
argument-hint: "[app-name]"
allowed-tools: Bash, Read, Write, Edit
---

# Scaffold the Versa project

Bootstrap the repo per `research/tech-stack.md` (§7 Netlify) and `CLAUDE.md` §5. This is a one-time setup. App name: `$ARGUMENTS` (default `versa`).

## Target layout
```
/app/                     # Expo Router app (iOS/Android/web)
/netlify/functions/       # Hono API, webhooks, scheduled/background funcs
    api.ts
    webhook-generation.ts
    reconcile-stuck-jobs.ts
/src/db/                  # Drizzle schema + migrations (type source of truth)
/src/providers/           # MusicProvider interface + implementations
/src/lib/                 # shared: credits, moderation, auth, errors
netlify.toml
tsconfig.json  .eslintrc  .prettierrc  .env.example
```

## Steps
1. **Init workspace.** Create a TypeScript project (strict mode) with the package manager already in use; if none, use `npm`. Do NOT globally install anything.
2. **Expo app.** Scaffold with Expo Router + react-native-web so web/iOS/Android build from `/app`. Add `nativewind`, `@tanstack/react-query`, `zustand`, `@supabase/supabase-js`.
3. **Backend.** Add `hono`, `@netlify/functions`, `drizzle-orm`, `drizzle-kit`, `zod`, `@hono/zod-validator`. Create the three Function stubs above (health route in `api.ts` returns 200).
4. **netlify.toml.** Use the starter from `research/tech-stack.md` §7: build command for Expo web, `publish` dir, `functions = "netlify/functions"`, SPA redirect, `/api/*` → function redirect, and the `reconcile-stuck-jobs` cron schedule.
5. **DB pooling.** Configure the Drizzle client to connect via the Supabase pooler (port 6543) — see `credit-ledger` and `drizzle-model` skills.
6. **Tooling.** ESLint + Prettier, 2-space indent. Add `.env.example` with env-var NAMES only (see `CLAUDE.md` §6) — never values.
7. **Verify.** `npm run build:web` succeeds and the health Function responds locally.

## Rules & boundaries
- Stay Netlify-compatible; standard Functions must never block on generation.
- Never scaffold anything that calls a provider directly — all generation goes through `src/providers` (the `MusicProvider` seam).
- Commit no secrets.

## After scaffolding
Invoke `update-project-memory` to update `CLAUDE.md` §3 (Current State) and §5 (File Structure Map) to reflect the real repo. Then hand off to `error-envelope` and `drizzle-model`.
