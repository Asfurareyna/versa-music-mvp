---
name: expo-screen
description: Scaffold a new Expo Router screen (route, layout, navigation, loading/empty/error states) styled with NativeWind, working on iOS/Android/web. Use for any new screen (PRD §3).
argument-hint: "[screen-name]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# New Expo screen

Create the `$ARGUMENTS` screen under `app/` (Expo Router).

## Include
- Route file + layout, wired into navigation.
- Loading / empty / error states (data via `query-hook`).
- NativeWind styling; works on native + web.
- WCAG 2.1 AA: labels, contrast, dynamic type, focus order, reduced motion.

## Rules
- Follow the "Maya" avatar UX (CLAUDE.md §7): result-first, no DAW knobs.
- Consume real API contracts — don't invent endpoints; if one is missing, request it via the orchestrator.
- No server business rules in the client (e.g. credit enforcement is server-side).

## Docs
- Expo Router: https://docs.expo.dev/router/introduction/
- NativeWind: https://www.nativewind.dev/

## Handoff
Uses `rn-component`, `query-hook`, `realtime-status`; E2E-tested by `e2e-tests`.
