---
name: payments-integration
description: Integrate RevenueCat (wrapping App Store/Play IAP + Stripe web) for credit packs/subscriptions; credit the ledger idempotently from the payment webhook; store entitlement in subscriptions (PRD F-15). Money-sensitive; side-effecting.
disable-model-invocation: true
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Payments integration

Implement PRD F-15. Money-sensitive — be conservative.

## Approach
- Use **RevenueCat** to wrap App Store/Play IAP and Stripe (web) — **mobile stores require IAP for digital goods.**
- Client: purchase flow via `react-native-purchases`.
- Server: an idempotent entitlement/payment webhook (via `webhook-handler`) that calls `credit-ledger.applyPurchase` and updates `subscriptions`.
- Map plan/product → credits in one place.

## Rules
- Payment webhooks are idempotent (unique key) — never double-credit.
- Do NOT set or change prices, credit costs, or refund policy here — those are human decisions.

## Escalation (return ESCALATION NEEDED)
Going live with real payments, changing pricing/credit-cost/refund policy, or anything moving real money.

## Docs
- RevenueCat: https://www.revenuecat.com/docs/
- Stripe: https://docs.stripe.com/
- Apple IAP: https://developer.apple.com/in-app-purchase/

## Handoff
→ `credit-ledger` (applyPurchase), `webhook-handler` (entitlement webhook), `database-agent` (subscriptions), `security-agent` (review).
