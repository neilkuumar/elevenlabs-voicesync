/** The speeds the speed button steps through, in order. */
export const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 0.75];

export function nextPlaybackSpeed(current: number): number {
  const index = PLAYBACK_SPEEDS.indexOf(current);
  return PLAYBACK_SPEEDS[(index + 1) % PLAYBACK_SPEEDS.length];
}
