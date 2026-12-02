import { describe, expect, it } from "vitest";
import {
  buildCues,
  cueText,
  findCueIndex,
  getWordState,
  nextCueStart,
  previousCueStart,
  toSrt,
  toWords,
  type Alignment,
} from "./captions";

/** Builds alignment data shaped like the API's: each character lasts 0.1 seconds. */
function alignmentFor(text: string): Alignment {
  const characters = [...text];

  return {
    characters,
    characterStartTimesSeconds: characters.map((_, i) => i * 0.1),
    characterEndTimesSeconds: characters.map((_, i) => (i + 1) * 0.1),
  };
}

function cueTexts(text: string): string[] {
  return buildCues(alignmentFor(text)).map(cueText);
}

describe("toWords", () => {
  it("joins characters into timed words", () => {
    const words = toWords(alignmentFor("Hi there"));

    expect(words.map((word) => word.text)).toEqual(["Hi", "there"]);
    expect(words[1].start).toBeCloseTo(0.3);
    expect(words[1].end).toBeCloseTo(0.8);
  });
});

describe("getWordState", () => {
  const word = { text: "hello", start: 1, end: 2 };

  it("tracks a word against the playhead", () => {
    expect(getWordState(word, 0.5)).toBe("upcoming");
    expect(getWordState(word, 1.5)).toBe("current");
    expect(getWordState(word, 2)).toBe("spoken");
  });
});

describe("buildCues", () => {
  it("starts a new line after each sentence", () => {
    expect(cueTexts("One two. Three four!")).toEqual([
      "One two.",
      "Three four!",
    ]);
  });

  it("breaks long sentences at a comma", () => {
    expect(cueTexts("a b c d e f, g h")).toEqual(["a b c d e f,", "g h"]);
  });

  it("keeps short clauses together", () => {
    expect(cueTexts("Hi, I'm Neil.")).toEqual(["Hi, I'm Neil."]);
  });

  it("caps lines at twelve words", () => {
    const fourteenWords = "a b c d e f g h i j k l m n";
    expect(cueTexts(fourteenWords)).toEqual(["a b c d e f g h i j k l", "m n"]);
  });
});

describe("navigating between lines", () => {
  // Line one runs 0.0–0.8s, line two 0.9–2.0s.
  const cues = buildCues(alignmentFor("One two. Three four!"));

  it("finds the line playing at a given time", () => {
    expect(findCueIndex(cues, 0)).toBe(0);
    expect(findCueIndex(cues, 1.5)).toBe(1);
  });

  it("goes back to the previous line when near the start of a line", () => {
    expect(previousCueStart(cues, 1.0)).toBeCloseTo(0);
  });

  it("restarts the current line when well into it", () => {
    expect(previousCueStart(cues, 1.95)).toBeCloseTo(0.9);
  });

  it("returns null when there is no next line", () => {
    expect(nextCueStart(cues, 0.5)).toBeCloseTo(0.9);
    expect(nextCueStart(cues, 1.5)).toBeNull();
  });
});

describe("toSrt", () => {
  it("formats numbered, timed caption blocks", () => {
    const srt = toSrt(buildCues(alignmentFor("One two. Three four!")));

    expect(srt).toBe(
      "1\n00:00:00,000 --> 00:00:00,800\nOne two.\n\n" +
        "2\n00:00:00,900 --> 00:00:02,000\nThree four!\n",
    );
  });
});
