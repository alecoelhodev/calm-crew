import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../shared/icon/icon';
import { IconName } from '../../shared/icon/icons';

interface NavItem {
  path: string;
  icon: IconName;
  label: string;
  sos?: boolean;
}

/** Parent-mode layout: the routed screen plus the pill bottom nav from the design. */
@Component({
  selector: 'calm-parent-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoPipe, Icon],
  templateUrl: './parent-shell.html',
  styleUrl: './parent-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParentShell {
  protected readonly items: NavItem[] = [
    { path: '/', icon: 'sun', label: 'nav.prepare' },
    { path: '/sos', icon: 'sos', label: 'nav.sos', sos: true },
    { path: '/reconecta', icon: 'heart', label: 'nav.reconnect' },
    { path: '/ajustes', icon: 'settings', label: 'nav.settings' },
  ];
}
