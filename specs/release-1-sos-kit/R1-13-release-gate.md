# R1-13: Release 1 gate
**Release:** 1 · **Depends on:** R1-03 … R1-12 · **MVP plan ref:** Build roadmap (gates), Testing
**Design:** [04-design.md](../04-design.md) · canvas boards all R1 boards

## Goal
Confirm the SOS kit is ready for real use at home.

## Scope
- `docs/testing/release-1-checklist.md` with the manual script below and a place to record results per device.

## Acceptance checks (manual)
- [ ] Airplane mode on iPhone and Android (or your device only, as confirmed): SOS from the shortcut plays music in 3 taps and under 5 seconds, 5 runs in a row.
- [ ] Lock the screen mid-playlist: music continues through at least 2 track changes.
- [ ] Network tab over a full session (SOS, song timer, say it hear it): no requests to other origins.
- [ ] Backup → restore on a second browser works.
- [ ] Child mode: she uses say it hear it and a song timer with no help; note what confused her.
- [ ] Every Release 1 screen matches its canvas board side by side (see [04-design.md](../04-design.md) screen inventory).
- [ ] `npm test` and `npm run lint` pass.

## Gate
If SOS fails any check on your phone, fix it before Release 2. Record what you learned and change the Release 2 tasks if needed.
