import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ChildMode } from '../../core/child-mode/child-mode';
import { PinLock } from '../../core/pin/pin-lock';
import { Icon } from '../../shared/icon/icon';
import { Kiko } from '../../shared/kiko/kiko';
import { PIN_LENGTH, PinDots, PinKeypad } from '../../shared/pin-pad/pin-pad';

/** PIN pad that leaves child mode, canvas board `NinoSalir`. Digits only; the parent's words stay out of her way. */
@Component({
  selector: 'calm-child-exit',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko, PinDots, PinKeypad],
  templateUrl: './child-exit.html',
  styleUrl: './child-exit.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChildExit {
  private readonly pinLock = inject(PinLock);
  private readonly childMode = inject(ChildMode);
  private readonly router = inject(Router);

  protected readonly pin = signal('');
  protected readonly checking = signal(false);
  protected readonly wrong = signal(false);
  private readonly now = signal(Date.now());

  protected readonly lockMs = computed(() => {
    const until = this.pinLock.lockedUntil();
    return until ? Math.max(0, new Date(until).getTime() - this.now()) : 0;
  });
  protected readonly locked = computed(() => this.lockMs() > 0);
  protected readonly countdown = computed(() => {
    const seconds = Math.ceil(this.lockMs() / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected add(digit: string): void {
    this.wrong.set(false);
    if (this.pin().length < PIN_LENGTH) this.pin.update((p) => p + digit);
  }

  protected erase(): void {
    this.pin.update((p) => p.slice(0, -1));
  }

  protected async submit(): Promise<void> {
    this.checking.set(true);
    try {
      const result = await this.pinLock.check(this.pin());
      if (result.ok) {
        await this.childMode.leave();
        await this.router.navigateByUrl('/', { replaceUrl: true });
        return;
      }
      this.now.set(Date.now());
      this.pin.set('');
      this.wrong.set(true);
    } finally {
      this.checking.set(false);
    }
  }
}
