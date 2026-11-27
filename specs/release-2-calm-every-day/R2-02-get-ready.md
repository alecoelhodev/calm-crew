# R2-02: Get-ready activities
**Release:** 2 · **Depends on:** R2-01 · **MVP plan ref:** MVP scope #6, Key user flows (Get ready)
**Design:** [04-design.md](../04-design.md) · canvas boards `Preparate`, `NinoPreparate`

## Goal
A 2–3 minute spoken picture sequence before lunch, bath, leaving the house or bedtime, started by you or at a set time.

## Scope
- **Prepárate → Prepárate para…**: pick a moment; it runs story cards → 1 minute breathing with a steady song → one choice (helper job or cup color) → voice rehearsal ("Yo puedo quedarme sentada", played back in her favorite voice) → song timer to the moment.
- Optional scheduled start: you set a time (for example 10 minutes before lunch). Use the Notifications API where the browser allows it (installed PWA, permission granted). Note that web notifications without a server have limits: when the app is closed, scheduled local notifications may not fire on iOS or some Android browsers. Show what works on this device, and fall back to an in-app reminder when the app is open.
- Her choice and rehearsal clip are saved (`voiceClip` with `purpose: rehearsal`).

## Acceptance checks
- [ ] Each template runs end to end in under 3 minutes (time it).
- [ ] Scheduled start fires on your phone, or the app clearly says it can't on this device.
- [ ] Works in airplane mode.

## Notes / risks
- Background push without a server isn't possible; don't add a push service in Releases 1–4.
