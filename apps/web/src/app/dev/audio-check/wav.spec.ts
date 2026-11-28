import { encodeWav, synthesizeToneTrack } from './wav';

describe('encodeWav', () => {
  it('writes a valid 16-bit mono PCM header and data length', () => {
    const buffer = encodeWav(new Float32Array([0, 1, -1]), 22050);
    const view = new DataView(buffer);
    const text = (offset: number) => String.fromCharCode(...new Uint8Array(buffer, offset, 4));

    expect(text(0)).toBe('RIFF');
    expect(text(8)).toBe('WAVE');
    expect(view.getUint32(24, true)).toBe(22050);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(6);
    expect(buffer.byteLength).toBe(44 + 6);
  });

  it('clips samples outside [-1, 1]', () => {
    const view = new DataView(encodeWav(new Float32Array([2, -2]), 8000));
    expect(view.getInt16(44, true)).toBe(0x7fff);
    expect(view.getInt16(46, true)).toBe(-0x8000);
  });
});

describe('synthesizeToneTrack', () => {
  it('produces the requested length, stays in range and is deterministic per seed', () => {
    const options = { seconds: 2, bpm: 90, rootHz: 262, seed: 7, sampleRate: 8000 };
    const a = synthesizeToneTrack(options);
    const b = synthesizeToneTrack(options);

    expect(a.length).toBe(16000);
    expect(a).toEqual(b);
    expect(Math.max(...a.map(Math.abs))).toBeLessThanOrEqual(1);
  });
});
