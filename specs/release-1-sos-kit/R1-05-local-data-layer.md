# R1-05: Local data layer (Dexie)
**Release:** 1 · **Depends on:** R1-02 · **MVP plan ref:** Data model

## Goal
One typed place to read and write all app data on the device, shaped so Release 5 can sync it unchanged.

## Scope
- `packages/domain/src/entities/`: interfaces for `BaseEntity` (id, createdAt, updatedAt, deletedAt) and the R1 entities in [01-data-model.md](../01-data-model.md): `Child`, `Track`, `Playlist`, `VoiceClip`, `Picture`, `Settings`.
- `apps/web/src/app/core/db/calmcrew-db.ts`: Dexie v1 schema from 01-data-model.md.
- A generic `Repository<T extends BaseEntity>` with `get`, `list` (skips soft-deleted), `put` (sets `updatedAt`, `createdAt` on first write), `softDelete`, plus `liveList` as an Angular signal via Dexie `liveQuery`.
- `BlobStore`: `put(blob) → fileKey`, `get(fileKey)`, `delete(fileKey)`, `objectUrl(fileKey)` with revoke on destroy.
- First-run seeding: one `Child` record, three empty `Playlist`s, library tracks from `src/content/library-manifest.json`. Done in Dexie's `populate` event, which runs once inside the transaction that creates the database, so reloads and second tabs can't seed twice. `provideDb()` opens the database at startup without blocking the app.
- `navigator.storage.persist()` requested on first run.

## Out of scope
- Outbox / sync (R5-08).

## Acceptance checks
- [x] A fresh browser opens with one child and three playlists in IndexedDB (check in DevTools → Application).
- [x] Reloading does not seed twice.
- [x] `softDelete` hides a record from `list` but keeps it in the table with `deletedAt`.

## Tests
- Repository: `put` sets timestamps; `updatedAt` changes on update; `list` excludes deleted (use `fake-indexeddb`).
- Seeding runs only once.
