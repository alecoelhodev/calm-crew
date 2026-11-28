import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  output,
  signal,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SpokenPrompt } from '../../../core/speech/spoken-prompt';
import { Icon } from '../../../shared/icon/icon';
import { SosFlow } from '../sos-flow';
import { SosHeader } from './sos-header';

const TOTAL_SECONDS = 60;
const INHALE = 4;
const CYCLE = 10;

/** Step 1, board `SosRespira`: one minute of breathing for the parent (in 4, out 6). */
@Component({
  selector: 'calm-sos-breathe',
  imports: [TranslocoPipe, Icon, SosHeader],
  templateUrl: './sos-breathe.html',
  styleUrl: './sos-breathe.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosBreathe {
  protected readonly flow = inject(SosFlow);
  private readonly prompt = inject(SpokenPrompt);
  readonly leave = output<void>();

  protected readonly elapsed = signal(0);
  protected readonly inhaling = computed(() => this.elapsed() % CYCLE < INHALE);
  /** 1–4 while breathing in, 1–6 while breathing out. */
  protected readonly count = computed(() => {
    const t = this.elapsed() % CYCLE;
    return this.inhaling() ? t + 1 : t - INHALE + 1;
  });
  protected readonly left = computed(() => {
    const s = TOTAL_SECONDS - this.elapsed();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  constructor() {
    const timer = setInterval(() => {
      if (this.elapsed() + 1 >= TOTAL_SECONDS) this.flow.finishBreathing();
      else this.elapsed.update((s) => s + 1);
    }, 1000);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      this.prompt.stop();
    });
    effect(() => {
      void this.prompt.speak(this.inhaling() ? 'sos.inhale' : 'sos.exhale');
    });
  }
}
