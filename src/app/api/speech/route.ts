import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { MAX_CHARACTERS, type Speech } from "@/services/speech";
import { MODEL_ID, getVoiceId } from "@/services/voice";

/**
 * Turns text into speech with character-level timings.
 * This runs on the server so the API key never reaches the browser.
 */
export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return errorResponse(
      "Speech generation is turned off here. Run the app locally with your own ElevenLabs API key.",
      503,
    );
  }

  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if (!text) {
    return errorResponse("Write something for the voice to read.", 400);
  }
  if (text.length > MAX_CHARACTERS) {
    return errorResponse(
      `Keep the script under ${MAX_CHARACTERS} characters.`,
      400,
    );
  }

  try {
    const elevenlabs = new ElevenLabsClient({ apiKey });
    const result = await elevenlabs.textToSpeech.convertWithTimestamps(
      getVoiceId(),
      { text, modelId: MODEL_ID },
    );

    if (!result.alignment) {
      return errorResponse(
        "The voice came back without timings. Please try again.",
        502,
      );
    }

    const speech: Speech = {
      audioBase64: result.audioBase64,
      alignment: result.alignment,
    };

    return Response.json(speech);
  } catch (error) {
    console.error("ElevenLabs request failed:", error);
    return errorResponse(
      "Couldn't generate the voice. Check your API key and try again.",
      502,
    );
  }
}

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}
