import { TestBed } from '@angular/core/testing';
import { CalmDb } from '../db/calmcrew-db';
import { SettingsStore } from '../settings/settings-store';
import { constantTimeEqual, fromBase64, hashPin, newSalt, toBase64 } from './pin-hash';
import { PinLock } from './pin-lock';

describe('PIN hashing', () => {
  it('derives the same hash for the same PIN and salt, and a different one for another PIN', async () => {
    const salt = newSalt();
    const a = await hashPin('1234', salt);
    expect(constantTimeEqual(a, await hashPin('1234', salt))).toBe(true);
    expect(constantTimeEqual(a, await hashPin('1235', salt))).toBe(false);
    expect(a.length).toBe(32);
  });

  it('round-trips bytes through base64', () => {
    const bytes = newSalt();
    expect(fromBase64(toBase64(bytes))).toEqual(bytes);
  });
});

describe('PinLock', () => {
  let name: string;

  function setup() {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
    return TestBed.inject(PinLock);
  }

  beforeEach(() => (name = `test-${crypto.randomUUID()}`));
  afterEach(async () => {
    vi.useRealTimers();
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it('accepts the right PIN, rejects a wrong one, and stores only a hash and salt', async () => {
    const lock = setup();
    await lock.setPin('4821');

    expect(await lock.check('4821')).toEqual({ ok: true });
    expect(await lock.check('1111')).toEqual({ ok: false, lockedUntil: null });
    const stored = JSON.stringify(await TestBed.inject(CalmDb).settings.toArray());
    expect(stored).not.toContain('4821');
    expect(lock.hasPin()).toBe(true);
  });

  it('rejects PINs that are not 4 digits', async () => {
    await expect(setup().setPin('12a4')).rejects.toThrow();
  });

  it('locks after 5 wrong tries, and the lock survives a reload', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-28T10:00:00Z') });
    const lock = setup();
    await lock.setPin('4821');
    for (let i = 0; i < 4; i++) expect((await lock.check('0000')).ok).toBe(false);
    expect(await lock.check('0000')).toEqual({
      ok: false,
      lockedUntil: '2026-11-28T10:01:00.000Z',
    });

    TestBed.inject(CalmDb).close();
    const reloaded = setup();
    expect(await reloaded.check('4821')).toEqual({
      ok: false,
      lockedUntil: '2026-11-28T10:01:00.000Z',
    });

    vi.setSystemTime(new Date('2026-11-28T10:01:00Z'));
    expect(await reloaded.check('4821')).toEqual({ ok: true });
    expect((await TestBed.inject(SettingsStore).load()).pinLockouts).toBe(0);
  }, 30_000);
});
