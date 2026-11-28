import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Icon } from '../icon/icon';

export interface Recording {
  blob: Blob;
  seconds: number;
}

const MAX_SECONDS = 5 * 60;
const BARS = 10;

/** Records the parent's voice (board `MusicaGrabar`). Audio stays on the device. */
@Component({
  selector: 'calm-recorder',
  imports: [TranslocoPipe, Icon],
  templateUrl: './recorder.html',
  styleUrl: './recorder.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recorder {
  /** i18n key of the line above the microphone. */
  readonly intro = input('addTrack.recordIntro');
  readonly recorded = output<Recording>();

  protected readonly state = signal<'idle' | 'recording' | 'done' | 'denied'>('idle');
  protected readonly seconds = signal(0);
  protected readonly levels = signal<number[]>(Array(BARS).fill(0));
  protected readonly clock = computed(() => {
    const s = this.seconds();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  private recorder?: MediaRecorder;
  private stream?: MediaStream;
  private context?: AudioContext;
  private timer?: ReturnType<typeof setInterval>;
  private frame = 0;
  private result?: Recording;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.release());
  }

  protected async start(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.state.set('denied');
      return;
    }
    const type = ['audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
    const chunks: Blob[] = [];
    this.recorder = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined);
    this.recorder.ondataavailable = (e) => chunks.push(e.data);
    this.recorder.onstop = () => {
      this.result = {
        blob: new Blob(chunks, { type: this.recorder?.mimeType }),
        seconds: this.seconds(),
      };
      this.release();
      this.state.set('done');
    };
    this.recorder.start();
    this.seconds.set(0);
    this.state.set('recording');
    this.timer = setInterval(() => {
      this.seconds.update((s) => s + 1);
      if (this.seconds() >= MAX_SECONDS) this.stop();
    }, 1000);
    this.meter(this.stream);
  }

  protected stop(): void {
    if (this.recorder?.state === 'recording') this.recorder.stop();
  }

  protected again(): void {
    this.result = undefined;
    this.seconds.set(0);
    this.state.set('idle');
  }

  protected continue(): void {
    if (this.result) this.recorded.emit(this.result);
  }

  /** Bar heights from the microphone level, updated each frame. */
  private meter(stream: MediaStream): void {
    this.context = new AudioContext();
    const analyser = this.context.createAnalyser();
    analyser.fftSize = 64;
    this.context.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      analyser.getByteFrequencyData(data);
      this.levels.set(Array.from({ length: BARS }, (_, i) => data[i + 2] / 255));
      this.frame = requestAnimationFrame(draw);
    };
    draw();
  }

  private release(): void {
    clearInterval(this.timer);
    cancelAnimationFrame(this.frame);
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.context?.close();
    this.context = undefined;
    this.levels.set(Array(BARS).fill(0));
  }
}
