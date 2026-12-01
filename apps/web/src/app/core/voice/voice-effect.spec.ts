import { TestBed } from '@angular/core/testing';
import { CalmDb } from '../db/calmcrew-db';
import { PLAYBACK_RATE, ROBOT_HZ, VoiceEffects } from './voice-effect';

/** A tiny Web Audio stand-in that records how the graph was wired. */
function fakeContext() {
  const log: string[] = [];
  const param = (name: string) => ({
    set value(v: number) {
      log.push(`${name}=${v}`);
    },
  });
  const node = (name: string) => ({
    name,
    connect(target: { name?: string }) {
      log.push(`${name}->${target.name ?? 'param'}`);
      return target;
    },
    disconnect: vi.fn(),
  });
  let source: { onended: (() => void) | null; [key: string]: unknown } | undefined;
  class Context {
    destination = { name: 'out' };
    resume = () => Promise.resolve();
    decodeAudioData = () => Promise.resolve({});
    createBufferSource() {
      source = {
        ...node('source'),
        buffer: null,
        playbackRate: param('rate'),
        onended: null,
        start: () => queueMicrotask(() => source?.onended?.()),
        stop: () => source?.onended?.(),
      };
      return source;
    }
    createGain() {
      const n = node('gain');
      return { ...n, gain: { ...param('gain'), name: 'gainParam' } };
    }
    createOscillator() {
      return { ...node('osc'), frequency: param('hz'), start: vi.fn(), stop: vi.fn() };
    }
  }
  return { Context, log };
}

describe('VoiceEffects', () => {
  let name: string;
  beforeEach(() => {
    name = `test-${crypto.randomUUID()}`;
    TestBed.configureTestingModule({
      providers: [{ provide: CalmDb, useValue: new CalmDb(name, []) }],
    });
  });
  afterEach(async () => {
    vi.unstubAllGlobals();
    await CalmDb.delete(name);
  });

  it.each([
    ['tiny', 1.6],
    ['giant', 0.7],
    ['none', 1],
  ] as const)('%s plays at rate %s, straight to the output', async (effect, rate) => {
    const { Context, log } = fakeContext();
    vi.stubGlobal('AudioContext', Context);
    await TestBed.inject(VoiceEffects).play(new Blob(['x']), effect);
    expect(PLAYBACK_RATE[effect]).toBe(rate);
    expect(log).toContain(`rate=${rate}`);
    expect(log).toContain('source->gain');
    expect(log).not.toContain('osc->param');
  });

  it('robot ring-modulates the voice with a 50 Hz oscillator', async () => {
    const { Context, log } = fakeContext();
    vi.stubGlobal('AudioContext', Context);
    await TestBed.inject(VoiceEffects).play(new Blob(['x']), 'robot');
    expect(log).toContain(`hz=${ROBOT_HZ}`);
    expect(log).toContain('osc->gainParam');
  });
});
