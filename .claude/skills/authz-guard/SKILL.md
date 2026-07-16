---
name: authz-guard
description: Hono middleware that verifies the Supabase JWT, resolves org membership, checks role where required, and rejects client-supplied org_id the user isn't a member of. Defense-in-depth alongside RLS. Use on every protected route.
argument-hint: "[method] [route]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Authz guard middleware

Protect route `$1` (`$0`) per PRD §5.3.

## What it does
1. Verify the Supabase JWT; reject with `unauthorized` (401) if missing/invalid.
2. Resolve the caller's org memberships.
3. If the request targets an org, confirm membership; reject with `forbidden` (403) otherwise. **Never trust a client-supplied `org_id`** without this check.
4. Where the action requires elevated rights, check `role` (`owner`/`admin`).

## Rules
- This is defense-in-depth *with* RLS, not a replacement — both must hold.
- Use the `error-envelope` codes; leak nothing about why beyond the code.

## Docs
- Hono middleware: https://hono.dev/docs/guides/middleware
- Supabase JWTs: https://supabase.com/docs/guides/auth/jwts

## Handoff
Applied by `backend-api-agent` to routes; reviewed by `security-agent`.
