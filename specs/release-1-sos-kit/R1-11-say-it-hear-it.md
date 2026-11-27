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
