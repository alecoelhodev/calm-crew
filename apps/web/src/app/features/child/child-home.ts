import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../shared/icon/icon';

/** Child-mode placeholder (no text). R1-06 adds the PIN lock and the `NinoInicio` layout with Kiko. */
@Component({
  selector: 'calm-child-home',
  imports: [RouterLink, TranslocoPipe, Icon],
  template: `
    <a routerLink="/ajustes" [attr.aria-label]="'child.backToParent' | transloco">
      <calm-icon name="back" [size]="40" />
    </a>
  `,
  styles: `
    :host {
      display: flex;
      min-height: 100dvh;
      align-items: center;
      justify-content: center;
      background: var(--cc-steady-container);
    }
    a {
      width: 120px;
      height: 120px;
      border-radius: 60px;
      border: 6px solid var(--cc-card);
      background: var(--cc-steady);
      color: var(--cc-card);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChildHome {}
