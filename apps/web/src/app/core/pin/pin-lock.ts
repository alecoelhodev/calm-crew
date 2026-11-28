import { computed, inject, Injectable } from '@angular/core';
import { afterWrongPin, isPinLocked, NO_PIN_ATTEMPTS } from '@calmcrew/domain';
import { SettingsStore } from '../settings/settings-store';
import { constantTimeEqual, fromBase64, hashPin, newSalt, toBase64 } from './pin-hash';

export type PinCheck = { ok: true } | { ok: false; lockedUntil: string | null };

const PIN_FORMAT = /^\d{4}$/;

/** The parent's 4-digit PIN: stored only as a salted PBKDF2 hash, with lockout after wrong tries. */
@Injectable({ providedIn: 'root' })
export class PinLock {
  private readonly settings = inject(SettingsStore);
  readonly hasPin = computed(() => !!this.settings.value()?.pinHash);
  readonly lockedUntil = computed(() => this.settings.value()?.pinLockedUntil ?? null);

  async setPin(pin: string): Promise<void> {
    if (!PIN_FORMAT.test(pin)) throw new Error('The PIN must be exactly 4 digits.');
    const salt = newSalt();
    const hash = await hashPin(pin, salt);
    await this.settings.update({
      pinHash: toBase64(hash),
      pinSalt: toBase64(salt),
      ...NO_PIN_ATTEMPTS,
    });
  }

  async check(pin: string): Promise<PinCheck> {
    const before = await this.settings.load();
    if (isPinLocked(before, new Date())) return { ok: false, lockedUntil: before.pinLockedUntil };
    if (!before.pinHash || !before.pinSalt) return { ok: false, lockedUntil: null };

    const hash = await hashPin(pin, fromBase64(before.pinSalt));
    if (constantTimeEqual(hash, fromBase64(before.pinHash))) {
      await this.settings.update(NO_PIN_ATTEMPTS);
      return { ok: true };
    }
    const latest = await this.settings.load();
    const after = await this.settings.update(afterWrongPin(latest, new Date()));
    return { ok: false, lockedUntil: isPinLocked(after, new Date()) ? after.pinLockedUntil : null };
  }
}
