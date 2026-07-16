---
name: observability-setup
description: Wire product analytics + logging — funnel events (signup, create, complete, share, download, purchase), generation success-rate/cost metrics, and structured Function logs. Feeds the PRD §8 success metrics.
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Observability setup

Wire analytics and logging per PRD §8.

## Events (funnel)
`signup`, `song_created`, `song_completed`, `song_failed`, `share_created`, `download`, `purchase` — plus generation **success rate** and **cost per activated user** (the cost guardrail).

## Logging
- Structured Function logs with a correlation id (readable via the Netlify MCP).
- Never log secrets or PII beyond what's necessary.

## Implementation
- PostHog (`posthog-js` / `posthog-react-native`) for product analytics.
- Emit events from both client and server at the right lifecycle points.

## Docs
- PostHog: https://posthog.com/docs
- Netlify logs: https://docs.netlify.com/monitor-sites/logs/

## Handoff
Metrics feed the North Star (songs shared/week) and the margin guardrail. Owned by `devops-agent`.
