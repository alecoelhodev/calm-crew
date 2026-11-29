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

## Decisions (built)
- "About N minutes" offers ~3 and ~5 min and picks from the Tranquilo list only (`pickClosestDuration`, ties keep playlist order). "Una canción" offers every song in the three lists, Tranquilo first.
- Next-step cards are `picture` records of kind `schedule` (`src/content/next-step-cards.json`, art in `public/pictures/steps/`), so R2-02 and R3-01 reuse them.
- The "recorded label" is the parent's voice for a card (button "Grabar mi voz" on the `TemporizadorCancion` board's sixth tile). It is saved as a `voiceClip` with purpose `label` and set on the card's `voiceClipId`; it replaces the spoken "¡Ahora, …!" for that card on every later timer. "Usar la voz del teléfono" removes it.
- The chime and a recorded label play on the app's one audio element, so they are heard with the screen locked. Text-to-speech after the chime may not be heard while the iPhone is locked; the card is on screen when it is unlocked.
- Leaving child mode with the PIN stops the timer. A reload of the child timer goes to the child home.
