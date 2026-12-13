# Narration

Flowbook narrates every scene. There are two ways it can sound.

## 1. The device's own voice (default, free)

The player picks the most natural English voice on the device: "Natural", "Neural", "Premium" and "Online" voices first, robotic ones last. Learners can choose any voice in **Make it yours** (`C`).

Before speaking, narration passes through a pronunciation dictionary (`src/narration.ts`) so tech terms sound right: *LLM* → "L L M", *kubectl* → "cube control", *OAuth* → "oh auth", *PKCE* → "pixie", *48 ms* → "48 milliseconds", and so on. Add new terms to `LEXICON` (with a unit test in `tests/unit/narration.test.mjs`).

## 2. Recorded narration (best quality)

Any lesson can ship studio-quality audio, recorded by a person or generated with a neural text-to-speech service.

1. Export the scripts, with pronunciations applied:
   ```bash
   node scripts/export-narration.mjs cache-aside tcp-handshake   # or no ids for every lesson
   ```
   This writes `narration/<id>.json`: one entry per scene with the text to read and the file name to save.
2. Record or generate one MP3 per scene and save it as `public/audio/<id>/<scene>.mp3` (scene numbers start at 1). Aim for 96-128 kbps mono.
3. Add `"audio": true` to the lesson JSON.

The player then plays the recording for each scene, at the learner's chosen speed, and falls back to the device voice if a file is missing.

## Choosing a voice service

Any service works, as long as its licence allows publishing the audio. Keep one voice across all lessons, and spot-check every file before committing it. Mention the voice's licence in `NOTICE.md`.
