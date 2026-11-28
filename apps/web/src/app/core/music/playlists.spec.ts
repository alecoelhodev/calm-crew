import { TestBed } from '@angular/core/testing';
import { CalmDb } from '../db/calmcrew-db';
import { Playlists } from './playlists';

describe('Playlists', () => {
  let name: string;
  beforeEach(() => {
    name = `test-${crypto.randomUUID()}`;
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
  });
  afterEach(async () => {
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it('adds once, reorders and removes, and the order persists', async () => {
    const playlists = TestBed.inject(Playlists);
    for (const id of ['a', 'b', 'c', 'a']) await playlists.add('calm', id);
    expect((await playlists.get('calm')).trackIds).toEqual(['a', 'b', 'c']);

    await playlists.move('calm', 2, 0);
    expect((await playlists.get('calm')).trackIds).toEqual(['c', 'a', 'b']);

    await playlists.remove('calm', 'a');
    expect((await playlists.get('calm')).trackIds).toEqual(['c', 'b']);
    expect((await playlists.get('steady')).trackIds).toEqual([]);
  });
});
