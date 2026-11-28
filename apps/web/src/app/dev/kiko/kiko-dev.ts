import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Kiko, KikoSays } from '../../shared/kiko/kiko';

interface Variant {
  label: string;
  size: number;
  body?: string;
  perch?: boolean;
  say: KikoSays;
  motion?: boolean;
}

/** Dev-only page mirroring the `KikoHoja` board, for side-by-side checks (registered in dev builds only). */
@Component({
  selector: 'calm-kiko-dev',
  imports: [TranslocoPipe, Kiko],
  template: `
    <h1>{{ 'dev.kikoTitle' | transloco }}</h1>
    <div class="row">
      @for (v of variants; track v.label) {
        <figure>
          <calm-kiko
            [size]="v.size"
            [body]="v.body ?? '#e8413c'"
            [perch]="v.perch ?? false"
            [say]="v.say"
            [motion]="v.motion ?? true"
          />
          <figcaption>{{ v.label | transloco }}</figcaption>
        </figure>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100dvh;
      padding: 32px;
      background: var(--cc-surface);
    }
    h1 {
      font-size: 24px;
      margin: 0 0 24px;
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 28px;
    }
    figure {
      margin: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    figcaption {
      font-size: 14px;
      font-weight: 700;
      color: var(--cc-muted-strong);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KikoDev {
  protected readonly variants: Variant[] = [
    { label: 'dev.kikoRed', size: 200, perch: true, say: 'note' },
    { label: 'dev.kikoBlue', size: 130, body: '#2f80ed', say: 'star' },
    { label: 'dev.kikoGreen', size: 130, body: '#3cc97a', say: 'heart' },
    { label: 'dev.kikoPurple', size: 130, body: '#9b6bff', say: 'note' },
    { label: 'dev.kikoStill', size: 130, say: 'heart', motion: false },
  ];
}
