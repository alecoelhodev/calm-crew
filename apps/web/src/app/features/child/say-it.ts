import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { VoiceEffect } from '@calmcrew/domain';
import { TranslocoPipe } from '@jsverse/transloco';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { PlayClips } from '../../core/voice/play-clips';
import { VoiceEffects } from '../../core/voice/voice-effect';
import { VoiceRecorder } from '../../core/voice/voice-recorder';
import { Icon } from '../../shared/icon/icon';
import { Kiko } from '../../shared/kiko/kiko';

interface Voice {
  effect: VoiceEffect;
  /** Kiko's body color and size for this voice (04-design.md). */
  body: string;
  size: number;
}

const VOICES: readonly Voice[] = [
  { effect: 'robot', body: '#8fa3bf', size: 200 },
  { effect: 'tiny', body: '#ff7a9a', size: 150 },
  { effect: 'giant', body: '#3cc97a', size: 240 },
  { effect: 'none', body: '#e8413c', size: 210 },
];
/** A press held this long is press-and-hold: letting go stops. A shorter one is a tap: tap again to stop. */
export const HOLD_MS = 500;
const HOP_EVERY_MS = 1200;

/** Kiko repite, board `NinoDilo`: she talks, Kiko says it back in a funny voice. No text; nothing leaves the device. */
@Component({
  selector: 'calm-say-it',
  imports: [RouterLink, TranslocoPipe, Icon, Kiko],
  templateUrl: './say-it.html',
  styleUrl: './say-it.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SayIt {
  private readonly recorder = inject(VoiceRecorder);
  private readonly effects = inject(VoiceEffects);
  private readonly clips = inject(PlayClips);
  private readonly prompt = inject(SpokenPrompt);
  private readonly kiko = viewChild.required(Kiko);

  protected readonly voices = VOICES;
  protected readonly recording = this.recorder.recording;
  protected readonly voice = signal<Voice>(VOICES[3]);
  protected readonly denied = signal(false);
  private readonly last = signal<Blob | null>(null);
  protected readonly micLabel = computed(() =>
    this.recording() ? 'child.sayIt.stop' : 'child.sayIt.talk',
  );

  private pressedAt = 0;
  private pressStarted = false;
  private hops?: ReturnType<typeof setInterval>;

  constructor() {
    void this.clips.latest().then((latest) => {
      if (latest && !this.last()) this.last.set(latest.blob);
    });
    inject(DestroyRef).onDestroy(() => {
      this.recorder.stop();
      this.effects.stop();
      clearInterval(this.hops);
    });
  }

  protected press(event: PointerEvent): void {
    if (event.button !== 0) return;
    if (this.recording()) {
      this.recorder.stop();
      return;
    }
    // Unlock audio and speech inside the tap (iOS), before the mic prompt's await.
    this.effects.unlock();
    this.prompt.prime();
    this.pressedAt = performance.now();
    this.pressStarted = true;
    void this.record();
  }

  protected release(): void {
    if (this.pressStarted && this.recording() && performance.now() - this.pressedAt >= HOLD_MS)
      this.recorder.stop();
    this.pressStarted = false;
  }

  /** Enter or Space on the focused mic (a click with no pointer) toggles recording. */
  protected keyToggle(event: MouseEvent): void {
    if (event.detail !== 0) return;
    if (this.recording()) {
      this.recorder.stop();
      return;
    }
    this.effects.unlock();
    this.prompt.prime();
    void this.record();
  }

  protected pick(voice: Voice): void {
    this.effects.unlock();
    this.voice.set(voice);
    const last = this.last();
    if (last && !this.recording()) void this.playBack(last);
  }

  protected replay(): void {
    this.effects.unlock();
    const last = this.last();
    if (last) void this.playBack(last);
    else void this.prompt.speak('child.sayIt.talk');
  }

  private async record(): Promise<void> {
    this.effects.stop();
    let clip: Promise<Blob>;
    try {
      ({ clip } = await this.recorder.start());
    } catch (error) {
      console.error('Microphone not available.', error);
      this.denied.set(true);
      void this.prompt.speak('child.sayIt.noMic');
      return;
    }
    this.denied.set(false);
    const blob = await clip;
    if (!blob.size) return;
    this.last.set(blob);
    const effect = this.voice().effect;
    await Promise.all([this.clips.save(blob, effect), this.playBack(blob)]);
  }

  /** Kiko "says" the clip: it plays in the chosen voice while he hops. */
  private async playBack(blob: Blob): Promise<void> {
    clearInterval(this.hops);
    this.kiko().play();
    this.hops = setInterval(() => this.kiko().play(), HOP_EVERY_MS);
    try {
      await this.effects.play(blob, this.voice().effect);
    } finally {
      clearInterval(this.hops);
    }
  }
}
