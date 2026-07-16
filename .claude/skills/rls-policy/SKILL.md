---
name: rls-policy
description: Author and verify Row-Level Security policies enforcing org-tenant isolation — a caller may access rows only where org_id is in their org memberships. Use for any tenant-scoped table. Security-critical.
argument-hint: "[table-name]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Author RLS for a tenant table

Write and verify RLS for `$ARGUMENTS` so tenants are fully isolated (PRD §4.1, §6.2). Ship the policies inside a migration (via `generate-migration`).

## Isolation rule
A caller (authenticated via Supabase JWT → `auth.uid()`) may access a row **only if** its `org_id` is one of the caller's orgs:
```sql
org_id IN (
  SELECT org_id FROM memberships WHERE user_id = auth.uid()
)
```
Where role matters (e.g. only `owner`/`admin` may perform an action), add the role check in the policy.

## Steps
1. `ENABLE ROW LEVEL SECURITY` on the table (and `FORCE` where appropriate).
2. Write a policy per operation — `SELECT`, `INSERT`, `UPDATE`, `DELETE` — using the isolation rule. For `INSERT`, use `WITH CHECK` so a user cannot insert rows into an org they don't belong to.
3. Never trust a client-supplied `org_id` — the API layer verifies membership too (defense in depth).
4. Public read paths (e.g. `share_links` by token) must NOT be opened via broad RLS — they go through a dedicated token-validating function, not a public policy.
5. Add the policies to a migration and apply to dev.

## Verify (required)
Ask `testing-agent` for (or write) an integration test proving **cross-org denial**: user A cannot read/update/delete user B's rows in this table. A passing denial test is the definition of done.

## Boundaries
- Do NOT weaken or disable RLS to fix a failing query — fix the query or the policy.
- Do NOT expose PII or non-whitelisted columns on any public path.

## Docs
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security

## Handoff
→ `generate-migration` (apply), → `security-agent` (mandatory review), → `testing-agent` (cross-org denial test).
