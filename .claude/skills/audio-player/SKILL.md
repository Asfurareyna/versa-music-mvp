---
name: audio-player
description: Build the audio player — play/pause/scrub, background playback + lock-screen controls (native), web fallback, streaming from signed Blob/R2 URLs (PRD F-8). Cross-platform parity is a known risk.
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---

# Audio player

Implement PRD F-8 playback.

## Features
- Play/pause, scrub, background playback + lock-screen controls on native; graceful web fallback.
- Stream from signed Netlify Blob / R2 URLs (never a public bucket URL).
- Playback state in Zustand; continues across screens.
- Only completed songs are playable; queued/failed show appropriate states.

## Known risk
`react-native-track-player` behaves differently on native vs web. Test parity on all three targets; use `expo-audio` as the simpler common denominator early if needed.

## Docs
- react-native-track-player: https://rntp.dev/
- expo-audio: https://docs.expo.dev/versions/latest/sdk/audio/

## Handoff
Used by the library and share-page screens; E2E-tested (incl. web parity) by `e2e-tests`.
