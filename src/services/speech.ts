import { INTRO_SCRIPT } from "@/content/intro";
import type { Alignment } from "@/utils/captions";

/** The API allows more, but short scripts keep generation quick and cheap. */
export const MAX_CHARACTERS = 1000;

/** Created by `npm run generate:intro`, so the intro plays without calling the API. */
const SAVED_INTRO_URL = "/intro.json";

export type Speech = {
  audioBase64: string;
  alignment: Alignment;
};

/** Speech saved to a file, along with the text it was generated from. */
export type SavedSpeech = Speech & { text: string };

// Speech already generated during this visit, so asking again doesn't call the API.
const cache = new Map<string, Promise<Speech>>();

/** Turns `text` into speech with character timings. */
export function generateSpeech(text: string): Promise<Speech> {
  const cached = cache.get(text);
  if (cached) return cached;

  const speech = text === INTRO_SCRIPT ? loadSavedIntro() : requestSpeech(text);
  cache.set(text, speech);
  // Don't keep failures, so trying again makes a fresh request.
  speech.catch(() => cache.delete(text));

  return speech;
}

async function loadSavedIntro(): Promise<Speech> {
  const response = await fetch(SAVED_INTRO_URL);

  if (response.ok) {
    const intro: SavedSpeech = await response.json();
    if (intro.text === INTRO_SCRIPT) return intro;
  }

  // Missing, or generated from an older version of the intro.
  return requestSpeech(INTRO_SCRIPT);
}

/** Asks our API route to generate speech. */
async function requestSpeech(text: string): Promise<Speech> {
  const response = await fetch("/api/speech", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(
      body.error ?? "Couldn't generate the voice. Please try again.",
    );
  }

  return body;
}
