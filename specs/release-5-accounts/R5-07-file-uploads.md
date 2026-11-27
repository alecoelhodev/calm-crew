# R5-07: File uploads and private access
**Release:** 5 · **Depends on:** R5-01, R5-05 · **MVP plan ref:** Privacy (private storage, signed URLs, EXIF)

## Goal
Audio, photos and drawings upload to private storage and are only reachable by their family through short-lived access.

## Scope
- `requestUploadUrl(kind, contentType, sizeBytes)`: checks an allow-list per kind (audio: MP3/AAC/WAV/OGG ≤ 30 MB; image: JPEG/PNG/WebP ≤ 15 MB; never SVG), returns a single-use upload target valid for 5 minutes.
- After upload, the server checks magic bytes, re-encodes images to strip metadata (with a maintained image library, version checked in R5-01), and only then marks the file as ready.
- File keys are random and contain no child or family data.
- Downloads: a family-checked endpoint or signed URL valid for 5 minutes or less.
- Orphan cleanup job: deletes uploads never confirmed after 24 h.

## Acceptance checks
- [ ] An image with GPS EXIF uploads and downloads with no EXIF.
- [ ] A text file renamed `.jpg` is rejected.
- [ ] Family B gets 404 for family A's file key; an expired URL fails.

## Tests
- Type allow-list, size limits, magic-byte check, expiry, cross-family access.
