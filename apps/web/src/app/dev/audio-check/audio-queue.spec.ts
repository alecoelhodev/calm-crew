import { AudioQueue, QueueTrack } from './audio-queue';

class FakeAudio extends EventTarget {
  src = '';
  paused = true;
  error = null;
  play = vi.fn(async () => {
    this.paused = false;
  });
  pause = vi.fn(() => {
    this.paused = true;
  });
}

const tracks: QueueTrack[] = [
  { id: 'a', title: 'Uno', url: 'blob:a' },
  { id: 'b', title: 'Dos', url: 'blob:b' },
];

function setup() {
  const audio = new FakeAudio();
  const changes: (string | null)[] = [];
  const queue = new AudioQueue(audio as unknown as HTMLAudioElement, {
    trackChanged: (track) => changes.push(track?.id ?? null),
    log: () => undefined,
  });
  return { audio, queue, changes };
}

describe('AudioQueue', () => {
  it('plays the first track on the single audio element', async () => {
    const { audio, queue } = setup();
    await queue.playAll(tracks);
    expect(audio.src).toBe('blob:a');
    expect(audio.play).toHaveBeenCalledTimes(1);
  });

  it('moves to the next track when one ends, then stops after the last', async () => {
    const { audio, queue, changes } = setup();
    await queue.playAll(tracks);

    audio.dispatchEvent(new Event('ended'));
    await Promise.resolve();
    expect(audio.src).toBe('blob:b');
    expect(queue.current?.id).toBe('b');

    audio.dispatchEvent(new Event('ended'));
    await Promise.resolve();
    expect(queue.current).toBeNull();
    expect(changes).toEqual(['a', 'b', null]);
  });

  it('toggles pause and resume', async () => {
    const { audio, queue } = setup();
    await queue.playAll(tracks);
    await queue.toggle();
    expect(audio.pause).toHaveBeenCalled();
    await queue.toggle();
    expect(audio.play).toHaveBeenCalledTimes(2);
  });
});
