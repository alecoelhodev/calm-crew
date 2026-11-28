# R2-01: Prep plan model and templates
**Release:** 2 · **Depends on:** R1-05, R1-10 · **MVP plan ref:** Data model (prep_plan), Content plan
**Design:** [04-design.md](../04-design.md) · canvas boards `Preparate`

## Goal
One data model and step runner shared by get-ready activities (R2-02) and waiting-day plans (R3-01), built from templates you can edit.

## Scope
- Dexie v2: add `prepPlan`, `checkIn`, `coloringProgress` with upgrade function.
- `PrepPlan` and `PrepStep` types in `packages/domain`. Step kinds: `story_card`, `breathing_song`, `choice`, `voice_rehearsal`, `coloring`, `plan_b`, `rules`, `song_timer`. Each has typed props (for example `story_card { pictureId, promptKey | voiceClipId }`, `choice { options: pictureId[] }`).
- Templates as JSON in `src/content/prep-templates/` (bundled): `almuerzo`, `bano`, `salir-de-casa`, `hora-de-dormir` (text from [03-content.md](../03-content.md), Spanish).
- `PrepRunnerComponent` in child mode: shows one step at a time, child taps to advance, every step spoken; uses `NextStepCardComponent`, `AudioService`, `VoiceRecorderService`.
- Parent editor: create a plan from a template, reorder or remove steps, record your own voice for any story card.

## Acceptance checks
- [ ] Create a plan from each of the 4 templates and run it through in child mode.
- [ ] Reordered steps and recorded story cards persist after reload.
- [ ] Upgrading from a Release 1 database keeps all existing data.

## Tests
- Template JSON validates against the step types (schema test over every template file).
- Dexie v1 → v2 upgrade keeps records.
