import { inject, Injectable } from '@angular/core';
import { Settings } from '@calmcrew/domain';
import packageJson from '../../../../package.json';
import { CalmDb, StoredBlob } from '../db/calmcrew-db';
import { SETTINGS_DEFAULTS, SettingsStore } from '../settings/settings-store';
import {
  decryptEntry,
  deriveKey,
  encryptEntry,
  newEncryptionInfo,
  PBKDF2_ITERATIONS,
} from './backup-crypto';
import {
  BACKUP_FORMAT,
  BackupError,
  BackupSettings,
  BackupSummary,
  BackupTables,
  BlobInfo,
  checkReferences,
  DEVICE_ONLY_SETTINGS,
  Manifest,
  MAX_BACKUP_BYTES,
  parseBlobInfo,
  parseManifest,
  parseTable,
  summarize,
  TABLES,
} from './backup-format';
import { readZip, writeZip, ZipEntry, ZipError, ZipInput } from './zip';

/** A chosen file whose manifest was read; `load` checks the rest. */
export interface BackupFile {
  manifest: Manifest;
  encrypted: boolean;
  entries: Map<string, ZipEntry>;
}

/** A fully checked backup, ready to replace the data on this device. */
export interface ValidBackup {
  exportedAt: string;
  summary: BackupSummary;
  tables: BackupTables;
  blobs: StoredBlob[];
}

/** Saves all data, recordings included, to one file and brings it back (R1-12). */
@Injectable({ providedIn: 'root' })
export class Backup {
  private readonly db = inject(CalmDb);
  private readonly settings = inject(SettingsStore);

  async summary(): Promise<BackupSummary> {
    const db = this.db;
    const [track, voiceClip, picture, blobs] = await Promise.all([
      db.track.toArray(),
      db.voiceClip.toArray(),
      db.picture.toArray(),
      db.blobs.toArray(),
    ]);
    return summarize(
      { track, voiceClip, picture },
      blobs.map((b) => b.blob),
    );
  }

  /** The backup file. An empty password leaves it unencrypted. */
  async create(password: string, iterations = PBKDF2_ITERATIONS): Promise<File> {
    const db = this.db;
    const { tables, blobs } = await db.transaction('r', db.tables, async () => ({
      tables: {
        child: await db.child.toArray(),
        track: await db.track.toArray(),
        playlist: await db.playlist.toArray(),
        voiceClip: await db.voiceClip.toArray(),
        picture: await db.picture.toArray(),
        settings: (await db.settings.toArray()).map((s) =>
          backupSettings({ ...SETTINGS_DEFAULTS, ...s }),
        ),
      } satisfies BackupTables,
      blobs: await db.blobs.toArray(),
    }));
    const blobInfo: BlobInfo[] = blobs.map(({ id, blob }) => ({
      id,
      type: blob.type,
      size: blob.size,
    }));
    const now = new Date();
    const encryption = password ? newEncryptionInfo(iterations) : undefined;
    const manifest: Manifest = {
      format: BACKUP_FORMAT,
      appVersion: packageJson.version,
      dbVersion: db.verno,
      exportedAt: now.toISOString(),
      counts: {
        ...(Object.fromEntries(TABLES.map((t) => [t, tables[t].length])) as Record<
          keyof BackupTables,
          number
        >),
        blobs: blobs.length,
      },
      ...(encryption && { encryption }),
    };
    const key = encryption ? await deriveKey(password, encryption) : null;
    const seal = async (name: string, data: Blob): Promise<ZipInput> => ({
      name,
      data: key ? await encryptEntry(key, name, new Uint8Array(await data.arrayBuffer())) : data,
    });

    const entries: ZipInput[] = [{ name: 'manifest.json', data: json(manifest) }];
    for (const table of TABLES)
      entries.push(await seal(`tables/${table}.json`, json(tables[table])));
    entries.push(await seal('tables/blobs.json', json(blobInfo)));
    for (const { id, blob } of blobs) entries.push(await seal(`blobs/${id}`, blob));

    const zip = await writeZip(entries, now);
    return new File([zip], `calmcrew-backup-${localDate(now)}.ccbackup`, {
      type: 'application/octet-stream',
    });
  }

  /** Records that the file was handed to the parent, for the home reminder. */
  async markSaved(): Promise<void> {
    await this.settings.update({ lastBackupAt: new Date().toISOString() });
  }

  /** Reads the manifest. Throws `BackupError`. */
  async inspect(file: Blob): Promise<BackupFile> {
    if (file.size > MAX_BACKUP_BYTES) throw new BackupError('tooBig', `${file.size} bytes.`);
    let entries: Map<string, ZipEntry>;
    try {
      entries = await readZip(file);
    } catch (error) {
      if (error instanceof ZipError) throw new BackupError('notBackup', error.message);
      throw error;
    }
    const manifestEntry = entries.get('manifest.json');
    if (!manifestEntry) throw new BackupError('notBackup', 'No manifest.');
    const manifest = parseManifest(parseJson(await bytesOf(manifestEntry)), this.db.verno);
    return { manifest, encrypted: !!manifest.encryption, entries };
  }

  /** Decrypts and checks every table and file. Nothing on the device changes. Throws `BackupError`. */
  async load(file: BackupFile, password = ''): Promise<ValidBackup> {
    const { manifest, entries } = file;
    const key = manifest.encryption ? await deriveKey(password, manifest.encryption) : null;
    let opened = false;
    const open = async (name: string): Promise<Uint8Array<ArrayBuffer>> => {
      const entry = entries.get(name);
      if (!entry) throw new BackupError('damaged', `No ${name}.`);
      const bytes = await bytesOf(entry);
      if (!key) return bytes;
      try {
        const plain = await decryptEntry(key, name, bytes);
        opened = true;
        return plain;
      } catch {
        // The first entry failing means the key is wrong; a later one, that the file was edited.
        throw new BackupError(opened ? 'damaged' : 'wrongPassword', `Could not decrypt ${name}.`);
      }
    };

    const tables = {} as Record<keyof BackupTables, unknown>;
    for (const table of TABLES) {
      tables[table] = parseTable(table, parseJson(await open(`tables/${table}.json`)));
    }
    const checked = tables as BackupTables;
    const blobInfo = parseBlobInfo(parseJson(await open('tables/blobs.json')));
    checkReferences(checked, blobInfo);

    const blobs: StoredBlob[] = [];
    for (const { id, type, size } of blobInfo) {
      const bytes = await open(`blobs/${id}`);
      if (bytes.length !== size) throw new BackupError('damaged', `Size of ${id}.`);
      blobs.push({ id, blob: new Blob([bytes], { type }) });
    }
    return {
      exportedAt: manifest.exportedAt,
      summary: summarize(checked, blobInfo),
      tables: checked,
      blobs,
    };
  }

  /** Replaces all data in one transaction, so a failure leaves the device as it was. Keeps this device's PIN. */
  async restore(backup: ValidBackup): Promise<void> {
    const db = this.db;
    const device = await this.settings.load();
    const keep = Object.fromEntries(DEVICE_ONLY_SETTINGS.map((k) => [k, device[k]]));
    const settings = {
      ...device,
      ...backup.tables.settings[0],
      ...keep,
      lastBackupAt: backup.exportedAt,
    };
    await db.transaction('rw', db.tables, async () => {
      await Promise.all(db.tables.map((table) => table.clear()));
      const { child, track, playlist, voiceClip, picture } = backup.tables;
      await Promise.all([
        db.child.bulkAdd(child),
        db.track.bulkAdd(track),
        db.playlist.bulkAdd(playlist),
        db.voiceClip.bulkAdd(voiceClip),
        db.picture.bulkAdd(picture),
        db.settings.add(settings),
        db.blobs.bulkAdd(backup.blobs),
      ]);
    });
    await this.settings.reload();
  }
}

function backupSettings(settings: Settings): BackupSettings {
  const copy: Record<string, unknown> = { ...settings };
  for (const key of DEVICE_ONLY_SETTINGS) delete copy[key];
  return copy as unknown as BackupSettings;
}

function json(value: unknown): Blob {
  return new Blob([JSON.stringify(value)], { type: 'application/json' });
}

function parseJson(bytes: Uint8Array<ArrayBuffer>): unknown {
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new BackupError('damaged', 'Not JSON.');
  }
}

async function bytesOf(entry: ZipEntry): Promise<Uint8Array<ArrayBuffer>> {
  try {
    return await entry.bytes();
  } catch (error) {
    if (error instanceof ZipError) throw new BackupError('damaged', error.message);
    throw error;
  }
}

/** YYYY-MM-DD in the device's time zone, for the file name. */
function localDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
