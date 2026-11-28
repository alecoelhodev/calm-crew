import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SubHeader } from '../sub-header/sub-header';

/** Placeholder for parent screens that later tasks build; keeps every link and the SOS pill working. */
@Component({
  selector: 'calm-coming-soon',
  imports: [TranslocoPipe, SubHeader],
  template: `
    <calm-sub-header [title]="'common.comingSoonTitle' | transloco" />
    <p>{{ 'common.comingSoonText' | transloco }}</p>
  `,
  styles: `
    p {
      margin: 8px 20px;
      padding: 20px;
      border-radius: var(--cc-radius-card);
      background: var(--cc-card);
      color: var(--cc-muted-strong);
      font-size: 15px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComingSoon {}
