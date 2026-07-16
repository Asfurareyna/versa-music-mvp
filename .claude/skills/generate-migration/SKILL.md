---
name: generate-migration
description: Generate a SQL migration from Drizzle schema changes and apply it to the Supabase DEV branch. Migrations are committed to git. Use after a schema change. Side-effecting — invoke manually.
disable-model-invocation: true
argument-hint: "[migration-name]"
allowed-tools: Bash, Read, Write, Edit
---

# Generate & apply a migration

Turn pending Drizzle schema changes into a committed SQL migration named `$ARGUMENTS`, and apply it to the **dev** environment only.

## Steps
1. Run `drizzle-kit generate` to produce the timestamped SQL migration from the current schema diff.
2. **Review the generated SQL** before applying — confirm it matches intent and contains no destructive operation you didn't intend.
3. Apply to the **dev** branch via drizzle-kit / Supabase CLI, connecting through the pooler (port 6543).
4. Regenerate TypeScript types so the app stays in sync.
5. Commit the migration file to git (migrations are source-controlled and reproducible across environments).

## Hard stops — escalate, do NOT run autonomously
Return `ESCALATION NEEDED` (do not proceed) for:
- Applying any migration to **production**.
- `DROP COLUMN` / `DROP TABLE` / `TRUNCATE` or any data-destroying change.
- Type changes that could lose data (narrowing, non-null on populated columns).

These are irreversible; they require explicit human approval.

## Docs
- Drizzle migrations: https://orm.drizzle.team/docs/migrations
- Supabase local dev / branches: https://supabase.com/docs/guides/local-development

## Handoff
→ `security-agent` for RLS/credit-schema migrations, → `testing-agent` for RLS denial + integration tests. Report the applied migration name back to the requesting agent.
