---
name: unit-tests
description: Generate unit tests (Vitest) for domain logic — especially the credit ledger, prompt-builder, provider adapters, and webhook idempotency. Use after implementing a module.
argument-hint: "[module]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Unit tests

Write Vitest tests for `$ARGUMENTS`.

## Priority coverage
- **Credit ledger:** double-spend prevention (concurrent debits), refund-on-failure, balance floor, idempotent purchases.
- **Provider adapters:** response parsing, error/timeout handling, webhook parsing.
- **Webhook idempotency:** duplicate/replay is a no-op.
- **prompt-builder:** details actually appear in the compiled prompt.

## Rules
- Test behavior and edge cases, not implementation trivia.
- Never mark a failing suite green or weaken an assertion to pass — report the bug to the owning agent.

## Docs
- Vitest: https://vitest.dev/

## Handoff
Runs in CI (`ci-pipeline`); failures returned to the owning agent.
