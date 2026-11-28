import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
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

/** Parent home (Prepárate tab), canvas board `Main`. Check-in and backup show empty states until R1-12 / R2-03. */
@Component({
  selector: 'calm-home',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko, SosButton],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly tiles: Tile[] = [
    { path: '/temporizador', icon: 'music', label: 'home.songTimer', tone: 'calm' },
    { path: '/preparate', icon: 'checklist', label: 'home.getReady', tone: 'steady' },
    { path: '/colorear', icon: 'palette', label: 'home.coloring', tone: 'energy' },
    { path: '/plan-espera', icon: 'calendar', label: 'home.waitingDay', tone: 'sun' },
  ];
}
