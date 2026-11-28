import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { newId, Picture, PlaylistKind, pickClosestDuration, Track } from '@calmcrew/domain';
import { TranslocoPipe } from '@jsverse/transloco';
import stepOrder from '../../../content/next-step-cards.json';
import { BlobStore } from '../../core/db/blob-store';
import { Repositories } from '../../core/db/repositories';
import { Playlists } from '../../core/music/playlists';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { Icon } from '../../shared/icon/icon';
import { Recorder, Recording } from '../../shared/recorder/recorder';
import { SubHeader } from '../../shared/sub-header/sub-header';
import { cardKey, SongTimer } from './song-timer';

/** "Una canción", or about this many seconds of the steady list. */
export type Length = 'one' | 180 | 300;
const LENGTHS: readonly Length[] = ['one', 180, 300];
const ORDER = stepOrder.map((s) => s.id);

interface Choice {
  track: Track;
  kind: PlaylistKind;
}

/** Temporizador de canción, board `TemporizadorCancion`: pick the song and what comes next, then hand over. */
@Component({
  selector: 'calm-song-timer-setup',
  imports: [RouterLink, TranslocoPipe, Icon, Recorder, SubHeader],
  templateUrl: './song-timer-setup.html',
  styleUrls: ['../music/playlist-kind.scss', './song-timer-setup.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SongTimerSetup {
  private readonly timer = inject(SongTimer);
  private readonly prompt = inject(SpokenPrompt);
  private readonly repos = inject(Repositories);
  private readonly blobs = inject(BlobStore);
  private readonly preview = new Audio();
  private previewUrl: string | null = null;

  protected readonly lengths = LENGTHS;
  protected readonly cardKey = cardKey;
  protected readonly length = signal<Length>('one');
  protected readonly picking = signal(false);
  protected readonly recording = signal(false);
  protected readonly starting = signal(false);
  private readonly chosenId = signal<string | null>(null);
  protected readonly cardId = signal(ORDER[0]);

  private readonly lists = (['steady', 'calm', 'energy_out'] as const).map((kind) => ({
    kind,
    tracks: inject(Playlists).liveTracks(signal(kind)),
  }));
  /** Every track in a playlist, steady first; a track in two lists shows once. */
  protected readonly choices = computed<Choice[] | undefined>(() => {
    const seen = new Set<string>();
    const out: Choice[] = [];
    for (const { kind, tracks } of this.lists) {
      const list = tracks();
      if (!list) return undefined;
      for (const track of list) {
        if (seen.has(track.id)) continue;
        seen.add(track.id);
        out.push({ track, kind });
      }
    }
    return out;
  });
  private readonly steady = computed(() =>
    (this.choices() ?? []).filter((c) => c.kind === 'steady').map((c) => c.track),
  );
  protected readonly choice = computed<Choice | null>(() => {
    const all = this.choices() ?? [];
    const length = this.length();
    const track =
      length === 'one'
        ? (all.find((c) => c.track.id === this.chosenId())?.track ?? all[0]?.track)
        : pickClosestDuration(this.steady(), length);
    return all.find((c) => c.track.id === track?.id) ?? null;
  });

  private readonly pictures = this.repos.picture.liveList();
  protected readonly cards = computed(() =>
    (this.pictures() ?? [])
      .filter((p) => p.kind === 'schedule' && ORDER.includes(p.id))
      .sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)),
  );
  protected readonly card = computed(() => this.cards().find((c) => c.id === this.cardId()));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.stopPreview();
      this.prompt.stop();
    });
  }

  protected setLength(length: Length): void {
    this.length.set(length);
    this.picking.set(false);
  }

  /** "Cambiar": choosing a song by hand switches to "Una canción". */
  protected change(): void {
    this.length.set('one');
    this.chosenId.set(this.choice()?.track.id ?? null);
    this.picking.update((open) => !open);
  }

  protected pick(track: Track): void {
    this.chosenId.set(track.id);
    this.picking.set(false);
  }

  protected selectCard(card: Picture): void {
    this.cardId.set(card.id);
    this.recording.set(false);
  }

  /** Plays what the child will hear at the end: the parent's recording, or the spoken prompt. */
  protected async listen(): Promise<void> {
    const card = this.card();
    if (!card) return;
    this.stopPreview();
    const blob = await this.recordingOf(card);
    if (!blob) {
      await this.prompt.speak(cardKey(card, 'now'));
      return;
    }
    this.previewUrl = URL.createObjectURL(blob);
    this.preview.src = this.previewUrl;
    await this.preview.play();
  }

  protected async saveVoice(recording: Recording): Promise<void> {
    const card = this.card();
    if (!card) return;
    const [child] = await this.repos.child.list();
    const clip = await this.repos.voiceClip.put({
      id: newId(),
      childId: child.id,
      purpose: 'label',
      fileKey: await this.blobs.put(recording.blob),
      effect: 'none',
    });
    await this.removeVoiceClip(card);
    await this.repos.picture.put({ ...card, voiceClipId: clip.id });
    this.recording.set(false);
  }

  protected async removeVoice(): Promise<void> {
    const card = this.card();
    if (!card?.voiceClipId) return;
    await this.removeVoiceClip(card);
    await this.repos.picture.put({ ...card, voiceClipId: undefined });
  }

  protected start(): void {
    const track = this.choice()?.track;
    const card = this.card();
    if (!track || !card || this.starting()) return;
    this.starting.set(true);
    this.stopPreview();
    void this.timer.start(track, card);
  }

  protected time(seconds: number): string {
    const s = Math.round(seconds);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  private async recordingOf(card: Picture): Promise<Blob | undefined> {
    if (!card.voiceClipId) return undefined;
    const clip = await this.repos.voiceClip.get(card.voiceClipId);
    return clip && !clip.deletedAt ? this.blobs.get(clip.fileKey) : undefined;
  }

  private async removeVoiceClip(card: Picture): Promise<void> {
    if (!card.voiceClipId) return;
    const clip = await this.repos.voiceClip.get(card.voiceClipId);
    if (clip) await this.blobs.delete(clip.fileKey);
    await this.repos.voiceClip.softDelete(card.voiceClipId);
  }

  private stopPreview(): void {
    this.preview.pause();
    if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
    this.previewUrl = null;
  }
}
