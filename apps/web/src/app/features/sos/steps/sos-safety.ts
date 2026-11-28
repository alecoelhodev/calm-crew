import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../../shared/icon/icon';
import { SosFlow } from '../sos-flow';
import { SosHeader } from './sos-header';

/** Step 2, board `SosSeguridad`. Always shown, rehearsal included; there is no way around it. */
@Component({
  selector: 'calm-sos-safety',
  imports: [TranslocoPipe, Icon, SosHeader],
  template: `
    <calm-sos-header [step]="2" (pressed)="flow.back()" />
    <div class="message">
      <svg class="shield" width="72" height="72" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
        <path d="M8.5 12l2.5 2.5 4.5-5" />
      </svg>
      <h1>{{ 'sosPage.safeTitle' | transloco }}</h1>
      <p>{{ 'sosPage.safeText' | transloco }}</p>
    </div>
    <div class="actions">
      <button type="button" class="main" (click)="flow.confirmSafe()">
        <calm-icon name="check" />{{ 'sos.safe' | transloco }}
      </button>
      <p class="danger">{{ 'sosPage.dangerLabel' | transloco }}</p>
      <div class="calls">
        <a class="call emergency" href="tel:911">
          <span class="num">{{ 'sosPage.call911' | transloco }}</span>
          <span>{{ 'sosPage.call911Hint' | transloco }}</span>
        </a>
        <a class="call" href="tel:988">
          <span class="num">{{ 'sosPage.call988' | transloco }}</span>
          <span>{{ 'sosPage.call988Hint' | transloco }}</span>
        </a>
      </div>
      <a class="text988" href="sms:988">{{ 'sos.text988' | transloco }}</a>
    </div>
  `,
  styleUrl: './sos-safety.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosSafety {
  protected readonly flow = inject(SosFlow);
}
