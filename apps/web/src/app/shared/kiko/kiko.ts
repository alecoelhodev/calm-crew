import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';

export type KikoSays = 'note' | 'heart' | 'star';

const BUBBLE_MS = 1800;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Mixes a #rrggbb color toward white by `amount` (0–1). */
export function lighten(hex: string, amount: number): string {
  const value = parseInt(hex.replace('#', ''), 16);
  const channel = (shift: number) => {
    const c = (value >> shift) & 255;
    return Math.round(c + (255 - c) * amount)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

/**
 * Kiko the parrot (canvas boards `Loro`, `KikoHoja`). Idle motion is slow and continuous;
 * `play()` hops, flaps and shows a bubble. Reduced motion keeps him still except the bubble.
 */
@Component({
  selector: 'calm-kiko',
  imports: [NgTemplateOutlet, TranslocoPipe],
  templateUrl: './kiko.html',
  styleUrl: './kiko.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Kiko {
  readonly size = input(200);
  readonly body = input('#e8413c');
  readonly perch = input(false);
  readonly say = input<KikoSays>('note');
  readonly motion = input(true);
  readonly interactive = input(true);

  private readonly spokenPrompt = inject(SpokenPrompt);
  private readonly hop = viewChild.required<ElementRef<SVGGElement>>('hop');
  private readonly wingLeft = viewChild.required<ElementRef<SVGGElement>>('wingLeft');
  private readonly wingRight = viewChild.required<ElementRef<SVGGElement>>('wingRight');
  private readonly beak = viewChild.required<ElementRef<SVGPathElement>>('beak');

  private readonly reducedMotion = signal(false);
  protected readonly bubble = signal(false);
  protected readonly height = computed(() => Math.round(this.size() * 1.2));
  protected readonly belly = computed(() => lighten(this.body(), 0.35));
  protected readonly moving = computed(() => this.motion() && !this.reducedMotion());

  private running: Animation[] = [];
  private bubbleTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const query = matchMedia(REDUCED_MOTION);
    const update = () => this.reducedMotion.set(query.matches);
    update();
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => {
      query.removeEventListener('change', update);
      clearTimeout(this.bubbleTimer);
      this.running.forEach((a) => a.cancel());
    });
  }

  /** Hop, flap twice, open the beak and show the bubble. Safe to call repeatedly. */
  play(): void {
    this.bubble.set(true);
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => this.bubble.set(false), BUBBLE_MS);
    if (!this.moving()) return;

    this.running.forEach((a) => a.cancel());
    const options: KeyframeAnimationOptions = { duration: 650, easing: 'ease-in-out' };
    this.running = [
      this.hop().nativeElement.animate(
        [
          { transform: 'translateY(0) rotate(0deg)' },
          { transform: 'translateY(-22px) rotate(-5deg)', offset: 0.35 },
          { transform: 'translateY(0) rotate(3deg)', offset: 0.7 },
          { transform: 'translateY(0) rotate(0deg)' },
        ],
        options,
      ),
      this.wingLeft().nativeElement.animate(flap(28), options),
      this.wingRight().nativeElement.animate(flap(-28), options),
      this.beak().nativeElement.animate(flap(16), { ...options, duration: 750 }),
    ];
  }

  protected onTap(): void {
    this.play();
    void this.spokenPrompt.speak('kiko.hola');
  }
}

function flap(degrees: number): Keyframe[] {
  return [0, degrees, 0, degrees, 0].map((d) => ({ transform: `rotate(${d}deg)` }));
}
