import { TestBed } from '@angular/core/testing';
import { Track } from '@calmcrew/domain';
import { AudioService } from '../../core/audio/audio-service';
import { CalmDb } from '../../core/db/calmcrew-db';
import { Repositories } from '../../core/db/repositories';
import { Playlists } from '../../core/music/playlists';
import { SpokenPrompt } from '../../core/speech/spoken-prompt';
import { SEQUENCE_PICKER, SosFlow } from './sos-flow';

describe('SosFlow', () => {
  let name: string;
  const picker = vi.fn(() => ['fast', 'calm']);
  const audio = {
    playQueue: vi.fn<(ids: string[], options?: unknown) => Promise<void>>(() => Promise.resolve()),
    prime: vi.fn(),
    stop: vi.fn(),
    current: () => null,
  };

  const speech = { speakToEnd: () => Promise.resolve(), stop: vi.fn(), prime: vi.fn() };

  const track = (
    id: string,
    bpm: number,
  ): Omit<Track, 'createdAt' | 'updatedAt' | 'deletedAt'> => ({
    id,
    title: id,
    bpm,
    energy: 3,
    source: 'library',
    fileKey: `audio/library/${id}.wav`,
    durationSec: 20,
  });

  async function setup(): Promise<SosFlow> {
    const repos = TestBed.inject(Repositories);
    await repos.track.put(track('fast', 120));
    await repos.track.put(track('calm', 60));
    await TestBed.inject(Playlists).add('calm', 'calm');
    const flow = TestBed.inject(SosFlow);
    await new Promise((r) => setTimeout(r, 30));
    return flow;
  }

  beforeEach(() => {
    name = `test-${crypto.randomUUID()}`;
    picker.mockClear();
    audio.playQueue.mockClear();
    audio.stop.mockClear();
    speech.prime.mockClear();
    TestBed.configureTestingModule({
      providers: [
        SosFlow,
        { provide: CalmDb, useValue: new CalmDb(name, []) },
        { provide: SEQUENCE_PICKER, useValue: picker },
        { provide: AudioService, useValue: audio },
        { provide: SpokenPrompt, useValue: speech },
      ],
    });
  });

  afterEach(async () => {
    TestBed.inject(CalmDb).close();
    await CalmDb.delete(name);
  });

  it('Saltar goes to the safety step', async () => {
    const flow = await setup();
    expect(flow.step()).toBe('breathe');
    flow.finishBreathing();
    expect(flow.step()).toBe('safety');
  });

  it('cannot reach energy or music without confirming safety', async () => {
    const flow = await setup();
    flow.confirmSafe();
    expect(flow.step()).toBe('breathe');
    flow.chooseEnergy(5);
    expect(flow.step()).toBe('breathe');
    flow.finishBreathing();
    flow.chooseEnergy(5);
    expect(flow.step()).toBe('safety');
    expect(audio.playQueue).not.toHaveBeenCalled();
  });

  it('the energy tap calls the picker with that energy and starts the music in the same tap', async () => {
    const flow = await setup();
    flow.finishBreathing();
    flow.confirmSafe();
    flow.chooseEnergy(4);

    expect(picker).toHaveBeenCalledWith(
      expect.objectContaining({ startEnergy: 4, calmTrackIds: ['calm'] }),
    );
    expect(audio.playQueue).toHaveBeenCalledWith(['fast', 'calm'], expect.anything());
    expect(flow.step()).toBe('music');
    expect(flow.sequence().map((t) => t.id)).toEqual(['fast', 'calm']);
  });

  it('repeats only the calm-down part when the sequence ends', async () => {
    const flow = await setup();
    flow.finishBreathing();
    flow.confirmSafe();
    flow.chooseEnergy(5);
    const options = audio.playQueue.mock.calls[0][1] as { onEnd: () => void };
    options.onEnd();
    expect(audio.playQueue).toHaveBeenLastCalledWith(['calm'], expect.anything());
  });

  it('loads the four preset picture choices in order', async () => {
    const flow = await setup();
    expect(flow.choices().map((p) => p.id)).toEqual([
      'preset-agua',
      'preset-abrazo',
      'preset-rincon',
      'preset-colorear',
    ]);
  });

  it('stops music that was already playing when SOS opens', async () => {
    await setup();
    expect(audio.stop).toHaveBeenCalled();
    expect(audio.playQueue).not.toHaveBeenCalled();
  });

  it('unlocks speech on the taps, so lines between tracks are heard on iPhone', async () => {
    const flow = await setup();
    flow.skipBreathing();
    expect(speech.prime).toHaveBeenCalled();
    expect(flow.step()).toBe('safety');
  });
});
