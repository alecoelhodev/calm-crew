# R5-08: Offline sync
**Release:** 5 · **Depends on:** R5-03, R5-05, R5-07 · **MVP plan ref:** Technical architecture (offline writes), Testing
**Design:** [04-design.md](../04-design.md) · canvas boards `CuentaAjustes` (sync section)

## Goal
When you turn sync on, the device uploads its data once and then keeps your devices in step, with no duplicates even when the network drops.

## Scope
- Dexie v5: `outbox` table. Every repository `put`/`softDelete` also adds an outbox entry in the same transaction (from R5 on). First sync puts every existing record in the outbox.
- `SyncService` (web): on app start, on `online` events and every 5 minutes while open:
  1. **Push:** read up to 100 outbox entries per entity, upload any blobs first (R5-07), then call `upsert<Entity>s`. Remove entries for `APPLIED` and `STALE`; for `STALE`, pull that record. Keep `REJECTED` and show them in Ajustes.
  2. **Pull:** `changesSince(lastServerTime)`; apply records whose `updatedAt` is newer than the local copy; store `serverTime`.
- Backoff on failure: 5 s, doubling to 5 minutes, with jitter. One sync at a time (a lock in the service; and a Web Locks API lock across tabs).
- Sync is opt-in in Ajustes; voice clips sync only if you turn that on separately.
- Apollo Angular client used only by `SyncService` and account screens.

## Acceptance checks
- [ ] Make changes offline on two devices, go online: both end with the same data.
- [ ] Kill the network mid-push and retry: no duplicate records on the server.
- [ ] Turning sync off stops all requests.

## Tests (required by the MVP testing plan)
- Replaying the same push batch creates no duplicates.
- Conflict: newer `updatedAt` wins on both sides.
- Soft deletes sync both ways.
- Batch size never exceeds 100.
