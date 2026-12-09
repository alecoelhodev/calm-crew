import { inject, Injectable, signal } from '@angular/core';
import { Settings } from '@calmcrew/domain';
import { CalmDb } from '../db/calmcrew-db';
import { Draft, Repository } from '../db/repository';

const SETTINGS_ID = 'device';

export const SETTINGS_DEFAULTS: Draft<Settings> = {
  id: SETTINGS_ID,
  pinHash: null,
  pinSalt: null,
  pinFailedCount: 0,
  pinLockouts: 0,
  pinLockedUntil: null,
  childMode: false,
  childVolumeCap: 60,
  language: 'es',
  lastBackupAt: null,
};

/** The single settings record, loaded once and kept in a signal. */
@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly db = inject(CalmDb);
  private readonly repo = new Repository<Settings>(this.db.settings);
  private loading?: Promise<Settings>;
  private readonly current = signal<Settings | undefined>(undefined);
  /** `undefined` until `load()` resolves. */
  readonly value = this.current.asReadonly();

  /** Reads the record once (creating it with defaults on first use); later calls return the latest value. */
  async load(): Promise<Settings> {
    const cached = this.current();
    if (cached) return cached;
    this.loading ??= this.db
      .transaction('rw', this.db.settings, async () => {
        const stored = await this.repo.get(SETTINGS_ID);
        // Records saved before a field existed get its default.
        return stored ? { ...SETTINGS_DEFAULTS, ...stored } : this.repo.put(SETTINGS_DEFAULTS);
      })
      .finally(() => (this.loading = undefined));
    const settings = await this.loading;
    this.current.update((value) => value ?? settings);
    return this.current() ?? settings;
  }

  /** Drops the cached record, after a restore replaced it. */
  async reload(): Promise<Settings> {
    this.current.set(undefined);
    return this.load();
  }

  async update(patch: Partial<Omit<Draft<Settings>, 'id'>>): Promise<Settings> {
    const saved = await this.db.transaction('rw', this.db.settings, async () => {
      const latest = await this.repo.get(SETTINGS_ID);
      return this.repo.put({ ...SETTINGS_DEFAULTS, ...latest, ...patch });
    });
    this.current.set(saved);
    return saved;
  }
}
