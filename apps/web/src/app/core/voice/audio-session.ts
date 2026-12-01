type SessionType = 'playback' | 'play-and-record';

/**
 * Safari 16.4+ only. `playback` keeps sound on with the silent switch but blocks the mic, so
 * switch to `play-and-record` before recording and back to `playback` before playing.
 */
export function setAudioSession(type: SessionType): void {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = type;
}
