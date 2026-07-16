---
name: e2e-tests
description: End-to-end tests of the core journey (create → generate → play → share) on mobile (Maestro/Detox) and web (Playwright), including the async completion path. Use for full-journey coverage.
argument-hint: "[journey]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# E2E tests

Test the `$ARGUMENTS` journey across platforms.

## Cover
- The full loop: sign in → guided create → generation completes (async) → play → share.
- The **async completion path** (webhook → status flip → UI update) with a provider stub/sandbox.
- Web (Playwright) and mobile (Maestro or Detox).
- Audio playback parity native vs web (known risk).

## Rules
- Stub the generation provider deterministically — don't hit a paid API in CI.
- Assert real user-visible outcomes, not internals.

## Docs
- Playwright: https://playwright.dev/
- Maestro: https://maestro.mobile.dev/
- Detox: https://wix.github.io/Detox/

## Handoff
Depends on `audio-player`, `generation-flow`, `guided-form-flow`. Runs in `ci-pipeline` before deploy.
