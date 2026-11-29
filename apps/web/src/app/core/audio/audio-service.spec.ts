import { TestBed } from '@angular/core/testing';
import { Track } from '@calmcrew/domain';
import { CalmDb } from '../db/calmcrew-db';
import { Repositories } from '../db/repositories';
import { AudioService } from './audio-service';

class FakeAudio extends EventTarget {
  static last: FakeAudio;
  src = '';
  volume = 1;
  currentTime = 0;
  play = vi.fn(() => {
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });
  pause = vi.fn();
  removeAttribute = vi.fn();
  constructor() {
    super();
    FakeAudio.last = this;
  }
  end() {
    this.dispatchEvent(new Event('ended'));
  }
}

const track = (
  id: string,
  title: string,
): Omit<Track, 'createdAt' | 'updatedAt' | 'deletedAt'> => ({
  id,
  title,
  bpm: 90,
  energy: 3,
  source: 'library',
  fileKey: `audio/library/${id}.wav`,
  durationSec: 20,
});

describe('AudioService', () => {
  let name: string;
  const flush = () => new Promise((r) => setTimeout(r, 20));

  beforeEach(async () => {
    name = `test-${crypto.randomUUID()}`;
    vi.stubGlobal('Audio', FakeAudio);
    vi.stubGlobal('fetch', (url: string) =>
      Promise.resolve(
        new Response(url.endsWith('missing.wav') ? null : 'wav', {
          status: url.endsWith('missing.wav') ? 404 : 200,
        }),
      ),
    );
    let n = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:track-${++n}`);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
    const repos = TestBed.inject(Repositories);
    await repos.track.put(track('a', 'Uno'));
    await repos.track.put(track('b', 'Dos'));
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it('moves to the next track on ended and calls onEnd after the last one', async () => {
    const service = TestBed.inject(AudioService);
    const onEnd = vi.fn();
    await service.playQueue(['a', 'b'], { onEnd });
    expect(FakeAudio.last.src).toBe('blob:track-2');
    expect(service.current()?.title).toBe('Uno');

    FakeAudio.last.end();
    await flush();
    expect(service.current()?.title).toBe('Dos');
    expect(onEnd).not.toHaveBeenCalled();

    FakeAudio.last.end();
    await flush();
    expect(onEnd).toHaveBeenCalledOnce();
    expect(service.current()).toBeNull();
  });

  it('skips tracks that no longer exist', async () => {
    const service = TestBed.inject(AudioService);
    await service.playQueue(['gone', 'b']);
    expect(service.current()?.title).toBe('Dos');
  });

  it('does not call onEnd when stopped', async () => {
    const service = TestBed.inject(AudioService);
    const onEnd = vi.fn();
    await service.playQueue(['a'], { onEnd });
    service.stop();
    expect(onEnd).not.toHaveBeenCalled();
    expect(service.current()).toBeNull();
  });

  it('ignores an older queue that finishes loading after a newer one started', async () => {
    const service = TestBed.inject(AudioService);
    const older = service.playQueue(['a']);
    await service.playQueue(['b']);
    await older;
    expect(service.current()?.title).toBe('Dos');
  });

  it('plays library files from a blob URL and revokes it when moving on', async () => {
    const service = TestBed.inject(AudioService);
    await service.playQueue(['a', 'b']);
    expect(FakeAudio.last.src).toBe('blob:track-2');

    FakeAudio.last.end();
    await flush();
    expect(FakeAudio.last.src).toBe('blob:track-3');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:track-2');
  });

  it('skips a library file the server no longer has', async () => {
    const repos = TestBed.inject(Repositories);
    await repos.track.put({ ...track('m', 'Falta'), fileKey: 'audio/library/missing.wav' });
    const service = TestBed.inject(AudioService);
    await service.playQueue(['m', 'b']);
    expect(service.current()?.title).toBe('Dos');
  });

  it('starts playing inside the tap, before loading the track, so iOS allows it', () => {
    const service = TestBed.inject(AudioService);
    const playing = service.playQueue(['a']);
    expect(FakeAudio.last.play).toHaveBeenCalledOnce();
    expect(FakeAudio.last.src).toBe('blob:track-1');
    return playing;
  });

  it('awaits beforeNext between tracks, but not before the first or after the last', async () => {
    const service = TestBed.inject(AudioService);
    const order: string[] = [];
    let release!: () => void;
    const beforeNext = vi.fn(() => {
      order.push('interlude');
      return new Promise<void>((r) => (release = r));
    });
    await service.playQueue(['a', 'b'], { beforeNext, onEnd: () => order.push('end') });
    expect(beforeNext).not.toHaveBeenCalled();

    FakeAudio.last.end();
    await flush();
    expect(service.current()?.title).toBe('Uno');
    release();
    await flush();
    expect(service.current()?.title).toBe('Dos');

    FakeAudio.last.end();
    await flush();
    expect(order).toEqual(['interlude', 'end']);
  });

  it('does not start the next track if stopped during the interlude', async () => {
    const service = TestBed.inject(AudioService);
    let release!: () => void;
    await service.playQueue(['a', 'b'], {
      beforeNext: () => new Promise<void>((r) => (release = r)),
    });
    FakeAudio.last.end();
    await flush();
    service.stop();
    release();
    await flush();
    expect(service.current()).toBeNull();
  });

  it('playClip stops the queue and resolves when the clip pauses at its end', async () => {
    const service = TestBed.inject(AudioService);
    const onEnd = vi.fn();
    await service.playQueue(['a'], { onEnd });
    let done = false;
    const clip = service.playClip(new Blob(['chime'])).then(() => (done = true));
    await flush();
    expect(service.current()).toBeNull();
    expect(done).toBe(false);
    FakeAudio.last.dispatchEvent(new Event('pause'));
    await clip;
    expect(done).toBe(true);
    expect(onEnd).not.toHaveBeenCalled();
  });
});
