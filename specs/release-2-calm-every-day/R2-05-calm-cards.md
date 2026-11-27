# R2-05: Calm cards
**Release:** 2 · **Depends on:** R2-04, R1-11, R1-09 · **MVP plan ref:** MVP scope #9, Users and modes
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoTarjetaCalma`, `TarjetasSos`, `SosMusica` (Elige)

## Goal
She colors her own calm cards and names them with her voice; they become the picture choices in SOS.

## Scope
- Card templates (agua, abrazo, rincón tranquilo, colorear, música, respirar) as SVG pages using `ColoringPageComponent`.
- When she finishes, render the SVG to a PNG (canvas) and save it as a `picture` with `kind: calm_card`, plus a `voiceClip` (`purpose: calm_card`) of her saying the name.
- Parent: choose which 4 calm cards SOS shows. If fewer than 4 exist, presets fill the rest.
- SOS step "Elige" (R1-09) reads the selected cards and plays her voice clip on tap.

## Acceptance checks
- [ ] Make a card, record its name, select it; SOS shows it and plays her voice.
- [ ] Deleting a card puts the preset back in SOS.

## Tests
- SOS choice resolver: selected calm cards first, presets fill to 4, deleted cards skipped.
