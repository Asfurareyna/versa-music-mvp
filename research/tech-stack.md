# Tech Stack Recommendation: AI Music Creation App

**Date:** 2026-07-15
**Basis:** [research/viability-analysis.md](./viability-analysis.md)
**Budget target:** < $50/month hosting through MVP, until revenue.
**Hosting decision: Netlify (locked in).** Everything below is chosen to run on or cleanly interoperate with Netlify's platform primitives — see [§7 Netlify Compatibility Map](#7-netlify-compatibility-map) for the component-by-component compatibility pass and config.

---

## Guiding principles (carried over from the viability analysis)

Three facts from the viability work shape every choice below:

1. **Generation is async.** A song takes tens of seconds to minutes and comes back via webhook. The single most important architectural decision is **durable background-job orchestration**, not the UI framework.
2. **The music-API bill dwarfs hosting.** At ~$0.02–0.11 per song, generation cost is your dominant variable expense. The $50/month budget is about *infrastructure*; generation cost is a separate line that scales with usage. The stack below is chosen partly to keep infra near-zero so your money goes to generation.
3. **MCP-native where it counts.** Supabase and Netlify both ship official MCP servers (the Netlify one is active in this very Claude Code session), which materially speeds up how we build.

**Recommended language: TypeScript end-to-end.** Node.js won over Python here. The generation providers (ElevenLabs Music, Suno wrappers) are plain REST + webhooks, so Python's ML-library advantage is irrelevant — nobody is running models locally. One language across Expo, the Hono API, Drizzle schema, and Netlify Functions means shared types from database row to UI, which is a real velocity and correctness win for a small team. (Netlify Functions run on Node.js/TypeScript, so this is also the native runtime of our host.)

---

## 1. Frontend Recommendation

### Framework: **Expo (React Native)** with **Expo Router**
- **Docs:** [Expo](https://docs.expo.dev/) · [Expo Router](https://docs.expo.dev/router/introduction/) · [React Native](https://reactnative.dev/)
- **Why:** You asked for cross-platform. Expo gives you **iOS, Android, and web from one React codebase** (web via [react-native-web](https://necolas.github.io/react-native-web/)), plus over-the-air updates, managed native builds ([EAS](https://docs.expo.dev/eas/)), and push notifications — the last is important because generation is async and users will want a "your song is ready" ping. This beats maintaining separate React (web) and React Native (mobile) apps.
- **Alternative considered:** A web-first **Next.js** app is faster to ship and cheaper to host, but locks you out of app stores where a consumer music-creation app arguably belongs. If you decide to validate purely on web first, Next.js is the swap — but Expo keeps the mobile door open at low extra cost.

### Key libraries for our specific features
| Need | Library | Docs |
|---|---|---|
| Audio playback / waveform / background audio | **react-native-track-player** (or `expo-audio` for simpler needs) | [react-native-track-player](https://rntp.dev/) · [expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/) |
| Server/async state, polling job status, caching | **TanStack Query** | [tanstack.com/query](https://tanstack.com/query/latest) |
| Local UI state (composer form, playback UI) | **Zustand** | [zustand docs](https://zustand.docs.pmnd.rs/) |
| Styling (works on native + web) | **NativeWind** (Tailwind for RN) | [nativewind.dev](https://www.nativewind.dev/) |
| Navigation / routing | **Expo Router** | [expo router](https://docs.expo.dev/router/introduction/) |
| Auth client | **Supabase JS** | [supabase-js](https://supabase.com/docs/reference/javascript) |
| Push notifications ("song ready") | **Expo Notifications** | [expo notifications](https://docs.expo.dev/push-notifications/overview/) |

### State management approach
**TanStack Query for server state + Zustand for client state.** This split is deliberate:
- Generation is a long-running server job. TanStack Query owns fetching, caching, retries, and **polling/invalidation** of job status — exactly the async pattern this app lives on. Pair it with Supabase Realtime so a job row flipping to `complete` pushes an update instead of aggressive polling.
- Zustand handles ephemeral UI (the prompt composer, current track, player controls) with almost no boilerplate.
- **Why not Redux:** overkill here. The server-state problem is already solved by TanStack Query, and Redux Toolkit would add ceremony without covering the async job lifecycle any better.

---

## 2. Backend Recommendation

### Runtime & framework: **Node.js + TypeScript**, framework **Hono**
- **Docs:** [Node.js](https://nodejs.org/docs/latest/api/) · [Hono](https://hono.dev/) · [TypeScript](https://www.typescriptlang.org/docs/)
- **Why Hono:** tiny, extremely fast, first-class TypeScript, and runs unchanged on Netlify Functions, Vercel, Cloudflare Workers, or a container. That portability means you're never locked to one host as you scale. Express/Fastify are fine but heavier and less edge-friendly.
- **Why not Python:** covered above — the providers are REST/webhook services, so Python's ML ecosystem buys us nothing, and a single-language stack is faster for a small team.

### The critical piece: async orchestration — **Netlify-native, no external queue needed for MVP**
The "submit generation → wait minutes → receive webhook → store audio → notify user" flow is the heart of the app. Because we're committing to Netlify, we use Netlify's own primitives instead of adding an external orchestrator:

- **Standard Functions** ([docs](https://docs.netlify.com/build/functions/overview/)) — default **10s** timeout. Handle the fast request/response: the `create-song` call (validate user, debit credits, kick off the provider job) and the `webhook-generation` receiver (store audio, mark complete). Neither blocks on generation, so 10s is plenty.
- **Background Functions** ([docs](https://docs.netlify.com/build/functions/background-functions/)) — named with a `-background` suffix, run async up to **15 minutes**, return an immediate `202`, and **auto-retry** on failure (after 1 min, then 2 min). This is the native fallback for provider flows that need polling rather than a webhook, and it covers our entire generation window without any third-party service.
- **Scheduled Functions** ([docs](https://docs.netlify.com/build/functions/scheduled-functions/)) — cron. Run a `reconcile-stuck-jobs` sweep every few minutes to catch jobs where the provider webhook never arrived (poll the provider, update the row). This is the safety net that makes webhook-based generation reliable.

**Why this beats bolting on a queue:** the generation provider does the actual waiting and calls us back via webhook — so for the happy path we don't need a long-running worker at all. Netlify Background + Scheduled Functions cover retries and missed webhooks natively. That's one fewer vendor, one fewer bill, and everything stays inside the Netlify deploy.

- **When to add [Inngest](https://www.inngest.com/docs) later (optional):** if workflows grow into **multi-step** pipelines (generate → auto-master → generate video → notify), need **fan-out**, or need waits **longer than 15 min**, Inngest layers on cleanly via an HTTP `serve` endpoint hosted as a normal Netlify Function — no migration of the rest of the stack. Free tier is 50k runs/month. Start Netlify-native; reach for Inngest only when the workflow complexity earns it.

### API architecture: **REST** (app-facing) + **dedicated webhook endpoints** (provider callbacks)
- REST is the pragmatic choice: it works identically for the Expo client, for the generation provider's async **webhook callbacks**, and for any future third-party integration. The `sunoapi.org`/ElevenLabs async model *is* webhook-based, so you need conventional HTTP endpoints regardless.
- **Optional upgrade:** **tRPC** ([trpc.io](https://trpc.io/)) for the app↔backend calls gives end-to-end type safety with your TypeScript stack. Keep the provider webhooks as plain REST. Adopt tRPC once the API surface stabilizes; don't start with it.
- **Skip GraphQL:** no client-shaping problem here justifies its overhead.

### Authentication strategy: **Supabase Auth**
- **Docs:** [Supabase Auth](https://supabase.com/docs/guides/auth)
- Email/password + OAuth (Apple & Google — **Apple sign-in is required** by App Store rules if you offer any social login), issuing JWTs that flow straight into Postgres **Row Level Security**. No separate auth service to run or pay for, and it's native to the database you're already using. Enforce credit/quota checks server-side in Hono, not just via RLS.

---

## 3. Database Recommendation

### Primary: **Supabase (PostgreSQL)** — your top-stated preference, and the right call
- **Docs:** [Supabase](https://supabase.com/docs) · [Postgres](https://www.postgresql.org/docs/)
- **Why:** it's not just a database — it bundles **Postgres + Auth + Storage + Realtime + Edge Functions** behind excellent DX and an **official MCP server** (see §5). One managed platform covers auth, file storage for audio, and realtime job-status updates. That consolidation is exactly what keeps a solo/small team under budget and moving fast.

### Schema approach: **relational, with Drizzle ORM + SQL migrations in git**
- **ORM/migrations:** [Drizzle ORM](https://orm.drizzle.team/) — lightweight, TypeScript-native, generates types that match your Postgres schema (closing the loop with the frontend). Migrations live in the repo and run in CI.
- **Sketch of core tables:**
  - `users` (mirrors `auth.users`), `profiles`
  - `credits` / `credit_transactions` — **enforce spend limits before every generation** (the cost-control requirement from the viability analysis)
  - `songs` — one row per generation job: `status` (`queued`/`processing`/`complete`/`failed`), `prompt`, `lyrics`, `provider`, `provider_job_id`, `audio_url`, timestamps
  - `generations` — provider request/response metadata for debugging & idempotency
- **RLS everywhere:** each user reads/writes only their own rows.

### Secondary data stores
| Concern | Recommendation | When |
|---|---|---|
| **Audio file storage** | **[Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/)** at MVP (zero-config, native to Netlify compute) → migrate hot/large files to **[Cloudflare R2](https://developers.cloudflare.com/r2/)** at scale | Netlify Blobs is readable/writable directly from any Netlify Function with no provisioning — perfect for MVP. R2's **zero egress fees** win once you're serving audio at volume (egress is the classic surprise bill). Supabase Storage remains a fine alternative if you'd rather keep files next to the DB. |
| **Cache + rate limiting + idempotency keys** | **[Upstash Redis](https://upstash.com/docs/redis)** (serverless, pay-per-request, generous free tier) | Add when you need per-user rate limits or to dedupe webhook retries. Not required day one. |
| **Search** | **Postgres full-text search** (built into Supabase) | Only if you add a public song feed/discovery. No dedicated search engine needed early. |

### Backup & migration strategy
- **Backups:** Supabase Pro includes **daily backups**; enable **Point-in-Time Recovery (PITR)** once you have real user data ([backups docs](https://supabase.com/docs/guides/platform/backups)). Audio in Supabase Storage/R2 is separately durable.
- **Schema migrations:** Drizzle Kit migrations committed to git and applied in CI, so every environment is reproducible. The [Supabase CLI](https://supabase.com/docs/guides/local-development) handles local branches and diffs.
- **Data migrations:** because it's standard Postgres, moving off Supabase later (to RDS, Neon, etc.) is a `pg_dump`/`pg_restore` away — no proprietary lock-in on the data layer.

---

## 4. Infrastructure & Hosting

### Deployment platforms
| Component | Platform | Docs | Why |
|---|---|---|---|
| Web app + API + webhooks | **Netlify** (Functions for the Hono API) | [Netlify](https://docs.netlify.com/) · [Netlify Functions](https://docs.netlify.com/functions/overview/) | Generous free tier, has an **MCP server (active in this session)**, deploys Expo web + serverless Hono cleanly. |
| Async generation + retries | **Netlify Background + Scheduled Functions** | [Background](https://docs.netlify.com/build/functions/background-functions/) · [Scheduled](https://docs.netlify.com/build/functions/scheduled-functions/) | 15-min async execution + cron reconcile — native, no extra vendor. |
| Audio storage | **Netlify Blobs** → Cloudflare R2 at scale | [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/) | Zero-config object storage on Netlify compute. |
| Backend services (DB/Auth/Realtime) | **Supabase** | [Supabase](https://supabase.com/docs) | Consolidated, MCP-native. |
| Mobile builds + OTA updates | **Expo EAS** | [EAS](https://docs.expo.dev/eas/) | Cloud native builds, no local Xcode/Android farm. |
- **Alternative to Netlify:** **Vercel** ([docs](https://vercel.com/docs)) — near-identical fit; pick Netlify here for the MCP integration. If you ever need an always-on Node process (not serverless), **[Railway](https://docs.railway.com/)** or **[Fly.io](https://fly.io/docs/)** are the escape hatch.

### CI/CD
- **GitHub + GitHub Actions** ([docs](https://docs.github.com/actions)): lint/typecheck/test on PR; run Drizzle migrations; deploy web+functions to Netlify; trigger **EAS Build/Submit** for mobile.
- Netlify auto-deploys previews per PR. Use **EAS Update** for over-the-air JS updates so most releases skip app-store review.

### Estimated monthly cost (INFRASTRUCTURE ONLY — excludes generation-API spend)
| Service | MVP (<100 users) | ~1,000 users | ~10,000 users |
|---|---|---|---|
| Netlify (site + all functions + Blobs) | $0 (Free) | $0–19 | **$19** (Pro) + usage |
| Supabase | $0 (Free) | **$25** (Pro) | $25 + usage (~$40–80) |
| Cloudflare R2 (audio, at scale only) | $0 (on Netlify Blobs) | ~$0–5 | ~$10–30 |
| Upstash Redis (rate limits, optional) | $0 | ~$0–10 | ~$10–25 |
| Inngest (only if workflows grow) | $0 (not needed yet) | $0 | $0–50 |
| Expo EAS | $0 (Free) or $19 | $19 | $19–99 |
| Domain | ~$1–2 | ~$1–2 | ~$1–2 |
| **Infra subtotal** | **~$0–20 ✅** | **~$45–75** | **~$90–280** |

*Note: dropping the dedicated queue in favor of Netlify Background/Scheduled Functions removes the Inngest line at MVP entirely — async orchestration is now included in the Netlify bill.*

> ⚠️ **Read this before the numbers mislead you.** The table above is **hosting only** and comfortably meets your **<$50 MVP goal**. The real cost is **generation**: at ~$0.02–0.11/song, 10k users making just 10 songs/month = 100k songs = **$2,000–$11,000/month**. That is the number that must be covered by credits/paywall/subscription — infra is a rounding error next to it. **Gate generation behind a credit system from day one.**

---

## 5. MCP Server Availability

Components with MCP servers we can leverage in Claude Code:

| Component | MCP server | What it enables |
|---|---|---|
| **Supabase** | **Official** — now a first-party Claude connector, ~32 tools ([docs](https://supabase.com/docs/guides/ai-tools/mcp) · [announcement](https://supabase.com/blog/supabase-is-now-an-official-claude-connector)) | Run SQL, design/modify schemas, generate TypeScript types, deploy edge functions, manage branches, read logs, get security advisories — **without leaving Claude Code.** Directly accelerates schema iteration and debugging. |
| **Netlify** | **Official** — *active in this session* ([docs](https://docs.netlify.com/welcome/build-with-ai/netlify-mcp-server/)) | Inspect/manage deploys, projects, and env vars; wire up hosting and debug build/deploy issues conversationally. |
| **GitHub** | Official ([github-mcp-server](https://github.com/github/github-mcp-server)) | Manage PRs/issues/Actions from Claude Code for the CI/CD loop. |
| **Firecrawl** | Available in this session | Ongoing market/competitor and docs research (as used for the viability analysis). |

**What this enables for the dev workflow:** the two services you'll touch most — the database and the host — are both drivable from inside Claude Code. Practically, that means "add a `credits` table with RLS, generate the TS types, and check the deploy logs" becomes a single conversational loop instead of context-switching across three dashboards. It's a concrete reason to prefer Supabase + Netlify over otherwise-comparable alternatives.

> Note: the **generation providers themselves** (ElevenLabs Music / Suno) are consumed via **REST + webhooks**, not MCP — MCP accelerates *building the app*, not *calling the model*.

---

## 6. Integration Map

```
                       ┌─────────────────────────────┐
                       │   Expo app (iOS/Android/Web) │
                       │  TanStack Query + Zustand    │
                       └──────────┬──────────────────┘
                                  │ REST / Supabase JS (JWT)
                                  ▼
   ╔══════════════════════ NETLIFY ══════════════════════════════════╗
   ║  ┌────────────────────────────────────────────────┐              ║
   ║  │  Hono API · Netlify Function: create-song (10s) │              ║
   ║  │  • auth + credit debit  • Drizzle ──► Supabase  │              ║
   ║  └───────┬─────────────────────────────────────────┘              ║
   ║          │ 1. kick off provider job (fast, non-blocking)          ║
   ║          ▼                                                         ║
   ║   ┌───────────────────────┐                                       ║
   ║   │  Music Gen Provider    │  (ElevenLabs Music / Suno official)   ║
   ║   └──────┬────────────────┘                                       ║
   ║          │ 2. webhook callback (audio ready)                      ║
   ║          ▼                                                         ║
   ║  ┌────────────────────────────────────────────────┐              ║
   ║  │  Netlify Function: webhook-generation (10s)     │              ║
   ║  │  • dedupe on provider_job_id                    │              ║
   ║  │  • store audio ──► Netlify Blobs (→ R2 later)   │              ║
   ║  │  • update songs.status=complete ──► Supabase    │              ║
   ║  └────────────────────────────────────────────────┘              ║
   ║  ┌────────────────────────────────────────────────┐              ║
   ║  │  Scheduled Function: reconcile-stuck-jobs (cron)│  safety net  ║
   ║  │  • poll provider for jobs stuck > N min         │              ║
   ║  └────────────────────────────────────────────────┘              ║
   ╚══════════════════════════════════════════════════════════════════╝
                                  │ Realtime push: job status → app
                                  ▼
                    ┌───────────────────────┐
                    │   Supabase             │
                    │  Postgres · Auth ·     │
                    │  Realtime              │
                    └───────────────────────┘  ──► Expo push notif
```

**Flow in words:** app submits a prompt → `create-song` Function validates the user and **debits credits** → kicks off the provider job and returns immediately → provider processes async and **webhooks back** → `webhook-generation` Function dedupes, stores the audio in **Netlify Blobs** (later R2), and flips the `songs` row to `complete` → Supabase Realtime pushes the update to the app and an Expo push notification fires. A **Scheduled Function** sweeps for jobs whose webhook never arrived. No external queue in the critical path — the provider does the waiting, Netlify handles receipt and reconciliation.

### Potential integration pain points
1. **Webhook reliability & idempotency (highest risk).** Providers retry callbacks; you must dedupe on `provider_job_id` (Upstash Redis or a unique constraint) so one song isn't stored twice or credits double-counted. Handle out-of-order and duplicate deliveries explicitly.
2. **The generation provider dependency itself.** Per the viability analysis, **do not build on the unofficial `sunoapi.org`.** Abstract the provider behind a single `MusicProvider` interface in the backend so you can start on **ElevenLabs Music** (official) and swap to **Suno's official API** once accepted into its new partner program — without touching the rest of the stack. This interface is the most important seam in the codebase.
3. **Long jobs vs. serverless timeouts (Netlify specifics).** Standard Netlify Functions time out at **10s** — generation takes minutes, so a standard Function must **never block** on it. Two valid patterns: (a) **webhook-driven** — kick off the job and return; the provider calls you back (preferred, used above); or (b) **Background Function** (`-background` suffix, 15-min limit) if you must poll. The Scheduled reconcile Function backstops missed webhooks. If a single workflow ever needs to exceed 15 min or fan out, that's the signal to add Inngest.
4. **Audio egress cost.** Serving audio at volume gets expensive on bandwidth; Netlify Blobs is fine at MVP but plan the **R2 migration** (zero egress) before you feel the bill.
5. **Expo web vs. native audio parity.** `react-native-track-player` behaves differently on web vs. native; budget time to test playback/background audio on all three targets, or use `expo-audio` for a simpler common denominator early.
6. **RLS + server-side quota double-guard.** RLS protects rows, but credit enforcement must also happen in the API layer before calling a paid provider — belt and suspenders, because a bug here spends real money.
7. **Supabase free-tier auto-pause.** Free projects pause after 7 days of inactivity — fine for MVP, but move to Pro before real users arrive so nobody hits a cold, paused backend.

---

## Summary: the recommended stack at a glance
| Layer | Choice |
|---|---|
| **Frontend** | Expo (React Native) + Expo Router, react-native-track-player, NativeWind |
| **State** | TanStack Query (server) + Zustand (client) |
| **Backend** | Node.js + TypeScript, Hono on **Netlify Functions**, REST + webhooks (tRPC later) |
| **Async jobs** | **Netlify Background + Scheduled Functions** (Inngest optional, later) |
| **Auth** | Supabase Auth (JWT + RLS) |
| **Database** | Supabase Postgres + Drizzle ORM |
| **Storage** | **Netlify Blobs** → Cloudflare R2 at scale |
| **Cache/limits** | Upstash Redis (when needed) |
| **Hosting** | **Netlify** (web + functions + blobs) · Expo EAS (mobile) |
| **CI/CD** | GitHub Actions → Netlify + EAS |
| **MCP leverage** | Supabase (official) · Netlify (active) · GitHub · Firecrawl |
| **Generation** | ElevenLabs Music now → Suno official API when admitted (behind a provider interface) |

**This stack keeps MVP infra at ~$0–20/month (well under your $50 target), is TypeScript end-to-end, is MCP-native for the two services you'll touch most, and is architected around the one thing that actually matters here: durable async job orchestration with strict credit-based cost control.**

---

## 7. Netlify Compatibility Map

Every component vetted against Netlify's platform. Nothing in the stack fights the host.

| Component | Netlify-compatible? | How it runs with Netlify |
|---|---|---|
| **Expo web** | ✅ Native | Static/SSR export published to Netlify with SPA redirect. |
| **Expo mobile (iOS/Android)** | ✅ N/A to host | Built/shipped via **EAS** — Netlify doesn't host mobile binaries (no platform does); unaffected. |
| **Hono API** | ✅ Native | Runs as a Netlify Function via Hono's Netlify adapter — one handler serves all REST routes. |
| **Webhook receiver** | ✅ Native | Standard Function (`webhook-generation`), well within the 10s limit. |
| **Async generation** | ✅ Native | **Background Functions** (15 min) for polling flows; webhook pattern for the happy path. |
| **Scheduled reconcile** | ✅ Native | **Scheduled Functions** (cron) via `netlify.toml`. |
| **Audio storage** | ✅ Native | **Netlify Blobs** from any Function; R2 (S3-compatible) later, also callable from Functions. |
| **Supabase (DB/Auth/Realtime)** | ✅ Over HTTPS | External managed service, called from Functions and the Expo client — host-agnostic. |
| **Upstash Redis** | ✅ Over HTTPS | HTTP/REST Redis, ideal for serverless; no TCP/connection-pool issues on Netlify. |
| **Drizzle ORM** | ✅ | Use Supabase's connection **pooler** (PgBouncer, port 6543) from Functions to avoid exhausting Postgres connections in a serverless environment. |
| **Inngest (optional, later)** | ✅ Native | Hosted as a normal Function via Inngest's `serve` handler if/when added. |
| **GitHub Actions CI/CD** | ✅ | Deploys to Netlify + triggers EAS. |

### `netlify.toml` (starting point)
```toml
[build]
  command = "npm run build:web"     # Expo web export
  publish = "dist"                  # Expo web output dir
  functions = "netlify/functions"

# SPA fallback so Expo Router client routes resolve
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

# Clean API paths → the Hono function
[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200

# Cron safety-net sweep for jobs whose webhook never arrived
[functions."reconcile-stuck-jobs"]
  schedule = "*/5 * * * *"          # every 5 minutes
```

### Function layout
```
netlify/functions/
  api.ts                       # Hono app: /api/* REST routes (create-song, list, credits)
  webhook-generation.ts        # provider callback → store to Blobs → mark complete
  reconcile-stuck-jobs.ts      # scheduled: poll provider for stalled jobs
  generate-background.ts       # (optional) Background Function for polling-only providers
```

### Netlify configuration checklist
- **Env vars** (set in Netlify UI or via the Netlify MCP server): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `MUSIC_PROVIDER_API_KEY`, `MUSIC_PROVIDER_WEBHOOK_SECRET`, `DATABASE_URL` (pooler), `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- **Webhook secret verification** in `webhook-generation` — reject unsigned callbacks.
- **Connection pooling** — always hit Supabase via port 6543 (PgBouncer) from Functions.
- **`EXPO_PUBLIC_` prefix** for any env var the Expo client needs at build time.
- **MCP leverage** — the active Netlify MCP server can create the site, set these env vars, and read deploy/function logs directly from Claude Code.

### The one genuine limitation to design around
Netlify has **no managed database** of its own that fits our needs — which is *fine*, because Supabase (your stated preference) is the database and interoperates over HTTPS with zero friction. (Netlify does now offer a Serverless Postgres add-on, but Supabase wins here for the bundled Auth + Realtime.) Everything else in the stack is either a first-class Netlify primitive or a host-agnostic HTTPS service. **Verdict: the whole architecture is Netlify-compatible, and the async core is now Netlify-native rather than dependent on an outside queue.**
