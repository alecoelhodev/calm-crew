import { inject, Injectable, InjectionToken } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import recordedKeys from '../../../content/prompt-recordings.json';
import { ChildMode } from '../child-mode/child-mode';

export type PromptOutcome = 'recording' | 'speech' | 'silent';

/** Keys that have a recording in public/audio/prompts (from src/content/prompt-recordings.json). */
export const RECORDED_PROMPTS = new InjectionToken<readonly string[]>('RECORDED_PROMPTS', {
  factory: () => recordedKeys,
});

/**
 * Speaks a prompt: the parent's recording at /audio/prompts/<key>.mp3 when it is listed in
 * prompt-recordings.json, otherwise the device's Spanish text-to-speech reading the key from es.json.
 * Text-to-speech starts synchronously: iOS stays silent if it starts after an await in the tap.
 */
@Injectable({ providedIn: 'root' })
export class SpokenPrompt {
  private readonly transloco = inject(TranslocoService);
  private readonly childMode = inject(ChildMode);
  private readonly recorded = new Set(inject(RECORDED_PROMPTS));
  private current: HTMLAudioElement | null = null;
  private primed = false;

  async speak(key: string, onDone?: () => void): Promise<PromptOutcome> {
    this.stop();
    if (!this.recorded.has(key)) return this.speakText(this.transloco.translate(key), onDone);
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
    // Safari can drop an utterance spoken right after cancel(), so only cancel real speech.
    if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending))
      speechSynthesis.cancel();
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
