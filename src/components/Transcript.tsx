import classNames from "classnames";
import { Fragment, useEffect, useRef } from "react";
import {
  formatTime,
  getWordState,
  type Cue,
  type WordState,
} from "@/utils/captions";

const wordColors: Record<WordState, string | null> = {
  current: "bg-surface-hover text-white",
  spoken: "text-white",
  upcoming: null,
};

type TranscriptProps = {
  cues: Cue[];
  activeIndex: number;
  currentTime: number;
  onSeek: (time: number) => void;
};

/** Caption lines with the spoken word highlighted. Click any word to jump to it. */
export function Transcript({
  cues,
  activeIndex,
  currentTime,
  onSeek,
}: TranscriptProps) {
  const activeLineRef = useRef<HTMLLIElement>(null);

  // Keep the line being spoken in view as the narration moves on.
  useEffect(() => {
    activeLineRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [activeIndex]);

  return (
    <ol className="max-h-80 space-y-5 overflow-y-auto rounded-2xl border border-line bg-surface p-5">
      {cues.map((cue, index) => {
        const isActive = index === activeIndex;

        return (
          <li key={index} ref={isActive ? activeLineRef : null}>
            <p className="text-xs tabular-nums text-subtle">
              {formatTime(cue.start)} — {formatTime(cue.end)}
            </p>

            <p
              className={classNames(
                "mt-1 leading-relaxed",
                isActive ? "text-secondary" : "text-faint",
              )}
            >
              {cue.words.map((word, wordIndex) => (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 && " "}
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => onSeek(word.start)}
                    className={classNames(
                      "-mx-0.5 cursor-pointer rounded px-0.5 transition-colors hover:text-white",
                      isActive && wordColors[getWordState(word, currentTime)],
                    )}
                  >
                    {word.text}
                  </button>
                </Fragment>
              ))}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
