import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import {
  MIN_TAPS,
  newId,
  PlaylistKind,
  sniffAudio,
  SNIFF_BYTES,
  TAP_RESET_MS,
  tapTempo,
  TrackSource,
} from '@calmcrew/domain';
import { TranslocoPipe } from '@jsverse/transloco';
import { BlobStore } from '../../../core/db/blob-store';
import { Repositories } from '../../../core/db/repositories';
import { Playlists } from '../../../core/music/playlists';
import { Icon } from '../../../shared/icon/icon';
import { SubHeader } from '../../../shared/sub-header/sub-header';
import { DEFAULT_ENERGY, KIND_ORDER, kindFromParam, LIST_PARAM } from '../playlist-kind';
import { LibraryPicker } from './library-picker';
import { Recorder, Recording } from '../../../shared/recorder/recorder';

type Origin = 'archivo' | 'grabar' | 'biblioteca';
const ORIGINS: readonly Origin[] = ['archivo', 'grabar', 'biblioteca'];
const MAX_BYTES = 30 * 1024 * 1024;

interface Picked {
  blob: Blob;
  name: string;
  seconds: number;
  source: Exclude<TrackSource, 'library'>;
}

/** Añadir canción: from a file, a recording or the library, then tag it (boards `MusicaAnadir`, `MusicaGrabar`, `MusicaBiblioteca`). */
@Component({
  selector: 'calm-add-track',
  imports: [
    TranslocoPipe,
    MatFormField,
    MatLabel,
    MatHint,
    MatInput,
    Icon,
    SubHeader,
    LibraryPicker,
    Recorder,
  ],
  templateUrl: './add-track.html',
  styleUrls: ['../playlist-kind.scss', './add-track.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTrack {
  private readonly router = inject(Router);
  private readonly blobs = inject(BlobStore);
  private readonly repos = inject(Repositories);
  private readonly playlists = inject(Playlists);
  private readonly preview = new Audio();
  private previewUrl: string | null = null;

  protected readonly origins = ORIGINS;
  protected readonly kinds = KIND_ORDER;
  protected readonly levels = [1, 2, 3, 4, 5] as const;

  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly origin = signal<Origin>(
    ORIGINS.find((o) => o === this.query.get('origen')) ?? 'archivo',
  );
  protected readonly kind = signal<PlaylistKind>(kindFromParam(this.query.get('lista')));
  protected readonly back = `/musica?lista=${LIST_PARAM[this.kind()]}`;

  protected readonly picked = signal<Picked | null>(null);
  protected readonly error = signal<'notAudio' | 'tooBig' | null>(null);
  protected readonly title = signal('');
  protected readonly bpm = signal<number | null>(null);
  protected readonly energy = signal<number>(DEFAULT_ENERGY[this.kind()]);
  protected readonly taps = signal<number[]>([]);
  protected readonly saving = signal(false);
  protected readonly tapsLeft = computed(() => Math.max(0, MIN_TAPS - this.taps().length));
  protected readonly valid = computed(() => {
    const bpm = this.bpm();
    return (
      !!this.picked() && this.title().trim().length > 0 && bpm !== null && bpm >= 40 && bpm <= 220
    );
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearPreview());
  }

  protected setOrigin(origin: Origin): void {
    this.origin.set(origin);
    this.picked.set(null);
    this.error.set(null);
    this.clearPreview();
  }

  protected async pickFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > MAX_BYTES) return this.error.set('tooBig');
    const head = new Uint8Array(await file.slice(0, SNIFF_BYTES).arrayBuffer());
    if (!sniffAudio(head)) return this.error.set('notAudio');
    const seconds = await this.durationOf(file);
    if (seconds === null) return this.error.set('notAudio');
    this.error.set(null);
    this.use(
      { blob: file, name: file.name, seconds, source: 'upload' },
      file.name.replace(/\.[^.]+$/, ''),
    );
  }

  protected useRecording(recording: Recording): void {
    this.use({ ...recording, name: '', source: 'recording' }, '');
  }

  protected togglePreview(): void {
    const picked = this.picked();
    if (!picked) return;
    if (!this.preview.paused) return this.preview.pause();
    this.previewUrl ??= URL.createObjectURL(picked.blob);
    this.preview.src = this.previewUrl;
    void this.preview.play();
  }

  /** Tap tempo: each tap adds a time; a long pause starts over. */
  protected tap(): void {
    const now = performance.now();
    const taps = this.taps();
    const next = taps.length && now - taps[taps.length - 1] > TAP_RESET_MS ? [now] : [...taps, now];
    this.taps.set(next);
    const bpm = tapTempo(next);
    if (bpm !== null) this.bpm.set(bpm);
  }

  protected setBpm(value: string): void {
    const bpm = Number.parseInt(value, 10);
    this.bpm.set(Number.isNaN(bpm) ? null : bpm);
  }

  protected async save(): Promise<void> {
    const picked = this.picked();
    const bpm = this.bpm();
    if (!picked || bpm === null || !this.valid()) return;
    this.saving.set(true);
    try {
      const fileKey = await this.blobs.put(picked.blob);
      const track = await this.repos.track.put({
        id: newId(),
        title: this.title().trim(),
        bpm,
        energy: this.energy() as 1 | 2 | 3 | 4 | 5,
        source: picked.source,
        fileKey,
        durationSec: Math.round(picked.seconds),
      });
      await this.playlists.add(this.kind(), track.id);
      await this.router.navigateByUrl(`/musica?lista=${LIST_PARAM[this.kind()]}`, {
        replaceUrl: true,
      });
    } finally {
      this.saving.set(false);
    }
  }

  protected time(seconds: number): string {
    const s = Math.round(seconds);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  protected megabytes(bytes: number): string {
    return (bytes / 1024 / 1024).toLocaleString('es', { maximumFractionDigits: 1 });
  }

  private use(picked: Picked, title: string): void {
    this.clearPreview();
    this.picked.set(picked);
    this.title.set(title);
  }

  private clearPreview(): void {
    this.preview.pause();
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = null;
  }

  /** Reads the length from the browser's decoder; `null` if it can't play the file. */
  private durationOf(blob: Blob): Promise<number | null> {
    const url = URL.createObjectURL(blob);
    const probe = new Audio();
    return new Promise<number | null>((resolve) => {
      probe.onloadedmetadata = () => resolve(Number.isFinite(probe.duration) ? probe.duration : 0);
      probe.onerror = () => resolve(null);
      probe.src = url;
    }).finally(() => URL.revokeObjectURL(url));
  }
}
