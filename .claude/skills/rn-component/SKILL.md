---
name: rn-component
description: Generate a reusable, accessible React Native component (NativeWind, typed props, WCAG labels) that renders on native + web. Use for shared UI building blocks.
argument-hint: "[ComponentName]"
allowed-tools: Read, Write, Edit, Grep, Glob
---

# Reusable RN component

Create `$ARGUMENTS` as a typed, accessible component.

## Include
- Typed props + variants.
- NativeWind styling; renders identically on native + web where possible.
- Accessibility: role/label, contrast, keyboard-operable on web, respects reduced motion.
- Optional story/test.

## Rules
- Presentational — no data fetching or business logic (that lives in screens/hooks).
- Follow the design conventions and the "no knobs" UX ethos.

## Docs
- React Native components: https://reactnative.dev/docs/components-and-apis
- RN accessibility: https://reactnative.dev/docs/accessibility

## Handoff
Composed by `expo-screen`; used by `audio-player`, `guided-form-flow`.
