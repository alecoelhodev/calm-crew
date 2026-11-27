# R1-08: Slowing-sequence track picker
**Release:** 1 · **Depends on:** R1-05 · **MVP plan ref:** Content plan (slowing SOS sequence), Testing

## Goal
A pure function that builds the SOS playlist: start near the energy level the parent picks, then step down in tempo until the calm-down list. This is one of the parts that must never fail, so it is fully unit tested.

## Scope
- `packages/domain/src/sos/pick-slowing-sequence.ts`:
  ```ts
  pickSlowingSequence(input: {
    tracks: Track[];            // all playable tracks (not deleted)
    calmTrackIds: string[];     // the child's calm-down playlist, in order
    startEnergy: 1 | 2 | 3 | 4 | 5;
    stepBpm?: number;           // default 12, valid 10–15
    tracksPerStep?: 1 | 2;      // default 1
    weights?: Record<string, number>; // R4-04: higher = preferred among equal candidates
  }): string[]                  // ordered track ids
  ```
- Algorithm: start with the track whose energy is closest to `startEnergy` (ties broken by `weights`, then higher BPM). Each next step picks the next unused track with BPM between `prev − stepBpm − 5` and `prev − stepBpm + 5`, or else the closest one below `prev`. Stop stepping when BPM reaches the calm range (≤ 75) and then append the calm-down playlist in order.
- When the SOS loop repeats, it replays only the calm-down tracks.

## Acceptance checks
- [ ] `npm test -w packages/domain` passes with the tests below.

## Tests (required)
- Always ends with every calm-down track, in playlist order.
- BPM never goes up from one track to the next (property test over random libraries, for example with `fast-check`).
- No track appears twice.
- Empty library → returns the calm-down playlist; empty calm playlist → returns the steps only, and never throws.
- `startEnergy` 1 → starts in the calm range immediately.
- `weights` change the choice only between candidates in the same BPM window.

## Notes
- Switching between tracks avoids audio time-stretching, which sounds unnatural to children.
