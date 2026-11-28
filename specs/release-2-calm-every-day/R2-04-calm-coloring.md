# R2-04: Calm coloring
**Release:** 2 · **Depends on:** R1-07 · **MVP plan ref:** MVP scope #8, Content plan
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoColorear`

## Goal
Simple pattern pages she fills by tapping, with steady songs playing, that you can also print.

## Scope
- 10 SVG pages in `public/coloring/` (placeholders until art is ready), each fillable shape marked `data-region`, plus the **Kiko page** from the `NinoColorear` board (17 regions; eyes and feet not fillable).
- Layout per the `NinoColorear` board: page in a white rounded card, 8-color palette in a white tray below, music toggle and undo top right.
- `ColoringPageComponent`: inline SVG; a palette of 8 large swatches; tap a region to fill; undo; clear. Works with touch and mouse. Progress saved in `coloringProgress` after each fill.
- A steady playlist plays while coloring (toggle in the corner).
- Print: a print stylesheet that shows only the page (blank or colored) at A4/Letter.
- Page picker as big thumbnails.
- Also load the 6 event pages (helado, plato, bañera, parque, cama, zapatos) used by R3-01.
- SVGs are bundled assets only; never load user-provided SVG (script risk).

## Acceptance checks
- [ ] Fill every region on a page; leave and return; the fills are still there.
- [ ] Print preview shows only the page.
- [ ] Touch targets: the smallest region on each page is at least 48 px at phone width (check each SVG).

## Tests
- Fill and undo history; restoring progress from a saved record.
