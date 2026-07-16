---
name: ci-pipeline
description: Author GitHub Actions workflows — lint/typecheck/test on PR, run migrations, deploy web+Functions to Netlify, trigger EAS, with per-PR previews. Use to set up or change CI.
allowed-tools: Read, Write, Edit, Grep, Glob
---

# CI pipeline

Author `.github/workflows/*.yml`.

## Include
- On PR: install, lint, typecheck, unit + integration tests.
- Run Drizzle migrations against the test/preview DB.
- Deploy a Netlify **preview** per PR (production is a separate, approved step).
- Optional: trigger EAS build/update on release tags.

## Rules
- Secrets referenced by NAME from GitHub/Netlify secrets — never inline values.
- A red pipeline blocks merge; never auto-skip failing tests.

## Docs
- GitHub Actions: https://docs.github.com/actions

## Handoff
Depends on `unit-tests`, `api-integration-tests`, `deploy-netlify`. Owned by `devops-agent`.
