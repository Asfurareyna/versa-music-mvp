---
name: error-envelope
description: Establish the standard API error handling for the Hono backend — a typed error taxonomy, the { error: { code, message } } envelope, and Hono error middleware that never leaks secrets. Use when scaffolding the API or adding any endpoint. Foundational; most other backend work depends on it.
---

# Standard error handling

Create the shared error layer in `src/lib/errors.ts` and Hono middleware. Every API endpoint (PRD §5) returns the same shape.

## Envelope
All error responses are exactly:
```json
{ "error": { "code": "snake_case_code", "message": "human-readable, safe to show" } }
```

## Typed error classes
Define an `AppError` base with `code`, `httpStatus`, and a safe `message`. Provide named subclasses / factory helpers for the known cases, at minimum:
- `unauthorized` (401), `forbidden` (403) — auth/authz failures
- `insufficient_credits` (402) — from the credit ledger
- `moderation_blocked` (422) — screened content
- `validation_failed` (422) — Zod failures
- `not_found` (404), `rate_limited` (429), `provider_error` (502), `internal` (500)

## Middleware
Add Hono `onError` middleware that:
1. Maps a thrown `AppError` to its status + envelope.
2. Maps `ZodError` to `validation_failed` with field detail (safe subset only).
3. Maps anything unknown to `internal` (500) with a generic message — **never** echo the raw error, stack, secret, or SQL to the client.
4. Logs the full detail server-side (structured) with a correlation id.

## Rules & boundaries
- Messages are user-safe; internal detail stays in logs only.
- Do not leak provider names, keys, table names, or stack traces.
- Reuse these helpers everywhere — do not hand-roll error JSON in handlers.

## Docs
- Hono error handling: https://hono.dev/docs/api/exception
- Zod: https://zod.dev/

## Handoff
`backend-api-agent`, `generation-pipeline-agent`, and `payments-credits-agent` all throw these typed errors. The `insufficient_credits`/`moderation_blocked` codes are contracts with the frontend — keep them stable.
