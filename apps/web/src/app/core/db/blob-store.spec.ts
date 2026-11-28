import { DestroyRef } from '@angular/core';
// jsdom's Blob doesn't survive IndexedDB's structured clone; Node's does, like a real browser's.
import { Blob as NodeBlob } from 'node:buffer';
import { TestBed } from '@angular/core/testing';
import { BlobStore } from './blob-store';
import { CalmDb } from './calmcrew-db';

describe('BlobStore', () => {
  let name: string;
  let store: BlobStore;

  beforeEach(() => {
    name = `test-${crypto.randomUUID()}`;
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
    store = TestBed.inject(BlobStore);
  });

  afterEach(async () => {
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
    vi.unstubAllGlobals();
  });

  it('stores, reads and deletes a file by key', async () => {
    const key = await store.put(new NodeBlob(['hola'], { type: 'audio/mp4' }));
    const read = await store.get(key);

    expect(read?.type).toBe('audio/mp4');
    expect(await read?.text()).toBe('hola');
    await store.delete(key);
    expect(await store.get(key)).toBeUndefined();
  });

  it('revokes the object URL when the owner is destroyed', async () => {
    const revoke = vi.fn();
    vi.stubGlobal('URL', { ...URL, createObjectURL: () => 'blob:kiko', revokeObjectURL: revoke });
    const callbacks: (() => void)[] = [];
    const destroyRef = {
      onDestroy: (fn: () => void) => callbacks.push(fn),
    } as unknown as DestroyRef;

    const key = await store.put(new Blob(['x']));
    expect(await store.objectUrl(key, destroyRef)).toBe('blob:kiko');
    expect(revoke).not.toHaveBeenCalled();
    callbacks.forEach((fn) => fn());
    expect(revoke).toHaveBeenCalledWith('blob:kiko');
  });

  it('returns undefined for an unknown key', async () => {
    expect(await store.objectUrl('nope', {} as DestroyRef)).toBeUndefined();
  });
});
