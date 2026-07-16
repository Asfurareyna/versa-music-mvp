---
name: guest-session
description: Anonymous "first song before signup" flow — anonymous Supabase session, one IP-rate-limited free song, and re-parenting guest rows to the real account on conversion (PRD F-2).
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Guest / anonymous first song

Implement PRD F-2.

## Flow
1. Start an anonymous Supabase session; provision a temporary user + personal org (as in `supabase-auth`).
2. Allow exactly **one** song generation for a guest; gate save/share/download/second-song behind sign-up.
3. Rate-limit guest creation **per IP** (via `rate-limiter`) to prevent free-credit farming.
4. On conversion (guest signs up), **re-parent** the guest's rows (song, ledger) to the real account.

## Boundaries
- One free song only — enforce server-side, not just in the UI.
- Don't grant purchasable credits to guests.

## Docs
- Supabase anonymous sign-in: https://supabase.com/docs/guides/auth/auth-anonymous

## Handoff
→ `rate-limiter` (IP cap), `credit-ledger` (guest allowance), `supabase-auth` (conversion).
