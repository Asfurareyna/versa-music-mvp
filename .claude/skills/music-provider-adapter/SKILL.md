---
name: music-provider-adapter
description: Implement the MusicProvider interface (generate, getStatus, parseWebhook, getAudioUrl) for a provider. The single most important seam — never call a provider outside it, never use sunoapi.org. ElevenLabs Music at launch; Suno official later.
argument-hint: "[provider]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# MusicProvider adapter

Implement the `$ARGUMENTS` provider in `src/providers/`. This is the app's most important abstraction (PRD F-16).

## The interface
```ts
interface MusicProvider {
  generate(input): Promise<{ providerJobId: string }>   // kick off, non-blocking
  getStatus(jobId): Promise<GenerationStatus>           // for reconcile polling
  parseWebhook(req): Promise<WebhookResult>             // verify + normalize callback
  getAudioUrl(result): Promise<string>                  // fetch/resolve audio
}
```

## Non-negotiables
- **Official APIs only.** ElevenLabs Music now; Suno official when admitted. **NEVER `sunoapi.org`** or any reverse-engineered wrapper.
- Register the provider behind config; record `songs.provider`.
- Parse all provider responses with Zod; handle timeouts, errors, and partial results.
- Never promise commercial/licensing rights beyond the provider's actual terms.

## Escalation
Adding or switching a provider, or any licensing/commercial-use change, is a human decision — return `ESCALATION NEEDED`.

## Docs
- ElevenLabs API: https://elevenlabs.io/docs/api-reference
- (Suno official API — pending partner access)

## Handoff
Consumed by `generation-flow`; conformance-tested by `unit-tests`; reviewed by `architecture-agent`.
