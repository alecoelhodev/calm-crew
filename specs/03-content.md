# 03 · Content checklist

Content is as much work as code. Everything is written and recorded in Spanish, not translated. Track progress here; each item links to the task that first needs it.

| Content | Amount | Needed by | Source | Review | Status |
| --- | --- | --- | --- | --- | --- |
| Your audio files + voice recordings for the 3 playlists | at least 3 per playlist | R1-07 | You | — | todo |
| Calm-library tracks tagged with BPM and energy | 30: 10 energy-out (110–130 BPM), 10 steady (80–100), 10 calm-down (55–75) | R1-07 (a few), pilot (all) | Royalty-free library with a written license for app use and offline caching, or commissioned | License on file | todo |
| Parent breathing guide | 1 track, 60 s, breathe in 4 / out 6 | R1-09 | Recorded by you | Clinician | todo |
| SOS scripts, ages 5–7 | 2–3 lines per step | R1-09 | Written from PCIT and emotion-coaching principles | Clinician | **draft** in `es.json` (`sos.scripts`, `sos.choices`): 5 lines + 4 choice prompts, not yet reviewed |
| Preset SOS picture choices | 4 | R1-09 | Original art | No copyrighted characters | done: `public/pictures/presets/*.svg` from the SosMusica board |
| Song-timer next-step cards | 5: zapatos, comer, baño, dormir, salir | R1-10 | Original art; spoken lines in `es.json` (`timer.cards`) | No copyrighted characters | **draft**: `public/pictures/steps/*.svg`, lines not yet recorded |
| Song-timer chime | 1, about 1.5 s, soft | R1-10 | Generated (CC0) by `scripts/make-chime.py` | — | done (placeholder) |
| Child UI audio prompts | about 25 | R1-04 onward | Your voice; device text-to-speech as fallback | — | todo |
| Get-ready templates | 4: almuerzo, baño, salir de casa, hora de dormir | R2-01 | Written in Spanish, story cards in your voice | Clinician | todo |
| Calm coloring pages (SVG with named fill regions, plus PDF) | 10 | R2-04 | Original art | No copyrighted characters | todo |
| Coloring-timer pictures | 5 | R2-06 | Original art | Same | todo |
| Waiting-day templates | 2: salida especial, visita | R3-01 | Written in Spanish | Clinician | todo |
| Event coloring pages | 6: helado, plato de comida, bañera, parque, cama, zapatos | R2-04 / R3-01 | Original art | Same | todo |
| Rumble moves | 8 | R3-02 | Written from parent-training practice | Clinician | todo |
| Public-place scripts | 6 lines | R3-02 | Written by you | Clinician | todo |

## File conventions

- Audio: `apps/web/public/audio/library/<id>.mp3` plus `apps/web/src/content/library-manifest.json` (bundled with the app) with `{ id, file, title, bpm, energy, durationSec, license }`. Three generated placeholder tones (WAV, CC0) are there until real tracks arrive. Use MP3 or AAC for iOS support; check total size against the device storage budget measured in R1-03.
- Coloring SVGs: `apps/web/public/coloring/<id>.svg`. Each fillable shape has `data-region="<name>"` and starts white with a dark outline.
- Spoken prompts: `apps/web/public/audio/prompts/<i18n-key>.mp3`. The file name matches the key in `es.json`. Add the key to `apps/web/src/content/prompt-recordings.json` so the app plays the recording; unlisted keys use text-to-speech straight away (iOS stays silent if speech starts after waiting for a missing file).
