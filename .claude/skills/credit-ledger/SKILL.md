---
name: credit-ledger
description: Implement the append-only credit system — atomic debit-before-generate, refund-on-failure, grants and purchases — with balance snapshots and idempotency. Enforces credit_balance >= 0. The cost-control backbone; money-sensitive.
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Credit ledger service

Implement `src/lib/credits.ts` per **PRD F-9** and §6.2. This is the app's cost-control backbone — correctness here protects real money. Be conservative.

## Invariants (non-negotiable)
1. **Append-only.** Every change is a new `credit_transactions` row. Never UPDATE or DELETE a ledger row; corrections are compensating rows.
2. **Debit before generate.** A generation debits credits *before* the paid provider is called, inside a single DB transaction. If the provider call fails, write a compensating **refund** row.
3. **Balance floor.** `organizations.credit_balance >= 0`, enforced by DB CHECK *and* checked in code before debit. If insufficient, throw `insufficient_credits` (402) — do not call the provider.
4. **Idempotency.** External credit events (purchases, payment webhooks) carry a unique `idempotency_key`; re-delivery must not double-credit.
5. **Snapshots.** Each row records `balance_after` and a `reason` (`signup_grant` | `generation` | `refund` | `purchase` | `admin_adjust`).

## API to expose
- `debit(orgId, userId, amount, { songId, idempotencyKey })` → transactionally checks balance, inserts a negative row, updates `organizations.credit_balance`. Throws `insufficient_credits` if short.
- `refund(orgId, songId, amount)` → compensating positive row (used on generation failure).
- `grant(orgId, amount, reason)` → signup/promotional grants.
- `applyPurchase(orgId, amount, idempotencyKey)` → idempotent credit from a verified payment.
- `getBalance(orgId)` → current balance (source of truth = ledger sum; `credit_balance` is the cached mirror updated in the same transaction).

## Concurrency
Use a DB transaction with appropriate row locking so two concurrent debits cannot both pass the balance check (no double-spend). Cover this with tests.

## Boundaries
- Do NOT change credit **costs**, pricing, or refund **policy** here — those are human decisions; escalate.
- Do NOT design the schema — request columns from `database-agent`.
- The debit/refund entry points are called by `generation-pipeline-agent`; keep the contract stable.

## Docs
- Drizzle transactions: https://orm.drizzle.team/docs/transactions

## Handoff
Expose `debit`/`refund` to `generation-pipeline-agent`; request ledger schema from `database-agent`; send all diffs to `security-agent`; request `unit-tests` for double-spend + refund-on-failure coverage.
