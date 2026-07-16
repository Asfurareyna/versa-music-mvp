---
name: drizzle-model
description: Define or modify a table in the Drizzle schema per PRD §4 — columns, types, FKs, CHECK constraints, org_id tenancy, and indexes. Use for any schema change. The Drizzle schema is the single type source of truth.
argument-hint: "[table-name]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Add / modify a Drizzle table

Model the table named `$ARGUMENTS` in `src/db/schema/` exactly to **PRD §4** (`research/PRD.md`). The schema is the type source — everything downstream derives from it.

## Required conventions
- Columns: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`, `updated_at timestamptz`.
- **Tenancy:** every tenant-scoped table has `org_id uuid NOT NULL` → FK `organizations(id)`.
- **Enums** (`status`, `role`, `reason`, `input_mode`, `kind`, …) enforced via CHECK constraints, not free text.
- **Length caps** (server-side too): prompt ≤ 4000, free-text input ≤ 800, display_name ≤ 80, org name ≤ 120.
- `organizations.credit_balance` has CHECK `>= 0`.
- Soft delete via `deleted_at timestamptz null` where PRD specifies it.
- Add the **indexes from PRD §4.3** for this table (e.g. `songs (org_id, created_at desc)`, unique `(provider, provider_job_id)`, unique `share_links(token)`, unique `webhook_events(source, external_event_id)`).

## Steps
1. Read the table's spec in PRD §4.2 and its indexes in §4.3.
2. Define the Drizzle table + relations + indexes + CHECK constraints.
3. Export the inferred `Select`/`Insert` types.
4. Regenerate/verify generated types (Supabase MCP `generate TypeScript types` or drizzle-kit).
5. Hand the change to `generate-migration` to produce and apply the SQL.

## Boundaries
- Do NOT weaken tenancy or drop constraints "to make a query work."
- `credit_transactions` is append-only — model it so; never add update paths.
- Changing the multi-tenancy strategy is an architecture decision — escalate, don't freelance.

## Docs
- Drizzle schema: https://orm.drizzle.team/docs/sql-schema-declaration
- Postgres types: https://www.postgresql.org/docs/current/datatype.html

## Handoff
→ `generate-migration` (apply), → `rls-policy` (secure), → `security-agent` (review tenancy/credit tables).
