# R4-01: Reconnect page
**Release:** 4 · **Depends on:** R1-11, R1-09 · **MVP plan ref:** MVP scope #14, Key user flows (Reconnect)
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoReconecta`, `Reconecta`

## Goal
After calm returns, she draws how it felt and how it feels now, or says it; you get one problem-solving question to ask.

## Scope
- Child: two canvases side by side ("cómo me sentí" / "cómo me siento ahora", spoken), finger drawing with 6 colors and an eraser, or a mic button instead. Save as `picture` (`kind: drawing`) and/or `voiceClip` (`purpose: reconnect`).
- Parent: one question from a short Spanish list (reviewed content), then a button to the 15-second log (R4-02).
- SOS step 7 (R1-09) now leads here.

## Acceptance checks
- [ ] After SOS, Reconecta opens; drawings and voice save and show in the parent view.
- [ ] Drawing works with a finger on your phone with no page scrolling (`touch-action: none` on the canvas).

## Tests
- Canvas export to PNG blob and link to the incident-in-progress id.
