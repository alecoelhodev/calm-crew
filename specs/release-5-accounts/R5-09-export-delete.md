# R5-09: Data export and account deletion
**Release:** 5 · **Depends on:** R5-05, R5-07 · **MVP plan ref:** Privacy
**Design:** [04-design.md](../04-design.md) · canvas boards `CuentaAjustes` (Tus datos)

## Goal
A parent can download all family data and delete the account, including files, within 30 days.

## Scope
- `exportFamilyData`: builds an export in the same format as the device backup (R1-12), with decrypted incidents and all files; delivers it through a short-lived download link to the logged-in parent only.
- `deleteAccount(confirm)`: requires re-authentication and typing a confirmation word; immediately revokes all sessions and marks the family deleted (all reads return nothing); a job hard-deletes every document and file for the family within 30 days (target: within 24 h). Backups age out per the host's backup retention, documented in the privacy policy.
- An audit record that stores only the family id hash and the deletion date.

## Acceptance checks
- [ ] Export contains every record and file for the family and none from another family.
- [ ] After deletion, login fails and the hard-delete job leaves no documents or files with that `familyId`.

## Tests
- Deletion job across every collection and the file store (the test fails if a collection is added without a deletion step).
