import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { PlaylistKind } from '@calmcrew/domain';
import { TranslocoPipe } from '@jsverse/transloco';
import { AudioService } from '../../../core/audio/audio-service';
import { Repositories } from '../../../core/db/repositories';
import { Playlists } from '../../../core/music/playlists';
import { EnergyDots } from '../../../shared/energy-dots/energy-dots';
import { Icon } from '../../../shared/icon/icon';

/** CalmCrew's own tracks, added to the list with one tap (board `MusicaBiblioteca`). */
@Component({
  selector: 'calm-library-picker',
  imports: [TranslocoPipe, EnergyDots, Icon],
  template: `
    <p class="intro">
      {{ 'addTrack.libraryIntro' | transloco: { list: ('music.kind.' + kind() | transloco) } }}
    </p>
    <ul>
      @for (track of library(); track track.id) {
        <li>
          <button
            type="button"
            class="play"
            [attr.aria-label]="'addTrack.listen' | transloco: { title: track.title }"
            (click)="audio.playQueue([track.id])"
          >
            <calm-icon name="play" />
          </button>
          <span class="text">
            <b>{{ track.title }}</b>
            <span class="meta">
              {{ 'music.bpm' | transloco: { bpm: track.bpm } }}
              <calm-energy-dots [energy]="track.energy" />
            </span>
          </span>
          @if (inList().has(track.id)) {
            <span class="added" role="img" [attr.aria-label]="'addTrack.inList' | transloco">
              <calm-icon name="check" />
            </span>
          } @else {
            <button
              type="button"
              class="add"
              [attr.aria-label]="'addTrack.addTitle' | transloco: { title: track.title }"
              (click)="playlists.add(kind(), track.id)"
            >
              <calm-icon name="plus" />
            </button>
          }
        </li>
      } @empty {
        <li class="none">{{ 'addTrack.libraryEmpty' | transloco }}</li>
      }
    </ul>
  `,
  styleUrl: './library-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryPicker {
  readonly kind = input.required<PlaylistKind>();
  protected readonly audio = inject(AudioService);
  protected readonly playlists = inject(Playlists);
  private readonly tracks = inject(Repositories).track.liveList();
  private readonly listTracks = this.playlists.liveTracks(this.kind);
  protected readonly library = computed(() =>
    (this.tracks() ?? []).filter((t) => t.source === 'library').sort((a, b) => b.bpm - a.bpm),
  );
  protected readonly inList = computed(() => new Set((this.listTracks() ?? []).map((t) => t.id)));
}
