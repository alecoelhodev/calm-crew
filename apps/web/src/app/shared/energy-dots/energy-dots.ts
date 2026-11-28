import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/** Five dots, `energy` of them filled, as on the Musica board. */
@Component({
  selector: 'calm-energy-dots',
  imports: [TranslocoPipe],
  template: `
    <span role="img" [attr.aria-label]="'music.energyOf' | transloco: { value: energy() }">
      @for (i of levels; track i) {
        <span class="dot" [class.on]="i <= energy()"></span>
      }
    </span>
  `,
  styles: `
    :host > span {
      display: inline-flex;
      gap: 3px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 4px;
      background: var(--cc-outline);
    }
    .dot.on {
      background: var(--kind-strong, var(--cc-steady));
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnergyDots {
  readonly energy = input.required<number>();
  protected readonly levels = [1, 2, 3, 4, 5];
}
