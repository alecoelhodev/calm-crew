import { inject, Injectable } from '@angular/core';
import { VoiceEffect } from '@calmcrew/domain';
import { ChildMode } from '../child-mode/child-mode';

export const PLAYBACK_RATE: Record<VoiceEffect, number> = {
  tiny: 1.6,
  giant: 0.7,
  robot: 1,
  none: 1,
};
/** Ring-modulation carrier for the robot voice. */
export const ROBOT_HZ = 50;

/** Plays a clip in a funny voice with the Web Audio API, all on the device (R1-11). */
@Injectable({ providedIn: 'root' })
export class VoiceEffects {
  private readonly childMode = inject(ChildMode);
  private context?: AudioContext;
  private current?: AudioBufferSourceNode;

  /**
   * Call straight from a tap: iOS only lets an AudioContext start inside one. It also asks
   * iOS to play through the silent switch, which mutes Web Audio otherwise.
   */
  unlock(): void {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    this.context ??= new AudioContext();
    void this.context.resume();
  }

  /** Plays the clip with the effect; resolves when it ends or is stopped. */
  async play(blob: Blob, effect: VoiceEffect): Promise<void> {
    this.stop();
    this.unlock();
    const context = this.context!;
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = PLAYBACK_RATE[effect];

    const volume = context.createGain();
    // Web Audio gain works on iOS, unlike a media element's volume.
    volume.gain.value = this.childMode.volume();
    volume.connect(context.destination);

    let carrier: OscillatorNode | undefined;
    if (effect === 'robot') {
      // Ring modulation: the signal times a 50 Hz sine, through a gain whose gain is the sine.
      const ring = context.createGain();
      ring.gain.value = 0;
      carrier = context.createOscillator();
      carrier.frequency.value = ROBOT_HZ;
      carrier.connect(ring.gain);
      source.connect(ring).connect(volume);
      carrier.start();
    } else {
      source.connect(volume);
    }

    this.current = source;
    await new Promise<void>((resolve) => {
      source.onended = () => {
        carrier?.stop();
        volume.disconnect();
        if (this.current === source) this.current = undefined;
        resolve();
      };
      source.start();
    });
  }

  stop(): void {
    this.current?.stop();
    this.current = undefined;
  }
}
