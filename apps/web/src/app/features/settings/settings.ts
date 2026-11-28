import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ChildMode } from '../../core/child-mode/child-mode';
import { PinLock } from '../../core/pin/pin-lock';
import { SettingsStore } from '../../core/settings/settings-store';
import { Icon } from '../../shared/icon/icon';

/** Ajustes, canvas board `Ajustes`. Backup rows are wired in R1-12. */
@Component({
  selector: 'calm-settings',
  imports: [RouterLink, TranslocoPipe, Icon, MatButton, MatSlider, MatSliderThumb, MatSlideToggle],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  private readonly settings = inject(SettingsStore);
  private readonly childMode = inject(ChildMode);
  private readonly router = inject(Router);
  protected readonly hasPin = inject(PinLock).hasPin;
  protected readonly volume = computed(() => this.settings.value()?.childVolumeCap ?? 60);
  protected readonly protectBackup = signal(true);

  constructor() {
    void this.settings.load();
  }

  protected setVolume(value: number): void {
    void this.settings.update({ childVolumeCap: value });
  }

  /** The first time, the PIN is created before child mode locks the app. */
  protected async openChildMode(): Promise<void> {
    if (!(await this.settings.load()).pinHash) {
      await this.router.navigate(['/pin'], { queryParams: { luego: 'nino' } });
      return;
    }
    await this.childMode.enter();
    await this.router.navigateByUrl('/nino');
  }
}
