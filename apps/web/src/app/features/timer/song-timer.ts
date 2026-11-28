import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { Picture, Track } from '@calmcrew/domain';
import { AudioService } from '../../core/audio/audio-service';
import { ChildMode } from '../../core/child-mode/child-mode';
import { BlobStore } from '../../core/db/blob-store';
import { Repositories } from '../../core/db/repositories';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';

export type TimerPhase = 'idle' | 'playing' | 'done';
export const CHIME_URL = '/audio/chime.wav';

/** i18n key of a next-step card's text: `label`, `line` (during the song) or `now` (at the end). */
export function cardKey(card: Picture, part: 'label' | 'line' | 'now'): string {
  return `timer.cards.${card.id}.${part}`;
}

/**
 * The running song timer (R1-10): one song, then a chime and the next-step card spoken aloud.
 * Lives above the routes so the parent screen can start it and the child screen can show it.
 */
@Injectable({ providedIn: 'root' })
export class SongTimer {
  private readonly audio = inject(AudioService);
  private readonly prompt = inject(SpokenPrompt);
  private readonly childMode = inject(ChildMode);
  private readonly repos = inject(Repositories);
  private readonly blobs = inject(BlobStore);
  private readonly router = inject(Router);

  readonly phase = signal<TimerPhase>('idle');
  readonly track = signal<Track | null>(null);
  readonly card = signal<Picture | null>(null);
  /** 0–1: how much of the song has played. */
  readonly progress = computed(() => {
    if (this.phase() === 'done') return 1;
    const length = this.track()?.durationSec ?? 0;
    return length > 0 ? Math.min(1, this.audio.position() / length) : 0;
  });

  constructor() {
    // The parent ended child mode with the PIN: the timer ends with it.
    let wasChild = this.childMode.active();
    effect(() => {
      const isChild = this.childMode.active();
      if (wasChild && !isChild) untracked(() => this.stop());
      wasChild = isChild;
    });
  }

  /** Call straight from the parent's tap: unlocks audio and speech, locks the app in child mode, then plays. */
  async start(track: Track, card: Picture): Promise<void> {
    this.audio.prime();
    this.prompt.prime();
    this.track.set(track);
    this.card.set(card);
    this.phase.set('playing');
    await this.childMode.enter();
    await this.router.navigateByUrl('/nino/temporizador', { replaceUrl: true });
    await this.audio.playQueue([track.id], { onEnd: () => void this.finish() });
  }

  /** Says the card again: the line while the song plays, the "now" prompt after it. */
  async repeat(): Promise<void> {
    const card = this.card();
    if (!card) return;
    if (this.phase() === 'done') await this.announce(card);
    else await this.prompt.speak(cardKey(card, 'line'));
  }

  stop(): void {
    if (this.phase() === 'idle') return;
    this.audio.stop();
    this.prompt.stop();
    this.phase.set('idle');
    this.track.set(null);
    this.card.set(null);
  }

  private async finish(): Promise<void> {
    const card = this.card();
    if (!card) return;
    this.phase.set('done');
    await this.chime();
    if (this.phase() === 'done') await this.announce(card);
  }

  private async chime(): Promise<void> {
    try {
      const response = await fetch(CHIME_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      await this.audio.playClip(await response.blob());
    } catch (error) {
      // The card still shows and is spoken; a missing chime must not block it.
      console.error('Chime did not play.', error);
    }
  }

  /** The parent's recorded label when there is one, otherwise the spoken "now" prompt. */
  private async announce(card: Picture): Promise<void> {
    const clip = card.voiceClipId ? await this.repos.voiceClip.get(card.voiceClipId) : undefined;
    const blob = clip && !clip.deletedAt ? await this.blobs.get(clip.fileKey) : undefined;
    if (blob) await this.audio.playClip(blob);
    else await this.prompt.speak(cardKey(card, 'now'));
  }
}
