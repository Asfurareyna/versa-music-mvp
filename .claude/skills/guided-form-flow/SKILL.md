---
name: guided-form-flow
description: Build the multi-step occasion creation flow — template picker → dynamic per-occasion fields (from fields_schema) → validated submit. Draft state in Zustand. The "no knobs" UX for non-musicians (PRD F-3).
argument-hint: "[occasion]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Guided occasion form flow

Build the guided creation flow (PRD F-3) — the primary path for the "Maya" avatar.

## Steps
1. Occasion template picker (Birthday, Wedding, Pet, Apology, …).
2. Dynamic fields rendered from the template's `fields_schema` (recipient name, relationship, vibe chips, 2–4 details, optional genre).
3. Zod-validated submit; disable "Create" until required fields are filled and the user has ≥1 credit.
4. Draft state in Zustand; submit via a `query-hook` mutation to `POST /api/songs`.

## Rules
- **No knobs** — never expose a raw prompt as the default (advanced mode is separate).
- Field definitions come from DB templates (`seed-data`), not hardcoded.
- Result-first, forgiving, fast — intimidation = bounce.

## Docs
- React Hook Form: https://react-hook-form.com/
- Zod: https://zod.dev/

## Handoff
Uses `zod-validation`, `query-hook`, `expo-screen`, `rn-component`. Submits into `generation-flow`.
