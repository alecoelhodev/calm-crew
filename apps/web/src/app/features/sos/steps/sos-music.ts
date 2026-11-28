import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { Picture } from '@calmcrew/domain';
import { TranslocoPipe } from '@jsverse/transloco';
import { AudioService } from '../../../core/audio/audio-service';
import { SpokenPrompt } from '../../../core/speech/spoken-prompt';
import { Icon } from '../../../shared/icon/icon';
import { SosFlow } from '../sos-flow';

const VISIBLE_BARS = 6;

/** Steps 4–6, board `SosMusica`: the slowing playlist, what to say, and her picture choices. */
@Component({
  selector: 'calm-sos-music',
  imports: [TranslocoPipe, Icon],
  templateUrl: './sos-music.html',
  styleUrl: './sos-music.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SosMusic {
  protected readonly flow = inject(SosFlow);
  protected readonly audio = inject(AudioService);
  private readonly prompt = inject(SpokenPrompt);
  readonly done = output<void>();

  private readonly now = signal(Date.now());
  protected readonly elapsed = computed(() => {
    const s = Math.floor((this.now() - this.flow.startedAt) / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  private readonly currentIndex = computed(() =>
    this.flow.sequence().findIndex((t) => t.id === this.audio.current()?.id),
  );
  /** A window of the sequence around the current track, for the tempo bars. */
  protected readonly bars = computed(() => {
    const sequence = this.flow.sequence();
    const from = Math.max(0, Math.min(this.currentIndex() - 1, sequence.length - VISIBLE_BARS));
    return sequence.slice(from, from + VISIBLE_BARS).map((track, i) => ({
      track,
      height: 20 + Math.max(0, Math.min(1, (track.bpm - 50) / 80)) * 44,
      state:
        from + i < this.currentIndex() ? 'done' : from + i === this.currentIndex() ? 'now' : 'next',
    }));
  });
  protected readonly barsLabel = computed(() =>
    this.flow
      .sequence()
      .map((t) => t.bpm)
      .join(', '),
  );

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected togglePlay(): void {
    if (this.audio.playing()) this.audio.pause();
    else void this.audio.resume();
  }

  protected replayScript(): void {
    void this.prompt.speak(`sos.scripts.${this.flow.script()}`);
  }

  protected choose(picture: Picture): void {
    void this.prompt.speak(`sos.choices.${picture.id.replace('preset-', '')}`);
  }
}
