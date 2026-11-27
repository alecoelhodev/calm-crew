# R3-01: Waiting-day plan
**Release:** 3 · **Depends on:** R2-01, R2-04 · **MVP plan ref:** MVP scope #11, Key user flows (Waiting-day plan)
**Design:** [04-design.md](../04-design.md) · canvas boards `PlanEspera`, `NinoCuentaRegresiva`

## Goal
For an exciting event (ice cream this afternoon), she sees a picture countdown of the day, has short waiting activities, practices a plan B, and hears the outing rules, all offline.

## Scope
- Parent creates a `prepPlan` with `kind: waiting_day` from the `salida-especial` or `visita` template: event, event time (`eventAt`), reveal time (`revealAt`), day steps (escuela, almuerzo, siesta… as picture cards), plan B card, rules cards, outing song.
- Before `revealAt`, child mode shows nothing about the event.
- After the reveal: a horizontal picture countdown of the day; finished steps fill with color (parent taps "hecho", or by time). The event card is last.
- Waiting activities, a few minutes each: color the event page (R2-04), record her order ("Quiero helado de fresa") and hear it back, listen to her waiting song.
- Plan B card: "Si la heladería está cerrada, vamos al parque", spoken, with a practice button.
- Before leaving: rules as spoken picture cards, then the outing song, which must be cached in IndexedDB before the plan can be saved.

## Acceptance checks
- [ ] A plan made in the morning runs all day in airplane mode, including the outing song.
- [ ] Nothing about the event shows in child mode before the reveal time.
- [ ] Finished steps fill with color.

## Tests
- Reveal logic around `revealAt` (including the device clock crossing midnight); step completion state.

## Notes / risks
- Too much preparation can raise anticipation. Keep activities short; the incident log (R4-02) later compares waiting days with other days.
