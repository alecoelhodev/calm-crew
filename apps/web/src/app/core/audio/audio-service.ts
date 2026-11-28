import { effect, inject, Injectable, signal } from '@angular/core';
import { Track } from '@calmcrew/domain';
import { ChildMode } from '../child-mode/child-mode';
import { BlobStore } from '../db/blob-store';
import { Repositories } from '../db/repositories';

export interface QueueOptions {
  /** Called after the last track ends (not on `stop`). */
  onEnd?: () => void;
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
  private objectUrl: string | null = null;
  /** Bumped by playQueue and stop, so a track still loading for an older queue doesn't start. */
  private run = 0;

  readonly current = signal<Track | null>(null);
  readonly playing = signal(false);
  /** Seconds into the current track. */
  readonly position = signal(0);

  constructor() {
    this.audio.addEventListener('ended', () => void this.advance());
    this.audio.addEventListener('timeupdate', () => this.position.set(this.audio.currentTime));
    this.audio.addEventListener('play', () => this.playing.set(true));
    this.audio.addEventListener('pause', () => this.playing.set(false));
    // iOS Safari ignores `volume`; the cap works on other browsers only (see R1-06).
    effect(() => (this.audio.volume = this.childMode.volume()));
    this.registerMediaSession();
  }

  async playQueue(trackIds: readonly string[], options: QueueOptions = {}): Promise<void> {
    this.run++;
    this.queue = [...trackIds];
    this.onEnd = options.onEnd;
    this.index = -1;
    await this.advance();
  }

  pause(): void {
    this.audio.pause();
  }

  async resume(): Promise<void> {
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
    this.setSource(null);
    this.current.set(null);
    this.position.set(0);
  }

  /** Moves to the next playable track; skips ones whose file is gone. */
  private async advance(): Promise<void> {
    const run = this.run;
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
