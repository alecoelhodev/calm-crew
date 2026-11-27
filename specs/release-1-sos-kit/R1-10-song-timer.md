# R1-10: Song timer
**Release:** 1 · **Depends on:** R1-07 · **MVP plan ref:** MVP scope #3, Key user flows (Transition)
**Design:** [04-design.md](../04-design.md) · canvas boards `TemporizadorCancion`, `NinoTemporizador`

## Goal
"Cuando termine la canción, nos ponemos los zapatos": the parent picks a song and the next step; the child hears the song and then sees and hears what comes next.

## Scope
- Parent: **Prepárate → Temporizador de canción**. Pick a track (or "about N minutes" to pick the closest-length steady track) and a next-step picture card with a spoken label (preset cards: zapatos, comer, baño, dormir, salir; or a recorded label).
- Child view (opens in child mode): large picture of the next step, a progress ring that fills as the song plays, no text.
- At the end: a soft chime, then the next-step card spoken aloud ("¡Ahora, los zapatos!").
- Reusable `NextStepCardComponent` (used again in R2-02 and R3-01).

## Acceptance checks
- [ ] Start a timer and hand over the device: the child view shows; leaving requires the PIN.
- [ ] At song end the card and its spoken prompt appear.
- [ ] Works in airplane mode.

## Tests
- "About N minutes" picks the steady track with the closest duration.
