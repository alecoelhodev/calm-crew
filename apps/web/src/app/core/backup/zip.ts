// A stored (uncompressed) ZIP writer and reader, enough for backup files. Audio is already
// compressed, and stored entries can be read as slices of the chosen file without loading all of it.

const LOCAL_HEADER = 0x04034b50;
const CENTRAL_HEADER = 0x02014b50;
const END_OF_DIRECTORY = 0x06054b50;
const UTF8_NAMES = 0x0800;
const VERSION = 20;

export interface ZipInput {
  name: string;
  data: Blob;
}

/** One entry of a read archive. `bytes()` loads it and checks its CRC. */
export interface ZipEntry {
  name: string;
  size: number;
  bytes(): Promise<Uint8Array<ArrayBuffer>>;
}

export class ZipError extends Error {}

export async function writeZip(entries: readonly ZipInput[], date = new Date()): Promise<Blob> {
  const parts: BlobPart[] = [];
  const central: Uint8Array<ArrayBuffer>[] = [];
  const [time, day] = dosDateTime(date);
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = new TextEncoder().encode(name);
    const crc = crc32(new Uint8Array(await data.arrayBuffer()));
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, LOCAL_HEADER, true);
    local.setUint16(4, VERSION, true);
    local.setUint16(6, UTF8_NAMES, true);
    local.setUint16(10, time, true);
    local.setUint16(12, day, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.size, true);
    local.setUint32(22, data.size, true);
    local.setUint16(26, nameBytes.length, true);
    parts.push(local.buffer, nameBytes, data);

    const header = new DataView(new ArrayBuffer(46));
    header.setUint32(0, CENTRAL_HEADER, true);
    header.setUint16(4, VERSION, true);
    header.setUint16(6, VERSION, true);
    header.setUint16(8, UTF8_NAMES, true);
    header.setUint16(12, time, true);
    header.setUint16(14, day, true);
    header.setUint32(16, crc, true);
    header.setUint32(20, data.size, true);
    header.setUint32(24, data.size, true);
    header.setUint16(28, nameBytes.length, true);
    header.setUint32(42, offset, true);
    central.push(new Uint8Array(header.buffer), nameBytes);
    offset += 30 + nameBytes.length + data.size;
  }
  const directorySize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, END_OF_DIRECTORY, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}

/** Reads the central directory. Throws `ZipError` for anything this writer wouldn't produce. */
export async function readZip(file: Blob): Promise<Map<string, ZipEntry>> {
  const tailStart = Math.max(0, file.size - 22 - 0xffff);
  const tail = await view(file, tailStart, file.size);
  let at = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) {
    if (tail.getUint32(i, true) === END_OF_DIRECTORY) {
      at = i;
      break;
    }
  }
  if (at < 0) throw new ZipError('No end of central directory.');
  const count = tail.getUint16(at + 10, true);
  const directorySize = tail.getUint32(at + 12, true);
  const directoryStart = tail.getUint32(at + 16, true);
  if (directoryStart + directorySize > tailStart + at)
    throw new ZipError('Directory out of range.');

  const directory = await view(file, directoryStart, directoryStart + directorySize);
  const entries = new Map<string, ZipEntry>();
  let p = 0;
  for (let n = 0; n < count; n++) {
    if (p + 46 > directory.byteLength || directory.getUint32(p, true) !== CENTRAL_HEADER) {
      throw new ZipError('Bad central header.');
    }
    const flags = directory.getUint16(p + 8, true);
    const method = directory.getUint16(p + 10, true);
    const crc = directory.getUint32(p + 16, true);
    const size = directory.getUint32(p + 20, true);
    const storedSize = directory.getUint32(p + 24, true);
    const nameLength = directory.getUint16(p + 28, true);
    const skip = directory.getUint16(p + 30, true) + directory.getUint16(p + 32, true);
    const localOffset = directory.getUint32(p + 42, true);
    // Bit 0 is ZIP encryption, bit 3 a trailing data descriptor; this writer uses neither.
    if (method !== 0 || flags & 0b1001 || size !== storedSize)
      throw new ZipError('Unsupported entry.');
    const name = new TextDecoder('utf-8', { fatal: true }).decode(
      new Uint8Array(directory.buffer, directory.byteOffset + p + 46, nameLength),
    );
    if (entries.has(name)) throw new ZipError('Duplicate entry.');
    p += 46 + nameLength + skip;

    const local = await view(file, localOffset, localOffset + 30);
    if (local.byteLength < 30 || local.getUint32(0, true) !== LOCAL_HEADER) {
      throw new ZipError('Bad local header.');
    }
    const start = localOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
    if (start + size > directoryStart) throw new ZipError('Entry out of range.');
    entries.set(name, {
      name,
      size,
      bytes: async () => {
        const bytes = new Uint8Array(await file.slice(start, start + size).arrayBuffer());
        if (crc32(bytes) !== crc) throw new ZipError(`CRC mismatch in ${name}.`);
        return bytes;
      },
    });
  }
  return entries;
}

async function view(file: Blob, start: number, end: number): Promise<DataView> {
  return new DataView(await file.slice(start, end).arrayBuffer());
}

function dosDateTime(date: Date): [number, number] {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return [time, day];
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
