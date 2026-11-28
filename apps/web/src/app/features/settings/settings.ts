import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../shared/icon/icon';

/** Ajustes, canvas board `Ajustes`. Values live in memory until R1-05/R1-06/R1-12 persist and wire them. */
@Component({
  selector: 'calm-settings',
  imports: [RouterLink, TranslocoPipe, Icon, MatButton, MatSlider, MatSliderThumb, MatSlideToggle],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  protected readonly volume = signal(60);
  protected readonly protectBackup = signal(true);
}
