import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ChildMode } from '../../core/child-mode/child-mode';
import { PinLock } from '../../core/pin/pin-lock';
import { SettingsStore } from '../../core/settings/settings-store';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { Icon } from '../../shared/icon/icon';

const MIC_HINT: Record<PermissionState | 'unknown', string> = {
  granted: 'settings.micGranted',
  denied: 'settings.micDenied',
  prompt: 'settings.micHint',
  unknown: 'settings.micHint',
};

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
  private readonly prompt = inject(SpokenPrompt);
  /** `unknown` where the browser can't tell (no Permissions API for the mic). */
  protected readonly mic = signal<PermissionState | 'unknown'>('unknown');
  protected readonly micHint = computed(() => MIC_HINT[this.mic()]);

  constructor() {
    void this.settings.load();
    void this.watchMic();
  }

  /** The parent grants the mic for "Kiko repite" here, with a spoken explanation (R1-11). */
  protected async allowMic(): Promise<void> {
    void this.prompt.speak('settings.micExplain');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      this.mic.set('granted');
    } catch (error) {
      console.error('Microphone refused.', error);
      this.mic.set('denied');
    }
  }

  private async watchMic(): Promise<void> {
    try {
      const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      this.mic.set(status.state);
      status.onchange = () => this.mic.set(status.state);
    } catch {
      // Older Safari can't query the mic; the row then just offers "Permitir".
    }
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
