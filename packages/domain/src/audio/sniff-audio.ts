export type AudioFormat = 'mp3' | 'aac' | 'm4a' | 'wav' | 'ogg';

/** Bytes needed by `sniffAudio`. */
export const SNIFF_BYTES = 12;

const ascii = (bytes: Uint8Array, start: number, text: string) =>
  [...text].every((c, i) => bytes[start + i] === c.charCodeAt(0));

/**
 * Identifies an audio file from its first bytes, so a renamed non-audio file is rejected
 * whatever its extension or reported MIME type.
 */
export function sniffAudio(bytes: Uint8Array): AudioFormat | null {
  if (ascii(bytes, 0, 'ID3')) return 'mp3';
  if (ascii(bytes, 0, 'RIFF') && ascii(bytes, 8, 'WAVE')) return 'wav';
  if (ascii(bytes, 0, 'OggS')) return 'ogg';
  if (ascii(bytes, 4, 'ftyp')) return 'm4a';
  if (bytes[0] === 0xff) {
    // ADTS AAC: 12-bit sync, layer bits 00. MPEG audio (MP3): 11-bit sync, layer bits not 00.
    if ((bytes[1] & 0xf6) === 0xf0) return 'aac';
    if ((bytes[1] & 0xe0) === 0xe0 && (bytes[1] & 0x06) !== 0) return 'mp3';
  }
  return null;
}
