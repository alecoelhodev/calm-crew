import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../icon/icon';

/** The SOS entry point on parent screens: the large card on home, a pill in sub-screen headers. */
@Component({
  selector: 'calm-sos-button',
  imports: [RouterLink, TranslocoPipe, Icon],
  templateUrl: './sos-button.html',
  styleUrl: './sos-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosButton {
  readonly variant = input<'card' | 'pill'>('card');
}
