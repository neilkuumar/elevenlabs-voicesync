import { describe, expect, it } from "vitest";
import { nextPlaybackSpeed } from "./playback";

describe("nextPlaybackSpeed", () => {
  it("steps through the speeds and wraps around", () => {
    expect(nextPlaybackSpeed(1)).toBe(1.25);
    expect(nextPlaybackSpeed(1.5)).toBe(0.75);
    expect(nextPlaybackSpeed(0.75)).toBe(1);
  });
});
