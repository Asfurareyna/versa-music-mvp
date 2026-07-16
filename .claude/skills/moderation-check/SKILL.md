---
name: moderation-check
description: Screen inbound prompts and generated lyrics; block disallowed content with NO credit charge and log the attempt. Liability protection (PRD F-17).
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Content moderation

Implement PRD F-17 screening in `src/lib/moderation.ts`.

## Where it runs
- **Pre-generation:** screen the user's prompt/form input before debiting credits or calling the provider.
- **Post-lyrics:** screen generated lyrics before the song is finalized/served.

## Behavior
- Return `{ allowed: boolean, reason?: string }`.
- On block: throw `moderation_blocked` (422) via `error-envelope`, **charge no credit**, and log the attempt (no PII beyond what's needed).

## Rules
- Fail closed on the paid path — never call the provider on unscreened input.
- Moderation policy/threshold changes are a human decision — escalate.

## Docs
- OpenAI moderation: https://platform.openai.com/docs/guides/moderation
- Anthropic guardrails: https://docs.anthropic.com/en/docs/test-and-evaluate/strengthen-guardrails

## Handoff
Called by `generation-flow`; reviewed by `security-agent`.
