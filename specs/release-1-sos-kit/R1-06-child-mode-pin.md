# R1-06: Child mode and PIN
**Release:** 1 · **Depends on:** R1-04, R1-05, R1-14 · **MVP plan ref:** Users and modes
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoInicio`, `NinoSalir`, `PinInicial`, `Ajustes`

## Goal
One tap puts the app into child mode, and only the 4-digit PIN gets the parent back out.

## Scope
- PIN setup the first time child mode is opened (enter twice), so first-run SOS is never delayed; also from Ajustes › PIN. Store `pinHash` and `pinSalt` in `settings`: PBKDF2-SHA-256 through Web Crypto, 16-byte random salt, at least 600,000 iterations. Compare in constant time.
- Lockout: after 5 wrong tries, lock for 1 minute, doubling each time up to 15 minutes. Store the count and lock time in `settings` so a reload doesn't reset it.
- `childModeGuard`: while child mode is on (flag in `settings`), every non-`/nino` route redirects to `/nino`.
- Exit: a small, hard-to-find corner button opens the PIN pad. The pad uses digits only, no text the child must read.
- Child-mode shell per the `NinoInicio` board: no text; home/lock button top left, speaker top right; chunky tiles (≥ 88 px, white border, hard shadow); Kiko (R1-14) on his branch; spoken prompts on tap.
- PIN pad per the `NinoSalir` board (small decorative Kiko, digits only).
- Headphone volume cap in child mode: `HTMLAudioElement.volume` set to `settings.childVolumeCap` (default 0.6). Applied to spoken prompts through `ChildMode.volume()`. **iOS Safari ignores `HTMLAudioElement.volume`**, so the cap has no effect on iPhone; R1-07's `AudioService` must test a Web Audio `GainNode` on the phone (it may stop lock-screen playback, so check against ADR 0002).
- "Olvidé mi PIN": a reset that requires answering a parent-only question you set, or clearing site data (documented in the screen). **Not built yet:** the question picker and the reset screen have no canvas board, so they wait for design approval. Until then, the only reset is clearing the site data.

## Decisions (2026-11-28)
- **SOS stays behind the PIN while child mode is on**, as the guard does now. Revisit later.
- **"Olvidé mi PIN" is deferred.** No canvas boards yet; until then the only reset is clearing site data. Revisit later.

## Out of scope
- Server-side PIN (R5-04).

## Acceptance checks
- [x] Enter child mode, reload, use the back button and type `/` in the URL: still in child mode.
- [x] Correct PIN exits; 5 wrong PINs lock the pad and the lock survives a reload.
- [x] The PIN is not readable in IndexedDB (only hash and salt).

## Tests
- Hash and verify round trip; wrong PIN fails; lockout timing and doubling; guard redirects.
