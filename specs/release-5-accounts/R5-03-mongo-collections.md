# R5-03: Mongo collections and indexes
**Release:** 5 · **Depends on:** R5-02 · **MVP plan ref:** Data model

## Goal
Mongoose schemas for every entity in [01-data-model.md](../01-data-model.md), with the indexes the app needs, behind repositories that can't skip the family filter.

## Scope
- One Mongoose schema per entity. `_id: String` = client UUID; `familyId: String` required (except library tracks: `null`); timestamps as `Date`; `strict: 'throw'`.
- Indexes from 01-data-model.md, created by a migration script (`npm run db:migrate -w apps/api`), not `autoIndex` in production.
- `FamilyScopedRepository<T>` base: every method takes `familyId` first and adds it to the filter (`findById(familyId, id)`, `changesSince(familyId, since)`, `upsertMany(familyId, docs)`). No method without `familyId`.
- `upsertMany`: one `bulkWrite` with `updateOne({ _id, familyId, updatedAt: { $lt: incoming.updatedAt } }, { $set }, { upsert: true })`; a duplicate-key error on an existing newer record is reported as `STALE`, not an error.
- Values in filters come only from typed, validated inputs (no raw objects from the client, which blocks operator injection such as `{ "$gt": "" }`).
- `mongoose.set('sanitizeFilter', true)` as a second layer.

## Acceptance checks
- [ ] `db:migrate` creates all indexes; running it twice changes nothing.
- [ ] A lint rule or test fails if a repository method lacks a `familyId` parameter.

## Tests (against a real Mongo, for example Testcontainers or `mongodb-memory-server`)
- `upsertMany` twice with the same input → same documents, no duplicates.
- Older `updatedAt` → `STALE`, stored document unchanged.
- Same `_id` under another family can't be overwritten.
