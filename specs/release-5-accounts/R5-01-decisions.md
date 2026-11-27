# R5-01: Decisions: hosting, auth, file storage
**Release:** 5 · **Depends on:** R4-04 gate = yes · **MVP plan ref:** Technical architecture, Privacy

## Goal
Make the three open backend decisions before writing server code, and pin API dependency versions.

## Scope
Write one ADR each in `docs/adr/`:
1. **Hosting:** where the API container and MongoDB run (for example MongoDB Atlas + a container host, or a self-managed VPS). Must have: US region for a US pilot, TLS, encryption at rest, automated backups with tested restore, a secret manager, and a data processing agreement.
2. **Auth:** compare (a) your own email + password (argon2id) or magic-link login with httpOnly, `Secure`, `SameSite=Lax` session cookies stored in Mongo, and (b) a maintained auth library with a MongoDB adapter. Must have: email verification, rate limiting, password reset, session revocation, CSRF protection for cookie auth. Pick one.
3. **File storage:** GridFS (files stay in Mongo, served by the API after an access check) or S3-compatible storage with short-lived signed URLs. Must have: private by default, per-family access check, delete with the account.
- Check current versions and advisories for NestJS, `@nestjs/graphql`, `@nestjs/apollo`, Apollo Server, Mongoose, the MongoDB driver, `class-validator`, the chosen auth library, Apollo Angular, and a GraphQL depth/complexity limiter. Pin exact versions.

## Acceptance checks
- [ ] Three ADRs with the decision, the options considered and why.
- [ ] Version table with exact versions and the date checked; advisories noted.
- [ ] Any change to [02-graphql-schema.md](../02-graphql-schema.md) from the auth choice is written in.
