/** Taps needed before `tapTempo` returns a value. */
export const MIN_TAPS = 4;
const MAX_TAPS = 8;
/** A pause longer than this starts a new measurement. */
export const TAP_RESET_MS = 2000;

/** BPM from tap times in ms (oldest first), averaging the last 8 taps; `null` until there are 4. */
export function tapTempo(tapsMs: readonly number[]): number | null {
  const recent = tapsMs.slice(-MAX_TAPS);
  if (recent.length < MIN_TAPS) return null;
  const average = (recent[recent.length - 1] - recent[0]) / (recent.length - 1);
  return average > 0 ? Math.round(60_000 / average) : null;
}
