import {
  Fragment,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TranscriptViewerAudio,
  TranscriptViewerContainer,
  TranscriptViewerPlayPauseButton,
  TranscriptViewerWord,
  useTranscriptViewerContext,
} from "@/components/ui/transcript-viewer";
import { AudioScrubber } from "@/components/ui/waveform";
import {
  findCueIndex,
  formatTime,
  nextCueStart,
  previousCueStart,
  toCues,
  type Alignment,
  type Cue,
} from "@/utils/captions";
import { nextPlaybackSpeed } from "@/utils/playback";

type PlayerProps = {
  audioUrl: string;
  alignment: Alignment;
  cues: Cue[];
  peaks: number[];
};

/** Plays the narration using ElevenLabs UI's Transcript Viewer and waveform scrubber. */
export function Player({ audioUrl, alignment, cues, peaks }: PlayerProps) {
  return (
    <TranscriptViewerContainer
      audioSrc={audioUrl}
      audioType="audio/mpeg"
      alignment={alignment}
      className="mt-6 space-y-6 p-0"
    >
      <PlayerControls cues={cues} peaks={peaks} />
      <TranscriptViewerAudio />
    </TranscriptViewerContainer>
  );
}

type PlayerControlsProps = {
  cues: Cue[];
  peaks: number[];
};

/** Everything inside the Transcript Viewer, so it can read playback state from its context. */
function PlayerControls({ cues, peaks }: PlayerControlsProps) {
  const {
    currentTime,
    duration: audioDuration,
    isPlaying,
    play,
    pause,
    seekToTime,
    audioRef,
  } = useTranscriptViewerContext();
  const [playbackRate, setPlaybackRate] = useState(1);

  // Use the end of the last caption until the browser reports the audio's real length.
  const duration = audioDuration || cues[cues.length - 1].end;

  function changeSpeed() {
    const rate = nextPlaybackSpeed(playbackRate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
    setPlaybackRate(rate);
  }

  function goToPreviousLine() {
    seekToTime(previousCueStart(cues, audioRef.current?.currentTime ?? 0));
  }

  function goToNextLine() {
    const start = nextCueStart(cues, audioRef.current?.currentTime ?? 0);
    if (start !== null) seekToTime(start);
  }

  // Keyboard shortcuts: space to play or pause, left and right arrows to move between lines.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const target =
      event.target instanceof HTMLElement ? event.target : document.body;
    if (target.closest("input, textarea")) return;

    if (event.key === " " && !target.closest("button")) {
      event.preventDefault();
      if (isPlaying) pause();
      else play();
    } else if (event.key === "ArrowLeft") {
      goToPreviousLine();
    } else if (event.key === "ArrowRight") {
      goToNextLine();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <>
      <div className="flex items-baseline justify-between">
        <h2 className="font-medium">Narration transcript</h2>
        <span className="text-sm tabular-nums text-muted-foreground">
          {formatTime(duration)}
        </span>
      </div>

      <CaptionLines />

      <AudioScrubber
        data={peaks}
        currentTime={currentTime}
        duration={duration}
        onSeek={seekToTime}
      />

      <div className="flex items-center justify-between text-sm tabular-nums text-muted-foreground">
        <span>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <Button variant="ghost" size="sm" onClick={changeSpeed}>
          {playbackRate}× speed
        </Button>
      </div>

      <div className="flex items-center justify-center gap-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={goToPreviousLine}
          aria-label="Previous line"
        >
          <SkipBack className="size-5" />
        </Button>
        <TranscriptViewerPlayPauseButton
          variant="default"
          className="size-14 rounded-full"
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={goToNextLine}
          aria-label="Next line"
        >
          <SkipForward className="size-5" />
        </Button>
      </div>
    </>
  );
}

type WordStatus = ComponentProps<typeof TranscriptViewerWord>["status"];

/**
 * The transcript as caption lines with their timestamps, keeping the line being spoken in view.
 * Words and their timing come from the Transcript Viewer; click any word to jump to it.
 */
function CaptionLines() {
  const { words, currentWordIndex, currentTime, duration, seekToWord } =
    useTranscriptViewerContext();

  // Group the viewer's words into caption lines, noting where each line starts in the word list.
  const lines = useMemo(() => {
    const cues = toCues(
      words.map((word) => ({
        text: word.text,
        start: word.startTime,
        end: word.endTime,
      })),
    );
    const lines = [];
    let firstWord = 0;
    for (const cue of cues) {
      lines.push({ ...cue, firstWord });
      firstWord += cue.words.length;
    }
    return lines;
  }, [words]);

  const activeIndex = findCueIndex(lines, currentTime);
  const hasEnded = duration > 0 && currentTime >= duration - 0.01;
  const activeLineRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [activeIndex]);

  function getStatus(index: number): WordStatus {
    if (hasEnded || index < currentWordIndex) return "spoken";
    return index === currentWordIndex ? "current" : "unspoken";
  }

  return (
    <ol className="max-h-80 space-y-5 overflow-y-auto rounded-2xl border bg-muted p-5">
      {lines.map((line, lineIndex) => (
        <li
          key={lineIndex}
          ref={lineIndex === activeIndex ? activeLineRef : null}
        >
          <p className="text-xs tabular-nums text-muted-foreground">
            {formatTime(line.start)} — {formatTime(line.end)}
          </p>

          <p className="mt-1 leading-relaxed">
            {line.words.map((_, offset) => {
              const index = line.firstWord + offset;
              const word = words[index];

              return (
                <Fragment key={index}>
                  {offset > 0 && " "}
                  <TranscriptViewerWord
                    word={word}
                    status={getStatus(index)}
                    onClick={() => seekToWord(word)}
                    className="-mx-0.5 cursor-pointer"
                  />
                </Fragment>
              );
            })}
          </p>
        </li>
      ))}
    </ol>
  );
}
