import { Child } from '@calmcrew/domain';
import { CalmDb } from './calmcrew-db';
import { Repository } from './repository';

describe('Repository', () => {
  let name: string;
  let db: CalmDb;
  let repo: Repository<Child>;
  const draft = { id: 'c1', nickname: 'Luna', ageBand: null, calmColor: null };

  beforeEach(async () => {
    name = `test-${crypto.randomUUID()}`;
    db = new CalmDb(name, []);
    await db.open();
    await db.child.clear();
    repo = new Repository(db.child);
  });

  afterEach(async () => {
    vi.useRealTimers();
    db.close();
    await CalmDb.delete(name);
  });

  it('sets createdAt and updatedAt on the first write', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-28T10:00:00Z') });
    const saved = await repo.put(draft);

    expect(saved).toMatchObject({
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
      deletedAt: null,
    });
    expect(await repo.get('c1')).toEqual(saved);
  });

  it('keeps createdAt and moves updatedAt on an update', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-28T10:00:00Z') });
    await repo.put(draft);
    vi.setSystemTime(new Date('2026-11-28T10:05:00Z'));
    const updated = await repo.put({ ...draft, nickname: 'Lu' });

    expect(updated.createdAt).toBe('2026-11-28T10:00:00.000Z');
    expect(updated.updatedAt).toBe('2026-11-28T10:05:00.000Z');
    expect((await repo.get('c1'))?.nickname).toBe('Lu');
  });

  it('hides soft-deleted records from list but keeps them in the table', async () => {
    await repo.put(draft);
    await repo.put({ ...draft, id: 'c2' });

    expect(await repo.softDelete('c1')).toBe(true);
    expect((await repo.list()).map((c) => c.id)).toEqual(['c2']);
    expect((await db.child.get('c1'))?.deletedAt).toEqual(expect.any(String));
  });

  it('does not resurrect a soft-deleted record on put', async () => {
    await repo.put(draft);
    await repo.softDelete('c1');
    await repo.put({ ...draft, nickname: 'Lu' });
    expect(await repo.list()).toEqual([]);
  });

  it('reports a missing record on softDelete', async () => {
    expect(await repo.softDelete('nope')).toBe(false);
  });
});
