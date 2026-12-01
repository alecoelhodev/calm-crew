// jsdom's Blob doesn't survive IndexedDB's structured clone; Node's does, like a real browser's.
import * as nodeBuffer from 'node:buffer';
import { TestBed } from '@angular/core/testing';
import { CalmDb } from '../db/calmcrew-db';
import { SettingsStore } from '../settings/settings-store';
import { Backup } from './backup';
import { BackupError, BackupErrorCode, TABLES } from './backup-format';
import { readZip, writeZip } from './zip';

const NodeBlob = nodeBuffer.Blob;
// Node has File since v20, but its types here don't declare it.
const NodeFile = (nodeBuffer as unknown as { File: typeof File }).File;
const ITERATIONS = 1000;
const STAMPS = { createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-11-01T00:00:00.000Z' };

describe('Backup', () => {
  const names: string[] = [];

  /** A fresh device: its own database and services. */
  async function device(): Promise<{ backup: Backup; db: CalmDb; settings: SettingsStore }> {
    const name = `test-${crypto.randomUUID()}`;
    names.push(name);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
    const db = TestBed.inject(CalmDb);
    await db.open();
    return { backup: TestBed.inject(Backup), db, settings: TestBed.inject(SettingsStore) };
  }

  /** A device with a recorded song, a voice clip, a deleted clip whose audio is gone, and a PIN. */
  async function filledDevice() {
    const phone = await device();
    const { db } = phone;
    await db.blobs.bulkAdd([
      {
        id: 'song-file',
        blob: new NodeBlob(['la la la'], { type: 'audio/mp4' }) as unknown as Blob,
      },
      { id: 'clip-file', blob: new NodeBlob(['hola'], { type: 'audio/webm' }) as unknown as Blob },
    ]);
    const child = (await db.child.toArray())[0];
    await db.track.add({
      id: 'song',
      title: 'Mi canción',
      bpm: 90,
      energy: 3,
      source: 'recording',
      fileKey: 'song-file',
      durationSec: 12,
      deletedAt: null,
      ...STAMPS,
    });
    const steady = await db.playlist.where('kind').equals('steady').first();
    await db.playlist.update(steady!.id, { trackIds: ['song'] });
    await db.voiceClip.bulkAdd([
      {
        id: 'clip',
        childId: child.id,
        purpose: 'play',
        fileKey: 'clip-file',
        effect: 'robot',
        deletedAt: null,
        ...STAMPS,
      },
      {
        id: 'old',
        childId: child.id,
        purpose: 'play',
        fileKey: 'gone',
        effect: 'none',
        deletedAt: STAMPS.createdAt,
        ...STAMPS,
      },
    ]);
    await phone.settings.update({
      childVolumeCap: 40,
      pinHash: 'phone-hash',
      pinSalt: 'phone-salt',
    });
    return phone;
  }

  async function dump(db: CalmDb) {
    const tables = Object.fromEntries(
      await Promise.all(
        TABLES.filter((t) => t !== 'settings').map(async (t) => [t, await db.table(t).toArray()]),
      ),
    );
    const blobs = await Promise.all(
      (await db.blobs.toArray()).map(async ({ id, blob }) => ({
        id,
        type: blob.type,
        text: await blob.text(),
      })),
    );
    return { tables, blobs };
  }

  /** Rewrites a backup with `edit` applied to its entries. */
  async function edited(
    file: Blob,
    edit: (entries: Map<string, Uint8Array<ArrayBuffer>>) => void,
  ): Promise<Blob> {
    const entries = new Map<string, Uint8Array<ArrayBuffer>>();
    for (const [name, entry] of await readZip(file)) entries.set(name, await entry.bytes());
    edit(entries);
    return writeZip(
      [...entries].map(([name, bytes]) => ({
        name,
        data: new NodeBlob([bytes]) as unknown as Blob,
      })),
    );
  }

  const text = (bytes: Uint8Array) => JSON.parse(new TextDecoder().decode(bytes));
  const bytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));

  async function rejection(promise: Promise<unknown>): Promise<BackupErrorCode> {
    const error = await promise.then(
      () => null,
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(BackupError);
    return (error as BackupError).code;
  }

  beforeEach(() => {
    vi.stubGlobal('Blob', NodeBlob);
    vi.stubGlobal('File', NodeFile);
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    TestBed.inject(CalmDb).close();
    await Promise.all(names.splice(0).map((n) => CalmDb.delete(n)));
  });

  it('covers every table of the database', async () => {
    const { db } = await device();
    expect(db.tables.map((t) => t.name).sort()).toEqual([...TABLES, 'blobs'].sort());
  });

  it('round trip gives identical records and files, keeps the PIN out and the new device asks for one', async () => {
    const phone = await filledDevice();
    const before = await dump(phone.db);
    const file = await phone.backup.create('');
    expect(file.name).toMatch(/^calmcrew-backup-\d{4}-\d{2}-\d{2}\.ccbackup$/);
    const settingsEntry = (await readZip(file)).get('tables/settings.json')!;
    expect(text(await settingsEntry.bytes())[0]).not.toHaveProperty('pinHash');

    const fresh = await device();
    const opened = await fresh.backup.inspect(file);
    expect(opened.encrypted).toBe(false);
    const valid = await fresh.backup.load(opened);
    expect(valid.summary).toEqual({ songs: 1, recordings: 1, drawings: 0, bytes: 12 });
    await fresh.backup.restore(valid);

    expect(await dump(fresh.db)).toEqual(before);
    const settings = await fresh.settings.load();
    expect(settings).toMatchObject({
      childVolumeCap: 40,
      pinHash: null,
      lastBackupAt: valid.exportedAt,
    });
  });

  it('keeps the PIN of the device it restores onto', async () => {
    const phone = await filledDevice();
    const file = await phone.backup.create('');
    const tablet = await device();
    await tablet.settings.update({ pinHash: 'tablet-hash', pinSalt: 'tablet-salt' });
    await tablet.backup.restore(await tablet.backup.load(await tablet.backup.inspect(file)));
    expect(await tablet.settings.load()).toMatchObject({
      pinHash: 'tablet-hash',
      childVolumeCap: 40,
    });
  });

  it('a password-protected backup opens only with its password', async () => {
    const phone = await filledDevice();
    const before = await dump(phone.db);
    const file = await phone.backup.create('secreto', ITERATIONS);
    const raw = new Uint8Array(await file.arrayBuffer());
    expect(new TextDecoder().decode(raw)).not.toContain('Mi canción');

    const fresh = await device();
    const opened = await fresh.backup.inspect(file);
    expect(opened.encrypted).toBe(true);
    expect(await rejection(fresh.backup.load(opened))).toBe('wrongPassword');
    expect(await rejection(fresh.backup.load(opened, 'otra'))).toBe('wrongPassword');
    await fresh.backup.restore(await fresh.backup.load(opened, 'secreto'));
    expect(await dump(fresh.db)).toEqual(before);
  });

  it('rejects an unknown format version', async () => {
    const phone = await filledDevice();
    const file = await edited(await phone.backup.create(''), (e) =>
      e.set('manifest.json', bytes({ ...text(e.get('manifest.json')!), format: 2 })),
    );
    expect(await rejection(phone.backup.inspect(file))).toBe('newerVersion');
  });

  it('rejects a record with a wrong field type or an unknown field', async () => {
    const phone = await filledDevice();
    const original = await phone.backup.create('');
    const wrongType = await edited(original, (e) => {
      const tracks = text(e.get('tables/track.json')!);
      tracks[0].bpm = 'rápido';
      e.set('tables/track.json', bytes(tracks));
    });
    const extraField = await edited(original, (e) => {
      const clips = text(e.get('tables/voiceClip.json')!);
      clips[0].script = '<img onerror=alert(1)>';
      e.set('tables/voiceClip.json', bytes(clips));
    });
    expect(await rejection(phone.backup.load(await phone.backup.inspect(wrongType)))).toBe(
      'damaged',
    );
    expect(await rejection(phone.backup.load(await phone.backup.inspect(extraField)))).toBe(
      'damaged',
    );
  });

  it('rejects a backup missing a recording', async () => {
    const phone = await filledDevice();
    const file = await edited(await phone.backup.create(''), (e) => {
      e.delete('blobs/clip-file');
      const info = text(e.get('tables/blobs.json')!).filter(
        (b: { id: string }) => b.id !== 'clip-file',
      );
      e.set('tables/blobs.json', bytes(info));
    });
    expect(await rejection(phone.backup.load(await phone.backup.inspect(file)))).toBe(
      'missingFile',
    );
  });

  it('rejects changed bytes, other files and huge files, and nothing changes', async () => {
    const phone = await filledDevice();
    const before = await dump(phone.db);
    const raw = new Uint8Array(await (await phone.backup.create('')).arrayBuffer());
    const needle = new TextEncoder().encode('la la la');
    const at = raw.findIndex((_, i) => needle.every((b, j) => raw[i + j] === b));
    raw[at] ^= 0xff;
    const corrupted = new NodeBlob([raw]) as unknown as Blob;
    expect(await rejection(phone.backup.load(await phone.backup.inspect(corrupted)))).toBe(
      'damaged',
    );
    const photo = new NodeBlob(['not a zip at all']) as unknown as Blob;
    expect(await rejection(phone.backup.inspect(photo))).toBe('notBackup');
    expect(await rejection(phone.backup.inspect({ size: 2 * 1024 ** 3 } as Blob))).toBe('tooBig');
    expect(await dump(phone.db)).toEqual(before);
  });

  it('a failed restore leaves the existing data untouched', async () => {
    const phone = await filledDevice();
    const valid = await phone.backup.load(
      await phone.backup.inspect(await phone.backup.create('')),
    );
    const before = await dump(phone.db);
    // Two records with one id make the transaction's bulkAdd fail after the tables were cleared.
    valid.tables.track.push(valid.tables.track[0]);
    await expect(phone.backup.restore(valid)).rejects.toThrow();
    expect(await dump(phone.db)).toEqual(before);
  });

  it('records when the file was saved', async () => {
    const phone = await device();
    await phone.backup.markSaved();
    expect((await phone.settings.load()).lastBackupAt).not.toBeNull();
  });
});
