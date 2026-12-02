/** Decodes the base64 audio the API returns into raw bytes. */
export function base64ToBytes(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

/**
 * Measures how loud the audio is across `barCount` equal slices,
 * returning values from 0 to 1 for drawing a waveform.
 */
export async function getPeaks(
  audio: Uint8Array,
  barCount: number,
): Promise<number[]> {
  const context = new AudioContext();

  try {
    // decodeAudioData takes ownership of the buffer it's given, so pass a copy.
    const buffer = await context.decodeAudioData(new Uint8Array(audio).buffer);
    const samples = buffer.getChannelData(0);
    const samplesPerBar = Math.floor(samples.length / barCount);
    const peaks: number[] = [];

    for (let bar = 0; bar < barCount; bar++) {
      let peak = 0;

      for (let i = bar * samplesPerBar; i < (bar + 1) * samplesPerBar; i++) {
        peak = Math.max(peak, Math.abs(samples[i]));
      }

      peaks.push(peak);
    }

    const loudest = Math.max(...peaks) || 1;
    return peaks.map((peak) => peak / loudest);
  } finally {
    await context.close();
  }
}
