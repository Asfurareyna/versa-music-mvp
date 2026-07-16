---
name: db-repository
description: Generate a typed data-access module for a table (list with cursor pagination, get, insert, soft-delete), always org_id-scoped, filtering deleted_at IS NULL, via the Supabase pooler. Use when an agent needs typed DB access instead of raw SQL.
argument-hint: "[entity]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Typed repository for an entity

Create `src/db/repositories/$ARGUMENTS.ts` — the only place queries for this entity live.

## Rules
- Type everything against the Drizzle schema (single source of truth).
- Every read/write is **org_id-scoped**; never accept an unverified `org_id`.
- Always filter `deleted_at IS NULL` on list/get.
- Connect via the Supabase **pooler (port 6543)** — never a direct connection from a Function.
- List queries use cursor pagination (`created_at desc`), matching PRD §4.3 indexes.

## Standard methods
`list({ orgId, cursor, limit, filter })`, `getById({ orgId, id })`, `insert(row)`, `softDelete({ orgId, id })`, plus entity-specific finders (e.g. `findByProviderJobId`).

## Boundaries
- No business logic here (that lives in services); repositories are data access only.
- No schema changes — request them from `drizzle-model`.

## Docs
- Drizzle queries: https://orm.drizzle.team/docs/select
- Supabase pooler: https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler

## Handoff
Consumed by `backend-api-agent` handlers and services. Depends on `drizzle-model`.
