# R4-04: SOS favors tracks that helped (gate)
**Release:** 4 · **Depends on:** R4-02, R1-08 · **MVP plan ref:** Build roadmap R4, Risks
**Design:** [04-design.md](../04-design.md) · canvas boards `SosMusica`, `Musica`

## Goal
SOS prefers the tracks your logs show helped, while still following the slowing rules.

## Scope
- `trackWeights(incidents)` in `packages/domain`: for each track, (times in a helpful incident + 1) / (times played + 2), from incidents whose "what helped" includes the track.
- The SOS flow passes these `weights` to `pickSlowingSequence` (already supported by R1-08).
- Parent: "No usar esta canción en SOS" toggle per track for tracks that overstimulate.

## Acceptance checks
- [ ] With logs that favor one steady track, that track is chosen over another track in the same BPM window.
- [ ] All R1-08 tests still pass (never up in tempo, always ends calm).

## Tests
- Weights from fixtures; excluded tracks never appear.

## Gate: is Release 5 needed?
Decide whether other families will use the app. If not, stop here and keep using backups. If yes, start Release 5 and record the decision in `docs/adr/`.
