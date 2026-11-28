import { tapTempo } from './tap-tempo';

describe('tapTempo', () => {
  it('waits for 4 taps', () => {
    expect(tapTempo([0, 500, 1000])).toBeNull();
  });

  it('averages the intervals into BPM', () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
    expect(tapTempo([0, 740, 1460, 2230])).toBe(81);
  });

  it('uses only the last 8 taps', () => {
    const slow = [0, 1000, 2000];
    const fast = Array.from({ length: 8 }, (_, i) => 3000 + i * 500);
    expect(tapTempo([...slow, ...fast])).toBe(120);
  });
});
