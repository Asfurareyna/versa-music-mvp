---
name: zod-validation
description: Author Zod schemas for request/response and form validation, enforced server-side in Hono and reused client-side. Enforces PRD §4 length caps. Use for any new endpoint or form.
argument-hint: "[endpoint-or-entity]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Zod validation

Define shared schemas for `$ARGUMENTS` in `src/lib/schemas/`.

## Rules
- Validate **server-side** in Hono (`@hono/zod-validator`) — the client copy is convenience, not the guard.
- Enforce PRD §4 caps: prompt ≤ 4000, free-text input ≤ 800, display_name ≤ 80, org name ≤ 120.
- On failure, throw `validation_failed` (422) via the `error-envelope` (safe field detail only).
- Reuse one schema for both request parsing and the client form — single source.

## Docs
- Zod: https://zod.dev/
- Hono validation: https://hono.dev/docs/guides/validation

## Handoff
Used by `backend-api-agent`, `guided-form-flow`, `api-docs` (OpenAPI generation), and `testing-agent`.
