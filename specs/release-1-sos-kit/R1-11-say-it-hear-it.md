# R1-11: Say it, hear it
**Release:** 1 · **Depends on:** R1-05, R1-06, R1-14 · **MVP plan ref:** MVP scope #4, Technical architecture (voice)
**Design:** [04-design.md](../04-design.md) · canvas boards `NinoDilo`

## Goal
She holds a big mic button, says anything, lets go, and hears it back in a robot, tiny or giant voice. Nothing leaves the device.

## Scope
- Child screen "Kiko repite" per the `NinoDilo` board: Kiko on his branch, a huge mic button (tap to start, tap to stop; press-and-hold also works), a ring while recording. On stop, Kiko "repeats" it: the clip plays in the chosen voice while `KikoComponent.play()` runs. Four voice buttons as pictures (robot, chiquita, gigante, Kiko); choosing one changes Kiko's color and size as listed in [04-design.md](../04-design.md).
- `VoiceRecorderService`: `getUserMedia({ audio: true })`, MediaRecorder, max 15 seconds per clip, stops the mic track on release.
- `VoiceEffectService` (Web Audio API, offline-capable):
  - **tiny:** `playbackRate` ≈ 1.6
  - **giant:** `playbackRate` ≈ 0.7
  - **robot:** ring modulation (an oscillator at about 50 Hz multiplied with the signal through a `GainNode`)
  - **none:** plain playback
- Save each clip as a `voiceClip` (`purpose: play`) with its blob; keep the last 20 `play` clips and delete older ones.
- First-use mic permission: the parent grants it in parent mode, with a spoken explanation.
- No speech recognition API anywhere in the code base.

## Acceptance checks
- [ ] Record and play back in all four voices on your phone.
- [ ] DevTools Network tab shows **no requests** while recording or playing.
- [ ] `grep -r "SpeechRecognition" apps/web/src` returns nothing.
- [ ] Mic indicator turns off right after release.

## Tests
- Recorder stops at 15 seconds; cleanup keeps only the latest 20 `play` clips.

## Decisions (built)
- Route `/nino/repite`, opened from the "Kiko repite" tile on the child home. The top-left button goes home (per the board), not to the PIN pad.
- Mic: a press held 0.5 s or longer stops on release (press-and-hold); a shorter press is a tap, and the next tap stops. Enter/Space toggle it too.
- Picking a voice replays her last clip in that voice; the speaker button replays it (or says "Habla y Kiko lo repite" when there is none). The last clip is loaded from the device, so it survives leaving the screen.
- Web Audio sets `navigator.audioSession.type = 'playback'` where supported (Safari 16.4+), so the iPhone's silent switch doesn't mute Kiko. The child-mode volume cap applies through a gain node, which iOS honors.
- Mic permission: a new Ajustes row, "Micrófono para «Kiko repite»", with **Permitir** (speaks why, then asks). It shows Permitido/Bloqueado where the browser can tell. The row is not on the `Ajustes` board yet: **pending approval**. If the mic is refused in child mode, the mic button turns grey and a spoken line asks for an adult.
- Pruning soft-deletes the old `voiceClip` records (so a later sync can remove them too) and deletes their audio.
