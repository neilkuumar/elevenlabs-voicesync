import { useCallback, useEffect } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/Button";
import { Transcript } from "@/components/Transcript";
import { Waveform } from "@/components/Waveform";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import {
  findCueIndex,
  formatTime,
  nextCueStart,
  previousCueStart,
  type Cue,
} from "@/utils/captions";
import { nextPlaybackSpeed } from "@/utils/playback";

type PlayerProps = {
  audioUrl: string;
  cues: Cue[];
  peaks: number[];
};

export function Player({ audioUrl, cues, peaks }: PlayerProps) {
  const {
    isPlaying,
    currentTime,
    duration: audioDuration,
    playbackRate,
    togglePlay,
    seek,
    getCurrentTime,
    setPlaybackRate,
  } = useAudioPlayer(audioUrl);

  // Use the end of the last caption until the browser reports the audio's real length.
  const duration = audioDuration || cues[cues.length - 1].end;
  const activeIndex = findCueIndex(cues, currentTime);

  const goToPreviousLine = useCallback(() => {
    seek(previousCueStart(cues, getCurrentTime()));
  }, [cues, seek, getCurrentTime]);

  const goToNextLine = useCallback(() => {
    const start = nextCueStart(cues, getCurrentTime());
    if (start !== null) seek(start);
  }, [cues, seek, getCurrentTime]);

  // Keyboard shortcuts: space to play or pause, left and right arrows to move between lines.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target =
        event.target instanceof HTMLElement ? event.target : document.body;
      if (target.closest("input, textarea")) return;

      if (event.key === " " && !target.closest("button")) {
        event.preventDefault();
        togglePlay();
      } else if (event.key === "ArrowLeft") {
        goToPreviousLine();
      } else if (event.key === "ArrowRight") {
        goToNextLine();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay, goToPreviousLine, goToNextLine]);

  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-medium">Narration transcript</h2>
        <span className="text-sm tabular-nums text-subtle">
          {formatTime(duration)}
        </span>
      </div>

      <Transcript
        cues={cues}
        activeIndex={activeIndex}
        currentTime={currentTime}
        onSeek={seek}
      />

      <Waveform
        peaks={peaks}
        progress={currentTime / duration}
        onSeek={(fraction) => seek(fraction * duration)}
      />

      <div className="flex items-center justify-between text-sm tabular-nums text-subtle">
        <span>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <Button
          onClick={() => setPlaybackRate(nextPlaybackSpeed(playbackRate))}
          className="h-8 rounded-control px-2.5 text-sm"
        >
          {playbackRate}× speed
        </Button>
      </div>

      <div className="flex items-center justify-center gap-6">
        <Button
          onClick={goToPreviousLine}
          aria-label="Previous line"
          className="rounded-full p-3"
        >
          <SkipBack className="size-5" />
        </Button>

        <Button
          variant="primary"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="size-14 rounded-full"
        >
          {isPlaying ? (
            <Pause className="size-6" fill="currentColor" />
          ) : (
            <Play className="size-6 translate-x-0.5" fill="currentColor" />
          )}
        </Button>

        <Button
          onClick={goToNextLine}
          aria-label="Next line"
          className="rounded-full p-3"
        >
          <SkipForward className="size-5" />
        </Button>
      </div>
    </div>
  );
}
