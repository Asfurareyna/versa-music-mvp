---
name: webhook-handler
description: Generate a signature-verified, idempotent webhook receiver (dedupe on webhook_events) fast enough for the 10s limit — for provider callbacks (store audio → mark complete → notify) and payment callbacks. Security-critical.
argument-hint: "[source]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Webhook receiver

Create the `$ARGUMENTS` webhook Function (e.g. `generation`, `payments`).

## Requirements
1. **Verify the signature/secret** first; reject + log anything unsigned. Never process an unverified payload.
2. **Idempotency:** dedupe on `webhook_events (source, external_event_id)` unique key. A duplicate/replayed delivery must be a no-op.
3. Handle **duplicate and out-of-order** deliveries explicitly.
4. Keep within the **10s** standard-Function limit; if post-processing (e.g. audio download) risks it, hand to a background Function.
5. Use `error-envelope`; respond `200` quickly on success.

## For the generation webhook
Parse via the provider adapter's `parseWebhook` → store audio to Netlify Blobs → set `songs.status=complete` → trigger `push-notifications`.

## For the payments webhook
Verify → `credit-ledger.applyPurchase` idempotently → update `subscriptions`.

## Tests (required)
Replay, duplicate, and out-of-order deliveries — assert no double-store / double-credit.

## Docs
- Netlify Blobs: https://docs.netlify.com/build/data-and-storage/netlify-blobs/
- Verifying webhooks: https://docs.svix.com/receiving/verifying-payloads/why

## Handoff
Used by `generation-flow` and `payments-integration`; reviewed by `security-agent`.
