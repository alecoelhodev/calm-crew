import { TestBed } from '@angular/core/testing';
import { CalmDb } from '../db/calmcrew-db';
import { SettingsStore } from './settings-store';

describe('SettingsStore', () => {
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

  it('creates one record with defaults and returns updates afterwards', async () => {
    const store = TestBed.inject(SettingsStore);
    const [a, b] = await Promise.all([store.load(), store.load()]);
    expect(a).toMatchObject({ id: 'device', childMode: false, childVolumeCap: 60, pinHash: null });
    expect(b.id).toBe('device');

    await store.update({ childVolumeCap: 40 });
    expect((await store.load()).childVolumeCap).toBe(40);
    expect(store.value()?.childVolumeCap).toBe(40);
    expect(await TestBed.inject(CalmDb).settings.count()).toBe(1);
  });
});
