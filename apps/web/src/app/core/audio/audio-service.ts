import { effect, inject, Injectable, signal } from '@angular/core';
import { Track } from '@calmcrew/domain';
import { ChildMode } from '../child-mode/child-mode';
import { BlobStore } from '../db/blob-store';
import { Repositories } from '../db/repositories';

export interface QueueOptions {
  /** Called after the last track ends (not on `stop`). */
  onEnd?: () => void;
  /**
   * Awaited after a track ends and before the next one starts (not on a manual `next`),
   * for spoken lines between tracks. It must settle on its own; the queue waits for it.
   */
  beforeNext?: () => Promise<void>;
}

/**
 * The one audio player: plays a queue of tracks back to back on a single element, which is
 * what kept playing with the iPhone locked in the R1-03 check (ADR 0002).
 */
@Injectable({ providedIn: 'root' })
export class AudioService {
  private readonly repos = inject(Repositories);
  private readonly blobs = inject(BlobStore);
  private readonly childMode = inject(ChildMode);
  private readonly audio = new Audio();
  private queue: string[] = [];
  private index = -1;
  private onEnd?: () => void;
  private beforeNext?: () => Promise<void>;
  private objectUrl: string | null = null;
  private unlocked = false;
  /** Bumped by playQueue and stop, so a track still loading for an older queue doesn't start. */
  private run = 0;

  readonly current = signal<Track | null>(null);
  readonly playing = signal(false);
  /** Seconds into the current track. */
  readonly position = signal(0);

  constructor() {
    this.audio.addEventListener('ended', () => void this.advance(true));
    this.audio.addEventListener('timeupdate', () => this.position.set(this.audio.currentTime));
    this.audio.addEventListener('play', () => this.playing.set(true));
    this.audio.addEventListener('pause', () => this.playing.set(false));
    // iOS Safari ignores `volume`; the cap works on other browsers only (see R1-06).
    effect(() => (this.audio.volume = this.childMode.volume()));
    this.registerMediaSession();
  }

  /** Call straight from a tap handler (before any other await) so iOS allows playback. */
  async playQueue(trackIds: readonly string[], options: QueueOptions = {}): Promise<void> {
    this.prime();
    this.run++;
    this.queue = [...trackIds];
    this.onEnd = options.onEnd;
    this.beforeNext = options.beforeNext;
    this.index = -1;
    await this.advance();
  }

  pause(): void {
    this.audio.pause();
  }

  async resume(): Promise<void> {
    this.prime();
    await this.audio.play();
  }

  async next(): Promise<void> {
    await this.advance();
  }

  stop(): void {
    this.run++;
    this.audio.pause();
    this.queue = [];
    this.index = -1;
    this.onEnd = undefined;
    this.beforeNext = undefined;
    this.setSource(null);
    this.current.set(null);
    this.position.set(0);
  }

  /**
   * Plays one clip (a chime, a recorded label) on this unlocked element, so it is heard with
   * the screen locked too. Stops any queue; resolves when the clip ends or is stopped.
   */
  async playClip(blob: Blob): Promise<void> {
    this.stop();
    this.setSource(URL.createObjectURL(blob));
    await new Promise<void>((resolve) => {
      // `pause` also fires when the clip ends, and when `stop` interrupts it.
      this.audio.addEventListener('pause', () => resolve(), { once: true });
      this.audio.play().catch((error: unknown) => {
        console.error('Clip did not play.', error);
        resolve();
      });
    });
  }

  /** Moves to the next playable track; skips ones whose file is gone. */
  private async advance(afterEnded = false): Promise<void> {
    const run = this.run;
    if (afterEnded && this.beforeNext && this.index + 1 < this.queue.length) {
      await this.beforeNext();
      if (run !== this.run) return;
    }
    while (++this.index < this.queue.length) {
      const track = await this.repos.track.get(this.queue[this.index]);
      const src = track && !track.deletedAt ? await this.sourceFor(track) : null;
      if (run !== this.run) {
        if (src) URL.revokeObjectURL(src);
        return;
      }
      if (!track || !src) continue;
      this.setSource(src);
      this.current.set(track);
      this.position.set(0);
      this.updateMetadata(track);
      await this.audio.play();
      return;
    }
    const onEnd = this.onEnd;
    this.stop();
    onEnd?.();
  }

  /**
   * Every track plays from a blob URL. Library files are fetched whole first: Safari won't play
   * media from a URL whose server (or the service worker's cache) ignores range requests.
   */
  private async sourceFor(track: Track): Promise<string | null> {
    const blob =
      track.source === 'library'
        ? await this.fetchLibraryFile(track.fileKey)
        : await this.blobs.get(track.fileKey);
    return blob ? URL.createObjectURL(blob) : null;
  }

  private async fetchLibraryFile(fileKey: string): Promise<Blob | null> {
    const response = await fetch(`/${fileKey}`);
    return response.ok ? response.blob() : null;
  }

  private setSource(src: string | null): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = src;
    if (src) this.audio.src = src;
    else this.audio.removeAttribute('src');
  }

  /**
   * iOS only plays audio when play() runs inside the tap itself, but a track loads from
   * IndexedDB first. Playing a silent clip synchronously in the tap unlocks this element,
   * and later play() calls on it (next tracks too, even with the screen locked) are allowed.
   * `playQueue` and `resume` call it; call it yourself in a tap that awaits before `playQueue`.
   */
  prime(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.setSource(URL.createObjectURL(silentWav()));
    this.audio.play().catch(() => undefined);
  }

  private updateMetadata(track: Track): void {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: 'CalmCrew',
      });
    }
  }

  private registerMediaSession(): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', () => void this.resume());
    navigator.mediaSession.setActionHandler('pause', () => this.pause());
    navigator.mediaSession.setActionHandler('nexttrack', () => void this.next());
    navigator.mediaSession.setActionHandler('stop', () => this.stop());
  }
}

/** 0.1 s of 8 kHz mono silence as a WAV file. */
function silentWav(): Blob {
  const samples = 800;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (offset: number, value: string) =>
    [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) view.setUint8(44 + i, 128);
  return new Blob([view.buffer], { type: 'audio/wav' });
}
