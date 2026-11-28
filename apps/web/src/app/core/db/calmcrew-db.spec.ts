import { CalmDb, LibraryEntry } from './calmcrew-db';

const library: LibraryEntry[] = [
  { id: 'lib-drums', title: 'Tambores', bpm: 120, energy: 5, durationSec: 90, license: 'CC0' },
  { id: 'lib-waves', title: 'Olas', bpm: 60, energy: 1, durationSec: 120, license: 'CC0' },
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
      fileKey: 'audio/library/lib-waves.mp3',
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
});
