import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Energy } from '@calmcrew/domain';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../../shared/icon/icon';
import { SosFlow } from '../sos-flow';
import { SosHeader } from './sos-header';

/** Step 3, board `SosEnergia`: one tap picks the energy and starts the music. */
@Component({
  selector: 'calm-sos-energy',
  imports: [TranslocoPipe, Icon, SosHeader],
  template: `
    <calm-sos-header [step]="3" (pressed)="flow.back()" />
    <div class="title">
      <h1>{{ 'sos.energyTitle' | transloco }}</h1>
      <p>{{ 'sos.energyText' | transloco }}</p>
    </div>
    <div class="levels" role="group" [attr.aria-label]="'sos.energyLevels' | transloco">
      @for (level of levels; track level) {
        <button type="button" [class]="'e' + level" (click)="flow.chooseEnergy(level)">
          <span class="bars" aria-hidden="true">
            @for (bar of bars; track bar) {
              <i [class.off]="level < bar" [style.height.px]="6 + bar * 6"></i>
            }
          </span>
          <b>{{ 'sos.energy.' + level | transloco }}</b>
          <calm-icon name="play" />
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .title {
      display: flex;
      flex-direction: column;
      gap: 6px;
      text-align: center;
    }
    h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 800;
    }
    .title p {
      margin: 0;
      font-size: 16px;
      color: var(--cc-sos-muted);
    }
    .levels {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 12px;
    }
    .levels button {
      height: 96px;
      border-radius: 28px;
      border: 0;
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 0 22px;
      color: var(--cc-sos-ink);
      font: inherit;
      cursor: pointer;
    }
    .levels button:focus-visible {
      outline: 3px solid var(--cc-sos-text);
      outline-offset: 3px;
    }
    .e5 {
      background: var(--cc-sos-energy-5);
    }
    .e4 {
      background: var(--cc-sos-energy-4);
    }
    .e3 {
      background: var(--cc-sos-energy-3);
    }
    .e2 {
      background: var(--cc-sos-energy-2);
    }
    .e1 {
      background: var(--cc-sos-energy-1);
    }
    .bars {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      height: 36px;
    }
    .bars i {
      display: block;
      width: 8px;
      border-radius: 4px;
      background: var(--cc-sos-level-on);
    }
    .bars i.off {
      background: var(--cc-sos-level-off);
    }
    b {
      flex: 1;
      text-align: left;
      font-size: 22px;
      font-weight: 800;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosEnergy {
  protected readonly flow = inject(SosFlow);
  protected readonly levels: Energy[] = [5, 4, 3, 2, 1];
  protected readonly bars = [1, 2, 3, 4, 5];
}
