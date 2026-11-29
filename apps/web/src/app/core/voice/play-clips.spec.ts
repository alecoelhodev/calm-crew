// jsdom's Blob doesn't survive IndexedDB's structured clone; Node's does, like a real browser's.
import { Blob as NodeBlob } from 'node:buffer';
import { TestBed } from '@angular/core/testing';
import { BlobStore } from '../db/blob-store';
import { CalmDb } from '../db/calmcrew-db';
import { Repositories } from '../db/repositories';
import { KEEP_PLAY_CLIPS, PlayClips } from './play-clips';

describe('PlayClips', () => {
  let name: string;

  beforeEach(() => {
    name = `test-${crypto.randomUUID()}`;
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
  });

  afterEach(async () => {
    vi.useRealTimers();
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it('keeps only the latest 20 play clips and deletes the older audio', async () => {
    const clips = TestBed.inject(PlayClips);
    const repos = TestBed.inject(Repositories);
    const label = await repos.voiceClip.put({
      id: 'label',
      childId: 'c',
      purpose: 'label',
      fileKey: 'label-file',
      effect: 'none',
    });
    vi.useFakeTimers({ toFake: ['Date'] });
    const saved = [];
    for (let i = 0; i < KEEP_PLAY_CLIPS + 2; i++) {
      vi.setSystemTime(Date.UTC(2026, 10, 28, 12, 0, i));
      saved.push(await clips.save(new NodeBlob([`clip ${i}`]) as unknown as Blob, 'robot'));
    }
    const live = (await repos.voiceClip.list()).filter((c) => c.purpose === 'play');
    expect(live.length).toBe(KEEP_PLAY_CLIPS);
    expect(live.map((c) => c.id)).not.toContain(saved[0].id);
    expect(live.map((c) => c.id)).not.toContain(saved[1].id);
    const blobs = TestBed.inject(BlobStore);
    expect(await blobs.get(saved[0].fileKey)).toBeUndefined();
    expect(await blobs.get(saved[2].fileKey)).toBeDefined();
    expect(await repos.voiceClip.get(label.id)).toMatchObject({ deletedAt: null });

    const latest = await clips.latest();
    expect(latest?.clip.id).toBe(saved[KEEP_PLAY_CLIPS + 1].id);
  });
});
