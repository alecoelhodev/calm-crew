import { Energy, Track } from '../entities';

/** The track fields the picker reads. */
export type SequenceTrack = Pick<Track, 'id' | 'bpm' | 'energy'>;

export interface SlowingSequenceInput {
  /** All playable tracks (not deleted). */
  tracks: readonly SequenceTrack[];
  /** The child's calm-down playlist, in order. */
  calmTrackIds: readonly string[];
  startEnergy: Energy;
  /** BPM to drop per step; clamped to 10–15. Default 12. */
  stepBpm?: number;
  /** Tracks played at each tempo step. Default 1. */
  tracksPerStep?: 1 | 2;
  /** Higher = preferred among candidates in the same BPM window (R4-04). */
  weights?: Readonly<Record<string, number>>;
}

/** At or below this BPM the stepping stops and the calm-down playlist takes over. */
export const CALM_BPM = 75;
const WINDOW = 5;

/**
 * Builds the SOS playlist: start near the chosen energy, step down in tempo, then the
 * calm-down playlist in the parent's order. Pure and total: any input gives a sequence.
 *
 * Guarantees: no track twice; BPM never rises across the stepping tracks or into the first
 * calm-down track (the calm-down playlist itself plays in the order the parent chose).
 */
export function pickSlowingSequence(input: SlowingSequenceInput): string[] {
  const byId = new Map(input.tracks.map((t) => [t.id, t]));
  const calm = [...new Set(input.calmTrackIds)].filter((id) => byId.has(id));
  // Energy 1 means she is already near calm: go straight to the parent's calm-down list.
  if (input.startEnergy === 1 && calm.length) return calm;
  const step = Math.min(15, Math.max(10, input.stepBpm ?? 12));
  const perStep = input.tracksPerStep ?? 1;
  const weight = (t: SequenceTrack) => input.weights?.[t.id] ?? 0;

  // Stepping tracks never drop below the first calm-down track, so the hand-over never speeds up.
  const floor = byId.get(calm[0] ?? '')?.bpm ?? -Infinity;
  const calmIds = new Set(calm);
  const pool = input.tracks.filter((t) => !calmIds.has(t.id) && t.bpm >= floor);
  const used = new Set<string>();
  const steps: SequenceTrack[] = [];

  const take = (track: SequenceTrack) => {
    steps.push(track);
    used.add(track.id);
    if (perStep === 2) {
      const twin = best(
        pool.filter((t) => !used.has(t.id) && t.bpm <= track.bpm && t.bpm >= track.bpm - WINDOW),
        (t) => track.bpm - t.bpm,
      );
      if (twin) {
        steps.push(twin);
        used.add(twin.id);
      }
    }
  };

  /** Closest by `distance`; weights decide first only when the candidates share a BPM window. */
  const best = (
    candidates: SequenceTrack[],
    distance: (t: SequenceTrack) => number,
    weighted = true,
  ) =>
    [...candidates].sort(
      (a, b) =>
        (weighted ? weight(b) - weight(a) : 0) ||
        distance(a) - distance(b) ||
        b.bpm - a.bpm ||
        (a.id < b.id ? -1 : 1),
    )[0];

  const start = [...pool].sort(
    (a, b) =>
      Math.abs(a.energy - input.startEnergy) - Math.abs(b.energy - input.startEnergy) ||
      weight(b) - weight(a) ||
      b.bpm - a.bpm ||
      (a.id < b.id ? -1 : 1),
  )[0];
  if (start) take(start);

  while (steps.length && steps[steps.length - 1].bpm > CALM_BPM) {
    const prev = steps[steps.length - 1].bpm;
    const target = prev - step;
    const unused = pool.filter((t) => !used.has(t.id) && t.bpm <= prev);
    const inWindow = unused.filter((t) => Math.abs(t.bpm - target) <= WINDOW);
    const next =
      best(inWindow, (t) => Math.abs(t.bpm - target)) ??
      best(
        unused.filter((t) => t.bpm < prev),
        (t) => prev - t.bpm,
        false,
      );
    if (!next) break;
    take(next);
  }

  return [...steps.map((t) => t.id), ...calm];
}
