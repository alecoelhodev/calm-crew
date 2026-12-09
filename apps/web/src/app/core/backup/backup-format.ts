import { Child, Picture, Playlist, Settings, Track, VoiceClip } from '@calmcrew/domain';
import { EncryptionInfo } from './backup-crypto';

export const BACKUP_FORMAT = 1;
/** Larger files are refused before reading (spec R1-12). */
export const MAX_BACKUP_BYTES = 1024 ** 3;

/** Settings that belong to this device and stay out of the file: the PIN and child-mode state. */
export const DEVICE_ONLY_SETTINGS = [
  'pinHash',
  'pinSalt',
  'pinFailedCount',
  'pinLockouts',
  'pinLockedUntil',
  'childMode',
] as const satisfies readonly (keyof Settings)[];
export type BackupSettings = Omit<Settings, (typeof DEVICE_ONLY_SETTINGS)[number]>;

export interface BackupTables {
  child: Child[];
  track: Track[];
  playlist: Playlist[];
  voiceClip: VoiceClip[];
  picture: Picture[];
  settings: BackupSettings[];
}
export type TableName = keyof BackupTables;
export const TABLES: readonly TableName[] = [
  'child',
  'track',
  'playlist',
  'voiceClip',
  'picture',
  'settings',
];

/** One row of `tables/blobs.json`; the bytes are in `blobs/<id>`. */
export interface BlobInfo {
  id: string;
  type: string;
  size: number;
}

export interface Manifest {
  format: number;
  appVersion: string;
  dbVersion: number;
  exportedAt: string;
  counts: Record<TableName | 'blobs', number>;
  encryption?: EncryptionInfo;
}

/** What the backup screen shows before saving or restoring. */
export interface BackupSummary {
  songs: number;
  recordings: number;
  drawings: number;
  bytes: number;
}

export type BackupErrorCode =
  'tooBig' | 'notBackup' | 'newerVersion' | 'damaged' | 'missingFile' | 'wrongPassword';

/** A file that can't be restored; `code` picks the message (`backup.errors.<code>`). */
export class BackupError extends Error {
  constructor(
    readonly code: BackupErrorCode,
    detail: string,
  ) {
    super(detail);
  }
}

type Check = (value: unknown) => boolean;
const str: Check = (v) => typeof v === 'string';
const id: Check = (v) => typeof v === 'string' && v.length > 0;
const nullableStr: Check = (v) => v === null || typeof v === 'string';
const optionalStr: Check = (v) => v === undefined || typeof v === 'string';
const num: Check = (v) => typeof v === 'number' && Number.isFinite(v);
const oneOf =
  (...values: unknown[]): Check =>
  (v) =>
    values.includes(v);
const between =
  (min: number, max: number): Check =>
  (v) =>
    typeof v === 'number' && v >= min && v <= max;
const ids: Check = (v) => Array.isArray(v) && v.every(id);

const BASE = { id, createdAt: str, updatedAt: str, deletedAt: nullableStr };

/** Every field each record may have; anything else is rejected. */
const SCHEMAS: Record<TableName, Record<string, Check>> = {
  child: { ...BASE, nickname: str, ageBand: nullableStr, calmColor: nullableStr },
  track: {
    ...BASE,
    title: str,
    bpm: num,
    energy: oneOf(1, 2, 3, 4, 5),
    source: oneOf('library', 'recording', 'upload'),
    fileKey: id,
    durationSec: num,
  },
  playlist: { ...BASE, childId: id, kind: oneOf('energy_out', 'steady', 'calm'), trackIds: ids },
  voiceClip: {
    ...BASE,
    childId: id,
    purpose: oneOf('play', 'check_in', 'calm_card', 'reconnect', 'rehearsal', 'label'),
    fileKey: id,
    effect: oneOf('robot', 'tiny', 'giant', 'none'),
  },
  picture: {
    ...BASE,
    kind: oneOf('schedule', 'calm_card', 'drawing', 'coloring', 'preset'),
    fileKey: id,
    label: str,
    voiceClipId: optionalStr,
  },
  settings: {
    ...BASE,
    childVolumeCap: between(20, 100),
    language: oneOf('es'),
    lastBackupAt: nullableStr,
  },
};

const BLOB_INFO: Record<string, Check> = { id, type: str, size: num };

/** Files that ship with the app (library songs, preset pictures) rather than living in the blob store. */
const BUNDLED_PREFIXES = ['audio/library/', 'pictures/'];

export function isBundled(fileKey: string): boolean {
  return BUNDLED_PREFIXES.some((prefix) => fileKey.startsWith(prefix));
}

export function parseManifest(value: unknown, dbVersion: number): Manifest {
  if (!isObject(value) || value['format'] === undefined) {
    throw new BackupError('notBackup', 'No manifest.');
  }
  const m = value as unknown as Manifest;
  if (!num(m.format) || m.format > BACKUP_FORMAT || !num(m.dbVersion) || m.dbVersion > dbVersion) {
    throw new BackupError('newerVersion', `Format ${m.format}, database ${m.dbVersion}.`);
  }
  if (m.format !== BACKUP_FORMAT || !str(m.exportedAt) || !isObject(m.counts)) {
    throw new BackupError('damaged', 'Manifest shape.');
  }
  const e = m.encryption;
  if (
    e !== undefined &&
    (!isObject(e) || e.kdf !== 'PBKDF2-SHA256' || !num(e.iterations) || !str(e.salt))
  ) {
    throw new BackupError('damaged', 'Encryption info.');
  }
  return m;
}

export function parseTable<K extends TableName>(name: K, value: unknown): BackupTables[K] {
  return parseRows(value, SCHEMAS[name], name) as BackupTables[K];
}

export function parseBlobInfo(value: unknown): BlobInfo[] {
  return parseRows(value, BLOB_INFO, 'blobs') as BlobInfo[];
}

/**
 * Every live record's file must be in the backup, unless it ships with the app; there must be a
 * child and at most the one settings record.
 */
export function checkReferences(tables: BackupTables, blobs: readonly BlobInfo[]): void {
  if (!tables.child.some((c) => c.deletedAt === null))
    throw new BackupError('damaged', 'No child.');
  if (tables.settings.some((s) => s.id !== 'device'))
    throw new BackupError('damaged', 'Settings id.');
  const present = new Set(blobs.map((b) => b.id));
  const records = [...tables.track, ...tables.voiceClip, ...tables.picture];
  const missing = records.find(
    (r) => r.deletedAt === null && !isBundled(r.fileKey) && !present.has(r.fileKey),
  );
  if (missing) throw new BackupError('missingFile', `No file for ${missing.id}.`);
}

export function summarize(
  tables: Pick<BackupTables, 'track' | 'voiceClip' | 'picture'>,
  blobs: readonly Pick<BlobInfo, 'size'>[],
): BackupSummary {
  const live = <T extends { deletedAt: string | null }>(rows: T[]) =>
    rows.filter((r) => r.deletedAt === null);
  return {
    songs: live(tables.track).length,
    recordings: live(tables.voiceClip).length,
    drawings: live(tables.picture).filter((p) => p.kind === 'drawing' || p.kind === 'coloring')
      .length,
    bytes: blobs.reduce((sum, b) => sum + b.size, 0),
  };
}

function parseRows(value: unknown, schema: Record<string, Check>, table: string): unknown[] {
  if (!Array.isArray(value)) throw new BackupError('damaged', `${table} is not a list.`);
  const seen = new Set<string>();
  for (const row of value) {
    const ok =
      isObject(row) &&
      Object.keys(row).every((key) => key in schema) &&
      Object.entries(schema).every(([key, check]) => check(row[key]));
    if (!ok || seen.has(row['id'] as string)) {
      throw new BackupError('damaged', `Bad row in ${table}.`);
    }
    seen.add(row['id'] as string);
  }
  return value;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
