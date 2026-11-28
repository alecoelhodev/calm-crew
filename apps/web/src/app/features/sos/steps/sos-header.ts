import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../../shared/icon/icon';

/** Close or back on the left, the three step bars in the middle (SOS boards). */
@Component({
  selector: 'calm-sos-header',
  imports: [TranslocoPipe, Icon],
  template: `
    <button
      type="button"
      class="lead"
      [attr.aria-label]="(lead() === 'close' ? 'sosPage.close' : 'common.back') | transloco"
      (click)="pressed.emit()"
    >
      <calm-icon [name]="lead() === 'close' ? 'close' : 'back'" />
    </button>
    <div class="steps" role="img" [attr.aria-label]="'sos.step' | transloco: { step: step() }">
      @for (i of [1, 2, 3]; track i) {
        <span [class.on]="i <= step()"></span>
      }
    </div>
    <span class="spacer"></span>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .lead {
      width: 48px;
      height: 48px;
      border-radius: 24px;
      border: 0;
      background: none;
      color: var(--cc-sos-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .lead:focus-visible {
      outline: 3px solid var(--cc-sos-text);
    }
    .steps {
      display: flex;
      gap: 6px;
    }
    .steps span {
      width: 28px;
      height: 6px;
      border-radius: 3px;
      background: var(--cc-sos-step-off);
    }
    .steps span.on {
      background: var(--cc-sos-text);
    }
    .spacer {
      width: 48px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosHeader {
  readonly step = input.required<1 | 2 | 3>();
  readonly lead = input<'close' | 'back'>('back');
  readonly pressed = output<void>();
}
