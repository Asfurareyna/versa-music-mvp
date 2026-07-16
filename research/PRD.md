# Product Requirements Document: **Versa** (working title)
### AI Music Creation App

**Version:** 1.0 (MVP)
**Date:** 2026-07-15
**Basis:** [research/viability-analysis.md](./viability-analysis.md) · [research/tech-stack.md](./tech-stack.md)
**Status:** Draft for build

> **How to read this document.** A developer new to the project should be able to read top-to-bottom and know what to build. Sections 1–2 define *who and why*, section 3 defines *what*, sections 4–5 define *how it's structured*, and sections 6–8 define *quality bars and success*. Where this PRD makes a product bet (e.g. the chosen wedge), it says so explicitly.

---

## 1. Executive Summary

### What we're building
**Versa is a mobile-and-web app that turns a plain-language description — an occasion, a feeling, a person, a vibe — into a finished, shareable song with original lyrics, music, and vocals in under two minutes.** The user types (or speaks) what they want ("an upbeat folk song for my mom's 60th birthday, mention her garden and her dog Biscuit"), Versa generates the track via a best-in-class music model, and the user can play, refine, download, and share it. Under the hood, Versa is a thin, well-designed experience layer over a swappable third-party generation engine (ElevenLabs Music at launch), with strict credit-based cost control.

### Primary value proposition
**"A song made *for this exact moment* — in the time it takes to write a text message."** Versa is not a music-production tool for aspiring musicians (that's Suno's turf). It is a **personal-expression and gifting tool for non-musicians** who have something to say and want it to land as a song. The magic isn't "make music" — it's "make *this* song, about *this* person, right now."

### The strategic wedge (why we won't just be a Suno clone)
The viability analysis was blunt: a generic "prompt → song" wrapper competes head-on with Suno's own app and has no moat. So the MVP deliberately narrows to **occasion-driven, personalized songs meant to be *given* and *shared*** — birthdays, weddings, anniversaries, apologies, inside jokes, pet tributes, team celebrations. This wedge is:
- **Emotionally motivated** (people pay for gifts and moments, not for "10 more songs").
- **Inherently viral** (the artifact is *made to be sent to someone* — every successful song is a share).
- **Differentiated by workflow, not model** — occasion templates, a guided "who's it for" flow, and one-tap sharing, none of which a generic generator nails.

### Target user persona (psychographic)
**"Maya, the Thoughtful Gifter."** 28–45, not a musician, active on group chats and social. She over-indexes on *meaning*: she's the friend who makes the photo slideshow, writes the heartfelt caption, remembers the anniversary. Her **motivation** is to be seen as thoughtful and to make people feel special. Her **fear** is being generic — sending the same gift card everyone else sends, or looking like she didn't try. Her **goal** is a reaction: the screenshot of her friend crying-laughing, the "OMG you MADE this?!" reply. She is intimidated by "real" music software and will bounce instantly if the tool feels like a DAW. She does not want knobs; she wants a *result she's proud to send*.

---

## 2. User Avatar Deep Dive

### Who exactly is this for?
**Primary avatar — Maya, the Thoughtful Gifter (B2C, MVP focus).**
- Non-musician. Comfortable with consumer apps (Canva, CapCut, Instagram), not creative pro tools.
- Occasion-driven usage: birthdays, weddings, breakups-to-friendships, new babies, pet memorials, "just because."
- Values emotional payload and shareability over audio fidelity or genre authenticity.
- Willing to pay per-song or a small subscription *for a specific moment*, less so for open-ended "credits."

**Secondary avatar — "Devin, the Content Creator" (B2C, watch for demand).** Podcasters, short-form video makers, small streamers who need original, drama-free background tracks and intros. Included in schema/architecture but **not** the marketing focus of MVP.

**Tertiary/architectural — "Orgs" (B2B, future).** Marketing agencies, event planners, small studios who want shared credit pools and multiple seats. The multi-tenant architecture (Section 4) exists to make this a v2 expansion without a rebuild, **not** an MVP feature.

### Their current painful workflow (the "before")
Today, when Maya wants a personalized song, she has bad options:
1. **Commission a musician** on Fiverr/Cameo — $50–500, 3–10 day turnaround, awkward back-and-forth, high risk it's not what she pictured. Kills spontaneity.
2. **Write lyrics herself** to an existing song — feels amateur, copyright-murky to share publicly, and she can't actually produce it.
3. **Use Suno directly** — powerful but overwhelming: genre tags, "styles," model versions, a library UI built for people who want to *make music*, not *make one gift*. She doesn't know what "v4.5" means or why she'd extend a track. She gets a decent song but the experience is cold and generic, and there's no "for Grandma" scaffolding.
4. **Give up** and send a GIF.

The pain is: **high effort or high cost or high intimidation — and none of it feels personal enough for the reaction she wants.**

### What success looks like for them (the "after")
- She opens Versa, taps "Birthday," answers 4 friendly questions (who, vibe, 3 things about them, their name), and taps Create.
- 90 seconds later she has a real song that names her mom, references the garden and Biscuit, and sounds genuinely good.
- She can nudge it ("more upbeat," "make the chorus about the dog") and regenerate.
- She sends a link. Her mom plays it and cries. Maya screenshots the reply.
- **Success = an emotional reaction she caused, with near-zero effort and no musical skill.**

### What would make them tell a colleague about it
- **The reaction moment.** The single biggest driver: someone she sent a song to reacted strongly, and *she wants to reproduce that feeling for herself* by recommending it. Word of mouth is the reaction, secondhand.
- **"You won't believe I made this in two minutes."** Low-effort/high-output stories are inherently tellable.
- **The share itself is the ad.** Every shared song link is a branded landing page a non-user hears and sees. Virality is built into the core artifact, not bolted on.
- **Delight and surprise** — that it actually used the specific details she gave. The personalization is the "wow."

---

## 3. Feature Specification

Priorities: **P0** = MVP-critical (no launch without it) · **P1** = important (fast-follow, launch-adjacent) · **P2** = nice-to-have (post-launch).

Each feature: user story · acceptance criteria · priority · technical notes.

### 3.1 Account & Identity

**F-1 — Sign up / sign in** · **P0**
- *As a new user, I want to create an account with email or a social login so that my songs are saved and I can access them across devices.*
- **Acceptance criteria:**
  - User can sign up/in with email+password, Google, and **Apple** (Apple required by App Store rules once any social login exists).
  - On first sign-up, a `profile` row and a **personal default `organization`** + `membership(role=owner)` are created automatically.
  - New users receive a starter credit grant (see F-9).
  - Session persists; JWT is issued by Supabase Auth and accepted by the API.
- **Tech notes:** Supabase Auth; RLS keyed on `auth.uid()`. Default-org creation via a Postgres trigger or the `create-song`-adjacent onboarding function. See Section 4 multi-tenancy.

**F-2 — Guest/anonymous first song** · **P1**
- *As a first-time visitor, I want to generate one song before signing up so that I can experience the magic before committing.*
- **Acceptance criteria:** An anonymous user can create exactly one song; to save/share/download or make a second, they must sign up; the guest song is migrated to their account on sign-up.
- **Tech notes:** Supabase anonymous sign-in; guest gets a temporary user + org; on conversion, re-parent rows. Rate-limited by IP (Section 5).

### 3.2 Song Creation (the core loop)

**F-3 — Guided occasion-based creation** · **P0**
- *As a thoughtful gifter, I want to pick an occasion and answer a few friendly questions so that I get a personalized song without knowing anything about music.*
- **Acceptance criteria:**
  - Home screen presents occasion templates (Birthday, Anniversary, Wedding, New Baby, Pet, Apology/Make-up, Congrats, Just Because, Custom).
  - Selecting a template opens a 3–5 field guided form (recipient name, relationship, vibe/mood chips, 2–4 personal details, optional genre).
  - The form compiles into a structured generation prompt; the user never has to write a raw prompt (but *can*, via "Custom").
  - "Create" is disabled until minimum required fields are filled and the user has ≥1 credit.
- **Tech notes:** Templates stored in DB (`prompt_templates`) so they're editable without a deploy. Form → prompt-builder maps answers to lyric guidance + style. Front end: Expo + guided flow; Zustand holds draft form state; TanStack Query issues the create mutation.

**F-4 — Raw/advanced prompt mode** · **P1**
- *As a returning user, I want to write my own free-text description and optionally pick a genre/mood so that I have more control when I know what I want.*
- **Acceptance criteria:** Free-text prompt field (≤ 800 chars), optional genre/mood selectors, optional "instrumental only" toggle, optional bring-your-own-lyrics field.
- **Tech notes:** Same `create-song` endpoint; `input_mode='advanced'`. Validate/limit lengths server-side.

**F-5 — Song generation & async status** · **P0**
- *As a user, I want to submit my request and watch it progress so that I know it's working and when it's ready.*
- **Acceptance criteria:**
  - On submit, a `song` row is created with `status=queued`, and **credits are debited atomically** before the provider is called (fail closed if insufficient).
  - The UI immediately shows a "composing…" state with realtime progress; it does not block.
  - When generation completes, the song appears playable within the app **without a manual refresh**.
  - On failure, the user sees a friendly error and **credits are refunded**; the song shows `status=failed` with a Retry option.
  - End-to-end p50 time-to-playable ≤ **90s**, p95 ≤ **150s** (subject to provider).
- **Tech notes:** This is the critical async flow from tech-stack.md. `create-song` Netlify Function (fast, non-blocking) → provider kickoff → provider webhook → `webhook-generation` Function stores audio to **Netlify Blobs** and flips status → **Supabase Realtime** pushes to the client. Scheduled `reconcile-stuck-jobs` Function backstops missed webhooks. Provider calls go through the **`MusicProvider` interface** (ElevenLabs Music at launch; Suno official later) — see F-16.

**F-6 — Refine / regenerate** · **P0**
- *As a user, I want to tweak my song with plain-language nudges so that I can get it closer to what I imagined without starting over.*
- **Acceptance criteria:**
  - From a completed song, user can request a variation with a text nudge ("more upbeat," "make the chorus about the dog") and/or edited fields.
  - Regeneration costs credits (same as a new generation) and creates a **new version** linked to the original (`parent_song_id`), preserving history.
  - User can compare/switch between versions of the same song.
- **Tech notes:** `songs.parent_song_id` self-reference; version list per root. Each variation is a fresh provider job. Do **not** overwrite the prior audio.

**F-7 — Lyrics preview & light editing** · **P1**
- *As a user, I want to see and lightly edit the lyrics before/after generation so that names and details are exactly right.*
- **Acceptance criteria:** Generated lyrics are displayed; user can edit text and regenerate audio from edited lyrics; profanity/name errors are user-correctable.
- **Tech notes:** Store `lyrics` on the song; edited lyrics feed the provider's lyric input on regenerate. Some providers return timestamped lyrics — store if available for future karaoke view (P2).

### 3.3 Playback, Library & Sharing

**F-8 — Playback & library** · **P0**
- *As a user, I want to play my songs and see all of them in one place so that I can revisit and reuse them.*
- **Acceptance criteria:**
  - In-app audio player: play/pause, scrub, background playback (mobile), continues across screens.
  - Library lists the user's songs with status, artwork, occasion, date; filter by status; newest first.
  - Only completed songs are playable; queued/failed show appropriate states.
- **Tech notes:** `react-native-track-player` (native) / `expo-audio` fallback; audio streamed from Netlify Blobs (later R2) via signed URLs. Paginated `GET /api/songs`.

**F-9 — Credits & metering** · **P0**
- *As a user, I want to see how many songs I can make and be stopped before I accidentally overspend so that pricing is transparent.*
- **Acceptance criteria:**
  - Visible credit balance; each generation/regeneration costs a defined number of credits.
  - Generation is **blocked** at zero balance with a clear upsell.
  - Every debit/credit/refund is recorded in an auditable ledger.
  - Starter grant on signup (e.g., enough for ~2–3 songs).
- **Tech notes:** **This is the cost-control mandate from both prior docs.** Append-only `credit_transactions` ledger; balance = sum (or cached materialized balance with ledger source of truth). Debit **before** provider call, refund on failure, all inside a transaction. Enforce server-side in the API layer, not just RLS.

**F-10 — Share links (public listening page)** · **P0**
- *As a gifter, I want to send a link that anyone can open and play without an account so that the recipient just hears the song.*
- **Acceptance criteria:**
  - User generates a shareable link for a completed song.
  - The link opens a branded, mobile-first public page: artwork, title, "made for [recipient]," player, and a soft "make your own" CTA.
  - No auth required to listen; link can be revoked.
  - Optional: shows a play count to the creator.
- **Tech notes:** `share_links` table with unguessable token; public read path bypasses RLS via a dedicated Function that validates the token. **This page is the primary growth loop** — treat it as a product surface, not an afterthought. Open Graph tags for rich previews in chats/social.

**F-11 — Download / export** · **P0**
- *As a user, I want to download my song as an audio file so that I can post it or keep it.*
- **Acceptance criteria:** Download completed song as MP3 (P0) / WAV (P1 if provider supports); respects credit/plan entitlements; download is logged.
- **Tech notes:** Signed URL from Blobs/R2. Commercial-use/licensing copy must reflect the provider's actual terms (see NFR security/legal).

**F-12 — Delete song** · **P1**
- *As a user, I want to delete songs I don't want so that my library stays clean.*
- **Acceptance criteria:** Soft-delete (recoverable window) then hard-delete of the audio asset; revokes any share links.

### 3.4 Notifications & Retention

**F-13 — "Your song is ready" push/notification** · **P0**
- *As a user, I want to be notified when my song finishes so that I don't have to sit and wait.*
- **Acceptance criteria:** If the user backgrounds the app during generation, they receive a push (mobile) / in-app + optional email (web) when the song is ready or fails.
- **Tech notes:** Expo Notifications; triggered from `webhook-generation` after status flip. Requires device push-token storage.

**F-14 — Occasion reminders** · **P2**
- *As a returning gifter, I want optional reminders before recurring occasions so that I come back to make the next song.*
- **Acceptance criteria:** User can save occasions/dates; Scheduled Function sends a reminder ahead of time.
- **Tech notes:** Netlify Scheduled Function; opt-in only (respect notification prefs).

### 3.5 Payments

**F-15 — Purchase credits / subscription** · **P1 (P0 if launching paid)**
- *As a user, I want to buy more credits or subscribe so that I can keep making songs.*
- **Acceptance criteria:** User can purchase a credit pack or a subscription; balance/entitlement updates on success; receipts recorded; handles mobile IAP rules.
- **Tech notes:** **Mobile app stores require IAP** for digital goods → use **RevenueCat** (wraps App Store/Play + Stripe for web) to avoid store-compliance pain. Webhook from the payment provider credits the ledger idempotently. MVP can soft-launch with free starter credits + waitlist for paid; wire payments in fast-follow.

### 3.6 Platform / Cross-cutting

**F-16 — Provider abstraction layer** · **P0 (engineering)**
- *As the engineering team, we want all generation to go through one `MusicProvider` interface so that we can switch or add providers without touching the app.*
- **Acceptance criteria:** A single interface (`generate`, `getStatus`, `parseWebhook`, `getAudioUrl`) with an ElevenLabs Music implementation; provider chosen by config; `songs.provider` records which was used.
- **Tech notes:** **The single most important architectural seam** (per both prior docs). Never build directly on the unofficial `sunoapi.org`. Enables the ElevenLabs → Suno-official migration.

**F-17 — Content moderation** · **P0**
- *As the platform, we must screen prompts/lyrics/recipient data so that we don't generate or host hateful, infringing, or abusive content.*
- **Acceptance criteria:** Inbound prompt + generated lyrics pass a moderation check; disallowed content is blocked with a clear message and **no credit charge**; blocked attempts are logged.
- **Tech notes:** Moderation API (e.g., OpenAI/Anthropic moderation or provider-native) in `create-song` and after lyric generation. This is liability protection, not optional.

**F-18 — Basic analytics/observability** · **P1**
- *As the team, we want event and error tracking so that we can measure the funnel and debug generation failures.*
- **Acceptance criteria:** Key events (signup, create, complete, share, download, purchase) and errors are captured; generation success rate is queryable.
- **Tech notes:** Lightweight analytics (e.g., PostHog) + Netlify function logs (readable via Netlify MCP).

---

## 4. Database Schema

**Engine:** Supabase PostgreSQL. **ORM/migrations:** Drizzle Kit (SQL migrations in git). **Access control:** Row-Level Security on every tenant-scoped table.

### 4.1 Multi-tenancy architecture
Even though the MVP is B2C, the schema is **organization-tenant** from day one so B2B (agencies, studios, teams) is a v2 expansion, not a migration:
- Every user belongs to at least one `organization` via a `membership`.
- On signup, each user gets a **personal default org** (`is_personal=true`, they are `owner`).
- **All tenant-scoped rows carry `org_id`** (songs, credits, share links, etc.). Credits, quotas, and billing attach to the **organization**, not the user — so a shared team pool "just works" later.
- **Isolation model:** shared-schema, shared-database, **row-level tenancy** enforced by RLS predicates on `org_id ∈ (the caller's org memberships)`. No per-tenant schemas (over-engineering at this stage).

```
organizations ──< memberships >── profiles(users)
      │                                  
      ├──< songs >── generations         
      │      │                           
      │      ├──< assets                 
      │      └──< share_links            
      ├──< credit_transactions           
      ├──< subscriptions                 
      └──< prompt_templates (global + per-org overrides)

webhook_events   (idempotency, provider-scoped, not tenant data)
push_tokens ──> profiles
```

### 4.2 Tables

Conventions: all tables have `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, `updated_at timestamptz`. `org_id` is `not null` on tenant-scoped tables and FK → `organizations(id)`.

**`profiles`** — one per auth user (mirrors `auth.users`).
| field | type | notes |
|---|---|---|
| id | uuid PK | = `auth.users.id` |
| display_name | text | |
| avatar_url | text | |
| default_org_id | uuid FK→organizations | user's personal org |
| notification_prefs | jsonb | push/email opt-ins |
| created_at / updated_at | timestamptz | |
- **Validation:** `display_name` ≤ 80 chars.

**`organizations`** — the tenant.
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| name | text not null | |
| is_personal | boolean not null default true | personal vs team org |
| credit_balance | integer not null default 0 | cached; source of truth = ledger sum |
| plan | text not null default 'free' | free/pro/team |
| created_at / updated_at | timestamptz | |
- **Validation:** `credit_balance >= 0` (CHECK). `name` 1–120 chars.

**`memberships`** — user↔org, with role.
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| org_id | uuid FK→organizations not null | |
| user_id | uuid FK→profiles not null | |
| role | text not null | `owner`\|`admin`\|`member` |
| created_at | timestamptz | |
- **Constraints:** UNIQUE(`org_id`,`user_id`). Role enforced via CHECK/enum.

**`songs`** — one row per generation job (and per variation).
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| org_id | uuid FK→organizations not null | tenant scope |
| created_by | uuid FK→profiles not null | |
| parent_song_id | uuid FK→songs null | variation lineage (F-6) |
| root_song_id | uuid FK→songs null | groups a version tree |
| title | text | |
| occasion | text | template key or 'custom' |
| input_mode | text not null | `guided`\|`advanced` |
| form_input | jsonb | guided answers (recipient, vibe, details) |
| prompt | text | compiled prompt sent to provider |
| lyrics | text | generated/edited lyrics |
| genre | text | |
| is_instrumental | boolean default false | |
| status | text not null default 'queued' | `queued`\|`processing`\|`complete`\|`failed`\|`moderation_blocked` |
| provider | text not null | e.g. `elevenlabs` |
| provider_job_id | text | idempotency key from provider |
| duration_seconds | integer | |
| credits_spent | integer not null default 0 | |
| error_message | text | on failure |
| deleted_at | timestamptz null | soft delete (F-12) |
| created_at / updated_at | timestamptz | |
- **Validation:** `status` enum CHECK; `prompt` ≤ 4000 chars; `form_input`/`lyrics` size-bounded server-side. `provider_job_id` UNIQUE per provider (see idempotency).

**`generations`** — provider request/response attempts (debug + idempotency; a song may have retries).
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| song_id | uuid FK→songs not null | |
| org_id | uuid FK→organizations not null | denormalized for RLS |
| provider | text not null | |
| request_payload | jsonb | what we sent |
| response_payload | jsonb | what came back |
| status | text not null | attempt outcome |
| latency_ms | integer | |
| created_at | timestamptz | |

**`assets`** — stored audio/artwork files.
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| song_id | uuid FK→songs not null | |
| org_id | uuid FK→organizations not null | |
| kind | text not null | `audio_mp3`\|`audio_wav`\|`artwork` |
| storage_provider | text not null | `netlify_blobs`\|`r2` |
| storage_key | text not null | blob key / object key |
| bytes | integer | |
| created_at | timestamptz | |

**`credit_transactions`** — append-only ledger (never UPDATE/DELETE).
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| org_id | uuid FK→organizations not null | |
| user_id | uuid FK→profiles | actor |
| song_id | uuid FK→songs null | if generation-related |
| delta | integer not null | +grant/+purchase / −spend / +refund |
| reason | text not null | `signup_grant`\|`generation`\|`refund`\|`purchase`\|`admin_adjust` |
| balance_after | integer not null | running balance snapshot |
| idempotency_key | text | unique per external event (purchases/webhooks) |
| created_at | timestamptz | |
- **Constraints:** UNIQUE(`idempotency_key`) where not null. `org.credit_balance` updated in the same transaction as the insert.

**`share_links`** — public listening pages (F-10).
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| org_id | uuid FK→organizations not null | |
| song_id | uuid FK→songs not null | |
| token | text not null | unguessable, URL-safe (≥128-bit) |
| recipient_label | text | "made for Mom" |
| play_count | integer not null default 0 | |
| revoked_at | timestamptz null | |
| created_at | timestamptz | |
- **Constraints:** UNIQUE(`token`).

**`prompt_templates`** — occasion templates (F-3), editable without deploy.
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| org_id | uuid FK→organizations null | null = global/default template |
| key | text not null | `birthday`, `wedding`, … |
| label | text not null | |
| fields_schema | jsonb not null | form definition |
| prompt_recipe | text not null | how answers compile to a prompt |
| is_active | boolean default true | |

**`subscriptions`** — billing state (F-15).
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| org_id | uuid FK→organizations not null | |
| provider | text | `revenuecat`\|`stripe` |
| external_id | text | |
| plan | text | |
| status | text | `active`\|`canceled`\|`past_due` |
| current_period_end | timestamptz | |

**`webhook_events`** — inbound webhook idempotency (provider + payments). Not tenant data.
| field | type | notes |
|---|---|---|
| id | uuid PK | |
| source | text not null | `elevenlabs`\|`revenuecat`\|… |
| external_event_id | text not null | |
| payload | jsonb | |
| processed_at | timestamptz | |
- **Constraints:** UNIQUE(`source`,`external_event_id`) — the dedupe guard.

**`push_tokens`** — device push registration (F-13).
| field | type | notes |
|---|---|---|
| id | uuid PK | user_id, expo_push_token, platform, created_at |

### 4.3 Indexing strategy
Driven by the common queries (library list, status lookups, webhook dedupe, ledger sums):
- `songs (org_id, created_at desc)` — library listing (primary read path).
- `songs (created_by, created_at desc)` — "my songs."
- `songs (status)` partial index `WHERE status IN ('queued','processing')` — the reconcile sweep scans only in-flight jobs.
- `songs (provider, provider_job_id)` **UNIQUE** — webhook lookups + idempotency.
- `songs (root_song_id)` — version tree fetch.
- `credit_transactions (org_id, created_at desc)` — ledger history & balance recompute.
- `credit_transactions (idempotency_key)` **UNIQUE partial** — purchase/webhook dedupe.
- `share_links (token)` **UNIQUE** — public page lookup (hot path, unauthenticated).
- `memberships (user_id)` and `memberships (org_id, user_id)` **UNIQUE** — RLS predicate resolution.
- `assets (song_id)` — asset fetch per song.
- `webhook_events (source, external_event_id)` **UNIQUE** — dedupe.

### 4.4 Data validation rules (summary)
- All tenant tables: `org_id NOT NULL`, FK-enforced; RLS restricts to caller's orgs.
- `organizations.credit_balance >= 0` (CHECK) — hard floor against overspend.
- `songs.status`, `input_mode`, `memberships.role`, `credit_transactions.reason` constrained to enums.
- Text length caps enforced both client- and server-side: prompt ≤ 4000, free-text input ≤ 800, display_name ≤ 80, org name ≤ 120.
- Credits: a generation must **debit before** the provider call within a DB transaction; refunds are new ledger rows, never edits.
- Soft delete via `deleted_at`; all list queries filter `deleted_at IS NULL`.

---

## 5. API Specification

**Style:** REST over HTTPS. **Host:** Netlify Functions (Hono). **Auth:** Supabase-issued JWT in `Authorization: Bearer <token>` unless marked *Public*. All responses JSON. Standard error shape: `{ "error": { "code": "string", "message": "human-readable" } }`.

**Auth tiers:** *Public* (no token) · *User* (valid JWT) · *Service* (webhook secret / signed) · *Owner/Admin* (org role check).

### 5.1 Endpoints

| Method & path | Purpose | Auth | Notes / rate limit |
|---|---|---|---|
| `GET /api/me` | Current user + orgs + credit balance | User | — |
| `POST /api/orgs` | Create a team org (v2-ready) | User | P2 |
| `GET /api/templates` | List active occasion templates | User | cacheable |
| `POST /api/songs` | **Create a generation job** | User | **Credit-gated.** Rate: 5/min, 30/hr per user |
| `GET /api/songs` | List caller's org songs (paginated) | User | `?status=&cursor=&limit=` |
| `GET /api/songs/:id` | Song detail + assets + versions | User | RLS-scoped |
| `POST /api/songs/:id/refine` | Create a variation (F-6) | User | Credit-gated; same limits as create |
| `PATCH /api/songs/:id` | Edit title/lyrics | User | |
| `DELETE /api/songs/:id` | Soft-delete | User | |
| `GET /api/credits` | Balance + recent ledger | User | |
| `POST /api/credits/purchase` | Start a purchase (returns checkout/IAP token) | User | P1 |
| `POST /api/share` | Create share link for a song | User | body: `song_id`, `recipient_label` |
| `DELETE /api/share/:id` | Revoke share link | User | |
| `GET /api/public/songs/:token` | **Public listening page data** | Public | Rate: 60/min per IP; increments play_count |
| `POST /api/push/register` | Register device push token | User | |
| `POST /api/webhooks/generation` | Provider callback → finalize song | Service | **Signature-verified**; idempotent |
| `POST /api/webhooks/payments` | Payment provider callback | Service | Signature-verified; idempotent |
| `GET /api/health` | Health check | Public | for uptime monitor |
| *(scheduled, not public)* `reconcile-stuck-jobs` | Sweep stalled jobs | Cron | Netlify Scheduled Function |

### 5.2 Key request/response examples

**`POST /api/songs`** (guided create)
```jsonc
// Request
{
  "org_id": "uuid",              // defaults to personal org if omitted
  "input_mode": "guided",
  "occasion": "birthday",
  "form_input": {
    "recipient_name": "Mom",
    "relationship": "mother",
    "vibe": ["upbeat", "heartfelt"],
    "details": ["loves her garden", "has a dog named Biscuit"]
  },
  "genre": "folk",
  "is_instrumental": false
}
// 201 Response
{
  "song": {
    "id": "uuid",
    "status": "queued",
    "credits_spent": 1,
    "created_at": "2026-07-15T12:00:00Z"
  },
  "credit_balance": 4
}
// 402 if insufficient credits: { "error": { "code": "insufficient_credits", ... } }
// 422 if moderation blocked: { "error": { "code": "moderation_blocked", ... } }
```

**`POST /api/webhooks/generation`** (provider → us)
```jsonc
// Request (provider-shaped; parsed by MusicProvider.parseWebhook)
{ "job_id": "prov_abc", "status": "succeeded", "audio_url": "https://...", "duration": 138, "lyrics": "..." }
// Behavior: verify signature → dedupe on webhook_events(source, external_event_id)
//   → download & store audio to Netlify Blobs → update song.status='complete'
//   → Realtime push + Expo notification. Returns 200 quickly (must be < 10s).
```

**`GET /api/public/songs/:token`** (Public)
```jsonc
// 200 Response — only non-sensitive fields
{
  "title": "For Mom's 60th",
  "recipient_label": "Made for Mom",
  "audio_url": "https://signed-url...",
  "duration_seconds": 138,
  "artwork_url": "https://...",
  "cta": "make_your_own"
}
// 404 if token revoked/unknown. No org or user data ever exposed here.
```

### 5.3 Authentication requirements per endpoint
- **User** endpoints require a valid Supabase JWT; the API resolves `org` membership and RLS enforces row scope. Mutations that touch an org (create/refine/share) also check the caller's `membership.role` where relevant.
- **Webhook** endpoints are unauthenticated by JWT but **must** verify a provider signature/secret and are idempotent via `webhook_events`. They must respond within the 10s Function limit — do heavy work (audio download) with care or hand off to a Background Function if it risks the budget.
- **Public** endpoints (`/api/public/*`, `/api/health`) expose only whitelisted, non-sensitive fields and are IP-rate-limited.

### 5.4 Rate limiting & abuse control
- **Generation (`POST /api/songs`, `/refine`):** the real limiter is **credits** (economic), backed by soft rate limits (5/min, 30/hr per user) to blunt scripted abuse — implemented with Upstash Redis when needed.
- **Public listening page:** 60 req/min per IP; play_count increments debounced to avoid inflation.
- **Auth/guest:** guest song creation limited per IP (F-2) to stop free-credit farming.
- **Webhooks:** no user rate limit, but signature-gated and deduped; reject unsigned.
- **Global:** Netlify edge + WAF-style basic protections; alert on abnormal spend rate (ties to cost-control mandate).

---

## 6. Non-Functional Requirements

### 6.1 Performance
- **Time-to-playable:** p50 ≤ 90s, p95 ≤ 150s end-to-end (provider-dependent; measured create→playable).
- **API latency (non-generation):** p95 ≤ 400ms for reads, ≤ 800ms for writes.
- **App cold start:** interactive in ≤ 3s on a mid-tier phone / broadband web.
- **Realtime status:** completion reflected in UI ≤ 3s after webhook processed.
- **Public share page:** first meaningful paint ≤ 2s (it's the growth surface — must feel instant to strangers).

### 6.2 Security
- **AuthN/Z:** Supabase Auth JWTs; **RLS on every tenant table**; server-side org-role checks on privileged mutations. Never trust client-supplied `org_id` without membership verification.
- **Credit integrity:** debit-before-generate inside a DB transaction; ledger is append-only; balance floored at ≥ 0 by CHECK. All credit-affecting webhooks idempotent.
- **Secrets:** provider keys and webhook secrets in Netlify env vars only; never shipped to the Expo client (only `EXPO_PUBLIC_*` anon values reach the client).
- **Webhook verification:** signature/secret required; reject + log unsigned.
- **Moderation:** inbound prompts and generated lyrics screened (F-17); abuse logged.
- **Data:** HTTPS everywhere; audio served via signed, expiring URLs; PII (recipient names/details) minimized and deletable (F-12).
- **Legal/licensing:** user-facing copy on downloads/commercial use must reflect the **actual provider terms** — do **not** promise rights the provider can't grant (direct carry-over of the viability analysis's warning). Do not build on the unofficial `sunoapi.org`.
- **Connection safety:** DB access from Functions via the Supabase **pooler (PgBouncer, 6543)** to prevent connection exhaustion.

### 6.3 Accessibility
- Target **WCAG 2.1 AA**: sufficient color contrast, scalable text/dynamic type, full screen-reader labels (VoiceOver/TalkBack) on all interactive elements and the player, focus order, and non-color status indicators.
- Player controls keyboard-operable on web; captions/lyrics available as text (aids both a11y and the lyric-editing feature).
- Motion: respect reduced-motion for the "composing" animation.

### 6.4 Mobile responsiveness & cross-platform
- **One codebase, three targets** (iOS, Android, web) via Expo/React Native + react-native-web.
- Mobile-first layouts; the public share page must render perfectly on a phone opened from a chat link (the dominant case).
- Background audio + lock-screen controls on native; graceful web audio fallback.
- Test playback parity across native and web (called out as a known integration risk in tech-stack.md).
- Support the last 2 major OS versions of iOS/Android and evergreen browsers.

---

## 7. Out of Scope

### Explicitly NOT in MVP
- **Music editing/DAW features** — no multitrack editing, stem control, mixing, or fine-grained section editing. (That's Suno/pro-tool territory; it contradicts the "no knobs" avatar.)
- **Collaboration / real multi-seat teams** — the schema is multi-tenant-ready, but shared team orgs, invitations, and role management UIs are **v2**. MVP = personal orgs only.
- **Public discovery feed / social network** — no explore tab, likes, comments, or following. Sharing is 1:1 link-based only.
- **Original voice cloning / "sing in my voice"** — out for MVP (adds cost, safety, and consent complexity).
- **Karaoke/synced-lyrics view** — store timestamps if free, but no UI.
- **Distribution to Spotify/Apple Music** — no DSP delivery.
- **Advanced payments** (annual plans, gifting credits, referral payouts) — MVP does simple packs/subscription only.
- **Full internationalization** — English-first; i18n scaffolding optional, translations later.
- **Custom/self-hosted generation models** — provider-only via the abstraction layer.

### Future considerations (v2+)
- **Team/agency orgs** (activate the multi-tenant seams): shared credit pools, seats, roles, brand kits.
- **Suno official API** as an added `MusicProvider` once admitted to their partner program.
- **Voice/"sing it in my voice"** with proper consent controls.
- **Occasion reminder engine** (F-14) matured into a retention loop.
- **Referral loop** built on the share page ("make your own" → attributed signups).
- **Content-creator toolkit** (Devin avatar): royalty-free packs, length/loop controls, video export.
- **Cloudflare R2 migration** for audio at scale (egress economics).

---

## 8. Success Metrics

**North Star:** **Songs shared per week** — it captures the core value (a song worth giving) and the growth loop (each share is distribution) in one number.

### Funnel & guardrail metrics
- **Activation:** % of new signups who complete ≥ 1 song ("aha" = first completed song).
- **Magic-moment rate:** % of created songs that reach `complete` (generation success rate) — technical health.
- **Share rate:** % of completed songs that get a share link created (core value proof).
- **Viral coefficient (K):** signups attributed to share pages ÷ sharers.
- **Retention:** % of users who create a song in a second distinct week (W1/W4 return).
- **Refine depth:** avg regenerations per song (engagement / satisfaction proxy — but watch it doesn't just mean "first result was bad").
- **Cost guardrail:** **generation cost per activated user** and **gross margin per paying user** — the cost-control mandate made measurable. Alert if cost/user trends toward unsustainable.

### Targets

| Metric | Launch week | Month 1 | Month 3 |
|---|---|---|---|
| Signups | 300 | 3,000 | 15,000 |
| Activation (≥1 completed song) | ≥ 45% | ≥ 55% | ≥ 60% |
| Generation success rate | ≥ 90% | ≥ 95% | ≥ 97% |
| p95 time-to-playable | ≤ 150s | ≤ 130s | ≤ 120s |
| Share rate (of completed songs) | ≥ 30% | ≥ 40% | ≥ 45% |
| Viral coefficient (K) | ≥ 0.15 | ≥ 0.3 | ≥ 0.5 |
| W4 retention | — | ≥ 15% | ≥ 20% |
| Paid conversion (once payments live) | — | ≥ 3% | ≥ 5% |
| Gross margin per paying user | positive | ≥ 40% | ≥ 55% |

**Interpretation guide:** If activation and generation-success are healthy but **share rate is low**, the songs aren't good/personal enough — invest in prompt-recipe quality and personalization. If share rate is high but **K is low**, the public page isn't converting listeners — invest in the share-page CTA. If **cost/user** climbs faster than conversion, tighten credit economics before scaling spend. These read directly against the viability analysis's two make-or-break risks: differentiation (share rate) and cost control (margin).

---

*End of PRD v1.0. Companion documents: [viability-analysis.md](./viability-analysis.md), [tech-stack.md](./tech-stack.md). Next artifact: repo scaffold (Expo + Hono-on-Netlify + Drizzle schema + `MusicProvider` interface).*
