---
name: update-project-memory
description: Keep CLAUDE.md current — update §3 (Current State) and §5 (File Structure Map) as code lands; enforce the ~200-line limit and the standing rules. Use after features merge or a work phase ends.
allowed-tools: Read, Edit, Grep, Glob
---

# Update project memory

Keep `CLAUDE.md` accurate so a fresh session is instantly oriented.

## Update
- **§3 Current State:** what's built / in progress / known debt — convert vague to concrete.
- **§5 File Structure Map:** match the real repo layout as it evolves.

## Rules
- Keep the file under ~200 lines (adherence drops beyond that).
- **Never delete the standing rules:** never build on `sunoapi.org`; debit-before-generate; DB via pooler (6543); secrets never reach the client.
- Do NOT change architectural decisions, rules, or scope text — if reality contradicts a documented decision, flag it (`ESCALATION NEEDED`), don't silently edit it.

## Docs
- Claude Code memory: https://code.claude.com/docs/en/memory

## Handoff
Run late in the chain after `testing-agent`/`devops-agent`. Owned by `docs-agent`.
