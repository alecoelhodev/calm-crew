import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { SettingsStore } from '../../../core/settings/settings-store';
import { Icon } from '../../../shared/icon/icon';
import { IconName } from '../../../shared/icon/icons';
import { Kiko } from '../../../shared/kiko/kiko';
import { SosButton } from '../../../shared/sos-button/sos-button';

interface Tile {
  path: string;
  icon: IconName;
  label: string;
  tone: 'calm' | 'steady' | 'energy' | 'sun';
}

/** Days after the last backup before home reminds the parent (R1-12). */
export const BACKUP_REMINDER_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The home reminder line, or null while the last backup is recent. */
export function backupReminder(
  lastBackupAt: string | null,
  now: Date,
): { key: string; days: number } | null {
  if (!lastBackupAt) return { key: 'home.backupNever', days: 0 };
  const days = Math.floor((now.getTime() - Date.parse(lastBackupAt)) / DAY_MS);
  return days > BACKUP_REMINDER_DAYS ? { key: 'home.backupOld', days } : null;
}

/** Parent home (Prepárate tab), canvas board `Main`. Check-in shows an empty state until R2-03. */
@Component({
  selector: 'calm-home',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko, SosButton],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly settings = inject(SettingsStore);
  protected readonly backupReminder = computed(() => {
    const settings = this.settings.value();
    return settings ? backupReminder(settings.lastBackupAt, new Date()) : null;
  });

  constructor() {
    void this.settings.load();
  }

  protected readonly tiles: Tile[] = [
    { path: '/temporizador', icon: 'music', label: 'home.songTimer', tone: 'calm' },
    { path: '/preparate', icon: 'checklist', label: 'home.getReady', tone: 'steady' },
    { path: '/colorear', icon: 'palette', label: 'home.coloring', tone: 'energy' },
    { path: '/plan-espera', icon: 'calendar', label: 'home.waitingDay', tone: 'sun' },
  ];
}
