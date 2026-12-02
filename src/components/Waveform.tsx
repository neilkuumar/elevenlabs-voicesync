import classNames from "classnames";
import type { MouseEvent } from "react";

type WaveformProps = {
  peaks: number[];
  /** How far through the audio we are, from 0 to 1. */
  progress: number;
  onSeek: (fraction: number) => void;
};

/** Bars drawn from the real audio. Played bars are coloured; click anywhere to jump there. */
export function Waveform({ peaks, progress, onSeek }: WaveformProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    onSeek((event.clientX - left) / width);
  }

  return (
    // The transcript and controls already offer seeking, so screen readers can skip this.
    <div
      aria-hidden
      onClick={handleClick}
      className="relative flex h-24 cursor-pointer items-center gap-[3px]"
    >
      {peaks.map((peak, index) => (
        <div
          key={index}
          className={classNames(
            "flex-1 rounded-full",
            index / peaks.length < clampedProgress ? "bg-accent" : "bg-track",
          )}
          style={{ height: `${Math.max(peak, 0.06) * 100}%` }}
        />
      ))}

      <div
        className="absolute inset-y-0 w-px bg-white"
        style={{ left: `${clampedProgress * 100}%` }}
      />
    </div>
  );
}
