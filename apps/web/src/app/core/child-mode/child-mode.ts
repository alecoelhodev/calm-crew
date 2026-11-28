import { computed, inject, Injectable } from '@angular/core';
import { SettingsStore } from '../settings/settings-store';

/** Whether the app is locked in child mode, and the volume cap that applies there. */
@Injectable({ providedIn: 'root' })
export class ChildMode {
  private readonly settings = inject(SettingsStore);
  readonly active = computed(() => this.settings.value()?.childMode ?? false);
  /** 0–1 for media elements: the parent's cap in child mode, full volume otherwise. */
  readonly volume = computed(() => {
    const settings = this.settings.value();
    return settings?.childMode ? settings.childVolumeCap / 100 : 1;
  });

  /**
   * Reads the stored flag. If storage fails, the app stays usable in parent mode
   * so SOS still opens; the error is reported, not swallowed.
   */
  async isActive(): Promise<boolean> {
    try {
      return (await this.settings.load()).childMode;
    } catch (error) {
      console.error('Could not read settings; staying in parent mode.', error);
      return false;
    }
  }

  async enter(): Promise<void> {
    await this.settings.update({ childMode: true });
  }

  /** Call only after `PinLock.check` succeeded. */
  async leave(): Promise<void> {
    await this.settings.update({ childMode: false });
  }
}
