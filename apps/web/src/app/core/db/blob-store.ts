import { DestroyRef, inject, Injectable } from '@angular/core';
import { newId } from '@calmcrew/domain';
import { CalmDb } from './calmcrew-db';

/** Audio, image and drawing files, kept apart from the records that point at them by `fileKey`. */
@Injectable({ providedIn: 'root' })
export class BlobStore {
  private readonly db = inject(CalmDb);

  async put(blob: Blob): Promise<string> {
    const id = newId();
    await this.db.blobs.add({ id, blob });
    return id;
  }

  async get(fileKey: string): Promise<Blob | undefined> {
    return (await this.db.blobs.get(fileKey))?.blob;
  }

  delete(fileKey: string): Promise<void> {
    return this.db.blobs.delete(fileKey);
  }

  /** An object URL for the file, revoked when `destroyRef` (the caller's component) is destroyed. */
  async objectUrl(fileKey: string, destroyRef: DestroyRef): Promise<string | undefined> {
    const blob = await this.get(fileKey);
    if (!blob) return undefined;
    const url = URL.createObjectURL(blob);
    destroyRef.onDestroy(() => URL.revokeObjectURL(url));
    return url;
  }
}
