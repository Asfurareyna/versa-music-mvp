---
name: prompt-builder
description: Compile guided occasion-form answers (recipient, vibe, details, genre) into a structured provider prompt + lyric guidance, driven by prompt_templates.prompt_recipe (PRD F-3). Quality-critical — drives the "wow".
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Prompt builder

Map guided-form answers → the provider `generate` input (PRD F-3). This module largely determines song quality and personalization — the product's "wow".

## Input → output
- Input: `occasion` key, `form_input` (recipient_name, relationship, vibe chips, 2–4 details, optional genre), and the template's `prompt_recipe`.
- Output: a structured prompt + lyric guidance for `MusicProvider.generate`, ensuring the specific details (names, references) actually appear.

## Rules
- Use the DB `prompt_templates` recipes (from `seed-data`) — don't hardcode occasion logic.
- Guided mode never requires the user to write a raw prompt; advanced mode passes free text through.
- Keep within provider length limits and the PRD §4 caps.

## Docs
- ElevenLabs prompting: https://elevenlabs.io/docs

## Handoff
Consumed by `generation-flow` → `music-provider-adapter`. Templates come from `seed-data`; the UI is `guided-form-flow`.
