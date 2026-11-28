import { CalmDb, LibraryEntry } from './calmcrew-db';

const library: LibraryEntry[] = [
  {
    id: 'lib-drums',
    file: 'lib-drums.wav',
    title: 'Tambores',
    bpm: 120,
    energy: 5,
    durationSec: 90,
    license: 'CC0',
  },
  {
    id: 'lib-waves',
    file: 'lib-waves.wav',
    title: 'Olas',
    bpm: 60,
    energy: 1,
    durationSec: 120,
    license: 'CC0',
  },
];

describe('CalmDb seeding', () => {
  let name: string;
  beforeEach(() => (name = `test-${crypto.randomUUID()}`));
  afterEach(() => CalmDb.delete(name));

  it('creates one child, three empty playlists and the library tracks on first open', async () => {
    const persist = vi.fn(() => Promise.resolve(true));
    vi.stubGlobal('navigator', { ...navigator, storage: { persist } });
    const db = new CalmDb(name, library);
    await db.open();

    const [child] = await db.child.toArray();
    const playlists = await db.playlist.toArray();
    expect(await db.child.count()).toBe(1);
    expect(playlists.map((p) => p.kind).sort()).toEqual(['calm', 'energy_out', 'steady']);
    expect(playlists.every((p) => p.childId === child.id && p.trackIds.length === 0)).toBe(true);
    expect(await db.track.get('lib-waves')).toMatchObject({
      source: 'library',
      fileKey: 'audio/library/lib-waves.wav',
      deletedAt: null,
    });
    expect(persist).toHaveBeenCalledOnce();
    db.close();
    vi.unstubAllGlobals();
  });

  it('does not seed again when the database is reopened', async () => {
    const first = new CalmDb(name, library);
    await first.open();
    first.close();

    const second = new CalmDb(name, library);
    await second.open();
    expect(await second.child.count()).toBe(1);
    expect(await second.playlist.count()).toBe(3);
    expect(await second.track.count()).toBe(2);
    second.close();
  });

  it('adds library tracks that a newer manifest brings, without touching existing ones', async () => {
    const first = new CalmDb(name, library.slice(0, 1));
    await first.open();
    await first.track.update('lib-drums', { title: 'Renamed by the parent' });
    first.close();

    const updated = new CalmDb(name, library);
    await updated.open();
    expect(await updated.track.count()).toBe(2);
    expect((await updated.track.get('lib-drums'))?.title).toBe('Renamed by the parent');
    updated.close();
  });

  it('adds the four preset SOS pictures once', async () => {
    const db = new CalmDb(name, []);
    await db.open();
    db.close();
    const again = new CalmDb(name, []);
    await again.open();
    const presets = await again.picture.where('kind').equals('preset').toArray();
    expect(presets.map((p) => p.fileKey).sort()).toEqual([
      'pictures/presets/abrazo.svg',
      'pictures/presets/agua.svg',
      'pictures/presets/colorear.svg',
      'pictures/presets/rincon.svg',
    ]);
    again.close();
  });

  it('adds the five song-timer cards as schedule pictures', async () => {
    const db = new CalmDb(name, []);
    await db.open();
    const steps = await db.picture.where('kind').equals('schedule').toArray();
    expect(steps.map((p) => p.fileKey).sort()).toEqual([
      'pictures/steps/bano.svg',
      'pictures/steps/comer.svg',
      'pictures/steps/dormir.svg',
      'pictures/steps/salir.svg',
      'pictures/steps/zapatos.svg',
    ]);
    db.close();
  });
});
