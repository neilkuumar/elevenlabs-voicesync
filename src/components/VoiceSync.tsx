"use client";

import { useEffect, useState } from "react";
import { AudioLines, Download, Pencil } from "lucide-react";
import { Player } from "@/components/Player";
import { ScriptEditor } from "@/components/ScriptEditor";
import { Button } from "@/components/ui/button";
import { base64ToBytes, getPeaks } from "@/utils/audio";
import { buildCues, toSrt, type Alignment, type Cue } from "@/utils/captions";
import { downloadTextFile } from "@/utils/download";
import { INTRO_SCRIPT } from "@/content/intro";
import { generateSpeech } from "@/services/speech";

// About one value per bar at the scrubber's default bar width.
const WAVEFORM_BARS = 160;

type Narration = {
  audioUrl: string;
  alignment: Alignment;
  cues: Cue[];
  peaks: number[];
};

/** Write a script, generate the voice, then play it back with synced captions. */
type VoiceSyncProps = {
  /** False when there's no API key, so only the saved intro can be played. */
  canGenerate: boolean;
};

export function VoiceSync({ canGenerate }: VoiceSyncProps) {
  const [script, setScript] = useState(INTRO_SCRIPT);
  const [narration, setNarration] = useState<Narration | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Release the audio from memory when it's replaced or we go back to editing.
  useEffect(() => {
    if (!narration) return;
    return () => URL.revokeObjectURL(narration.audioUrl);
  }, [narration]);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);

    try {
      const speech = await generateSpeech(script);
      const cues = buildCues(speech.alignment);
      if (cues.length === 0) {
        throw new Error(
          "The voice came back without any words. Please try again.",
        );
      }

      const audio = base64ToBytes(speech.audioBase64);
      const peaks = await getPeaks(audio, WAVEFORM_BARS);
      const audioUrl = URL.createObjectURL(
        new Blob([audio], { type: "audio/mpeg" }),
      );

      setNarration({ audioUrl, alignment: speech.alignment, cues, peaks });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section className="w-full max-w-3xl rounded-3xl border p-6 sm:p-8">
      <header className="flex items-center justify-between border-b pb-5">
        <h1 className="flex items-center gap-2 text-base font-medium">
          <AudioLines className="size-5" aria-hidden />
          Neil Kumar - ElevenLabs - VoiceSync
        </h1>

        {narration && (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNarration(null)}
            >
              <Pencil className="size-4" aria-hidden />
              Edit script
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                downloadTextFile("voicesync.srt", toSrt(narration.cues))
              }
            >
              <Download className="size-4" aria-hidden />
              Export SRT
            </Button>
          </div>
        )}
      </header>

      {narration ? (
        // A new key gives each narration a fresh player, starting from the beginning.
        <Player
          key={narration.audioUrl}
          audioUrl={narration.audioUrl}
          alignment={narration.alignment}
          cues={narration.cues}
          peaks={narration.peaks}
        />
      ) : (
        <ScriptEditor
          script={script}
          onScriptChange={setScript}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          error={error}
          isEditable={canGenerate}
        />
      )}
    </section>
  );
}
