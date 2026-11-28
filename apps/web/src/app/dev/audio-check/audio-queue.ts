export interface QueueTrack {
  id: string;
  title: string;
  url: string;
}

export interface QueueEvents {
  trackChanged(track: QueueTrack | null, index: number): void;
  log(message: string): void;
}

/** Plays tracks back to back on one audio element, the way SOS will on a locked phone. */
export class AudioQueue {
  private tracks: QueueTrack[] = [];
  private index = -1;

  constructor(
    private readonly audio: HTMLAudioElement,
    private readonly events: QueueEvents,
  ) {
    audio.addEventListener('ended', () => {
      events.log(`Terminó: ${this.current?.title}`);
      void this.next();
    });
    audio.addEventListener('error', () => events.log(`Error de audio: ${audio.error?.code}`));
    audio.addEventListener('pause', () => events.log('Pausa'));
    audio.addEventListener('play', () => events.log('Reproduciendo'));
  }

  get current(): QueueTrack | null {
    return this.tracks[this.index] ?? null;
  }

  async playAll(tracks: QueueTrack[]): Promise<void> {
    this.tracks = tracks;
    await this.load(0);
  }

  async next(): Promise<void> {
    if (this.index + 1 < this.tracks.length) {
      await this.load(this.index + 1);
      return;
    }
    this.events.log('Fin de la lista');
    this.index = -1;
    this.events.trackChanged(null, -1);
  }

  async toggle(): Promise<void> {
    if (this.audio.paused) await this.audio.play();
    else this.audio.pause();
  }

  private async load(index: number): Promise<void> {
    this.index = index;
    const track = this.tracks[index];
    this.audio.src = track.url;
    this.events.trackChanged(track, index);
    this.events.log(`Empieza ${index + 1}/${this.tracks.length}: ${track.title}`);
    await this.audio.play();
  }
}
