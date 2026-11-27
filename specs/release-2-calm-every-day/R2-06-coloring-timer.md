# R2-06: Coloring timer
**Release:** 2 · **Depends on:** R2-04, R1-10 · **MVP plan ref:** MVP scope #10, Key user flows (Transition)
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoTemporizadorColor`

## Goal
A picture fills with color as time runs out, so she can see how long is left without reading numbers.

## Scope
- Parent picks one of 5 timer pictures, a duration (1–15 minutes) and a next-step card.
- Child view: the picture's regions fill one by one at even intervals (or a smooth reveal) until fully colored at time 0; then the next-step card is spoken (reuse `NextStepCardComponent`).
- Timer uses wall-clock time (`Date.now()` at start), so it stays correct if the tab sleeps or the screen locks.
- No ticking sounds or flashing; one gentle chime at the end.

## Acceptance checks
- [ ] A 2-minute timer finishes within 1 second of 2 minutes, also after locking the screen for 1 minute.
- [ ] At the end the next-step card is spoken.

## Tests
- Number of filled regions for a given elapsed time; correct state after a simulated sleep.
