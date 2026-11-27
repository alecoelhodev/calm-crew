# R5-11: Security and clinician review
**Release:** 5 · **Depends on:** R5-02 … R5-10 · **MVP plan ref:** Privacy, Risks, Testing

## Goal
No other family joins until the code and the scripts have been reviewed.

## Scope
- **Security review** (a person, not only an agent), using a checklist in `docs/security/review-r5.md`:
  - auth and sessions (R5-04), CSRF, rate limits;
  - every resolver's family scope (R5-05 suite green);
  - NoSQL injection (no raw client objects in filters);
  - uploads (R5-07), signed URL expiry;
  - error masking and log redaction (no PII, incident text, tokens in logs or client errors);
  - secrets only in the secret manager; `.env.example` has no real values;
  - dependency audit (`npm audit`, advisories) and pinned versions;
  - GraphQL limits: depth, complexity, batch size, introspection off.
- **Clinician review** of all SOS scripts, rumble moves, get-ready and waiting-day templates, and public-place lines by a child psychologist or OT who works in Spanish. Record changes.
- Pilot readiness: SOS manual tests (airplane mode, screen locked) on one iPhone and one Android; 3 taps / 5 seconds timed test; 5 other children try child mode with no help.

## Acceptance checks
- [ ] Security checklist complete; every high finding fixed or accepted in writing.
- [ ] Clinician sign-off recorded with the date and the content version.
- [ ] Pilot readiness checks pass.
