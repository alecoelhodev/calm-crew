import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/** Reconecta tab. The log and weekly summary arrive in R4-02 / R4-03 (board `Reconecta`). */
@Component({
  selector: 'calm-reconnect',
  imports: [TranslocoPipe],
  template: `
    <header>
      <h1>{{ 'reconnect.title' | transloco }}</h1>
    </header>
    <p>{{ 'reconnect.empty' | transloco }}</p>
  `,
  styles: `
    header {
      padding: 24px 20px 10px;
    }
    h1 {
      margin: 0;
      font-size: 26px;
      font-weight: 800;
    }
    p {
      margin: 0 20px;
      padding: 20px;
      border-radius: var(--cc-radius-card);
      background: var(--cc-card);
      color: var(--cc-muted-strong);
      font-size: 15px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Reconnect {}
