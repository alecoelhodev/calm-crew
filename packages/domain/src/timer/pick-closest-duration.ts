import { Track } from '../entities';

/**
 * The track whose length is closest to `targetSec` ("about N minutes" in the song timer).
 * Ties go to the earlier track, so the parent's playlist order decides. `null` for an empty list.
 */
export function pickClosestDuration(tracks: readonly Track[], targetSec: number): Track | null {
  let best: Track | null = null;
  for (const track of tracks) {
    if (!best || Math.abs(track.durationSec - targetSec) < Math.abs(best.durationSec - targetSec))
      best = track;
  }
  return best;
}
