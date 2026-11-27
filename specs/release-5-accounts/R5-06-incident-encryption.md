# R5-06: Incident field encryption
**Release:** 5 · **Depends on:** R5-03 · **MVP plan ref:** Privacy (field-level encryption), Data model

## Goal
Incident text fields are unreadable even with direct database access.

## Scope
- Encrypt `place`, `before`, `whatHappened`, `whatHelped` in the API before writing; decrypt after reading for the owning family only.
- Approach: AES-256-GCM via Node `crypto`, a random 12-byte IV per value, stored as `{ v: 1, iv, tag, ct }`. The key comes from the host's secret manager at startup (per R5-01), never from a file in the repo or the database.
- Key versioning (`v`) so the key can be rotated: a script re-encrypts records with the new key.
- Option to evaluate and record in an ADR: MongoDB Client-Side Field Level Encryption (explicit encryption). Check what your Mongo edition and host support before choosing it; automatic encryption needs features not in every edition.
- Encrypted fields are not queryable; the weekly summary uses only unencrypted fields (`stage`, `at`, `recoveryMinutes`, `trackId`) plus decrypted values in memory.

## Acceptance checks
- [ ] Reading `incidents` directly in Mongo shows ciphertext for the four fields.
- [ ] The app shows the plain text for the owning family.
- [ ] Rotating the key with the script keeps all incidents readable.

## Tests
- Round trip; tampered ciphertext fails (GCM tag); wrong key fails; IV never reused across 10,000 encryptions.
