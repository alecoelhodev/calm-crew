import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Track } from '@calmcrew/domain';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { map } from 'rxjs';
import { AudioService } from '../../core/audio/audio-service';
import { Playlists } from '../../core/music/playlists';
import { EnergyDots } from '../../shared/energy-dots/energy-dots';
import { Icon } from '../../shared/icon/icon';
import { SubHeader } from '../../shared/sub-header/sub-header';
import { KIND_ORDER, kindFromParam, LIST_PARAM } from './playlist-kind';

/** Música, canvas board `Musica`: the three playlists, play, reorder, remove, add. */
@Component({
  selector: 'calm-music',
  imports: [
    RouterLink,
    TranslocoPipe,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    EnergyDots,
    Icon,
    SubHeader,
  ],
  templateUrl: './music.html',
  styleUrls: ['./playlist-kind.scss', './music.scss'],
  host: { '[class]': 'kind()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Music {
  private readonly playlists = inject(Playlists);
  private readonly router = inject(Router);
  protected readonly audio = inject(AudioService);
  protected readonly kinds = KIND_ORDER;
  protected readonly param = LIST_PARAM;

  protected readonly kind = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((q) => kindFromParam(q.get('lista')))),
    { requireSync: true },
  );
  protected readonly tracks = this.playlists.liveTracks(this.kind);
  protected readonly count = computed(() => this.tracks()?.length ?? 0);

  protected select(kind: (typeof KIND_ORDER)[number]): void {
    void this.router.navigate([], { queryParams: { lista: LIST_PARAM[kind] }, replaceUrl: true });
  }

  protected isCurrent(track: Track): boolean {
    return this.audio.current()?.id === track.id;
  }

  /** Plays from this track to the end of the list; on the current track, pauses or resumes. */
  protected toggle(index: number): void {
    const tracks = this.tracks() ?? [];
    if (this.isCurrent(tracks[index])) {
      if (this.audio.playing()) this.audio.pause();
      else void this.audio.resume();
      return;
    }
    void this.audio.playQueue(tracks.slice(index).map((t) => t.id));
  }

  protected drop(event: CdkDragDrop<Track[]>): void {
    if (event.previousIndex !== event.currentIndex)
      void this.playlists.move(this.kind(), event.previousIndex, event.currentIndex);
  }

  protected move(from: number, to: number): void {
    void this.playlists.move(this.kind(), from, to);
  }

  protected remove(track: Track): void {
    if (this.isCurrent(track)) this.audio.stop();
    void this.playlists.remove(this.kind(), track.id);
  }

  protected time(seconds: number): string {
    const s = Math.floor(seconds);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
}
