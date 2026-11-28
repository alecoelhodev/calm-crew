/** Encodes mono samples in [-1, 1] as a 16-bit PCM WAV file. */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const dataBytes = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  ascii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  ascii(8, 'WAVE');
  ascii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return buffer;
}

export interface ToneTrackOptions {
  seconds: number;
  bpm: number;
  rootHz: number;
  seed: number;
  sampleRate?: number;
}

const PENTATONIC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];

/** Synthesizes a soft pentatonic melody so the audio check works without any audio files. */
export function synthesizeToneTrack(options: ToneTrackOptions): Float32Array {
  const sampleRate = options.sampleRate ?? 22050;
  const samples = new Float32Array(Math.round(options.seconds * sampleRate));
  const beat = Math.round((60 / options.bpm) * sampleRate);
  let seed = options.seed;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let start = 0; start < samples.length; start += beat) {
    const freq = options.rootHz * PENTATONIC[Math.floor(random() * PENTATONIC.length)];
    const length = Math.min(beat * 2, samples.length - start);
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const envelope = Math.min(1, t / 0.02) * Math.exp(-3 * t);
      const tone = Math.sin(2 * Math.PI * freq * t) + 0.3 * Math.sin(4 * Math.PI * freq * t);
      samples[start + i] += 0.2 * envelope * tone;
    }
  }
  return samples;
}
