# Skills Inventory: Versa (AI Music Creation App)

**Date:** 2026-07-15
**Basis:** [PRD](./PRD.md) · [Tech stack](./tech-stack.md) · [CLAUDE.md](../CLAUDE.md)
**Reference:** [Claude Code Skills docs](https://code.claude.com/docs/en/skills)

---

## How to read this

These are the **distinct, repeatable development capabilities** needed to build Versa — each a candidate [Claude Code skill](https://code.claude.com/docs/en/skills) (`.claude/skills/<name>/SKILL.md`) that an agent invokes with `/<name>`. This is deliberately **exhaustive**: it's better to list a skill we end up not needing than to miss one. A "Not needed for MVP" section at the end records the ones we consciously excluded.

**Authoring conventions (from the skills docs):**
- Each skill is a directory with a `SKILL.md`; frontmatter needs a **`description`** (what it does + when to use it — put the key use case first, ≤1,536 chars).
- **Side-effecting skills** (deploy, migrate, commit, purchase) set **`disable-model-invocation: true`** so Claude never triggers them autonomously — you invoke them.
- Reference-only skills (conventions/knowledge) can set `user-invocable: false`.
- Bundle scripts/templates in the skill dir; reference them via `${CLAUDE_SKILL_DIR}`.
- Keep `SKILL.md` under ~500 lines; move heavy reference material to sibling files.

**Complexity key:** 🟢 Simple · 🟡 Moderate · 🔴 Complex

### Summary table

| # | Skill | Category | Complexity |
|---|---|---|---|
| 1 | `scaffold-project` | Infra/Setup | 🔴 |
| 2 | `netlify-function` | Infra/Setup | 🟡 |
| 3 | `manage-env-vars` | Infra/Setup | 🟢 |
| 4 | `drizzle-model` | Database | 🟡 |
| 5 | `generate-migration` | Database | 🟡 |
| 6 | `rls-policy` | Database | 🔴 |
| 7 | `db-repository` | Database | 🟡 |
| 8 | `seed-data` | Database | 🟢 |
| 9 | `supabase-auth` | Auth | 🟡 |
| 10 | `authz-guard` | Auth | 🟡 |
| 11 | `guest-session` | Auth | 🟡 |
| 12 | `music-provider-adapter` | API Integration | 🔴 |
| 13 | `generation-flow` | API Integration | 🔴 |
| 14 | `webhook-handler` | API Integration | 🔴 |
| 15 | `moderation-check` | API Integration | 🟡 |
| 16 | `payments-integration` | API Integration | 🔴 |
| 17 | `push-notifications` | API Integration | 🟡 |
| 18 | `credit-ledger` | Domain Logic | 🔴 |
| 19 | `prompt-builder` | Domain Logic | 🟡 |
| 20 | `share-link-service` | Domain Logic | 🟡 |
| 21 | `expo-screen` | Frontend | 🟡 |
| 22 | `rn-component` | Frontend | 🟢 |
| 23 | `query-hook` | Frontend | 🟡 |
| 24 | `audio-player` | Frontend | 🔴 |
| 25 | `realtime-status` | Frontend | 🟡 |
| 26 | `guided-form-flow` | Frontend | 🟡 |
| 27 | `zod-validation` | Testing/Validation | 🟢 |
| 28 | `unit-tests` | Testing/Validation | 🟡 |
| 29 | `api-integration-tests` | Testing/Validation | 🟡 |
| 30 | `e2e-tests` | Testing/Validation | 🔴 |
| 31 | `deploy-netlify` | Deployment | 🟡 |
| 32 | `eas-build-submit` | Deployment | 🟡 |
| 33 | `ci-pipeline` | Deployment | 🟡 |
| 34 | `rate-limiter` | Error/Logging | 🟡 |
| 35 | `error-envelope` | Error/Logging | 🟢 |
| 36 | `observability-setup` | Error/Logging | 🟡 |
| 37 | `api-docs` | Documentation | 🟢 |
| 38 | `update-project-memory` | Documentation | 🟢 |

---

## Category: Infrastructure & Setup

### 1. `scaffold-project` 🔴
- **Description:** Bootstrap the monorepo: Expo (React Native) app + `netlify/functions` (Hono) + `src/db` (Drizzle) + `src/providers` + `netlify.toml`, wired to the stack in tech-stack.md. Run once at project start.
- **Input:** Project name; confirmation of the stack; target package manager.
- **Output:** A runnable skeleton (Expo web + one health Function deploys to Netlify), `netlify.toml`, base `tsconfig`, ESLint/Prettier, folder layout matching CLAUDE.md §5.
- **Dependencies:** *Libs:* `expo`, `expo-router`, `hono`, `drizzle-orm`, `drizzle-kit`, `@netlify/functions`, TypeScript, ESLint, Prettier. *APIs:* none. *Skills:* none (root skill).
- **Docs:** [Expo](https://docs.expo.dev/) · [Hono](https://hono.dev/) · [Netlify](https://docs.netlify.com/) · [Drizzle](https://orm.drizzle.team/)
- **Complexity:** 🔴 Complex (many moving parts, one-time).
- **Invoke:** `/scaffold-project versa`

### 2. `netlify-function` 🟡
- **Description:** Generate a new Netlify Function of a chosen kind — **standard** (10s), **background** (`-background` suffix, 15 min), or **scheduled** (cron) — with a Hono handler, typed env access, and pooled DB connection.
- **Input:** Function name; kind (standard/background/scheduled); route or cron schedule; whether it needs DB/provider access.
- **Output:** A Function file under `netlify/functions/`, route/redirect or `[functions.*]` schedule entry in `netlify.toml`.
- **Dependencies:** *Libs:* `hono`, `@netlify/functions`. *APIs:* none. *Skills:* `manage-env-vars`.
- **Docs:** [Functions](https://docs.netlify.com/build/functions/overview/) · [Background](https://docs.netlify.com/build/functions/background-functions/) · [Scheduled](https://docs.netlify.com/build/functions/scheduled-functions/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/netlify-function reconcile-stuck-jobs scheduled "*/5 * * * *"`

### 3. `manage-env-vars` 🟢
- **Description:** Add/verify environment variable **names** across local `.env.example` and Netlify (via Netlify MCP), keeping client-safe `EXPO_PUBLIC_*` separate from server secrets. Never commits values.
- **Input:** Var name(s), scope (client/server), environment (dev/prod).
- **Output:** Updated `.env.example`, Netlify env config set, docs note.
- **Dependencies:** *APIs:* Netlify (via MCP). *Skills:* none.
- **Docs:** [Netlify env vars](https://docs.netlify.com/environment-variables/overview/)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/manage-env-vars MUSIC_PROVIDER_API_KEY server prod`

---

## Category: Database Operations

### 4. `drizzle-model` 🟡
- **Description:** Define or modify a table in the Drizzle schema per PRD §4 — columns, types, FKs, CHECK constraints, `org_id` tenancy column, and indexes — as the type source of truth.
- **Input:** Table name; fields/types; relationships; constraints; index needs.
- **Output:** Drizzle table definition in `src/db/schema`, exported types, index declarations.
- **Dependencies:** *Libs:* `drizzle-orm`, `drizzle-kit`. *APIs:* none. *Skills:* `generate-migration` (to apply), `rls-policy` (to secure).
- **Docs:** [Drizzle schema](https://orm.drizzle.team/docs/sql-schema-declaration) · [Postgres types](https://www.postgresql.org/docs/current/datatype.html)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/drizzle-model songs`

### 5. `generate-migration` 🟡 · *side-effecting*
- **Description:** Generate a SQL migration from schema changes and apply it to Supabase (dev branch first). Migrations are committed to git.
- **Input:** Schema diff / migration name; target environment.
- **Output:** Timestamped migration file, applied schema, updated generated types.
- **Dependencies:** *Libs:* `drizzle-kit`, Supabase CLI. *APIs:* Supabase (pooler). *Skills:* `drizzle-model`.
- **Docs:** [Drizzle migrations](https://orm.drizzle.team/docs/migrations) · [Supabase CLI](https://supabase.com/docs/guides/local-development)
- **Frontmatter:** `disable-model-invocation: true` (mutates the DB).
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/generate-migration add-share-links`

### 6. `rls-policy` 🔴
- **Description:** Author and verify Row-Level Security policies enforcing org-tenant isolation: a caller may access rows only where `org_id ∈ their memberships`. Covers select/insert/update/delete per table.
- **Input:** Table name; access rules per operation; role considerations.
- **Output:** SQL RLS policies (in a migration), plus a test asserting cross-org access is denied.
- **Dependencies:** *APIs:* Supabase Postgres. *Skills:* `drizzle-model`, `api-integration-tests`.
- **Docs:** [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- **Complexity:** 🔴 Complex (security-critical; easy to get subtly wrong).
- **Invoke:** `/rls-policy songs`

### 7. `db-repository` 🟡
- **Description:** Generate a typed data-access function/module for a table (list with pagination/cursor, get, insert, soft-delete), always filtering `deleted_at IS NULL` and scoping by `org_id`, using the pooled connection.
- **Input:** Table/entity; required query methods; filter/sort needs.
- **Output:** Repository module in `src/db/repositories`, typed against the Drizzle schema.
- **Dependencies:** *Libs:* `drizzle-orm`. *APIs:* Supabase (pooler:6543). *Skills:* `drizzle-model`.
- **Docs:** [Drizzle queries](https://orm.drizzle.team/docs/select) · [Supabase pooler](https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/db-repository songs`

### 8. `seed-data` 🟢
- **Description:** Seed reference data (occasion `prompt_templates` from PRD §3 F-3) and optional dev/test fixtures.
- **Input:** Which datasets (templates, demo org, sample songs).
- **Output:** Seed script + committed seed data.
- **Dependencies:** *Libs:* `drizzle-orm`. *APIs:* Supabase. *Skills:* `drizzle-model`.
- **Docs:** [Drizzle seeding](https://orm.drizzle.team/docs/seed-overview)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/seed-data templates`

---

## Category: Authentication & Authorization

### 9. `supabase-auth` 🟡
- **Description:** Implement sign-up/sign-in (email+password, Google, **Apple** — required by App Store), session/JWT handling on the Expo client, and the signup trigger that creates a `profile` + personal `organization` + `membership(owner)` + starter credit grant (PRD F-1).
- **Input:** Enabled providers; starter-credit amount; redirect/deep-link config.
- **Output:** Auth screens/hooks (client), Supabase Auth config, signup provisioning trigger/function.
- **Dependencies:** *Libs:* `@supabase/supabase-js`. *APIs:* Supabase Auth, Google/Apple OAuth. *Skills:* `credit-ledger` (starter grant), `drizzle-model`.
- **Docs:** [Supabase Auth](https://supabase.com/docs/guides/auth) · [Expo auth](https://docs.expo.dev/guides/authentication/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/supabase-auth`

### 10. `authz-guard` 🟡
- **Description:** Reusable server-side middleware for Hono that verifies the JWT, resolves the caller's org membership, checks `role` where required, and rejects client-supplied `org_id` that the user isn't a member of. Belt-and-suspenders alongside RLS.
- **Input:** Endpoint; required role (owner/admin/member); tenancy requirements.
- **Output:** Middleware applied to routes; 401/403 handling.
- **Dependencies:** *Libs:* `hono`, `@supabase/supabase-js` (JWT verify). *APIs:* Supabase. *Skills:* `error-envelope`, `db-repository`.
- **Docs:** [Hono middleware](https://hono.dev/docs/guides/middleware) · [Supabase JWT](https://supabase.com/docs/guides/auth/jwts)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/authz-guard POST /api/songs`

### 11. `guest-session` 🟡
- **Description:** Anonymous "first song before signup" flow (PRD F-2): anonymous Supabase session, one-song IP-rate-limited allowance, and re-parenting of guest rows to the real account on conversion.
- **Input:** Guest allowance rules; conversion trigger.
- **Output:** Anonymous auth path + conversion/migration logic.
- **Dependencies:** *Libs:* `@supabase/supabase-js`. *APIs:* Supabase Auth. *Skills:* `rate-limiter`, `credit-ledger`.
- **Docs:** [Supabase anonymous sign-in](https://supabase.com/docs/guides/auth/auth-anonymous)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/guest-session`

---

## Category: External API Integration

### 12. `music-provider-adapter` 🔴
- **Description:** Implement the `MusicProvider` interface (`generate`, `getStatus`, `parseWebhook`, `getAudioUrl`) for a given provider. **The single most important seam** — never call a provider outside it. ElevenLabs Music at launch; Suno official later.
- **Input:** Provider name; API contract (endpoints, auth, webhook shape); model/voice params.
- **Output:** A provider implementation in `src/providers/`, registered behind config; conformance tests.
- **Dependencies:** *Libs:* HTTP client (fetch), `zod` (response parsing). *APIs:* **ElevenLabs Music API** (launch) / Suno official (later). *Skills:* `zod-validation`, `unit-tests`.
- **Docs:** [ElevenLabs API](https://elevenlabs.io/docs/api-reference) · (Suno official API — pending partner access)
- **Complexity:** 🔴 Complex (external contract, error/edge handling).
- **Invoke:** `/music-provider-adapter elevenlabs`

### 13. `generation-flow` 🔴
- **Description:** Wire the end-to-end async generation pipeline (PRD F-5): `create-song` Function → credit debit → provider kickoff → status `queued/processing`; completion via webhook; `reconcile-stuck-jobs` fallback. Non-blocking; respects the 10s Function limit.
- **Input:** Provider adapter; credit cost per generation; timeout/reconcile thresholds.
- **Output:** `create-song` route + orchestration glue + reconcile scheduled Function.
- **Dependencies:** *Libs:* `hono`. *APIs:* provider, Supabase. *Skills:* `music-provider-adapter`, `credit-ledger`, `webhook-handler`, `moderation-check`, `netlify-function`.
- **Docs:** [Background Functions](https://docs.netlify.com/build/functions/background-functions/) · [Realtime](https://supabase.com/docs/guides/realtime)
- **Complexity:** 🔴 Complex (the core loop).
- **Invoke:** `/generation-flow`

### 14. `webhook-handler` 🔴
- **Description:** Generate a signature-verified, **idempotent** webhook receiver (dedupe on `webhook_events` unique key), fast enough for the 10s limit — used for provider callbacks (store audio → mark complete → notify) and payment callbacks.
- **Input:** Source (provider/payments); signature scheme; payload shape; post-processing action.
- **Output:** Webhook Function with verification + dedupe + handler; unit tests for replay/duplicate/out-of-order.
- **Dependencies:** *Libs:* `hono`, crypto. *APIs:* provider/payment provider. *Skills:* `netlify-function`, `credit-ledger`, `push-notifications`, `error-envelope`.
- **Docs:** [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/) · [Webhook security patterns](https://docs.svix.com/receiving/verifying-payloads/why)
- **Complexity:** 🔴 Complex (idempotency + security).
- **Invoke:** `/webhook-handler generation`

### 15. `moderation-check` 🟡
- **Description:** Screen inbound prompts and generated lyrics (PRD F-17); block disallowed content **with no credit charge** and log the attempt. Liability protection.
- **Input:** Text to screen; policy thresholds; where in the flow (pre-generation / post-lyrics).
- **Output:** Moderation helper returning allow/block + reason; wired into `generation-flow`.
- **Dependencies:** *APIs:* a moderation API (OpenAI/Anthropic moderation or provider-native). *Skills:* `error-envelope`.
- **Docs:** [OpenAI moderation](https://platform.openai.com/docs/guides/moderation) · [Anthropic safety](https://docs.anthropic.com/en/docs/test-and-evaluate/strengthen-guardrails)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/moderation-check`

### 16. `payments-integration` 🔴 · *side-effecting*
- **Description:** Integrate RevenueCat (wrapping App Store/Play IAP + Stripe web) for credit packs/subscriptions (PRD F-15); credit the ledger idempotently from the payment webhook; store entitlement in `subscriptions`.
- **Input:** Product/price catalog; plan→credit mapping; store credentials.
- **Output:** Purchase flow (client) + entitlement webhook + ledger crediting.
- **Dependencies:** *Libs:* `react-native-purchases` (RevenueCat), Stripe (web). *APIs:* RevenueCat, App Store/Play, Stripe. *Skills:* `credit-ledger`, `webhook-handler`.
- **Docs:** [RevenueCat](https://www.revenuecat.com/docs/) · [Stripe](https://docs.stripe.com/) · [Apple IAP rules](https://developer.apple.com/in-app-purchase/)
- **Frontmatter:** `disable-model-invocation: true`.
- **Complexity:** 🔴 Complex (store compliance + money).
- **Invoke:** `/payments-integration`

### 17. `push-notifications` 🟡
- **Description:** "Your song is ready/failed" push (PRD F-13): register device tokens (`push_tokens`), send via Expo Push from `webhook-generation`, respect notification prefs.
- **Input:** Trigger event; token; message template.
- **Output:** Token registration endpoint + send helper + wiring.
- **Dependencies:** *Libs:* `expo-notifications`, `expo-server-sdk`. *APIs:* Expo Push. *Skills:* `webhook-handler`, `db-repository`.
- **Docs:** [Expo Notifications](https://docs.expo.dev/push-notifications/overview/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/push-notifications`

---

## Category: Domain Logic (Versa-specific)

### 18. `credit-ledger` 🔴
- **Description:** Implement the append-only credit system (PRD F-9): atomic **debit-before-generate**, refund-on-failure, grants and purchases, all in a DB transaction with `balance_after` snapshots and idempotency keys; enforce `credit_balance >= 0`. The cost-control backbone.
- **Input:** Operation (debit/refund/grant/purchase); amount; org/user; idempotency key.
- **Output:** Transactional ledger service + `credit_transactions` writes + org balance update; tests for concurrency/double-spend.
- **Dependencies:** *Libs:* `drizzle-orm` (transactions). *APIs:* Supabase. *Skills:* `drizzle-model`, `unit-tests`.
- **Docs:** [Drizzle transactions](https://orm.drizzle.team/docs/transactions)
- **Complexity:** 🔴 Complex (money-adjacent, concurrency-sensitive).
- **Invoke:** `/credit-ledger`

### 19. `prompt-builder` 🟡
- **Description:** Compile guided occasion-form answers (recipient, vibe chips, details, genre) into a structured provider prompt + lyric guidance (PRD F-3), driven by `prompt_templates.prompt_recipe`.
- **Input:** Occasion key; form answers; template recipe.
- **Output:** A prompt-builder module mapping answers → provider `generate` input.
- **Dependencies:** *Skills:* `music-provider-adapter`, `seed-data` (templates).
- **Docs:** [ElevenLabs prompting](https://elevenlabs.io/docs) · (provider prompt guides)
- **Complexity:** 🟡 Moderate (quality-critical — drives the "wow").
- **Invoke:** `/prompt-builder`

### 20. `share-link-service` 🟡
- **Description:** Create/revoke unguessable public share links (PRD F-10) and the **public listening page** data endpoint that exposes only whitelisted fields, increments `play_count`, and serves Open Graph tags for rich chat/social previews. This is the growth loop.
- **Input:** Song id; recipient label; revoke requests.
- **Output:** `share_links` service + public `GET /api/public/songs/:token` Function + OG metadata.
- **Dependencies:** *Libs:* crypto (token), `hono`. *APIs:* Supabase, Netlify Blobs (signed URL). *Skills:* `db-repository`, `rate-limiter`.
- **Docs:** [Open Graph](https://ogp.me/) · [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/share-link-service`

---

## Category: Frontend Component Generation

### 21. `expo-screen` 🟡
- **Description:** Scaffold a new Expo Router screen (route, layout, navigation, loading/empty/error states) styled with NativeWind, working on iOS/Android/web.
- **Input:** Screen name/route; data needs; navigation placement.
- **Output:** Route file under `app/`, wired into the router.
- **Dependencies:** *Libs:* `expo-router`, `nativewind`. *Skills:* `query-hook`, `rn-component`.
- **Docs:** [Expo Router](https://docs.expo.dev/router/introduction/) · [NativeWind](https://www.nativewind.dev/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/expo-screen library`

### 22. `rn-component` 🟢
- **Description:** Generate a reusable, accessible React Native component (NativeWind, typed props, WCAG labels) that renders on native + web.
- **Input:** Component name; props; variants; a11y requirements.
- **Output:** Component + type defs (+ optional story/test).
- **Dependencies:** *Libs:* `react-native`, `nativewind`. *Skills:* none.
- **Docs:** [React Native](https://reactnative.dev/docs/components-and-apis) · [RN accessibility](https://reactnative.dev/docs/accessibility)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/rn-component OccasionCard`

### 23. `query-hook` 🟡
- **Description:** Generate a TanStack Query hook (query or mutation) bound to an API endpoint, with caching, optimistic updates, and error handling — the standard client data pattern.
- **Input:** Endpoint; method; cache/invalidation keys; input/output types.
- **Output:** Typed hook in `app/hooks/`.
- **Dependencies:** *Libs:* `@tanstack/react-query`. *Skills:* `api-docs` (contract), `error-envelope`.
- **Docs:** [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/query-hook useCreateSong`

### 24. `audio-player` 🔴
- **Description:** Build the audio player (PRD F-8): play/pause/scrub, background playback + lock-screen controls (native), graceful web fallback, streaming from signed Blob/R2 URLs. Cross-platform parity is a known risk.
- **Input:** Track source; controls needed; platform targets.
- **Output:** Player component + playback state (Zustand), native + web tested.
- **Dependencies:** *Libs:* `react-native-track-player` (native) / `expo-audio` (fallback), `zustand`. *Skills:* `rn-component`, `e2e-tests`.
- **Docs:** [react-native-track-player](https://rntp.dev/) · [expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/)
- **Complexity:** 🔴 Complex (platform differences).
- **Invoke:** `/audio-player`

### 25. `realtime-status` 🟡
- **Description:** Supabase Realtime hook that subscribes to a song row and reflects `queued→processing→complete/failed` in the UI without polling (PRD F-5).
- **Input:** Table/row filter; status field; UI mapping.
- **Output:** Realtime subscription hook + reconnection handling.
- **Dependencies:** *Libs:* `@supabase/supabase-js`, `@tanstack/react-query`. *APIs:* Supabase Realtime. *Skills:* `query-hook`.
- **Docs:** [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/realtime-status song`

### 26. `guided-form-flow` 🟡
- **Description:** Build the multi-step occasion creation flow (PRD F-3): template picker → dynamic per-occasion fields (from `fields_schema`) → validated submit; draft state in Zustand; "no knobs" UX for non-musicians.
- **Input:** Occasion templates; field schemas; validation rules.
- **Output:** Guided flow screens + form state + submit mutation.
- **Dependencies:** *Libs:* `react-hook-form` or equivalent, `zod`, `zustand`. *Skills:* `zod-validation`, `query-hook`, `expo-screen`.
- **Docs:** [React Hook Form](https://react-hook-form.com/) · [Zod](https://zod.dev/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/guided-form-flow birthday`

---

## Category: Testing & Validation

### 27. `zod-validation` 🟢
- **Description:** Author Zod schemas for request/response and form validation, enforced **server-side** in Hono and reused client-side; caps lengths per PRD §4 (prompt ≤4000, free-text ≤800, etc.).
- **Input:** Entity/endpoint; field rules.
- **Output:** Shared Zod schemas + validation middleware.
- **Dependencies:** *Libs:* `zod`, `@hono/zod-validator`. *Skills:* `error-envelope`.
- **Docs:** [Zod](https://zod.dev/) · [Hono validation](https://hono.dev/docs/guides/validation)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/zod-validation create-song`

### 28. `unit-tests` 🟡
- **Description:** Generate unit tests (Vitest) for domain logic — especially the credit ledger, prompt-builder, provider adapters, and webhook idempotency.
- **Input:** Module under test; edge cases.
- **Output:** Test files + fixtures; runs in CI.
- **Dependencies:** *Libs:* `vitest`. *Skills:* the module being tested.
- **Docs:** [Vitest](https://vitest.dev/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/unit-tests credit-ledger`

### 29. `api-integration-tests` 🟡
- **Description:** Integration tests hitting the Hono API against a test Supabase (or branch), asserting auth, **RLS cross-org denial**, credit debits/refunds, and error envelopes.
- **Input:** Endpoint(s); auth scenarios; tenancy cases.
- **Output:** Integration test suite + test-DB setup/teardown.
- **Dependencies:** *Libs:* `vitest`/`supertest`, Supabase CLI. *APIs:* Supabase (test). *Skills:* `rls-policy`, `authz-guard`.
- **Docs:** [Supabase local testing](https://supabase.com/docs/guides/local-development/testing/overview)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/api-integration-tests songs`

### 30. `e2e-tests` 🔴
- **Description:** End-to-end tests of the core journey (create → generate → play → share) on mobile (Maestro/Detox) and web (Playwright), including the async completion path.
- **Input:** User journey; platforms; provider mock/sandbox.
- **Output:** E2E specs + CI wiring + provider stub.
- **Dependencies:** *Libs:* `@playwright/test` (web), Maestro/Detox (mobile). *Skills:* `audio-player`, `generation-flow`.
- **Docs:** [Playwright](https://playwright.dev/) · [Maestro](https://maestro.mobile.dev/) · [Detox](https://wix.github.io/Detox/)
- **Complexity:** 🔴 Complex (async + cross-platform).
- **Invoke:** `/e2e-tests create-and-share`

---

## Category: Deployment & Infrastructure

### 31. `deploy-netlify` 🟡 · *side-effecting*
- **Description:** Deploy web + Functions to Netlify (preview or production), verifying build, redirects, schedules, and env vars via the Netlify MCP.
- **Input:** Environment (preview/prod); build confirmation.
- **Output:** A deployed site + deploy URL + status report.
- **Dependencies:** *APIs:* Netlify (MCP/CLI). *Skills:* `manage-env-vars`, `ci-pipeline`.
- **Docs:** [Netlify CLI](https://docs.netlify.com/cli/get-started/) · [Netlify MCP](https://docs.netlify.com/welcome/build-with-ai/netlify-mcp-server/)
- **Frontmatter:** `disable-model-invocation: true`.
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/deploy-netlify production`

### 32. `eas-build-submit` 🟡 · *side-effecting*
- **Description:** Build native iOS/Android binaries and submit to stores via EAS; publish OTA JS updates via EAS Update.
- **Input:** Platform(s); build profile; submit vs OTA.
- **Output:** EAS build/submit run + OTA update.
- **Dependencies:** *Libs:* `eas-cli`. *APIs:* EAS, App Store Connect, Google Play. *Skills:* none.
- **Docs:** [EAS Build](https://docs.expo.dev/build/introduction/) · [EAS Update](https://docs.expo.dev/eas-update/introduction/)
- **Frontmatter:** `disable-model-invocation: true`.
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/eas-build-submit ios production`

### 33. `ci-pipeline` 🟡
- **Description:** Author GitHub Actions workflows: lint/typecheck/test on PR, run migrations, deploy web+Functions to Netlify, trigger EAS. Preview per PR.
- **Input:** Steps to include; secrets (names); triggers.
- **Output:** `.github/workflows/*.yml`.
- **Dependencies:** *APIs:* GitHub Actions, Netlify, EAS. *Skills:* `deploy-netlify`, `unit-tests`.
- **Docs:** [GitHub Actions](https://docs.github.com/actions)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/ci-pipeline`

---

## Category: Error Handling & Logging / Observability

### 34. `rate-limiter` 🟡
- **Description:** Upstash Redis-backed rate limiting: per-user generation limits (5/min, 30/hr), per-IP public/guest limits, webhook exemptions. Backstops the economic (credit) limiter.
- **Input:** Route; limit window; key (user/IP).
- **Output:** Rate-limit middleware + config.
- **Dependencies:** *Libs:* `@upstash/ratelimit`, `@upstash/redis`. *APIs:* Upstash. *Skills:* `error-envelope`.
- **Docs:** [Upstash Ratelimit](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/rate-limiter POST /api/songs`

### 35. `error-envelope` 🟢
- **Description:** Standard error handling: the `{ error: { code, message } }` envelope (PRD §5), a Hono error middleware, typed error classes, and safe messages that never leak internals/secrets.
- **Input:** Error taxonomy; endpoint conventions.
- **Output:** Shared error module + middleware.
- **Dependencies:** *Libs:* `hono`. *Skills:* none (foundational — most others depend on it).
- **Docs:** [Hono error handling](https://hono.dev/docs/api/exception)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/error-envelope`

### 36. `observability-setup` 🟡
- **Description:** Wire product analytics + logging: funnel events (signup, create, complete, share, download, purchase — PRD §8), generation success-rate/cost metrics, and structured Function logs (readable via Netlify MCP). Feeds the success metrics.
- **Input:** Events to track; PII rules; log fields.
- **Output:** Analytics client + event helpers + logging conventions.
- **Dependencies:** *Libs:* `posthog-js`/`posthog-react-native`. *APIs:* PostHog, Netlify logs. *Skills:* none.
- **Docs:** [PostHog](https://posthog.com/docs) · [Netlify logs](https://docs.netlify.com/monitor-sites/logs/)
- **Complexity:** 🟡 Moderate.
- **Invoke:** `/observability-setup`

---

## Category: Documentation Generation

### 37. `api-docs` 🟢
- **Description:** Generate/maintain API reference from the Hono routes + Zod schemas (OpenAPI), keeping it in sync with PRD §5.
- **Input:** Route modules; schema sources.
- **Output:** OpenAPI spec + rendered docs.
- **Dependencies:** *Libs:* `@hono/zod-openapi`, `zod`. *Skills:* `zod-validation`.
- **Docs:** [Hono Zod OpenAPI](https://hono.dev/examples/zod-openapi) · [OpenAPI](https://spec.openapis.org/)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/api-docs`

### 38. `update-project-memory` 🟢
- **Description:** Keep [CLAUDE.md](../CLAUDE.md) current — update §3 Current State and §5 File Structure Map as code lands; enforce the ~200-line limit and the "never build on sunoapi.org / debit-before-generate" rules.
- **Input:** What changed (built/in-progress/debt).
- **Output:** Updated CLAUDE.md.
- **Dependencies:** *Skills:* none.
- **Docs:** [Claude Code memory](https://code.claude.com/docs/en/memory)
- **Complexity:** 🟢 Simple.
- **Invoke:** `/update-project-memory`

---

## Not needed for MVP (consciously excluded)

Mapped to PRD §7 (Out of Scope) — recorded so we don't accidentally build them:

| Candidate skill | Why excluded |
|---|---|
| `search-indexing` (Postgres FTS / external search) | No discovery feed in MVP; Postgres FTS only if a public feed appears (v2). |
| `voice-cloning` | "Sing in my voice" is out for MVP (consent/safety/cost). |
| `dsp-distribution` (Spotify/Apple Music delivery) | No DSP delivery in MVP. |
| `karaoke-sync-view` | Store timestamps if free, but no synced-lyrics UI. |
| `team-org-management` (invites/seats/roles UI) | Schema is multi-tenant-ready; team UIs are a v2 flip, not MVP. |
| `i18n-localization` | English-first; translation later. |
| `referral-engine` | Growth loop is share links in MVP; attributed referrals are v2. |
| `stem-editor` / DAW features | Contradicts the "no knobs" avatar; Suno's territory. |
| `r2-migration` | Netlify Blobs suffices at MVP; R2 move is a scale-time task. |
| `inngest-workflow` | Netlify Background/Scheduled Functions cover MVP; add only if workflows exceed 15 min or need fan-out. |

---

## Build-order note (dependency-aware)
Foundational skills unlock the rest: **`scaffold-project` → `error-envelope` → `drizzle-model`/`generate-migration`/`rls-policy` → `credit-ledger` → `supabase-auth`/`authz-guard` → `music-provider-adapter` → `generation-flow` (needs `webhook-handler`, `moderation-check`) → frontend (`audio-player`, `guided-form-flow`, `realtime-status`) → `share-link-service` → testing/CI/observability.** The critical path runs through the async **`generation-flow`** and the **`credit-ledger`** — the two areas both prior docs flag as make-or-break.

---

*End of skills inventory. Companion docs: [PRD.md](./PRD.md), [tech-stack.md](./tech-stack.md), [viability-analysis.md](./viability-analysis.md).*
