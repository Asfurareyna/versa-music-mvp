---
name: realtime-status
description: Supabase Realtime hook that subscribes to a song row and reflects queued→processing→complete/failed in the UI without polling (PRD F-5).
argument-hint: "[entity]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Realtime status hook

Subscribe to `$ARGUMENTS` row changes so the UI updates live.

## Behavior
- Subscribe to the row (filtered by id/org) via Supabase Realtime.
- Map `status` transitions (`queued → processing → complete/failed`) to UI state.
- Integrate with TanStack Query cache (invalidate/update on change) instead of polling.
- Handle reconnection and unsubscribe on unmount.

## Docs
- Supabase Realtime: https://supabase.com/docs/guides/realtime

## Handoff
Pairs with `query-hook`; used by the create/generation screens.
