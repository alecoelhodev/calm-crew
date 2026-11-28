import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { Energy, pickSlowingSequence, Picture, Track } from '@calmcrew/domain';
import { AudioService } from '../../core/audio/audio-service';
import { Repositories } from '../../core/db/repositories';
import { Playlists } from '../../core/music/playlists';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import presetOrder from '../../../content/preset-pictures.json';

export type SosStep = 'breathe' | 'safety' | 'energy' | 'music';

/** The picker, injectable so tests can check what it is called with. */
export const SEQUENCE_PICKER = new InjectionToken<typeof pickSlowingSequence>('SEQUENCE_PICKER', {
  factory: () => pickSlowingSequence,
});

/** Spoken lines between tracks (es.json `sos.scripts.*`). Drafts until a clinician reviews them. */
export const SCRIPT_KEYS = ['here', 'safe', 'breathe', 'feel', 'wait'] as const;

interface SosData {
  tracks: Track[];
  calmIds: string[];
  pictures: Picture[];
}

/**
 * The SOS flow as a step machine: breathe → safety → energy → music. Each method only moves
 * from its own step, so the safety step can't be bypassed. Provided by the SOS page.
 */
@Injectable()
export class SosFlow {
  private readonly audio = inject(AudioService);
  private readonly prompt = inject(SpokenPrompt);
  private readonly repos = inject(Repositories);
  private readonly playlists = inject(Playlists);
  private readonly pick = inject(SEQUENCE_PICKER);

  readonly step = signal<SosStep>('breathe');
  readonly rehearsal = signal(false);
  readonly startedAt = Date.now();
  /** The tracks in the order they play. */
  readonly sequence = signal<Track[]>([]);
  /** Ids of the calm-down part, which repeats until the parent ends SOS. */
  private readonly calmIds = signal<string[]>([]);
  readonly choices = signal<Picture[]>([]);
  readonly script = signal<(typeof SCRIPT_KEYS)[number]>(SCRIPT_KEYS[0]);
  readonly started = signal(false);
  readonly inCalmPart = computed(() => {
    const current = this.audio.current();
    return !!current && this.calmIds().includes(current.id);
  });

  private loaded: SosData | null = null;
  /** Loaded while the parent is on the breathing and safety steps, so the energy tap plays at once. */
  private readonly data = this.load();
  private scriptIndex = 0;

  constructor() {
    // A song from Música may still be playing; SOS music starts only on the energy tap.
    this.end();
  }

  /** The Saltar tap: also unlocks speech for the lines between tracks. */
  skipBreathing(): void {
    this.prompt.prime();
    this.finishBreathing();
  }

  finishBreathing(): void {
    if (this.step() === 'breathe') this.step.set('safety');
  }

  confirmSafe(): void {
    this.prompt.prime();
    if (this.step() === 'safety') this.step.set('energy');
  }

  back(): void {
    if (this.step() === 'energy') this.step.set('safety');
    else if (this.step() === 'safety') this.step.set('breathe');
  }

  /** Call from the tap: music must start inside it on iPhone (ADR 0002). */
  chooseEnergy(energy: Energy): void {
    if (this.step() !== 'energy') return;
    this.prompt.prime();
    this.step.set('music');
    if (this.loaded) {
      this.start(this.loaded, energy);
    } else {
      this.audio.prime();
      void this.data.then((data) => this.start(data, energy));
    }
  }

  /** "Ya estamos en calma" or close: stop everything. */
  end(): void {
    this.audio.stop();
    this.prompt.stop();
  }

  private start(data: SosData, energy: Energy): void {
    const ids = this.pick({ tracks: data.tracks, calmTrackIds: data.calmIds, startEnergy: energy });
    const byId = new Map(data.tracks.map((t) => [t.id, t]));
    const calm = new Set(data.calmIds);
    this.sequence.set(ids.flatMap((id) => byId.get(id) ?? []));
    this.calmIds.set(ids.filter((id) => calm.has(id)));
    this.started.set(true);
    if (ids.length) this.play(ids);
  }

  private play(ids: string[]): void {
    void this.audio.playQueue(ids, {
      beforeNext: () => this.interlude(),
      onEnd: () => this.loop(),
    });
  }

  /** After the sequence, only the calm-down part repeats (or the last track if there is none). */
  private loop(): void {
    const again = this.calmIds().length
      ? this.calmIds()
      : this.sequence()
          .slice(-1)
          .map((t) => t.id);
    if (again.length) this.play(again);
  }

  /** A short spoken line between tracks, never over the music; skipped when the screen is off. */
  private async interlude(): Promise<void> {
    this.scriptIndex = (this.scriptIndex + 1) % SCRIPT_KEYS.length;
    this.script.set(SCRIPT_KEYS[this.scriptIndex]);
    if (document.hidden) return;
    await this.prompt.speakToEnd(`sos.scripts.${this.script()}`);
  }

  private async load(): Promise<SosData> {
    const [tracks, calm, pictures] = await Promise.all([
      this.repos.track.list(),
      this.playlists.get('calm'),
      this.repos.picture.list(),
    ]);
    const order = presetOrder.map((p) => p.id);
    this.choices.set(
      pictures
        .filter((p) => p.kind === 'preset')
        .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)),
    );
    this.loaded = { tracks, calmIds: calm.trackIds, pictures };
    return this.loaded;
  }
}
