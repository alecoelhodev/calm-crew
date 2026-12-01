# 01 · Data model

Every entity is defined once as a TypeScript interface in `packages/domain/src/entities/`. In Releases 1–4 each entity is a Dexie table on the device. In Release 5 it becomes a MongoDB collection with the **same `id`**. `_id` is set to the client UUID, so uploads are idempotent.

## Common fields (every entity)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string (UUID v4) | Generated on the client with `crypto.randomUUID()`. Mongo `_id` in R5. |
| `createdAt` | ISO string | Set once |
| `updatedAt` | ISO string | Set on every write; decides sync conflicts (newest wins) |
| `deletedAt` | ISO string \| null | Soft delete, so deletions also sync |
| `familyId` | string | **R5 only.** Added by the server from the session, never accepted from the client |

Blobs (audio, images, drawings) are stored in a separate `blobs` table keyed by `id` so that lists of records stay small. Entities refer to them by `fileKey`.

## Entities

| Entity | Key fields | From | Notes |
| --- | --- | --- | --- |
| `child` | nickname, ageBand, calmColor | R1 | One child in the MVP. No full name, birthdate or photo of the child. |
| `track` | title, bpm, energy (1–5), source (`library` \| `recording` \| `upload`), fileKey, durationSec | R1 | Library tracks ship in assets; their `id`s are fixed in a manifest |
| `playlist` | childId, kind (`energy_out` \| `steady` \| `calm`), trackIds[] | R1 | Exactly three per child |
| `voiceClip` | childId, purpose (`play` \| `check_in` \| `calm_card` \| `reconnect` \| `rehearsal` \| `label`), fileKey, effect (`robot` \| `tiny` \| `giant` \| `none`) | R1 | Stays on the device until R5 sync is turned on |
| `settings` | pinHash, pinSalt, pinFailedCount, pinLockouts, pinLockedUntil, childMode, childVolumeCap (20–100 %), language, lastBackupAt | R1 | Single record, device only. Never synced. |
| `picture` | kind (`schedule` \| `calm_card` \| `drawing` \| `coloring` \| `preset`), fileKey, label, voiceClipId? | R1 | Preset SOS choices and next-step cards (`schedule`) in R1; a recorded `voiceClipId` replaces the spoken label |
| `checkIn` | childId, at, color, snippet (`slow` \| `steady` \| `buzzy`), trackId, voiceClipId? | R2 | Feeds the mood calendar |
| `coloringProgress` | childId, pageId, fills { regionId: color } | R2 | Saves partly finished pages |
| `prepPlan` | childId, kind (`get_ready` \| `waiting_day`), moment, templateId, eventAt?, revealAt?, steps[] | R2 | Steps: `story_card`, `breathing_song`, `choice`, `voice_rehearsal`, `coloring`, `plan_b`, `rules`, `song_timer` |
| `routine` | childId, name, steps[] { pictureId, label, minutes } | R3 | One routine in the MVP |
| `moveOutcome` | childId, move, helped (bool), at | R3 | Ranks rumble suggestions |
| `incident` | childId, at, stage (`rumble` \| `peak`), place, before, whatHappened, whatHelped, trackId?, recoveryMinutes | R4 | Most sensitive. Encrypted at the field level in R5. |
| `family` | consentVersion, consentAt | R5 | Server only |
| `parent` | familyId, email, pinHash, auth fields per R5-01 | R5 | Server only; never returned whole to clients |

The weekly summary is computed from `incident` and `moveOutcome`. It is never stored.

## Dexie schema (device)

Defined in `apps/web/src/app/core/db/calmcrew-db.ts`. Bump the Dexie version for every schema change and write an upgrade function. Never edit an earlier version.

```ts
// v1 (R1)
child: 'id, updatedAt',
track: 'id, energy, bpm, source, updatedAt',
playlist: 'id, childId, kind, updatedAt',
voiceClip: 'id, childId, purpose, createdAt, updatedAt',
picture: 'id, kind, updatedAt',
blobs: 'id',
settings: 'id',
// v2 (R2): checkIn, coloringProgress, prepPlan
// v3 (R3): routine, moveOutcome
// v4 (R4): incident
// v5 (R5): outbox: '++seq, entity, recordId'
```

## MongoDB collections (Release 5)

One collection per entity, named in the plural camelCase form (`tracks`, `checkIns`, …). Each document has `_id` = the client UUID, and `familyId`.

| Index | Why |
| --- | --- |
| `{ familyId: 1, updatedAt: 1 }` on every collection | Family-scoped reads and pulling changes since a timestamp |
| `{ familyId: 1, childId: 1, at: -1 }` on `checkIns`, `incidents`, `moveOutcomes` | Calendar and weekly summary |
| `{ email: 1 }` unique on `parents` | Login |
| `track`: `{ familyId: 1, energy: 1, bpm: 1 }` | Track picker queries |

Library tracks have `familyId: null` and are read-only for every family.

## Rules

- The server takes `familyId` from the session and ignores any value sent by the client.
- Every repository method takes `familyId` as a required first argument. There is no unscoped `find`.
- Upserts compare `updatedAt`: an incoming record older than the stored one is ignored and the stored version is returned.
