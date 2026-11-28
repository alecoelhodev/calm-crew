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
  private primed = false;

  async speak(key: string, onDone?: () => void): Promise<PromptOutcome> {
    this.stop();
    const audio = new Audio(`/audio/prompts/${key}.mp3`);
    audio.volume = this.childMode.volume();
    audio.onended = () => onDone?.();
    this.current = audio;
    try {
      await audio.play();
      return 'recording';
    } catch {
      return this.speakText(this.transloco.translate(key), onDone);
    }
  }

  /** Speaks the prompt and resolves when it has finished, or after `maxMs` at the latest. */
  speakToEnd(key: string, maxMs = 8000): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, maxMs);
      void this.speak(key, () => {
        clearTimeout(timer);
        resolve();
      });
    });
  }

  /**
   * iOS only allows speech after it has spoken once inside a tap. Call from a tap handler
   * so later prompts (not started by a tap) are heard.
   */
  prime(): void {
    if (this.primed || !('speechSynthesis' in window)) return;
    this.primed = true;
    const silent = new SpeechSynthesisUtterance(' ');
    silent.volume = 0;
    speechSynthesis.speak(silent);
  }

  stop(): void {
    this.current?.pause();
    this.current = null;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  private speakText(text: string, onDone?: () => void): PromptOutcome {
    if (!('speechSynthesis' in window)) {
      onDone?.();
      return 'silent';
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => onDone?.();
    utterance.onerror = () => onDone?.();
    const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('es'));
    utterance.volume = this.childMode.volume();
    utterance.lang = voice?.lang ?? 'es';
    if (voice) utterance.voice = voice;
    speechSynthesis.speak(utterance);
    return 'speech';
  }
}
