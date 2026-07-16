<!--
MAINTAINER NOTE (stripped from Claude's context):
Keep this file under ~200 lines — longer files reduce instruction adherence.
Update section 3 (Current State) as the project progresses. Do NOT @-import the
PRD/tech-stack here; they are large and would consume context every session.
Reference them as links so Claude opens them on demand.
-->

# CLAUDE.md — Versa (AI Music Creation App)

## 1. Project Identity
- **Name:** Versa (working title) — an AI app that turns a plain-language description into a finished, shareable song (lyrics + music + vocals) in under 2 minutes.
- **Mission:** Let non-musicians create a personalized song *for a specific moment or person* (birthday, wedding, pet tribute, apology) and share it — the "OMG you MADE this?!" reaction is the product.
- **Not building:** a music-production/DAW tool for musicians (that's Suno's turf). Differentiation is **workflow + occasion personalization + shareability**, NOT the underlying model.
- **Success criteria:** North Star = **songs shared per week**. Key guardrails: generation success rate ≥95%, activation (≥1 completed song) ≥55%, positive gross margin per paying user.
- **Full context (read on demand):** [PRD](research/PRD.md) · [Tech stack](research/tech-stack.md) · [Viability analysis](research/viability-analysis.md)

## 2. Technical Context

**Stack (all TypeScript, Netlify-hosted):**
| Layer | Choice |
|---|---|
| Frontend | Expo (React Native) → iOS/Android/web from one codebase; Expo Router |
| State | TanStack Query (server/async) + Zustand (client UI) |
| Backend | Hono API on **Netlify Functions**; REST + webhooks |
| Async jobs | **Netlify Background + Scheduled Functions** (no external queue; Inngest only later if needed) |
| Auth | Supabase Auth (JWT + Postgres RLS) |
| Database | Supabase Postgres + **Drizzle ORM** (SQL migrations in git) |
| Audio storage | **Netlify Blobs** (MVP) → Cloudflare R2 at scale |
| Cache/limits | Upstash Redis (only when needed) |
| Payments | RevenueCat (wraps App Store/Play IAP + Stripe web) |
| Generation | ElevenLabs Music now → Suno official API later, **behind a `MusicProvider` interface** |

**Key architectural decisions & rationale:**
- **Generation is async & webhook-driven.** `create-song` Function kicks off the provider job and returns immediately; provider webhook → `webhook-generation` Function stores audio + flips status; Supabase Realtime pushes to the client. A Scheduled `reconcile-stuck-jobs` Function catches missed webhooks. Standard Functions have a **10s timeout** — never block on generation.
- **`MusicProvider` abstraction is the most important seam.** All generation goes through one interface (`generate`, `getStatus`, `parseWebhook`, `getAudioUrl`). NEVER call a provider directly from app code.
- **Credit ledger controls cost.** Generation API spend dwarfs hosting. Every generation **debits credits BEFORE calling the provider**, inside a DB transaction; refund on failure. `credit_transactions` is append-only.
- **Org-tenant multi-tenancy from day one.** Every user gets a personal default org; all tenant rows carry `org_id`; RLS enforces isolation. Team/agency orgs are a v2 flip, not a rebuild.

**Coding standards & conventions:**
- TypeScript strict mode, end-to-end shared types (DB row → API → UI).
- 2-space indentation; ESLint + Prettier (config lives in repo once scaffolded).
- Drizzle schema is the source of truth for types; generate types from it.
- DB access from Functions **via the Supabase pooler (PgBouncer, port 6543)** — avoids serverless connection exhaustion.
- All list queries filter `deleted_at IS NULL`; enums enforced via DB CHECK constraints.
- Webhooks must be signature-verified and idempotent (dedupe via `webhook_events` unique key).

## 3. Current State
<!-- UPDATE THIS SECTION as work progresses -->
- **Phase:** Meta-system built; **application code not yet scaffolded.**
- **Built so far:** `research/` docs (viability, tech-stack, PRD, skills, agents). **12 subagents** in `.claude/agents/`. **All 36 agent-referenced skills** authored in `.claude/skills/` (one SKILL.md each). No repo scaffold, no schema migrations, no functions yet.
- **In progress:** Next planned artifact = run `/scaffold-project` (Expo + Hono-on-Netlify + Drizzle + `MusicProvider` stub), then let `orchestration-agent` drive the first workstream.
- **Setup notes:** Agent/skill `mcpServers:` refs (`supabase`, `netlify`, `github`, `firecrawl`) must be configured in `.mcp.json` to resolve. New `.claude/agents/` + `.claude/skills/` dirs may need a Claude Code restart to be discovered.
- **Known issues / debt:** None yet (greenfield). Open decisions: final product name, whether to launch paid at MVP or free-credits + waitlist.

## 4. Agent Instructions

**How to approach this codebase:**
- Read the [PRD](research/PRD.md) before implementing any feature — it has the schema (§4), API spec (§5), and feature acceptance criteria (§3).
- Keep MVP scope tight; check PRD §7 (Out of Scope) before adding anything. Favor the shipped, differentiated experience over feature breadth.
- Everything must stay **Netlify-compatible** (see tech-stack.md §7).

**Ask the user before:**
- Adding a new third-party service, dependency, or paid vendor not already in the stack.
- Changing the data model / schema in ways that affect multi-tenancy or the credit ledger.
- Choosing or switching the generation provider.
- Any change that materially affects generation cost per user or introduces a new cost center.

**NEVER do without explicit approval:**
- **Never build on the unofficial `sunoapi.org`** (or any reverse-engineered Suno wrapper) — ToS/legal/dependency risk. Use official APIs only, behind the `MusicProvider` interface.
- **Never call a paid generation provider without first debiting credits** in the same transaction.
- Never bypass RLS or trust a client-supplied `org_id` without verifying membership.
- Never expose secrets/API keys to the Expo client (only `EXPO_PUBLIC_*` anon values reach the client).
- Never promise commercial/licensing rights beyond what the provider's actual terms grant.
- Never commit secrets; never push to main or deploy without being asked.

## 5. File Structure Map
<!-- Aspirational until scaffolded; update once the repo exists. -->
```
/research/            # Source-of-truth planning docs (viability, tech-stack, PRD)
/CLAUDE.md            # This file — persistent project memory (project root)
/app/                 # Expo app (screens, components) — Expo Router routes
/netlify/functions/   # Backend:
    api.ts            #   Hono app, /api/* REST routes
    webhook-generation.ts   # provider callback → store audio → mark complete
    reconcile-stuck-jobs.ts # scheduled sweep for stalled jobs
/src/db/              # Drizzle schema + migrations (schema = type source of truth)
/src/providers/       # MusicProvider interface + ElevenLabs implementation
/src/lib/             # shared utils (credits, moderation, auth helpers)
netlify.toml          # build, redirects, function schedules
```
**Naming conventions:** kebab-case files; Background Functions MUST use a `-background` suffix; DB tables snake_case plural; React components PascalCase.

## 6. External Dependencies
| Service | Purpose | Docs |
|---|---|---|
| Supabase | Postgres, Auth, Realtime | https://supabase.com/docs |
| Netlify | Hosting: web, Functions, Blobs, cron | https://docs.netlify.com |
| ElevenLabs Music | Music generation (launch provider) | (provider API docs) |
| Expo / EAS | Cross-platform app + builds + push | https://docs.expo.dev |
| Drizzle ORM | Schema & migrations | https://orm.drizzle.team |
| RevenueCat | Payments / IAP (fast-follow) | https://www.revenuecat.com/docs |
| Upstash Redis | Rate limiting (when needed) | https://upstash.com/docs/redis |
| Cloudflare R2 | Audio storage at scale | https://developers.cloudflare.com/r2 |

**Env vars needed (names only — set in Netlify, never commit values):**
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL` (pooler:6543), `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `MUSIC_PROVIDER_API_KEY`, `MUSIC_PROVIDER_WEBHOOK_SECRET`, `REVENUECAT_API_KEY` (later).

**MCP servers available:** Supabase (official — SQL/schema/types/logs), Netlify (active — deploys/env/logs). Use these instead of dashboards when possible.

## 7. User Avatar Reminder
- **Who:** "Maya, the Thoughtful Gifter" — 28–45, **not a musician**, active in group chats/social. Motivated to be seen as thoughtful; fears being generic; wants an emotional reaction from someone she cares about.
- **UX principles for this audience:**
  - **No knobs.** Guided occasion flow (who / vibe / details), never a raw DAW-style prompt as the default. Intimidation = instant bounce.
  - **Result-first.** Optimize for a great, personalized song she's proud to send — not for controls.
  - **The share page is a product surface, not an afterthought** — it's the growth loop; a stranger opens it from a chat and it must feel instant and delightful.
  - Fast, forgiving, emotional. Speed to "wow" matters more than fidelity.
