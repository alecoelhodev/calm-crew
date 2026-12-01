import { Injectable, signal } from '@angular/core';
import { setAudioSession } from './audio-session';

export const MAX_CLIP_MS = 15_000;

/**
 * Records one short clip from the microphone (R1-11). The microphone is released as soon as
 * the clip stops, so the phone's mic indicator turns off right away. Audio stays on the device.
 */
@Injectable({ providedIn: 'root' })
export class VoiceRecorder {
  readonly recording = signal(false);

  private recorder?: MediaRecorder;
  private stream?: MediaStream;
  private limit?: ReturnType<typeof setTimeout>;
  /** The mic permission prompt is open; a second tap must not open the mic twice. */
  private opening = false;

  /**
   * Opens the mic and starts recording. Resolves once recording has begun, with the clip,
   * which arrives when `stop` is called or after 15 seconds. Throws if the mic is refused.
   */
  async start(): Promise<{ clip: Promise<Blob> }> {
    if (this.recording() || this.opening) throw new Error('Already recording.');
    this.opening = true;
    setAudioSession('play-and-record');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } finally {
      this.opening = false;
    }
    const type = ['audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    const clip = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }));
    });
    this.recorder = recorder;
    recorder.start();
    this.recording.set(true);
    this.limit = setTimeout(() => this.stop(), MAX_CLIP_MS);
    return { clip };
  }

  /** Stops recording and releases the mic. Does nothing when not recording. */
  stop(): void {
    const recorder = this.recorder;
    if (!recorder) return;
    this.recorder = undefined;
    clearTimeout(this.limit);
    if (recorder.state !== 'inactive') recorder.stop();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = undefined;
    this.recording.set(false);
  }
}
