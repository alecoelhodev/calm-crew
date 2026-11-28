import fc from 'fast-check';
import { Energy } from '../entities';
import { CALM_BPM, pickSlowingSequence, SequenceTrack } from './pick-slowing-sequence';

const t = (id: string, bpm: number, energy: Energy): SequenceTrack => ({ id, bpm, energy });

const library = [
  t('drums', 124, 5),
  t('run', 118, 5),
  t('bike', 108, 4),
  t('walk', 96, 3),
  t('garden', 92, 3),
  t('swing', 84, 2),
  t('waves', 72, 1),
  t('cloud', 60, 1),
  t('lullaby', 58, 1),
];

describe('pickSlowingSequence', () => {
  it('starts near the chosen energy, steps down about 12 BPM, then plays the calm list', () => {
    const ids = pickSlowingSequence({
      tracks: library,
      calmTrackIds: ['cloud', 'lullaby'],
      startEnergy: 5,
    });
    expect(ids).toEqual(['drums', 'bike', 'walk', 'swing', 'waves', 'cloud', 'lullaby']);
  });

  it('plays two tracks per step when asked', () => {
    const ids = pickSlowingSequence({
      tracks: [...library, t('march', 121, 5)],
      calmTrackIds: ['lullaby'],
      startEnergy: 5,
      tracksPerStep: 2,
    });
    // march is within 5 BPM below drums; run (118) is not, so it isn't a twin.
    expect(ids.slice(0, 2)).toEqual(['drums', 'march']);
    expect(ids.at(-1)).toBe('lullaby');
  });

  it('goes straight to the calm list for energy 1', () => {
    expect(
      pickSlowingSequence({ tracks: library, calmTrackIds: ['lullaby'], startEnergy: 1 }),
    ).toEqual(['lullaby']);
    // Even when the calm list starts faster than other energy-1 tracks.
    expect(
      pickSlowingSequence({ tracks: library, calmTrackIds: ['swing'], startEnergy: 1 }),
    ).toEqual(['swing']);
  });

  it('starts in the calm range for energy 1 when there is no calm list', () => {
    expect(pickSlowingSequence({ tracks: library, calmTrackIds: [], startEnergy: 1 })).toEqual([
      'waves',
    ]);
  });

  it('returns the calm list for an empty library, and only the steps for an empty calm list', () => {
    expect(
      pickSlowingSequence({
        tracks: library.slice(7),
        calmTrackIds: ['cloud', 'lullaby'],
        startEnergy: 5,
      }),
    ).toEqual(['cloud', 'lullaby']);
    expect(pickSlowingSequence({ tracks: [], calmTrackIds: [], startEnergy: 3 })).toEqual([]);
    expect(pickSlowingSequence({ tracks: library, calmTrackIds: [], startEnergy: 3 })).toEqual([
      'walk',
      'swing',
      'waves',
    ]);
  });

  it('drops calm tracks that are gone and plays a repeated one once', () => {
    const ids = pickSlowingSequence({
      tracks: library,
      calmTrackIds: ['lullaby', 'deleted', 'lullaby', 'cloud'],
      startEnergy: 1,
    });
    expect(ids.slice(-2)).toEqual(['lullaby', 'cloud']);
  });

  it('skips stepping tracks slower than the first calm track, so the hand-over never speeds up', () => {
    const ids = pickSlowingSequence({ tracks: library, calmTrackIds: ['swing'], startEnergy: 5 });
    expect(ids).toEqual(['drums', 'bike', 'walk', 'garden', 'swing']);
  });

  it('lets weights choose only between tracks in the same BPM window', () => {
    const base = { tracks: library, calmTrackIds: ['lullaby'], startEnergy: 5 as const };
    // After drums (124) the window is 107–117: only bike (108). run (118) is outside it.
    expect(pickSlowingSequence({ ...base, weights: { run: 100 } })[1]).toBe('bike');
    // After bike (108) the window is 91–101: walk and garden. A weight picks garden.
    expect(pickSlowingSequence(base)[2]).toBe('walk');
    expect(pickSlowingSequence({ ...base, weights: { garden: 5 } })[2]).toBe('garden');
  });

  it('breaks start-energy ties with weights, then the higher BPM', () => {
    expect(pickSlowingSequence({ tracks: library, calmTrackIds: [], startEnergy: 5 })[0]).toBe(
      'drums',
    );
    expect(
      pickSlowingSequence({
        tracks: library,
        calmTrackIds: [],
        startEnergy: 5,
        weights: { run: 1 },
      })[0],
    ).toBe('run');
  });

  it('clamps an out-of-range step instead of failing', () => {
    expect(() =>
      pickSlowingSequence({ tracks: library, calmTrackIds: [], startEnergy: 5, stepBpm: 0 }),
    ).not.toThrow();
    expect(
      pickSlowingSequence({ tracks: library, calmTrackIds: [], startEnergy: 5, stepBpm: 99 }),
    ).toEqual(
      pickSlowingSequence({ tracks: library, calmTrackIds: [], startEnergy: 5, stepBpm: 15 }),
    );
  });

  describe('properties over random libraries', () => {
    const input = fc
      .uniqueArray(
        fc.record({
          id: fc.string({ minLength: 1, maxLength: 6 }),
          bpm: fc.integer({ min: 40, max: 180 }),
          energy: fc.constantFrom<Energy>(1, 2, 3, 4, 5),
        }),
        { selector: (track) => track.id, maxLength: 40 },
      )
      .chain((tracks) =>
        fc.record({
          tracks: fc.constant(tracks),
          calmTrackIds: fc.array(
            fc.oneof(fc.constantFrom(...tracks.map((x) => x.id), 'gone'), fc.constant('gone')),
            { maxLength: 8 },
          ),
          startEnergy: fc.constantFrom<Energy>(1, 2, 3, 4, 5),
          stepBpm: fc.integer({ min: -5, max: 30 }),
          tracksPerStep: fc.constantFrom<1 | 2>(1, 2),
          weights: fc.dictionary(
            fc.constantFrom(...tracks.map((x) => x.id), 'x'),
            fc.integer({ min: -3, max: 3 }),
          ),
        }),
      );

    const calmOf = (i: { tracks: SequenceTrack[]; calmTrackIds: string[] }) => {
      const known = new Set(i.tracks.map((x) => x.id));
      return [...new Set(i.calmTrackIds)].filter((id) => known.has(id));
    };

    it('always ends with every calm-down track, in playlist order', () => {
      fc.assert(
        fc.property(input, (i) => {
          const calm = calmOf(i);
          const ids = pickSlowingSequence(i);
          expect(ids.slice(ids.length - calm.length)).toEqual(calm);
        }),
        { numRuns: 2000 },
      );
    });

    it('never plays a track twice', () => {
      fc.assert(
        fc.property(input, (i) => {
          const ids = pickSlowingSequence(i);
          expect(new Set(ids).size).toBe(ids.length);
        }),
        { numRuns: 2000 },
      );
    });

    it('never raises the BPM across the steps and into the first calm track', () => {
      fc.assert(
        fc.property(input, (i) => {
          const bpm = new Map(i.tracks.map((x) => [x.id, x.bpm]));
          const ids = pickSlowingSequence(i);
          const calm = calmOf(i);
          const rising = ids
            .slice(0, ids.length - calm.length + (calm.length ? 1 : 0))
            .map((id) => bpm.get(id)!);
          rising.slice(1).forEach((b, k) => expect(b).toBeLessThanOrEqual(rising[k]));
        }),
        { numRuns: 2000 },
      );
    });

    it('stops stepping once it reaches the calm range', () => {
      fc.assert(
        fc.property(input, (i) => {
          const bpm = new Map(i.tracks.map((x) => [x.id, x.bpm]));
          const calm = calmOf(i);
          const ids = pickSlowingSequence(i);
          const steps = ids.slice(0, ids.length - calm.length).map((id) => bpm.get(id)!);
          // Only the last step (and its twin when two per step) may be at or below 75 BPM.
          const calmSteps = steps.filter((b) => b <= CALM_BPM).length;
          expect(calmSteps).toBeLessThanOrEqual(i.tracksPerStep === 2 ? 2 : 1);
        }),
        { numRuns: 2000 },
      );
    });
  });
});
