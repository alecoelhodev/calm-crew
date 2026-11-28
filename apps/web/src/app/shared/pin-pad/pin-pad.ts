import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../icon/icon';

export const PIN_LENGTH = 4;

/** The four PIN dots; screen readers hear "n de 4 dígitos". */
@Component({
  selector: 'calm-pin-dots',
  imports: [TranslocoPipe],
  template: `
    <div role="img" [attr.aria-label]="'pin.dots' | transloco: { count: filled() }">
      @for (i of slots; track i) {
        <span [class.on]="i < filled()"></span>
      }
    </div>
  `,
  styles: `
    div {
      display: flex;
      gap: 18px;
      justify-content: center;
    }
    span {
      width: 20px;
      height: 20px;
      border-radius: 10px;
      border: 3px solid var(--cc-pin-dot);
      box-sizing: border-box;
    }
    span.on {
      background: var(--cc-primary);
      border-color: var(--cc-primary);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PinDots {
  readonly filled = input.required<number>();
  protected readonly slots = Array.from({ length: PIN_LENGTH }, (_, i) => i);
}

/** Digits-only keypad (1–9, 0, erase) from the NinoSalir and PinInicial boards. */
@Component({
  selector: 'calm-pin-keypad',
  imports: [TranslocoPipe, Icon],
  template: `
    @for (d of digits; track d) {
      <button type="button" class="key" [disabled]="disabled()" (click)="digit.emit(d)">
        {{ d }}
      </button>
    }
    <span></span>
    <button type="button" class="key" [disabled]="disabled()" (click)="digit.emit('0')">0</button>
    <button
      type="button"
      class="key erase"
      [disabled]="disabled()"
      [attr.aria-label]="'pin.erase' | transloco"
      (click)="erase.emit()"
    >
      <calm-icon name="erase" [size]="compact() ? 28 : 30" />
    </button>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
    :host(.compact) {
      gap: 12px;
    }
    .key {
      height: 76px;
      border-radius: 24px;
      border: 0;
      background: var(--cc-card);
      font: inherit;
      font-size: 30px;
      font-weight: 700;
      color: var(--cc-ink);
      cursor: pointer;
      box-shadow: var(--cc-shadow-key);
    }
    :host(.compact) .key {
      height: 68px;
      border-radius: 22px;
      font-size: 28px;
    }
    .key:focus-visible {
      outline: 3px solid var(--cc-on-primary-container);
    }
    .key:disabled {
      opacity: 0.4;
      cursor: default;
    }
    .erase {
      background: transparent;
      box-shadow: none;
      color: var(--cc-muted);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `,
  host: { '[class.compact]': 'compact()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PinKeypad {
  readonly disabled = input(false);
  /** Smaller keys, as on the PinInicial board. */
  readonly compact = input(false);
  readonly digit = output<string>();
  readonly erase = output<void>();
  protected readonly digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
}
