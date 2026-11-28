import { Injectable, inject } from '@angular/core';
import { Child, Picture, Playlist, Settings, Track, VoiceClip } from '@calmcrew/domain';
import { CalmDb } from './calmcrew-db';
import { Repository } from './repository';

/** One repository per R1 table. Inject this instead of `CalmDb` in features. */
@Injectable({ providedIn: 'root' })
export class Repositories {
  private readonly db = inject(CalmDb);
  readonly child = new Repository<Child>(this.db.child);
  readonly track = new Repository<Track>(this.db.track);
  readonly playlist = new Repository<Playlist>(this.db.playlist);
  readonly voiceClip = new Repository<VoiceClip>(this.db.voiceClip);
  readonly picture = new Repository<Picture>(this.db.picture);
  readonly settings = new Repository<Settings>(this.db.settings);
}
