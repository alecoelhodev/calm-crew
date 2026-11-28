import { TestBed } from '@angular/core/testing';
import { translocoTesting } from '../../../testing/transloco-testing';
import { SpokenPrompt } from './spoken-prompt';

class FakeUtterance {
  lang = '';
  voice: unknown = null;
  constructor(public text: string) {}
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
    TestBed.configureTestingModule({ imports: [translocoTesting()] });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('plays the recorded prompt when the MP3 exists', async () => {
    const created = stubAudio(() => Promise.resolve());
    const outcome = await TestBed.inject(SpokenPrompt).speak('prompts.welcome');

    expect(outcome).toBe('recording');
    expect(created).toEqual(['/audio/prompts/prompts.welcome.mp3']);
    expect(speak).not.toHaveBeenCalled();
  });

  it('falls back to Spanish text-to-speech when the MP3 is missing', async () => {
    stubAudio(() => Promise.reject(new DOMException('missing', 'NotSupportedError')));
    const outcome = await TestBed.inject(SpokenPrompt).speak('prompts.welcome');

    expect(outcome).toBe('speech');
    const utterance = speak.mock.calls[0][0] as FakeUtterance;
    expect(utterance.text).toBe('¡Hola! Vamos a jugar.');
    expect(utterance.lang).toBe('es-MX');
  });
});
