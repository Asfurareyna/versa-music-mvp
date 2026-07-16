---
name: api-docs
description: Generate/maintain API reference from the Hono routes + Zod schemas (OpenAPI), keeping it in sync with PRD §5. Use after endpoints change.
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# API docs

Generate/refresh the OpenAPI reference from the Hono routes + Zod schemas.

## Steps
- Use `@hono/zod-openapi` so the spec derives from the same Zod schemas that validate requests (single source).
- Keep endpoints, auth tiers, and error codes consistent with PRD §5.
- Publish a rendered reference for the frontend to consume.

## Rules
- Docs describe reality — regenerate when routes/schemas change; don't hand-edit drift.

## Docs
- Hono Zod OpenAPI: https://hono.dev/examples/zod-openapi
- OpenAPI: https://spec.openapis.org/

## Handoff
Provides contracts to `frontend-agent`/`query-hook`. Owned by `docs-agent`.
