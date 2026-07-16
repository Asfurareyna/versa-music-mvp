---
name: deploy-netlify
description: Deploy web + Functions to Netlify (preview or production), verifying build, redirects, schedules, and env vars via the Netlify MCP. Production deploys are side-effecting — invoke manually and escalate.
disable-model-invocation: true
argument-hint: "[preview|production]"
allowed-tools: Bash, Read, Edit
---

# Deploy to Netlify

Deploy to `$ARGUMENTS` (default `preview`).

## Steps
1. Confirm build passes (`build:web`) and tests are green.
2. Verify `netlify.toml` redirects + function schedules and that required env-var names are set in Netlify.
3. Deploy via the Netlify MCP / CLI.
4. Report the deploy URL and function status.

## Authority
- **Preview** deploys: fine to run.
- **Production** deploys are outward-facing and irreversible — do NOT run autonomously. Prepare everything and return `ESCALATION NEEDED` for human approval.

## Docs
- Netlify CLI: https://docs.netlify.com/cli/get-started/
- Netlify MCP: https://docs.netlify.com/welcome/build-with-ai/netlify-mcp-server/

## Handoff
Runs after `testing-agent` is green and `ci-pipeline`. Escalate prod to `meta-agent` → human.
