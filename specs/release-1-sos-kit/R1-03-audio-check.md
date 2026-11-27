# R1-03: Audio check on your phone (gate)
**Release:** 1 · **Depends on:** R1-02 · **MVP plan ref:** Technical architecture (iOS), Build roadmap R1

## Goal
Find out in days 1–2 whether a PWA can keep playing music with the screen locked and no network on your phone. This decides whether iOS needs a Capacitor wrapper.

## Scope
- A temporary page `/audio-check` (removed or hidden behind a dev flag after the gate) that:
  - plays a 5-minute playlist of 3–4 local MP3s back to back with one `HTMLAudioElement`;
  - sets Media Session metadata and play/pause/next handlers;
  - stores the files in IndexedDB as Blobs and plays them from `URL.createObjectURL`;
  - shows `navigator.storage.estimate()` and requests `navigator.storage.persist()`.
- A minimal service worker (or ngsw) so the page loads in airplane mode.
- Write `docs/adr/0002-ios-audio.md` with the results and the decision.

## Out of scope
- Any app UI. This is a throwaway test page.

## Acceptance checks (manual, on each target phone)
- [ ] Install to home screen, load once online, turn on airplane mode, reopen: page loads.
- [ ] Start the playlist, lock the screen: all tracks play to the end, including the move to the next track.
- [ ] Lock-screen controls show the title and pause/play work.
- [ ] Switching to another app and back does not stop the music.
- [ ] Results recorded per device (model, OS version, browser) in ADR 0002.

## Gate
If track changes stop while locked on iPhone, decide now: wrap the app in Capacitor for iOS (add a task to `release-1-sos-kit/` for the native audio plugin) or accept the limit for Release 1. Record the choice.

## Notes / risks
- iOS may stop audio when a track ends while the screen is locked. Test the move between tracks, not only one long track.
