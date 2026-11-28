import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { ChildMode } from '../../../core/child-mode/child-mode';
import { PinLock } from '../../../core/pin/pin-lock';
import { Icon } from '../../../shared/icon/icon';
import { Kiko } from '../../../shared/kiko/kiko';
import { PIN_LENGTH, PinDots, PinKeypad } from '../../../shared/pin-pad/pin-pad';

/** Create or change the PIN: type it, then type it again. Canvas board `PinInicial`. */
@Component({
  selector: 'calm-pin-setup',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko, PinDots, PinKeypad],
  templateUrl: './pin-setup.html',
  styleUrl: './pin-setup.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PinSetup {
  private readonly pinLock = inject(PinLock);
  private readonly childMode = inject(ChildMode);
  private readonly router = inject(Router);

  /** `?luego=nino`: opening child mode for the first time, so enter it once the PIN is saved. */
  private readonly thenChildMode =
    inject(ActivatedRoute).snapshot.queryParamMap.get('luego') === 'nino';

  protected readonly step = signal<1 | 2>(1);
  protected readonly pin = signal('');
  protected readonly mismatch = signal(false);
  protected readonly saving = signal(false);
  private first = '';

  protected add(digit: string): void {
    if (this.pin().length >= PIN_LENGTH || this.saving()) return;
    this.mismatch.set(false);
    this.pin.update((p) => p + digit);
    if (this.pin().length === PIN_LENGTH) void this.complete();
  }

  protected erase(): void {
    this.pin.update((p) => p.slice(0, -1));
  }

  private async complete(): Promise<void> {
    if (this.step() === 1) {
      this.first = this.pin();
      this.pin.set('');
      this.step.set(2);
      return;
    }
    if (this.pin() !== this.first) {
      this.first = '';
      this.pin.set('');
      this.step.set(1);
      this.mismatch.set(true);
      return;
    }
    this.saving.set(true);
    try {
      await this.pinLock.setPin(this.pin());
      if (this.thenChildMode) {
        await this.childMode.enter();
        await this.router.navigateByUrl('/nino', { replaceUrl: true });
      } else {
        await this.router.navigateByUrl('/ajustes', { replaceUrl: true });
      }
    } finally {
      this.saving.set(false);
    }
  }
}
