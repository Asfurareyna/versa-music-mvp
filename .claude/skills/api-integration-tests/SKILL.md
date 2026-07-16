---
name: api-integration-tests
description: Integration tests hitting the Hono API against a test Supabase, asserting auth, RLS cross-org denial, credit debits/refunds, and error envelopes. Use for endpoint coverage.
argument-hint: "[endpoint-group]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# API integration tests

Test the `$ARGUMENTS` endpoints against a test Supabase (or branch).

## Must-cover
- **Auth tiers:** unauthed → 401; wrong role → 403.
- **RLS cross-org denial:** user A cannot read/update/delete user B's org rows (the definition of done for any tenant table).
- **Credit flows:** debit on create, refund on failure, `insufficient_credits` at zero.
- **Error envelope:** every failure returns the standard `{ error: { code, message } }` shape.

## Setup
- Spin up / migrate a test DB; seed minimal fixtures; tear down after.
- Mock/sandbox the generation provider.

## Docs
- Supabase local testing: https://supabase.com/docs/guides/local-development/testing/overview

## Handoff
Depends on `rls-policy`, `authz-guard`, `credit-ledger`. Runs in `ci-pipeline`; failures to the owning agent.
