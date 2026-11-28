import {
  afterWrongPin,
  isPinLocked,
  lockMinutes,
  NO_PIN_ATTEMPTS,
  PinAttempts,
} from './pin-lockout';

const at = (iso: string) => new Date(iso);

function wrongTimes(n: number, start: PinAttempts, now: Date): PinAttempts {
  return Array.from({ length: n }).reduce<PinAttempts>((s) => afterWrongPin(s, now), start);
}

describe('PIN lockout', () => {
  it('stays open for four wrong PINs and locks for 1 minute on the fifth', () => {
    const now = at('2026-11-28T10:00:00Z');
    const four = wrongTimes(4, NO_PIN_ATTEMPTS, now);
    expect(isPinLocked(four, now)).toBe(false);

    const five = afterWrongPin(four, now);
    expect(five).toEqual({
      pinFailedCount: 0,
      pinLockouts: 1,
      pinLockedUntil: '2026-11-28T10:01:00.000Z',
    });
    expect(isPinLocked(five, at('2026-11-28T10:00:59Z'))).toBe(true);
    expect(isPinLocked(five, at('2026-11-28T10:01:00Z'))).toBe(false);
  });

  it('doubles the lock each time up to 15 minutes', () => {
    expect([0, 1, 2, 3, 4, 5, 9].map(lockMinutes)).toEqual([1, 2, 4, 8, 15, 15, 15]);

    const now = at('2026-11-28T10:00:00Z');
    const second = wrongTimes(5, { ...NO_PIN_ATTEMPTS, pinLockouts: 1 }, now);
    expect(second.pinLockedUntil).toBe('2026-11-28T10:02:00.000Z');
  });
});
