import { TestBed } from '@angular/core/testing';
import { translocoTesting } from '../../../testing/transloco-testing';
import { RECORDED_PROMPTS, SpokenPrompt } from './spoken-prompt';

class FakeUtterance {
  static last: FakeUtterance;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  volume = 1;
  lang = '';
  voice: unknown = null;
  constructor(public text: string) {
    FakeUtterance.last = this;
  }
}

function stubAudio(play: () => Promise<void>) {
  const created: string[] = [];
  vi.stubGlobal(
    'Audio',
    class {
      constructor(public src: string) {
        created.push(src);
      }
      play = play;
      pause = vi.fn();
    },
  );
  return created;
}

describe('SpokenPrompt', () => {
  const speak = vi.fn();

  beforeEach(() => {
    speak.mockReset();
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel: vi.fn(),
      getVoices: () => [{ lang: 'en-US' }, { lang: 'es-MX', name: 'Paulina' }],
    });
    TestBed.configureTestingModule({
      imports: [translocoTesting()],
      providers: [{ provide: RECORDED_PROMPTS, useValue: ['prompts.welcome'] }],
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('plays the recorded prompt when it is listed', async () => {
    const created = stubAudio(() => Promise.resolve());
    const outcome = await TestBed.inject(SpokenPrompt).speak('prompts.welcome');

    expect(outcome).toBe('recording');
    expect(created).toEqual(['/audio/prompts/prompts.welcome.mp3']);
    expect(speak).not.toHaveBeenCalled();
  });

  it('speaks an unrecorded prompt in the same tick, without trying a file', async () => {
    const created = stubAudio(() => Promise.resolve());
    void TestBed.inject(SpokenPrompt).speak('kiko.hola');
    expect(speak).toHaveBeenCalledOnce();
    expect(created).toEqual([]);
  });

  it('falls back to Spanish text-to-speech when a listed MP3 fails', async () => {
    stubAudio(() => Promise.reject(new DOMException('missing', 'NotSupportedError')));
    const outcome = await TestBed.inject(SpokenPrompt).speak('prompts.welcome');

    expect(outcome).toBe('speech');
    const utterance = speak.mock.calls[0][0] as FakeUtterance;
    expect(utterance.text).toBe('¡Hola! Vamos a jugar.');
    expect(utterance.lang).toBe('es-MX');
  });

  it('speakToEnd resolves when the speech finishes', async () => {
    stubAudio(() => Promise.reject(new Error('no file')));
    const prompt = TestBed.inject(SpokenPrompt);
    let done = false;
    const spoken = prompt.speakToEnd('kiko.hola').then(() => (done = true));
    await new Promise((r) => setTimeout(r, 0));
    expect(done).toBe(false);
    FakeUtterance.last.onend?.();
    await spoken;
    expect(done).toBe(true);
  });

  it('speakToEnd gives up after maxMs so nothing waits forever', async () => {
    stubAudio(() => Promise.reject(new Error('no file')));
    vi.useFakeTimers();
    const spoken = TestBed.inject(SpokenPrompt).speakToEnd('prompts.welcome', 500);
    await vi.advanceTimersByTimeAsync(500);
    await expect(spoken).resolves.toBeUndefined();
    vi.useRealTimers();
  });

  it('prime speaks one silent utterance, once', () => {
    const prompt = TestBed.inject(SpokenPrompt);
    prompt.prime();
    prompt.prime();
    expect(speak).toHaveBeenCalledOnce();
    expect(FakeUtterance.last.volume).toBe(0);
  });
});
