/** Character-level timings, as returned by ElevenLabs' text-to-speech "with timestamps" endpoint. */
export type Alignment = {
  characters: string[];
  characterStartTimesSeconds: number[];
  characterEndTimesSeconds: number[];
};

export type Word = {
  text: string;
  start: number;
  end: number;
};

/** One caption line: a short run of words shown together. */
export type Cue = {
  start: number;
  end: number;
  words: Word[];
};

const MAX_WORDS_PER_CUE = 12;
const MIN_WORDS_BEFORE_COMMA_BREAK = 6;

export function buildCues(alignment: Alignment): Cue[] {
  return toCues(toWords(alignment));
}

/**
 * Joins characters into words, splitting on whitespace.
 * Audio tags like [excited] shape how the voice sounds but aren't spoken, so they're skipped,
 * matching ElevenLabs UI's Transcript Viewer.
 */
export function toWords(alignment: Alignment): Word[] {
  const { characters, characterStartTimesSeconds, characterEndTimesSeconds } =
    alignment;
  const words: Word[] = [];
  let current: Word | null = null;
  let insideAudioTag = false;

  for (let i = 0; i < characters.length; i++) {
    const character = characters[i];

    if (character === "[") {
      insideAudioTag = true;
      current = null;
    }
    if (insideAudioTag) {
      if (character === "]") insideAudioTag = false;
      continue;
    }

    if (/\s/.test(character)) {
      current = null;
    } else if (current) {
      current.text += character;
      current.end = characterEndTimesSeconds[i];
    } else {
      current = {
        text: character,
        start: characterStartTimesSeconds[i],
        end: characterEndTimesSeconds[i],
      };
      words.push(current);
    }
  }

  return words;
}

/**
 * Groups words into caption lines. A line ends at the end of a sentence,
 * at a comma once it has a few words, or when it gets too long to read comfortably.
 */
export function toCues(words: Word[]): Cue[] {
  const cues: Cue[] = [];
  let line: Word[] = [];

  for (const word of words) {
    line.push(word);

    const endsSentence = /[.!?]["')\]]*$/.test(word.text);
    const endsClause =
      /[,;:]$/.test(word.text) && line.length >= MIN_WORDS_BEFORE_COMMA_BREAK;

    if (endsSentence || endsClause || line.length >= MAX_WORDS_PER_CUE) {
      cues.push(toCue(line));
      line = [];
    }
  }

  if (line.length > 0) {
    cues.push(toCue(line));
  }

  return cues;
}

function toCue(words: Word[]): Cue {
  return { start: words[0].start, end: words[words.length - 1].end, words };
}

export function cueText(cue: Cue): string {
  return cue.words.map((word) => word.text).join(" ");
}

/** The index of the cue playing at `time`, or -1 before the first one starts. */
export function findCueIndex(cues: Cue[], time: number): number {
  return cues.findLastIndex((cue) => cue.start <= time);
}

/** Like a music player: back to the start of this line, or to the line before if we're already at the start. */
export function previousCueStart(cues: Cue[], time: number): number {
  const index = findCueIndex(cues, time);
  const current = cues[index];

  if (current && time - current.start > 1) {
    return current.start;
  }

  return cues[index - 1]?.start ?? 0;
}

export function nextCueStart(cues: Cue[], time: number): number | null {
  return cues[findCueIndex(cues, time) + 1]?.start ?? null;
}

/** Formats seconds as m:ss, e.g. 0:07. */
export function formatTime(seconds: number): string {
  const wholeSeconds = Math.floor(seconds);
  return `${Math.floor(wholeSeconds / 60)}:${pad(wholeSeconds % 60)}`;
}

/** Builds an SRT subtitle file, the format most video editors import. */
export function toSrt(cues: Cue[]): string {
  const blocks = cues.map((cue, index) =>
    [
      String(index + 1),
      `${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}`,
      cueText(cue),
    ].join("\n"),
  );

  return blocks.join("\n\n") + "\n";
}

/** Formats seconds as hh:mm:ss,mmm, as SRT requires. */
function formatSrtTime(seconds: number): string {
  const milliseconds = Math.round(seconds * 1000);
  const hours = Math.floor(milliseconds / 3_600_000);
  const minutes = Math.floor(milliseconds / 60_000) % 60;
  const wholeSeconds = Math.floor(milliseconds / 1000) % 60;

  return `${pad(hours)}:${pad(minutes)}:${pad(wholeSeconds)},${pad(milliseconds % 1000, 3)}`;
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}
