# Video edits (Instagram)

Rules for editing Sean's talking videos. He films himself talking about a flag or a story and sends
the file; Claude listens to what he says and adds the flags, photos and text. Read this before every
edit so the videos stay consistent. Started 2026-12-17 after "test one"; revised the same day.

**Only edit a video when Sean asks for that video.** Notes and fixes he gives about a past video are
for these rules, not a request to re-render it.

## Format

- Vertical 9:16, as he films it. Never crop to another ratio or add bars.
- **Never stretch or squash the footage.** His face keeps its true proportions in every layout:
  scale evenly and crop, never resize one side only.
- Output: MP4 (H.264, AAC), 30 fps, at the source's resolution. Ask for the original file when the
  upload arrives below 1080x1920.
- Keep his original audio. No music or sound effects unless he asks.

## What decides the edit: the transcript

- The words lead. Get a transcript with word times and place everything from it: when he names a
  flag, a place, a person or an event, that is the cue.
- A flag or photo appears on the word that names it, not at the end of the sentence, and stays
  until the talk moves on to the next thing.
- Gestures are hints, not the main thing. If he says "the flag of France" and points up, put it
  where he points. A swipe or wave can send something away. With no gesture, use the default spots
  below. Don't build an edit around his hands.
- Directions meant only for Claude are cut from the finished video: he says "Claude," before the
  line (cut from that word to the end of the direction), or he writes them in the chat instead.
- Work out what he means from the whole transcript before placing anything. "This is what you
  might see, you might even see this version, but this one is the OG" about Catalonia means three
  flags: the two Esteladas (either order) and then the Senyera, because the last one is the original.
- When a name could mean two flags (Georgia, Congo, a historical flag), ask before rendering.
  Otherwise don't ask: follow these rules and send the result.

## Where things go

- **Default: a corner or a clear spot**, never over his face and not in his hand. Pick the emptiest
  upper corner of the shot and keep the same spot for the whole video unless he points elsewhere.
- **The main subject of the video gets the split screen**: he moves up and the flag (or photo) fills
  the space below him, the way clip videos run a second video underneath.
  - It fills the whole space, edge to edge: scale the image to cover it and crop the overflow. Not a
    small card in the middle.
  - Bottom third of the screen by default; the bottom half when he asks for more.
  - He is scaled evenly to fit the space above, never cut off at the head, never stretched.
  - The next subject replaces it with a quick slide or wipe.
- **Flag in the hand**: only when he clearly holds a hand out for it. Sized to the hand as in test
  one, popping in and leaving with his gesture.
- **Instagram's own buttons**: the bottom fifth of a Reel is covered by the caption and the right
  edge by icons. Nothing that must be read goes there. A flag filling the bottom is fine (it reads
  even when partly covered); text never goes there.

## Flags

- Always the Codex's own flag: `public/flags/<code>.svg`, or the matching Codex set for anything that
  isn't a country (Catalonia, a city, a historical state). Never a redrawn or AI-made flag.
- True proportions, never stretched. In a corner: rounded corners, a thin white edge, a soft shadow.
- No name label under the flag.

## Photos (for stories)

- Only photos that are free to use: public domain or Creative Commons, from Wikimedia Commons or a
  similar source that states the licence. Never a photo with no stated licence, a news agency photo
  or a stock photo with a watermark.
- Keep a list of every photo used (title, author, licence, link) and send it to Sean with the video
  so he can credit them in the caption. Skip licences that forbid changes (ND).
- If no free photo exists, use the flag or nothing. Never generate a fake photo of a real event.
- Slow movement on a still photo (a gentle push in) is fine; it keeps the video from feeling static.

## Text (speech-bubble callouts)

- Short text on screen for a key word, a year, a name or a punchline: a few words, never full
  subtitles unless he asks.
- It sits in the upper two thirds, clear of his face and of Instagram's buttons.
- **The look is Sean's to choose** and stays the same in every video. Until he picks, don't add text.
  His choices go here:
  - Font: a sans-serif that reads as casual but intelligent: not energetic, not formal, not
    comic-style (Sean, 2026-12-17). Figtree, extra bold (picked from samples; to be confirmed on the first video).
  - Outline: black.
  - Fill color: white unless he says otherwise (Claude's assumption).
  - Bubble or no bubble, and its color: (not chosen)
  - How it appears: the whole sentence at once, as he starts saying it, and it stays long enough to
    read (he talks fast). Never word by word.

## Motion and style

- The video should feel alive, not a static shot with stickers: something changes every few
  seconds, each change tied to what he just said.
- Quick and clean: pop in, slide, wipe, a gentle push on photos. About a third of a second each.
- Nothing that moves just for decoration, no shaking, no flashing.

## End of the video

- No end card or mark for now (the account itself will be about Globalio). Revisit if Sean asks.

## Filming tips for a clean edit

- Film vertical, with some room above the head, and keep the lower part of the shot unimportant:
  it is what the split screen covers.
- Face the light: a bright window or lamp behind him washes out the picture.
- Pause half a second before and after a line that should be cut.
- For a flag in the hand: hold the hand still for two seconds, inside the frame.

## How to do an edit without wasting tokens

One pass, in this order, with no agents and no questions unless a rule above says to ask:

1. Transcribe with word times (faster-whisper `small.en`, audio passed as an array).
2. One sheet of frames at 1 per second to see the framing and any gestures. A second, denser sheet
   only around a gesture that matters.
3. Write the cue list: for each cue the time, what appears, where, and how it leaves.
4. Render (`scripts/video/`).
5. One sheet of frames from the result, at the cue times, to check placement. Fix and re-render
   only if something is wrong.
6. Send the video in the chat with a short list of what was added and the photo credits.

Don't explore the repo, don't re-read this file twice, don't take extra screenshots. Never commit
video files to the repo.

## Tools

- `public/teleprompter.html` (https://joudrie.github.io/Global/teleprompter.html): Sean's free
  teleprompter. The script scrolls over the front camera while it records; he saves the take and
  sends it. A tool for us for now; not linked anywhere.

- `scripts/video/raster-flags.mjs`: turns Codex SVG flags into PNGs.
- `scripts/video/flag-overlay.py`: the test-one edit, kept as the starting point until there is a
  render script that reads a cue list.
