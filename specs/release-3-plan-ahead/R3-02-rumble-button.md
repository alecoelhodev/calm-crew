# R3-02: Rumble button
**Release:** 3 · **Depends on:** R1-04, R1-07 · **MVP plan ref:** MVP scope #12, Key user flows (Rumble button)
**Design:** [04-design.md](../04-design.md) · canvas boards `Rumbling`, `Main` (Se está alterando)

## Goal
At the first signs, you tap "Rumbling" and get one suggested move in 10 seconds, ranked by what helped her before.

## Scope
- Dexie v3: add `moveOutcome` and `routine` (for R3-03).
- 8 moves in `src/content/rumble-moves.es.json` (bundled): two choices, cut the demand, energy-out song, movement break, snack check, quiet spot, calm coloring, hug offer. Each has a short parent line and, where it fits, an action (energy-out song plays `energy_out`; calm coloring opens R2-04).
- **Rumbling** button on parent home, next to SOS.
- `rankMoves(outcomes, now)` in `packages/domain`: score = (helped + 1) / (tries + 2), with outcomes older than 60 days weighted half. Ties keep the default order. Show the top move; swipe for the second.
- One minute after a move: a notification or in-app prompt "¿Ayudó?" Sí / No → saves `moveOutcome`.
- Public-place lines (store, restaurant, car, plane, waiting room, a line for bystanders) reachable from the move screen.

## Acceptance checks
- [ ] Rumbling → a suggestion appears in 1 tap.
- [ ] Answering "No" three times for the top move moves it down.

## Tests
- `rankMoves`: no data keeps default order; helped moves rise; old outcomes count less; never returns duplicates.
