---
name: supabase-auth
description: Implement sign-up/sign-in (email, Google, Apple), session/JWT handling on the Expo client, and the signup trigger that provisions profile + personal org + membership + starter credits. Use for auth features (PRD F-1).
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Supabase Auth

Implement auth per PRD §3.1 F-1.

## Providers
- Email + password, Google, and **Apple** (Apple sign-in is required by App Store rules whenever any social login exists).

## On first sign-up (provisioning)
Create in one transaction: a `profile` row, a **personal `organization`** (`is_personal = true`), a `membership` with `role = owner`, and a **starter credit grant** (via `credit-ledger` `grant`). Do this with a Postgres trigger or a post-signup function — never rely on the client.

## Client
- Use `@supabase/supabase-js`; persist the session; expose auth state to the app.
- Only the `EXPO_PUBLIC_SUPABASE_ANON_KEY` reaches the client — never the service role key.

## Boundaries
- Credit/quota enforcement is server-side (this skill only grants the starter credits).
- Don't implement authz/role checks here — that's `authz-guard`.

## Docs
- Supabase Auth: https://supabase.com/docs/guides/auth
- Expo auth: https://docs.expo.dev/guides/authentication/

## Handoff
→ `credit-ledger` (starter grant), `drizzle-model` (profiles/orgs/memberships), `authz-guard` (route protection).
