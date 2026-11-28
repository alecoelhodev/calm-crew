# R1-07: Track library and three playlists
**Release:** 1 · **Depends on:** R1-05 · **MVP plan ref:** MVP scope #2, Content plan
**Design:** [04-design.md](../04-design.md) · canvas boards `Musica`, `MusicaAnadir`, `MusicaGrabar`, `MusicaBiblioteca`

## Goal
You can add your own songs and voice recordings, tag them, and arrange the energy-out, steady and calm-down playlists, all available offline.

## Scope
- Parent screen **Prepárate → Música**: three playlist tabs, add/remove/reorder tracks (drag or up/down buttons).
- Add a track: (a) pick an audio file (`accept="audio/*"`, max 30 MB, reject other types by checking the first bytes, not only the extension); (b) record your voice with MediaRecorder; (c) choose from library tracks.
- Tag each track: title, BPM (number, or a tap-tempo helper), energy 1–5. Uploaded and recorded tracks are stored in `BlobStore`.
- `AudioService` (core, single instance): `playQueue(trackIds, { onEnd })`, `pause`, `resume`, `next`, `stop`, current-track signal; Media Session metadata and handlers; applies the child volume cap when child mode is on.
- Library tracks: audio in `public/audio/library/<id>.mp3`, metadata in `src/content/library-manifest.json` (a few placeholder tracks with a license note until content is ready, see [03-content.md](../03-content.md)). R1-05 seeds the manifest only when the database is created, so add the tracks a device is missing (by `id`) on startup, so manifest updates reach existing installs.

## Notes
- Library audio is precached by the service worker (`library` group is `prefetch`), so library tracks play offline even if never played online. Keep an eye on its size as real content arrives.
- Placeholder library tracks are generated tones (`scripts/make-placeholder-tracks.py`, CC0, WAV). Replace them with licensed MP3/AAC content; the manifest's `file` field names each file.
- The child volume cap sets `HTMLAudioElement.volume`, which iOS Safari ignores. Testing a Web Audio `GainNode` on the iPhone is still open (it might stop lock-screen playback; see ADR 0002).

## Out of scope
- The slowing sequence (R1-08). Streaming services (deferred to v2).

## Acceptance checks
- [x] Add 3 tracks per playlist from files and recordings; reload in airplane mode; all play. (Headless Chrome; repeat on the iPhone at the R1-13 gate.)
- [x] Reordering persists.
- [x] Rejects a non-audio file renamed to `.mp3`.
- [ ] Lock-screen controls show the track title. (Media Session title verified in Chrome; check the iPhone lock screen at R1-13.)

## Tests
- File type check by magic bytes (MP3, AAC/M4A, WAV, OGG accepted; others rejected).
- `AudioService` moves to the next track on `ended` and calls `onEnd` after the last one.
