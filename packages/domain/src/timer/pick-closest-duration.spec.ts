import fc from 'fast-check';
import { Track } from '../entities';
import { pickClosestDuration } from './pick-closest-duration';

const track = (id: string, durationSec: number): Track => ({
  id,
  title: id,
  bpm: 90,
  energy: 3,
  source: 'library',
  fileKey: id,
  durationSec,
  createdAt: '',
  updatedAt: '',
  deletedAt: null,
});

describe('pickClosestDuration', () => {
  it('picks the steady track with the closest duration', () => {
    const tracks = [track('a', 100), track('b', 170), track('c', 320)];
    expect(pickClosestDuration(tracks, 180)?.id).toBe('b');
    expect(pickClosestDuration(tracks, 300)?.id).toBe('c');
  });

  it('keeps playlist order on a tie', () => {
    expect(pickClosestDuration([track('a', 170), track('b', 190)], 180)?.id).toBe('a');
  });

  it('returns null for an empty list', () => {
    expect(pickClosestDuration([], 180)).toBeNull();
  });

  it('no other track is closer', () => {
    fc.assert(
      fc.property(fc.array(fc.nat(900), { minLength: 1 }), fc.nat(900), (lengths, target) => {
        const tracks = lengths.map((d, i) => track(String(i), d));
        const picked = pickClosestDuration(tracks, target)!;
        const gap = Math.abs(picked.durationSec - target);
        expect(tracks.every((t) => Math.abs(t.durationSec - target) >= gap)).toBe(true);
      }),
    );
  });
});
