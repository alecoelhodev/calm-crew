import { inject, Injectable } from '@angular/core';
import { newId, VoiceClip, VoiceEffect } from '@calmcrew/domain';
import { BlobStore } from '../db/blob-store';
import { Repositories } from '../db/repositories';

export const KEEP_PLAY_CLIPS = 20;

/** The child's "Kiko repite" clips: saved on the device, only the latest 20 kept. */
@Injectable({ providedIn: 'root' })
export class PlayClips {
  private readonly repos = inject(Repositories);
  private readonly blobs = inject(BlobStore);

  async save(blob: Blob, effect: VoiceEffect): Promise<VoiceClip> {
    const [child] = await this.repos.child.list();
    const clip = await this.repos.voiceClip.put({
      id: newId(),
      childId: child.id,
      purpose: 'play',
      fileKey: await this.blobs.put(blob),
      effect,
    });
    await this.prune();
    return clip;
  }

  /** The most recent clip and its audio, if any is left. */
  async latest(): Promise<{ clip: VoiceClip; blob: Blob } | null> {
    for (const clip of await this.newestFirst()) {
      const blob = await this.blobs.get(clip.fileKey);
      if (blob) return { clip, blob };
    }
    return null;
  }

  /** Deletes the audio and the record of every `play` clip after the latest 20. */
  async prune(): Promise<void> {
    for (const clip of (await this.newestFirst()).slice(KEEP_PLAY_CLIPS)) {
      await this.blobs.delete(clip.fileKey);
      await this.repos.voiceClip.softDelete(clip.id);
    }
  }

  private async newestFirst(): Promise<VoiceClip[]> {
    return (await this.repos.voiceClip.list())
      .filter((c) => c.purpose === 'play')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  }
}
