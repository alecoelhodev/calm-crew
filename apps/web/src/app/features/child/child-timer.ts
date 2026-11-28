import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../../shared/icon/icon';
import { Kiko } from '../../shared/kiko/kiko';
import { cardKey, SongTimer } from '../timer/song-timer';

const RING = 2 * Math.PI * 122;

/** Child song timer, board `NinoTemporizador`: the ring fills with the song, then the next step. No text. */
@Component({
  selector: 'calm-child-timer',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko],
  template: `
    <header>
      <a class="exit" routerLink="/nino/salir" [attr.aria-label]="'child.exit' | transloco">
        <calm-icon name="lock" [size]="20" />
      </a>
      <button
        type="button"
        class="speaker"
        [attr.aria-label]="'child.listenAgain' | transloco"
        (click)="timer.repeat()"
      >
        <calm-icon name="speaker" [size]="30" />
      </button>
    </header>

    <div class="ring">
      <svg
        viewBox="0 0 280 280"
        role="img"
        [attr.aria-label]="'timer.progress' | transloco: { percent: percent() }"
      >
        <circle class="face" cx="140" cy="140" r="122" />
        <circle class="track" cx="140" cy="140" r="122" />
        <circle
          class="fill"
          cx="140"
          cy="140"
          r="122"
          transform="rotate(-90 140 140)"
          [attr.stroke-dasharray]="dash()"
        />
      </svg>
      <div class="kiko">
        <calm-kiko [size]="150" [say]="done() ? 'star' : 'note'" />
      </div>
    </div>

    <svg class="arrow" width="40" height="44" viewBox="0 0 40 48" aria-hidden="true">
      <path d="M20 4v36M6 28l14 14 14-14" />
    </svg>

    @if (timer.card(); as card) {
      <div
        class="card"
        [class.done]="done()"
        role="img"
        [attr.aria-label]="'timer.after' | transloco: { card: (label() | transloco) }"
      >
        <img [src]="'/' + card.fileKey" alt="" />
      </div>
    }
  `,
  styleUrl: './child-timer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChildTimer {
  protected readonly timer = inject(SongTimer);
  protected readonly done = computed(() => this.timer.phase() === 'done');
  protected readonly percent = computed(() => Math.round(this.timer.progress() * 100));
  protected readonly dash = computed(() => `${this.timer.progress() * RING} ${RING}`);
  protected readonly label = computed(() => {
    const card = this.timer.card();
    return card ? cardKey(card, 'label') : '';
  });

  constructor() {
    // Opened without a running timer (a reload): nothing to show, go to the child home.
    if (this.timer.phase() === 'idle')
      void inject(Router).navigateByUrl('/nino', { replaceUrl: true });
  }
}
