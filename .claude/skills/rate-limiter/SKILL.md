---
name: rate-limiter
description: Upstash Redis-backed rate limiting — per-user generation limits (5/min, 30/hr), per-IP public/guest limits, webhook exemptions. Backstops the economic (credit) limiter. Use per PRD §5.4.
argument-hint: "[route]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Rate limiter

Add rate limiting to `$ARGUMENTS` per PRD §5.4.

## Limits
- **Generation** (`POST /api/songs`, `/refine`): 5/min, 30/hr per user — soft backstop; credits are the real limiter.
- **Public listening page**: 60/min per IP; debounce `play_count` increments.
- **Guest**: per-IP cap on free-song creation.
- **Webhooks**: no user rate limit — signature-gated instead.

## Implementation
- Use `@upstash/ratelimit` + `@upstash/redis` (HTTP, serverless-safe).
- Key by user id (authed) or IP (public/guest).
- On limit, return `rate_limited` (429) via `error-envelope`.

## Docs
- Upstash Ratelimit: https://upstash.com/docs/redis/sdks/ratelimit-ts/overview

## Handoff
Applied by `backend-api-agent`; used by `guest-session` and `share-link-service`.
