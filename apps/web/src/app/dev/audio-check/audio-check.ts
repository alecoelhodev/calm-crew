import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { newId } from '@calmcrew/domain';
import { AudioQueue, QueueTrack } from './audio-queue';
import { LogEntry, StoredTrack, audioCheckStore } from './audio-check-store';
import { encodeWav, synthesizeToneTrack } from './wav';

interface StorageInfo {
  usedMb: number;
  quotaMb: number;
  persisted: boolean;
}

const TONE_TRACKS = [
  { bpm: 96, rootHz: 330 },
  { bpm: 84, rootHz: 294 },
  { bpm: 72, rootHz: 262 },
  { bpm: 60, rootHz: 220 },
];
const TONE_SECONDS = 75;
const SAMPLE_RATE = 22050;

/** Temporary R1-03 gate page: does a playlist keep playing on a locked phone, offline? */
@Component({
  selector: 'calm-audio-check',
  templateUrl: './audio-check.html',
  styleUrl: './audio-check.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AudioCheck implements OnInit, OnDestroy {
  protected readonly tracks = signal<StoredTrack[]>([]);
  protected readonly current = signal<QueueTrack | null>(null);
  protected readonly log = signal<LogEntry[]>([]);
  protected readonly storage = signal<StorageInfo | null>(null);
  protected readonly online = signal(navigator.onLine);
  protected readonly offlineReady = signal(Boolean(navigator.serviceWorker?.controller));
  protected readonly busy = signal(false);

  private readonly audio = new Audio();
  private readonly queue = new AudioQueue(this.audio, {
    trackChanged: (track) => {
      this.current.set(track);
      this.updateMediaSession(track);
    },
    log: (message) => void this.addLog(message),
  });
  private objectUrls: string[] = [];

  private readonly onVisibility = () =>
    void this.addLog(document.hidden ? 'Pantalla oculta o bloqueada' : 'Pantalla visible');
  private readonly onOnline = () => {
    this.online.set(navigator.onLine);
    void this.addLog(navigator.onLine ? 'Con conexión' : 'Sin conexión');
  };

  async ngOnInit(): Promise<void> {
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOnline);
    this.registerMediaSessionHandlers();
    this.tracks.set(await audioCheckStore.listTracks());
    this.log.set((await audioCheckStore.listLog()).slice(-100).reverse());
    await this.refreshStorage();
  }

  ngOnDestroy(): void {
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOnline);
    this.audio.pause();
    this.revokeUrls();
  }

  protected async createToneTracks(): Promise<void> {
    this.busy.set(true);
    try {
      for (const [i, tone] of TONE_TRACKS.entries()) {
        const samples = synthesizeToneTrack({
          ...tone,
          seconds: TONE_SECONDS,
          seed: i + 1,
          sampleRate: SAMPLE_RATE,
        });
        await audioCheckStore.putTrack({
          id: newId(),
          title: `Tono ${i + 1} · ${tone.bpm} BPM`,
          source: 'tono',
          blob: new Blob([encodeWav(samples, SAMPLE_RATE)], { type: 'audio/wav' }),
        });
      }
      await this.afterTracksChanged('Creadas 4 pistas de prueba (5 min)');
    } finally {
      this.busy.set(false);
    }
  }

  protected async addFiles(input: HTMLInputElement): Promise<void> {
    const files = Array.from(input.files ?? []);
    if (!files.length) return;
    this.busy.set(true);
    try {
      for (const file of files) {
        // Copy into a plain Blob so the test covers Blobs in IndexedDB, not File handles.
        const blob = new Blob([await file.arrayBuffer()], { type: file.type || 'audio/mpeg' });
        await audioCheckStore.putTrack({ id: newId(), title: file.name, source: 'archivo', blob });
      }
      await this.afterTracksChanged(`Añadidos ${files.length} archivos`);
    } finally {
      input.value = '';
      this.busy.set(false);
    }
  }

  protected async clearTracks(): Promise<void> {
    this.audio.pause();
    this.revokeUrls();
    await audioCheckStore.clearTracks();
    await this.afterTracksChanged('Pistas borradas');
  }

  protected async playAll(): Promise<void> {
    this.revokeUrls();
    const queueTracks = this.tracks().map((t) => {
      const url = URL.createObjectURL(t.blob);
      this.objectUrls.push(url);
      return { id: t.id, title: t.title, url };
    });
    await this.queue.playAll(queueTracks);
  }

  protected toggle(): Promise<void> {
    return this.queue.toggle();
  }

  protected next(): Promise<void> {
    return this.queue.next();
  }

  protected async requestPersist(): Promise<void> {
    const granted = await navigator.storage.persist();
    await this.addLog(
      granted ? 'Almacenamiento persistente: concedido' : 'Almacenamiento persistente: denegado',
    );
    await this.refreshStorage();
  }

  protected async clearLog(): Promise<void> {
    await audioCheckStore.clearLog();
    this.log.set([]);
  }

  protected async copyLog(): Promise<void> {
    const text = [...this.log()]
      .reverse()
      .map((e) => `${this.time(e.at)}  ${e.message}`)
      .join('\n');
    await navigator.clipboard.writeText(`${navigator.userAgent}\n${text}`);
  }

  protected time(at: number): string {
    return new Date(at).toLocaleTimeString('es', { hour12: false });
  }

  protected sizeMb(blob: Blob): string {
    return (blob.size / 1_000_000).toFixed(1);
  }

  private async afterTracksChanged(message: string): Promise<void> {
    this.tracks.set(await audioCheckStore.listTracks());
    await this.addLog(message);
    await this.refreshStorage();
  }

  private async addLog(message: string): Promise<void> {
    const entry = { at: Date.now(), message };
    this.log.update((log) => [entry, ...log].slice(0, 100));
    await audioCheckStore.addLog(entry);
  }

  private async refreshStorage(): Promise<void> {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    this.storage.set({
      usedMb: Math.round(usage / 1_000_000),
      quotaMb: Math.round(quota / 1_000_000),
      persisted: await navigator.storage.persisted(),
    });
  }

  private registerMediaSessionHandlers(): void {
    if (!('mediaSession' in navigator)) return;
    const session = navigator.mediaSession;
    session.setActionHandler('play', () => {
      void this.addLog('Pantalla de bloqueo: play');
      void this.audio.play();
    });
    session.setActionHandler('pause', () => {
      void this.addLog('Pantalla de bloqueo: pausa');
      this.audio.pause();
    });
    session.setActionHandler('nexttrack', () => {
      void this.addLog('Pantalla de bloqueo: siguiente');
      void this.queue.next();
    });
  }

  private updateMediaSession(track: QueueTrack | null): void {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = track
      ? new MediaMetadata({ title: track.title, artist: 'CalmCrew', album: 'Prueba de audio' })
      : null;
  }

  private revokeUrls(): void {
    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
    this.objectUrls = [];
  }
}
