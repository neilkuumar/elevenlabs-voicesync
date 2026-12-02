/** Shared by the API route and the intro script, so both generate with the same voice and model. */

// "George", a British voice from the default voice library. Override it with ELEVENLABS_VOICE_ID.
const DEFAULT_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb";

export const MODEL_ID = "eleven_v4";

export function getVoiceId(): string {
  return process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
}
