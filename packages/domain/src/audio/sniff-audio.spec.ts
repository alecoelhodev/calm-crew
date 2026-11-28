import { sniffAudio } from './sniff-audio';

const bytes = (...parts: (string | number[])[]) =>
  new Uint8Array(
    parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)),
  );

describe('sniffAudio', () => {
  it.each([
    ['MP3 with an ID3 tag', bytes('ID3', [4, 0, 0, 0, 0, 0, 0, 0, 0]), 'mp3'],
    ['MP3 frame without a tag', bytes([0xff, 0xfb, 0x90, 0x64, 0, 0, 0, 0, 0, 0, 0, 0]), 'mp3'],
    ['ADTS AAC', bytes([0xff, 0xf1, 0x50, 0x80, 0, 0, 0, 0, 0, 0, 0, 0]), 'aac'],
    ['M4A', bytes([0, 0, 0, 0x20], 'ftypM4A '), 'm4a'],
    ['WAV', bytes('RIFF', [0x24, 0, 0, 0], 'WAVE'), 'wav'],
    ['OGG', bytes('OggS', [0, 2, 0, 0, 0, 0, 0, 0]), 'ogg'],
  ])('accepts %s', (_, input, format) => {
    expect(sniffAudio(input)).toBe(format);
  });

  it.each([
    ['a PNG renamed to .mp3', bytes([0x89], 'PNG', [0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])],
    ['a PDF', bytes('%PDF-1.7', [0, 0, 0, 0])],
    ['a RIFF that is not WAVE (AVI)', bytes('RIFF', [0, 0, 0, 0], 'AVI ')],
    ['a JPEG (0xFF 0xD8)', bytes([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])],
    ['an empty file', new Uint8Array()],
  ])('rejects %s', (_, input) => {
    expect(sniffAudio(input)).toBeNull();
  });
});
