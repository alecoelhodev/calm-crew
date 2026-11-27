# R4-03: Weekly summary
**Release:** 4 · **Depends on:** R4-02, R3-02, R2-03 · **MVP plan ref:** MVP scope #15, Testing (pilot measures)
**Design:** [04-design.md](../04-design.md) · canvas boards `Reconecta`

## Goal
A one-screen view of the week: how many rumbles were caught vs. full meltdowns, recovery time, what helped, and check-in colors.

## Scope
- `computeWeeklySummary(incidents, outcomes, checkIns, weekStart)` in `packages/domain` (pure, also used by the API in R5): rumble count, peak count, average recovery minutes, top 3 moves, top 3 tracks from what helped, check-in colors per day, comparison with the previous week and with waiting days.
- Week starts Monday, local time.
- Parent screen with simple bars (plain SVG/CSS, no chart library).
- Computed every time; never stored.

## Acceptance checks
- [ ] Numbers match a hand count from the incident list for a sample week.

## Tests
- Fixtures: empty week, week with only rumbles, incidents on the week boundaries (Sunday 23:59, Monday 00:00), DST week.
