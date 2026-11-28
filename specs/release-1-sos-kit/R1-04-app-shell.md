# R1-04: App shell, PWA, Spanish language file
**Release:** 1 · **Depends on:** R1-02, R1-03 · **MVP plan ref:** Users and modes, Build roadmap R1
**Design:** [04-design.md](../04-design.md) · canvas boards `Main`, `Ajustes`, `Foundations`

## Goal
An installable Spanish app with three tabs, a large SOS button on every parent screen, and a home-screen shortcut straight to SOS that works offline.

## Scope
- `@angular/service-worker`: `ngsw-config.json` pre-caches the app shell (translations are bundled in it), `public/audio/prompts`, preset pictures; lazy-caches library audio and coloring pages.
- `manifest.webmanifest`: name "CalmCrew", `lang: "es"`, icons, `display: standalone`, `shortcuts: [{ name: "SOS", url: "/sos" }]`.
- Transloco with `es.json` as the only language; a lint rule or test that fails on hard-coded text in templates.
- Routes: `/` (Prepárate · SOS · Reconecta tabs), `/sos`, `/nino` (placeholder), all lazy-loaded except `/sos`, which is eager so it opens fast.
- `SosButtonComponent` on every parent screen, matching the design: the large red card on home, the red pill in sub-screen headers, the red icon in the bottom nav.
- Angular Material (M3) theme from the tokens in [04-design.md](../04-design.md) (`styles/_tokens.scss`), Nunito bundled from `@fontsource-variable/nunito` (Latin file only, emitted to `media/`), a shared `IconComponent` with the design's stroke icons.
- Parent layout components from the design: pill bottom nav (Prepárate · SOS · Reconecta · Ajustes), sub-screen header (back · title · SOS pill). Build `Main` and `Ajustes` to match their boards (content can be placeholders until later tasks).
- `SpokenPromptService`: plays `/audio/prompts/<key>.mp3` (`public/audio/prompts/`) if it exists, else `speechSynthesis` with an `es-*` voice.
- No flashing animations; `prefers-reduced-motion` respected.
- Safety and scope note in Ajustes: "CalmCrew apoya a las familias; no diagnostica ni trata el TDAH."

## Out of scope
- Child mode lock (R1-06). Real SOS content (R1-09).

## Acceptance checks
- [ ] Lighthouse PWA "installable" passes; app installs on your phone.
- [ ] In airplane mode after first load, the shortcut opens `/sos` in under 2 seconds.
- [ ] No hard-coded Spanish or English text in templates (the check passes).
- [ ] SOS button visible on every parent route.
- [ ] Home and Ajustes match the `Main` and `Ajustes` boards side by side at 390 px width (colors, spacing, radius, type).
- [ ] No component style uses a raw hex value; all colors come from tokens.
- [ ] Network tab after load shows no requests to other origins.

## Tests
- `SpokenPromptService` falls back to text-to-speech when the MP3 is missing.

## Notes
- iPhone Safari ignores manifest `shortcuts`. While `/sos` is open the app points `<link rel="manifest">` and the touch icon at `sos.webmanifest` / the red SOS icon, so **Share → Add to Home Screen from the SOS screen** creates a second icon that opens straight to SOS. Confirm this on the iPhone during R1-13.
