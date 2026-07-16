---
name: eas-build-submit
description: Build native iOS/Android binaries and submit to stores via EAS; publish OTA JS updates via EAS Update. Outward-facing — invoke manually; store submission escalates.
disable-model-invocation: true
argument-hint: "[platform] [build|submit|update]"
allowed-tools: Bash, Read, Edit
---

# EAS build / submit / update

Run EAS for platform `$0`, action `$1`.

## Actions
- **build:** cloud-build the native binary for a profile.
- **submit:** upload to App Store Connect / Google Play. **Outward-facing and irreversible — escalate for approval.**
- **update:** publish an OTA JS update via EAS Update (most releases skip store review).

## Rules
- Store submission and production OTA are human-approved — return `ESCALATION NEEDED`.
- Keep credentials in EAS, never in the repo.

## Docs
- EAS Build: https://docs.expo.dev/build/introduction/
- EAS Update: https://docs.expo.dev/eas-update/introduction/

## Handoff
Runs after green tests. Escalate submissions to `meta-agent` → human.
