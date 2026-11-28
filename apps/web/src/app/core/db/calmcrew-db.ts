import { EnvironmentProviders, inject, Injectable, provideAppInitializer } from '@angular/core';
import {
  BaseEntity,
  Child,
  Energy,
  newId,
  Picture,
  PictureKind,
  Playlist,
  PLAYLIST_KINDS,
  Settings,
  Track,
  VoiceClip,
} from '@calmcrew/domain';
import Dexie, { Table, Transaction } from 'dexie';
import libraryManifest from '../../../content/library-manifest.json';
import nextStepCards from '../../../content/next-step-cards.json';
import presetPictures from '../../../content/preset-pictures.json';

/** One entry of `src/content/library-manifest.json`. Ids are fixed so every device shares them. */
export interface LibraryEntry {
  id: string;
  /** File name under `public/audio/library/`. */
  file: string;
  title: string;
  bpm: number;
  energy: Energy;
  durationSec: number;
  license: string;
}

/**
 * One entry of `src/content/preset-pictures.json` (SOS picture choices until calm cards, R2-05)
 * or `src/content/next-step-cards.json` (song-timer cards).
 */
export interface PictureEntry {
  id: string;
  /** File name under `public/pictures/presets/` or `public/pictures/steps/`. */
  file: string;
  label: string;
}

export interface StoredBlob {
  id: string;
  blob: Blob;
}

/** The device database. Bump the version for every schema change and never edit an earlier one (specs/01-data-model.md). */
@Injectable({ providedIn: 'root', useFactory: () => new CalmDb() })
export class CalmDb extends Dexie {
  child!: Table<Child, string>;
  track!: Table<Track, string>;
  playlist!: Table<Playlist, string>;
  voiceClip!: Table<VoiceClip, string>;
  picture!: Table<Picture, string>;
  blobs!: Table<StoredBlob, string>;
  settings!: Table<Settings, string>;

  constructor(
    name = 'calmcrew',
    library: readonly LibraryEntry[] = libraryManifest as LibraryEntry[],
    presets: readonly PictureEntry[] = presetPictures,
    steps: readonly PictureEntry[] = nextStepCards,
  ) {
    super(name);
    this.version(1).stores({
      child: 'id, updatedAt',
      track: 'id, energy, bpm, source, updatedAt',
      playlist: 'id, childId, kind, updatedAt',
      voiceClip: 'id, childId, purpose, createdAt, updatedAt',
      picture: 'id, kind, updatedAt',
      blobs: 'id',
      settings: 'id',
    });
    // Dexie fires populate once, inside the transaction that creates the database, so a reload or a second tab can't seed twice.
    this.on('populate', (tx) => seed(tx));
    // Runs on every open, so content added in an app update reaches existing installs.
    this.on('ready', async () => {
      await addMissingLibraryTracks(this, library);
      await addMissingPictures(this, 'preset', 'pictures/presets', presets);
      await addMissingPictures(this, 'schedule', 'pictures/steps', steps);
    });
  }
}

function seed(tx: Transaction): void {
  const now = new Date().toISOString();
  const stamps: Omit<BaseEntity, 'id'> = { createdAt: now, updatedAt: now, deletedAt: null };
  const child: Child = { id: newId(), nickname: '', ageBand: null, calmColor: null, ...stamps };

  void tx.table<Child>('child').add(child);
  void tx.table<Playlist>('playlist').bulkAdd(
    PLAYLIST_KINDS.map((kind) => ({
      id: newId(),
      childId: child.id,
      kind,
      trackIds: [],
      ...stamps,
    })),
  );
  // Asks Safari/Chrome not to evict the data under storage pressure; the browser may say no, which is fine.
  void navigator.storage?.persist?.();
}

/** Opens the database at startup so a fresh install is seeded. Doesn't block the app: SOS must open even if storage fails. */
export function provideDb(): EnvironmentProviders {
  return provideAppInitializer(() => {
    void inject(CalmDb).open();
  });
}

async function addMissingLibraryTracks(
  db: CalmDb,
  library: readonly LibraryEntry[],
): Promise<void> {
  const existing = new Set(await db.track.where('source').equals('library').primaryKeys());
  const now = new Date().toISOString();
  const missing: Track[] = library
    .filter(({ id }) => !existing.has(id))
    .map(({ id, file, title, bpm, energy, durationSec }) => ({
      id,
      title,
      bpm,
      energy,
      durationSec,
      source: 'library',
      fileKey: `audio/library/${file}`,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }));
  if (missing.length) await db.track.bulkPut(missing);
}

async function addMissingPictures(
  db: CalmDb,
  kind: PictureKind,
  dir: string,
  entries: readonly PictureEntry[],
): Promise<void> {
  const existing = new Set(await db.picture.where('kind').equals(kind).primaryKeys());
  const now = new Date().toISOString();
  const missing: Picture[] = entries
    .filter(({ id }) => !existing.has(id))
    .map(({ id, file, label }) => ({
      id,
      kind,
      fileKey: `${dir}/${file}`,
      label,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    }));
  if (missing.length) await db.picture.bulkPut(missing);
}
