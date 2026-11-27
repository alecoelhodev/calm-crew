# R5-05: Family-scoped access control
**Release:** 5 · **Depends on:** R5-03, R5-04 · **MVP plan ref:** Data model, Testing, Risks

## Goal
Every read and write is limited to the logged-in parent's family, enforced on the server, and proven by automated tests.

## Scope
- Global `AuthGuard` for GraphQL: rejects unauthenticated requests except operations marked `@Public()` (login, sign-up, verify).
- `@CurrentFamily()` decorator reads `familyId` from the session; resolvers pass it to repositories. Inputs have no `familyId`.
- Child ids in inputs (`childId`) are checked against the family's children.
- Generated test: for each query and mutation in the schema, run it as family B against family A's ids and expect "not found" or no data (avoid revealing whether the id exists).

## Acceptance checks
- [ ] `npm run test:access -w apps/api` covers every operation in `schema.gql` (the test fails if a new operation has no case).
- [ ] Family B cannot read, update or delete any of family A's records or files.

## Tests
- The access suite above; unauthenticated calls rejected; `childId` from another family rejected.
