// jsdom's Blob doesn't survive IndexedDB's structured clone; Node's does, like a real browser's.
import { Blob as NodeBlob } from 'node:buffer';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Picture, Track } from '@calmcrew/domain';
import { AudioService, QueueOptions } from '../../core/audio/audio-service';
import { ChildMode } from '../../core/child-mode/child-mode';
import { BlobStore } from '../../core/db/blob-store';
import { CalmDb } from '../../core/db/calmcrew-db';
import { Repositories } from '../../core/db/repositories';
import { SettingsStore } from '../../core/settings/settings-store';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { SongTimer } from './song-timer';

describe('SongTimer', () => {
  let name: string;
  let queueOptions: QueueOptions | undefined;
  const audio = {
    prime: vi.fn(),
    stop: vi.fn(),
    playClip: vi.fn<(blob: Blob) => Promise<void>>(() => Promise.resolve()),
    playQueue: vi.fn((_ids: string[], options?: QueueOptions) => {
      queueOptions = options;
      return Promise.resolve();
    }),
    position: () => 10,
  };
  const speech = { prime: vi.fn(), stop: vi.fn(), speak: vi.fn(() => Promise.resolve('speech')) };
  const flush = () => new Promise((r) => setTimeout(r, 30));

  const track = { id: 't1', title: 'Paseo', durationSec: 40 } as Track;
  let card: Picture;

  beforeEach(async () => {
    name = `test-${crypto.randomUUID()}`;
    vi.clearAllMocks();
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('wav')));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        { provide: CalmDb, useValue: new CalmDb(name, []) },
        { provide: AudioService, useValue: audio },
        { provide: SpokenPrompt, useValue: speech },
      ],
    });
    await TestBed.inject(CalmDb).open();
    card = (await TestBed.inject(Repositories).picture.get('step-zapatos'))!;
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it('start unlocks audio and speech in the tap, turns on child mode and opens the child timer', async () => {
    const timer = TestBed.inject(SongTimer);
    const started = timer.start(track, card);
    expect(audio.prime).toHaveBeenCalledOnce();
    expect(speech.prime).toHaveBeenCalledOnce();
    await started;
    expect(await TestBed.inject(ChildMode).isActive()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/nino/temporizador');
    expect(audio.playQueue).toHaveBeenCalledWith(['t1'], expect.anything());
    expect(timer.progress()).toBe(0.25);
  });

  it('at song end plays the chime, then says the next step', async () => {
    const timer = TestBed.inject(SongTimer);
    await timer.start(track, card);
    queueOptions?.onEnd?.();
    await flush();
    expect(timer.phase()).toBe('done');
    expect(timer.progress()).toBe(1);
    expect(audio.playClip).toHaveBeenCalledOnce();
    expect(speech.speak).toHaveBeenCalledWith('timer.cards.step-zapatos.now');
  });

  it("plays the parent's recorded label instead of the spoken prompt", async () => {
    const repos = TestBed.inject(Repositories);
    const voice = new NodeBlob(['voice']) as unknown as Blob;
    const fileKey = await TestBed.inject(BlobStore).put(voice);
    await repos.voiceClip.put({
      id: 'v1',
      childId: 'c',
      purpose: 'label',
      fileKey,
      effect: 'none',
    });
    const timer = TestBed.inject(SongTimer);
    await timer.start(track, { ...card, voiceClipId: 'v1' });
    queueOptions?.onEnd?.();
    await flush();
    expect(audio.playClip).toHaveBeenCalledTimes(2);
    expect(audio.playClip.mock.calls[1][0].size).toBe(voice.size);
    expect(speech.speak).not.toHaveBeenCalled();
  });

  it('still says the next step when the chime is missing', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(null, { status: 404 })));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const timer = TestBed.inject(SongTimer);
    await timer.start(track, card);
    queueOptions?.onEnd?.();
    await flush();
    expect(audio.playClip).not.toHaveBeenCalled();
    expect(speech.speak).toHaveBeenCalledWith('timer.cards.step-zapatos.now');
    error.mockRestore();
  });

  it('stops when the parent leaves child mode', async () => {
    const timer = TestBed.inject(SongTimer);
    await timer.start(track, card);
    TestBed.tick();
    await TestBed.inject(SettingsStore).update({ childMode: false });
    TestBed.tick();
    expect(timer.phase()).toBe('idle');
    expect(audio.stop).toHaveBeenCalled();
  });
});
