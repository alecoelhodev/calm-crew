# R2-03: Daily check-in
**Release:** 2 · **Depends on:** R1-07, R1-11 · **MVP plan ref:** MVP scope #7, Key user flows (Daily check-in)
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoCheckin`, `Main` (check-in card)

## Goal
In 20 seconds she taps a color, taps a song snippet, says how she feels and hears it back; the app saves it.

## Scope
- Child screen per the `NinoCheckin` board: Kiko on top takes the color she taps and sends a heart (`play()`); 6 big color swatches (spoken name on tap) → three snippets (lento, tranquilo, movido) → mic button (optional) → playback in her favorite voice → matching song from her playlist plays.
- Snippet → playlist: lento → calm, tranquilo → steady, movido → energy-out.
- Save a `checkIn` record (color, snippet, trackId, voiceClipId).
- Parent view: a month calendar showing each day's color dot; tap a day to hear her clip.

## Acceptance checks
- [ ] Check-in completes in 3 taps plus the optional recording.
- [ ] Calendar shows today's color after the check-in.
- [ ] No text in the child flow.

## Tests
- Snippet-to-playlist mapping; calendar groups check-ins by local date (test across midnight and a DST change).
