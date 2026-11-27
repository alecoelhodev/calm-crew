# R1-12: Backup to a file and restore
**Release:** 1 · **Depends on:** R1-05, R1-07, R1-11 · **MVP plan ref:** MVP scope #5, Data model
**Design:** [04-design.md](../04-design.md) · canvas boards `CopiaSeguridad`, `Ajustes`

## Goal
Clearing the browser deletes everything, so you can save all data, including recordings, to one file and bring it back on a fresh browser or another device.

## Scope
- **Ajustes → Copia de seguridad**: "Guardar copia" downloads `calmcrew-backup-YYYY-MM-DD.ccbackup`.
- Format: a ZIP (use a maintained library checked in R1-01, or `CompressionStream` if enough) with `manifest.json` (`{ format: 1, appVersion, dbVersion, exportedAt, counts }`), `tables/<name>.json`, `blobs/<fileKey>`.
- Excludes `settings.pinHash`/`pinSalt`; the restored device asks for a new PIN.
- "Restaurar copia": choose a file, validate it (format version, JSON shape of each record, every `fileKey` present, size limit 1 GB), show a summary (counts), then replace all data in one Dexie transaction. A failed restore leaves existing data untouched.
- Optional password protection (AES-GCM with a PBKDF2-derived key) because the file holds a child's voice and, from R4, incident notes. Recommend it in the UI.
- Reminder in parent home if the last backup is older than 7 days.

## Acceptance checks
- [ ] Backup on your phone → restore in a fresh browser profile → playlists, tracks and recordings come back and play.
- [ ] A corrupted or edited file is rejected with a clear message and nothing changes.
- [ ] Password-protected backup can't be opened without the password.

## Tests
- Round trip export → import gives identical records and blobs.
- Validation rejects a missing blob, an unknown format version, wrong field types.
