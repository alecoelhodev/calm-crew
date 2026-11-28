# ADR 0002: Background audio on phones (iOS wrapper decision)

- **Status:** Accepted (2026-11-27)
- **Task:** [R1-03](../../specs/release-1-sos-kit/R1-03-audio-check.md)
- **How to test:** [docs/testing/audio-check.md](../testing/audio-check.md)

## Question

Can the CalmCrew PWA keep playing an SOS playlist, moving from one track to the next, with the screen locked and no network? If not on iPhone, do we wrap the app in Capacitor for iOS?

## Test setup

- Page `/audio-check` (temporary). One `HTMLAudioElement` plays the list back to back. Tracks are Blobs in IndexedDB played through `URL.createObjectURL`. Media Session sets the title and play / pause / next handlers. Screen and network changes are written to a log kept on the phone.
- Tracks: 4 generated tones (WAV, 75 s each, 5 min total) and, where possible, real MP3s.
- Offline: Angular service worker (`ngsw`), production build only.

## Results so far

| Device | OS | Browser / mode | Offline load | Locked, track changes | Lock-screen controls | App switch | Headphones | Real MP3s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mac (desktop check only) | macOS | Chrome (headless), production build | ✅ | n/a | n/a | n/a | n/a | not tested |
| iPhone (family phone) | iOS, version not recorded | Safari → Home Screen app, airplane mode | ✅ | ✅ | ✅ | ✅ | not tested | not tested |

Desktop check, 2026-11-27: the service worker took control after one reload, 4 tracks were created and stored (14 MB), playback started (`Empieza 1/4`), the page loaded again with the network turned off with all 4 tracks, and there were no console or CSP errors. This doesn't answer the question; only the phone test does.

### Logs

iPhone log not pasted. Result reported by the parent after running the checks in [docs/testing/audio-check.md](../testing/audio-check.md).

## Decision

**No native wrapper.** The installed PWA kept playing on the family's iPhone with the screen locked and no network, moved from one track to the next while locked, showed working lock-screen controls, and survived an app switch and an offline reopen. Release 1 ships as a PWA only; Capacitor stays unused.

## iPhone playback rules (found in R1-07, confirmed on the phone 2026-11-28)

1. **Start playback inside the tap.** iOS blocks `play()` unless it runs in the tap handler itself, and an `await` (IndexedDB, `fetch`) before it is enough to lose the tap. `AudioService.playQueue` and `resume` play a short silent clip synchronously first, which unlocks the shared element for later `play()` calls, including the next tracks with the screen locked. Call them straight from the tap handler.
2. **Play from blob URLs, not file URLs.** Safari only streams media from servers that answer range requests (206); the Angular service worker cache doesn't. Library tracks are fetched whole and played from a blob URL, the same path as recordings and uploads.

## Follow-ups

- Headphones and real MP3s weren't tested. Repeat check 1 with both during the R1-13 release gate.
- Record the iOS version when the R1-13 gate runs, and re-run the check after each major iOS update (restore the page from commit `0e0482b`).
- The phone is an iPhone, so the R1-13 manual tests run on it first; Android stays a nice-to-have until other families join.
- The `/audio-check` page is removed now that the gate is decided.
