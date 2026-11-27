# R4-02: 15-second incident log
**Release:** 4 · **Depends on:** R4-01 · **MVP plan ref:** MVP scope #15, Data model (incident)
**Design:** [04-design.md](../04-design.md) · canvas boards `Reconecta`

## Goal
You log what happened in 15 seconds, mostly with taps.

## Scope
- Dexie v4: add `incident`.
- Form: stage (Rumble / Peak), place (chips: casa, tienda, auto, escuela, restaurante, otro), before (chips: hambre, cansancio, transición, espera, ruido, otro), what helped (prefilled from the SOS run: moves used, tracks played), recovery minutes (prefilled from the SOS start and end time), optional short note (max 280 characters).
- Started automatically at the end of SOS or Rumbling with the prefills; can also be added by hand.
- Incident notes are treated as sensitive: never in URLs, logs or notifications.

## Acceptance checks
- [ ] After an SOS run, logging takes under 15 seconds (time it) with 4 taps or fewer if the prefills are right.
- [ ] Records appear in a list ordered by date; they can be edited and deleted (soft delete).

## Tests
- Prefill from an SOS session (tracks and minutes); the note length limit.
