---
name: seed-data
description: Seed reference data (occasion prompt_templates from PRD F-3) and optional dev/test fixtures. Use when populating templates or demo data.
argument-hint: "[dataset]"
allowed-tools: Read, Write, Edit, Bash
---

# Seed data

Create/run a seed script for `$ARGUMENTS` (e.g. `templates`, `demo`).

## Datasets
- **templates** (required for the app to work): the occasion `prompt_templates` from PRD §3 F-3 — Birthday, Anniversary, Wedding, New Baby, Pet, Apology, Congrats, Just Because, Custom — each with `fields_schema` and `prompt_recipe`. These are global (`org_id = null`).
- **demo** (dev only): a demo org, sample user, a couple of completed songs.

## Rules
- Seeds are idempotent (safe to re-run).
- Commit template seed data to git — it's product content, not throwaway.
- Never seed secrets or real user PII.

## Docs
- Drizzle seed: https://orm.drizzle.team/docs/seed-overview

## Handoff
`prompt-builder` consumes the templates; `guided-form-flow` renders their `fields_schema`.
