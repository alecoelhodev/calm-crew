import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { Icon } from '../../shared/icon/icon';
import { Kiko } from '../../shared/kiko/kiko';

const TILE_ROUTES: Partial<Record<string, string>> = { repeat: '/nino/repite' };

/**
 * Child home, canvas board `NinoInicio`. No text: every tile speaks its name.
 * Tiles become links as their screens are built (R1-10, R2-04, R1-11, R2-03).
 */
@Component({
  selector: 'calm-child-home',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko],
  templateUrl: './child-home.html',
  styleUrl: './child-home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChildHome {
  private readonly prompt = inject(SpokenPrompt);
  private readonly router = inject(Router);
  protected readonly tiles = ['music', 'coloring', 'repeat', 'feelings'] as const;

  protected speak(key: string): void {
    void this.prompt.speak(key);
  }

  /** Says the tile's name, and opens its screen once that screen exists. */
  protected open(tile: (typeof this.tiles)[number]): void {
    this.speak(`child.tiles.${tile}`);
    const route = TILE_ROUTES[tile];
    if (route) void this.router.navigateByUrl(route);
  }
}
