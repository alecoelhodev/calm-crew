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

## Decisions (built)
- **Container:** a stored (uncompressed) ZIP written and read by `core/backup/zip.ts`, no dependency. Audio is already compressed, and stored entries are read as slices of the chosen file. Every entry has a CRC that is checked on read.
- **Layout:** `manifest.json` (plain), `tables/<table>.json`, `tables/blobs.json` (`{ id, type, size }`, so files keep their audio type), `blobs/<id>`.
- **Password:** each entry is encrypted on its own with AES-GCM, using its entry name as associated data, and a PBKDF2-SHA256 key with 600,000 iterations. The salt and iteration count are in the manifest. Restore decrypts one file at a time, and entries can't be swapped. The manifest counts stay readable.
- **Device-only settings stay out of the file:** the PIN, lockout counters and child mode. Restoring keeps the PIN of the device you restore onto; a fresh device has none and the screen offers "Crear un PIN".
- **Validation:** strict per-table field checks, with unknown fields rejected; a newer format or database version is rejected; every live record's file must be present, except bundled library and preset files; there must be a child. Everything is read and checked before the one transaction that replaces all tables.
- **Saving:** the share sheet where the browser can share the file (on iPhone, "Guardar en Archivos"), a download otherwise. If the export took too long for the tap to count, a second button, "Guardar el archivo", appears.
- **Choosing a file:** the file input has no `accept` filter, because iOS greys out unknown extensions.
- **Ajustes:** the "Proteger con contraseña" toggle was removed. The password field on the backup screen (board `CopiaSeguridad`) replaces it, and an empty password means no encryption.
- **Home reminder:** shown when there's no backup yet, or the last one is more than 7 days old (`settings.lastBackupAt`). A restore sets it to the backup's date.
