# VoiceSync

Write a script, turn it into speech with the [ElevenLabs API](https://elevenlabs.io/docs), and play it back with captions that follow along word by word.

Built with Next.js, TypeScript, Tailwind CSS and [ElevenLabs UI](https://ui.elevenlabs.io) components.

**Live demo:** https://elevenlabs-voicesync.vercel.app

## Features

- Generates speech and character-level timings in a single request
- Highlights each word as it's spoken; click any word to jump to it
- Draws the waveform from the real audio; click it to seek
- Moves between caption lines with the skip buttons or the ← and → keys; space plays and pauses
- Plays back at 0.75×, 1×, 1.25× or 1.5× speed
- Exports captions as an SRT file

## Getting started

```bash
npm install
cp .env.example .env.local   # then add your ElevenLabs API key
npm run generate:intro       # pre-generates the default intro
npm run dev
```

Open http://localhost:3000.

## Deploying

The public demo runs without an API key. Visitors can play the pre-generated intro (`public/intro.json`), the script is read-only, and `/api/speech` can't reach ElevenLabs, so the key can't be misused. Set `ELEVENLABS_API_KEY` in your host's environment to allow custom scripts.

## How it works

1. `src/app/api/speech/route.ts` calls ElevenLabs' [text to speech with timestamps](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) endpoint on the server, so the API key never reaches the browser.
2. The response has the audio plus a start and end time for every character. `src/utils/captions.ts` joins characters into words, then words into caption lines. Lines break at the end of a sentence, at a comma once a line has a few words, or after 12 words.
3. Playback uses ElevenLabs UI's [Transcript Viewer](https://ui.elevenlabs.io/docs/components/transcript-viewer), which highlights the current word, and its [waveform scrubber](https://ui.elevenlabs.io/docs/components/waveform). `src/components/Player.tsx` builds on them with caption lines and timestamps that scroll into view, click-to-seek on words, line skipping, keyboard shortcuts and playback speed.
4. `src/utils/audio.ts` decodes the audio in the browser to measure its loudness, so the waveform shows the real audio.
5. The default intro is generated once by `npm run generate:intro` and shipped as `public/intro.json`, so it plays without calling the API. Anything generated during a visit is cached, so asking for the same script again doesn't call the API either.

## Project structure

```
src/
  app/         Pages, layout and the /api/speech route
  components/  React components; ui/ holds the ElevenLabs UI and shadcn/ui components
  hooks/       React hooks
  services/    Calls to our API
  utils/       Plain functions with no React, each with tests where there's logic
  content/     The default script
```

## Scripts

| Command             | What it does          |
| ------------------- | --------------------- |
| `npm run dev`       | Start the dev server  |
| `npm test`          | Run the caption tests |
| `npm run lint`      | Lint                  |
| `npm run typecheck` | Type-check            |
