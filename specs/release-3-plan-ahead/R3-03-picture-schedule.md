# R3-03: Picture schedule
**Release:** 3 · **Depends on:** R1-10, R2-06 · **MVP plan ref:** MVP scope #13, Privacy
**Design:** [04-design.md](../04-design.md) · canvas boards `HorarioEditor`, `NinoHorario`

## Goal
One routine (for example the morning) as a picture schedule made from your own photos, with each step able to start a song or coloring timer.

## Scope
- Parent: create the routine, add steps with a photo (camera or gallery), a spoken label (recorded or text-to-speech) and minutes.
- Photos: on the device, decode and redraw to a canvas, then export JPEG at most 1600 px on the long edge. This removes EXIF data, including location. Reject non-images by magic bytes; max 15 MB input.
- Reminder in the UI: no face photos of the child (photograph objects and places instead).
- Child view: steps in a row; the current step is large; done steps fill with color; tapping a step's timer starts a song or coloring timer.

## Acceptance checks
- [ ] A photo taken with location on has no EXIF in the saved blob (check with an EXIF viewer after export through backup).
- [ ] The routine runs in child mode with timers.

## Tests
- EXIF stripping: a fixture JPEG with GPS tags comes out with none; orientation is applied before stripping so the photo isn't rotated.
