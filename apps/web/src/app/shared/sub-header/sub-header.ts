import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../icon/icon';
import { SosButton } from '../sos-button/sos-button';

/** Header for parent sub-screens: back · title · SOS pill. */
@Component({
  selector: 'calm-sub-header',
  imports: [RouterLink, TranslocoPipe, Icon, SosButton],
  template: `
    <header>
      <a class="back" [routerLink]="backLink()" [attr.aria-label]="'common.back' | transloco">
        <calm-icon name="back" />
      </a>
      <h1>{{ title() }}</h1>
      <calm-sos-button variant="pill" />
    </header>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 20px 12px 8px;
    }
    .back {
      width: 48px;
      height: 48px;
      border-radius: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--cc-ink);
    }
    .back:focus-visible {
      outline: 3px solid var(--cc-on-primary-container);
    }
    h1 {
      margin: 0;
      flex: 1;
      font-size: 22px;
      font-weight: 800;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubHeader {
  readonly title = input.required<string>();
  readonly backLink = input('/');
}
