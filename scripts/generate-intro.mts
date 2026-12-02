/**
 * Generates the intro's audio and timings once and saves them to public/intro.json,
 * so visitors can play the intro without the app calling the API.
 *
 * Run it again whenever you change src/content/intro.ts (needs `npm install` first):
 *   npm run generate:intro
 */
import { writeFile } from "node:fs/promises";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { INTRO_SCRIPT } from "../src/content/intro.ts";
import type { SavedSpeech } from "../src/services/speech.ts";
import { MODEL_ID, getVoiceId } from "../src/services/voice.ts";

const OUTPUT_FILE = new URL("../public/intro.json", import.meta.url);

const elevenlabs = new ElevenLabsClient(); // Reads ELEVENLABS_API_KEY from .env.local
const result = await elevenlabs.textToSpeech.convertWithTimestamps(
  getVoiceId(),
  { text: INTRO_SCRIPT, modelId: MODEL_ID },
);

if (!result.alignment) {
  throw new Error("The voice came back without timings. Please try again.");
}

const intro: SavedSpeech = {
  text: INTRO_SCRIPT,
  audioBase64: result.audioBase64,
  alignment: result.alignment,
};

await writeFile(OUTPUT_FILE, JSON.stringify(intro));
console.log("Saved public/intro.json");
