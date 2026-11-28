/** Wrong PINs allowed before the pad locks. */
export const PIN_MAX_TRIES = 5;
const MAX_LOCK_MINUTES = 15;

export interface PinAttempts {
  pinFailedCount: number;
  pinLockouts: number;
  pinLockedUntil: string | null;
}

export const NO_PIN_ATTEMPTS: PinAttempts = {
  pinFailedCount: 0,
  pinLockouts: 0,
  pinLockedUntil: null,
};

/** 1 minute for the first lock, doubling each time, capped at 15. */
export function lockMinutes(previousLockouts: number): number {
  return Math.min(2 ** previousLockouts, MAX_LOCK_MINUTES);
}

export function isPinLocked(attempts: PinAttempts, now: Date): boolean {
  return attempts.pinLockedUntil !== null && new Date(attempts.pinLockedUntil) > now;
}

/** Counts a wrong PIN; the fifth in a row locks the pad and starts a fresh count. */
export function afterWrongPin(attempts: PinAttempts, now: Date): PinAttempts {
  const failed = attempts.pinFailedCount + 1;
  if (failed < PIN_MAX_TRIES) return { ...attempts, pinFailedCount: failed };
  const until = new Date(now.getTime() + lockMinutes(attempts.pinLockouts) * 60_000);
  return {
    pinFailedCount: 0,
    pinLockouts: attempts.pinLockouts + 1,
    pinLockedUntil: until.toISOString(),
  };
}
