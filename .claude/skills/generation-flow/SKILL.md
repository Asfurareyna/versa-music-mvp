---
name: generation-flow
description: Wire the end-to-end async generation pipeline — create-song → credit debit → provider kickoff → webhook completion → status, with a scheduled reconcile fallback. Non-blocking; respects the 10s Function limit. The core loop (PRD F-5).
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Generation flow (the core loop)

Wire PRD F-5 end to end. Non-blocking on Netlify Functions.

## Sequence
1. **`create-song`** (standard Function, fast): validate + moderate the prompt → **debit credits** (via `credit-ledger`, before the provider call) → insert `songs` row `status=queued` → call the provider adapter to kick off → return immediately with the song id.
2. Provider processes asynchronously and **webhooks back** → handled by `webhook-handler` (`webhook-generation`): store audio to Netlify Blobs, set `status=complete`, push notification.
3. **`reconcile-stuck-jobs`** (scheduled Function): poll the provider for jobs stuck in `processing` past a threshold; complete or fail them (covers missed webhooks).
4. On failure anywhere: set `status=failed` and **refund credits**.

## Rules
- All generation goes through the `MusicProvider` interface — never a direct call.
- A standard Function must NEVER block waiting on generation.
- Credits debit before the provider call; refund on failure. No credit charge if moderation blocks.

## Docs
- Background Functions: https://docs.netlify.com/build/functions/background-functions/
- Realtime: https://supabase.com/docs/guides/realtime

## Handoff
Depends on `music-provider-adapter`, `credit-ledger`, `webhook-handler`, `moderation-check`, `netlify-function`, `prompt-builder`. E2E-tested by `e2e-tests`.
