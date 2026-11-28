import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ChildMode } from '../child-mode/child-mode';

export type PromptOutcome = 'recording' | 'speech' | 'silent';

/**
 * Speaks a prompt: the parent's recording at /audio/prompts/<key>.mp3 when it exists,
 * otherwise the device's Spanish text-to-speech reading the same key from es.json.
 */
@Injectable({ providedIn: 'root' })
export class SpokenPrompt {
  private readonly transloco = inject(TranslocoService);
  private readonly childMode = inject(ChildMode);
  private current: HTMLAudioElement | null = null;

  async speak(key: string): Promise<PromptOutcome> {
    this.stop();
    const audio = new Audio(`/audio/prompts/${key}.mp3`);
    audio.volume = this.childMode.volume();
    this.current = audio;
    try {
      await audio.play();
      return 'recording';
    } catch {
      return this.speakText(this.transloco.translate(key));
    }
  }

  stop(): void {
    this.current?.pause();
    this.current = null;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  private speakText(text: string): PromptOutcome {
    if (!('speechSynthesis' in window)) return 'silent';
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('es'));
    utterance.volume = this.childMode.volume();
    utterance.lang = voice?.lang ?? 'es';
    if (voice) utterance.voice = voice;
    speechSynthesis.speak(utterance);
    return 'speech';
  }
}
