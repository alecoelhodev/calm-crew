# R1-09: SOS flow
**Release:** 1 · **Depends on:** R1-04, R1-06, R1-07, R1-08 · **MVP plan ref:** MVP scope #1, Key user flows (SOS), Privacy, safety
**Design:** [04-design.md](../04-design.md) · canvas boards `SosRespira`, `SosSeguridad`, `SosEnergia`, `SosMusica`

## Goal
In a meltdown, music starts within 3 taps and 5 seconds of opening the app, offline, after a safety check.

## Scope
Route `/sos`, built as a step machine (a signal-based state service, one component per step):
1. **Respira (parent):** 60-second breathing guide (breathe in 4, out 6), visual only (decided 2026-11-28: iPhone can't speak before the first tap). A **Saltar** button skips it in one tap.
2. **Seguridad (always shown):** "Primero, a un lugar seguro." Buttons: **Estamos a salvo** (continue) · **Llamar al 911** (`tel:911`) · **Línea 988** (`tel:988`, `sms:988`). This step cannot be skipped or turned off.
3. **Energía:** 5 large color buttons (energy 5 → 1). Tapping one starts music right away with `pickSlowingSequence`.
4. **Música + guion:** the playlist plays; short spoken Spanish lines for age 5 play between tracks (from [03-content.md](../03-content.md)), not over the music.
5. **Elige (child):** 4 preset picture choices (agua, abrazo, rincón tranquilo, colorear); a tap plays a spoken label. Pictures come from `picture` records with `kind: preset`, so R2-05 can replace them.
6. **Loop:** when the sequence ends, repeat the calm-down part until the parent taps **Ya estamos en calma**.
7. **Listo:** goes to Reconecta (R4-01 later; for now, home).

Tap count from the home-screen shortcut: Saltar → Estamos a salvo → energy color = 3 taps.

- A **Ensayo** (rehearsal) mode runs the same flow with a banner, so you can practice when calm.
- Calm music and calm cards can never be taken away as a consequence; there is no setting to do so.

## Decisions made while building (2026-11-28)
- **Music starts inside the energy tap** (ADR 0002): the flow loads tracks, the calm list and the pictures during the breathing and safety steps; if they aren't ready yet, the tap primes the player first.
- **Spoken lines between tracks** wait for the line to finish (8 s at most) and are **skipped while the screen is off**, so they can never stall the music when locked.
- **988:** the board's single button calls `tel:988`; a small "Escribir al 988" link under it opens `sms:988`.
- **Rehearsal** is `/sos?ensayo`, opened from a new row in Ajustes ("Ensayar el SOS"). Not on the canvas yet: approve or move it.
- **Preset pictures** are SVG files in `public/pictures/presets/`, seeded as `picture` records (`kind: preset`) on every open, like library tracks.
- **Breathing is visual only** (your choice after testing): iPhone blocks speech until the first tap, so a spoken guide would be silent when SOS opens from the home screen.
- **Opening SOS stops any music already playing** (a song from Música kept playing before); SOS music starts only on the energy tap.
- **Speech is unlocked on the Saltar / Estamos a salvo / color taps** (`SpokenPrompt.prime`), so the lines between tracks are heard on iPhone.
- The energy step explains the choice: "Empezamos a su ritmo y bajamos poco a poco." 
- **Done / close** stop the music and go home (Reconecta in R4-01).

## Out of scope
- Logging the incident (R4-02). Learned track weights (R4-04).

## Acceptance checks
- [ ] In airplane mode, from the home-screen shortcut: music plays after exactly 3 taps, in under 5 seconds (time it 5 times). (Headless Chrome, offline, 5 runs: 3 taps each, app time 0.24–0.46 s. Time it by hand on the iPhone at R1-13.)
- [x] The safety step appears in every run, including rehearsal.
- [ ] With the screen locked, the sequence keeps playing (on devices that passed R1-03).
- [ ] Every prompt is spoken; no step needs the child to read.

## Tests
- Step machine: Saltar goes to safety; safety cannot be bypassed; energy choice calls the picker with the right `startEnergy`.
