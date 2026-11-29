import { TestBed } from '@angular/core/testing';
import { MAX_CLIP_MS, VoiceRecorder } from './voice-recorder';

class FakeRecorder {
  static isTypeSupported = (type: string) => type === 'audio/webm';
  state: 'inactive' | 'recording' = 'inactive';
  mimeType = 'audio/webm';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start() {
    this.state = 'recording';
  }
  stop() {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['voice']) });
    this.onstop?.();
  }
}

describe('VoiceRecorder', () => {
  const stopTrack = vi.fn();
  const getUserMedia = vi.fn(() => Promise.resolve({ getTracks: () => [{ stop: stopTrack }] }));

  beforeEach(() => {
    stopTrack.mockClear();
    vi.stubGlobal('MediaRecorder', FakeRecorder);
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('stops by itself at 15 seconds and releases the mic', async () => {
    vi.useFakeTimers();
    const recorder = TestBed.inject(VoiceRecorder);
    const { clip } = await recorder.start();
    await vi.advanceTimersByTimeAsync(MAX_CLIP_MS - 1);
    expect(recorder.recording()).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(recorder.recording()).toBe(false);
    expect(stopTrack).toHaveBeenCalled();
    expect((await clip).size).toBe(5);
  });

  it('stop releases the mic right away', async () => {
    const recorder = TestBed.inject(VoiceRecorder);
    const { clip } = await recorder.start();
    recorder.stop();
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(recorder.recording()).toBe(false);
    await expect(clip).resolves.toBeInstanceOf(Blob);
  });

  it('throws when the mic is refused, and stays idle', async () => {
    getUserMedia.mockRejectedValueOnce(new DOMException('no', 'NotAllowedError'));
    const recorder = TestBed.inject(VoiceRecorder);
    await expect(recorder.start()).rejects.toThrow();
    expect(recorder.recording()).toBe(false);
  });
});
