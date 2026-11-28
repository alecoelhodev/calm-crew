import { computed, inject, Injectable, Signal } from '@angular/core';
import { Playlist, PlaylistKind, Track } from '@calmcrew/domain';
import { Repositories } from '../db/repositories';

/** The child's three playlists. One child in the MVP, so each kind has exactly one playlist. */
@Injectable({ providedIn: 'root' })
export class Playlists {
  private readonly repos = inject(Repositories);

  /** Live tracks of one playlist, in order; call in an injection context. */
  liveTracks(kind: Signal<PlaylistKind>): Signal<Track[] | undefined> {
    const playlists = this.repos.playlist.liveList();
    const tracks = this.repos.track.liveList();
    return computed(() => {
      const playlist = playlists()?.find((p) => p.kind === kind());
      const all = tracks();
      if (!playlist || !all) return undefined;
      const byId = new Map(all.map((t) => [t.id, t]));
      return playlist.trackIds.flatMap((id) => byId.get(id) ?? []);
    });
  }

  async add(kind: PlaylistKind, trackId: string): Promise<void> {
    await this.change(kind, (ids) => (ids.includes(trackId) ? ids : [...ids, trackId]));
  }

  async remove(kind: PlaylistKind, trackId: string): Promise<void> {
    await this.change(kind, (ids) => ids.filter((id) => id !== trackId));
  }

  /** Moves the track at `from` to `to` (indexes in the playlist). */
  async move(kind: PlaylistKind, from: number, to: number): Promise<void> {
    await this.change(kind, (ids) => {
      const next = [...ids];
      const [moved] = next.splice(from, 1);
      next.splice(Math.max(0, Math.min(to, next.length)), 0, moved);
      return next;
    });
  }

  async get(kind: PlaylistKind): Promise<Playlist> {
    const playlist = (await this.repos.playlist.list()).find((p) => p.kind === kind);
    if (!playlist) throw new Error(`No ${kind} playlist on this device.`);
    return playlist;
  }

  private async change(kind: PlaylistKind, update: (ids: string[]) => string[]): Promise<void> {
    const playlist = await this.get(kind);
    await this.repos.playlist.put({ ...playlist, trackIds: update(playlist.trackIds) });
  }
}
