---
name: query-hook
description: Generate a TanStack Query hook (query or mutation) bound to an API endpoint, with caching, optimistic updates, and error handling. The standard client data pattern.
argument-hint: "[hookName]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# TanStack Query hook

Create `$ARGUMENTS` in `app/hooks/` bound to an API endpoint.

## Include
- Query or mutation with typed input/output (matching the API contract).
- Cache keys + invalidation; optimistic updates for mutations where it improves UX.
- Error handling that reads the `error-envelope` codes (e.g. surface `insufficient_credits`).
- For long-running generation, pair with `realtime-status` rather than aggressive polling.

## Rules
- TanStack Query owns all server state; Zustand only for local UI state.
- Bind to real endpoints — request missing ones via the orchestrator.

## Docs
- TanStack Query: https://tanstack.com/query/latest/docs/framework/react/overview

## Handoff
Consumes contracts from `api-docs`/`backend-api-agent`; used by `expo-screen` and `guided-form-flow`.
