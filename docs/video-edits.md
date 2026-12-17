# Video edits (Instagram)

Rules for editing Sean's talking videos: he films himself talking about a flag, says what he wants
on screen, and Claude adds it. Read this before every edit so the videos stay consistent.
Started 2026-12-17 after "test one". Lines marked **(open)** are Claude's suggestions that Sean
hasn't confirmed yet.

## Format

- Vertical 9:16, the same as he films it. Never crop to another ratio or add bars.
- Output: MP4 (H.264, AAC), 30 fps, at the source's resolution. Ask for the original file when the
  upload arrives below 1080x1920.
- Keep his original audio. No music or sound effects unless he asks.

## How Sean gives directions

- He says them in the video ("in my hand right here is the flag of Denmark") and gestures. The
  gesture says where and when; the words say what.
- A flag appears on the country's name, not at the end of the sentence.
- A flag leaves on the gesture that removes it (a swipe, a clap, a closing hand) and moves the way
  the hand moves.
- When a direction is unclear, or a flag could mean two things (Georgia, Congo, a historical flag),
  ask before rendering.
- **(open)** Directions that are only for Claude ("I want the screen to move up") shouldn't be in
  the finished video. Suggested: Sean says "Claude," before such a line and Claude cuts from that
  word to the end of the direction; or he puts those directions in the chat message instead.

## Flags

- Always the Codex's own flag: `public/flags/<code>.svg`, or the matching Codex set for anything that
  isn't a country. Never a redrawn or AI-made flag.
- The flag's true proportions, never stretched. Rounded corners, a thin white edge, a soft shadow.
- One flag on screen at a time unless he asks to compare.

## Flag in the hand

- Size it to the hand, as in test one: about as wide as the open palm for one hand, a little wider
  for two cupped hands. It floats just above the palm with a slight bob.
- It pops in (about a third of a second) and leaves with the gesture.
- If the hand moves more than a little while holding it, the flag has to follow the hand.

## Flag below ("move me up")

- The picture slides up and the flag gets the space below him.
- Default: the flag's space is the bottom third of the screen. When he says to pull it up, or asks
  for more, it is the bottom half.
- The flag is big: it fills that space edge to edge with a small margin, not a small card in the
  middle of it. (Test one had it too small.)
- A swipe sends the flag off to the side he swipes toward; the next one slides in from the other side.
- Never slide the picture so far that his head is cut off. If it would be, zoom him out a little
  instead of cropping him.
- **(open)** Instagram covers roughly the bottom fifth of a Reel with the caption and buttons, and
  the right edge with icons. Keep the flag clear of both: sit it toward the top of its space.

## Motion

- Subtle and quick, tied to what he did. Nothing that moves on its own for decoration.

## Filming tips for a clean edit

- Hold the hand still for at least two seconds where a flag should sit, and keep it inside the frame.
- Leave some room above the head and below the hands.
- Face the light: a bright window or lamp behind him washes out the picture.
- Pause for half a second before and after a line that should be cut.

## Not decided **(open)**

- Burned-in captions of what he says?
- The flag's name as a label under it?
- A small globalio.app mark, or an end card pointing to the Codex?

## Tools

- `scripts/video/raster-flags.mjs`: turns Codex SVG flags into PNGs.
- `scripts/video/flag-overlay.py`: the test-one edit, kept as the starting point. Copy it per video
  and change the cues. Timings come from a transcript with word times (faster-whisper) and a sheet of
  frames (ffmpeg); check a sheet of frames from the result before sending it.
- Finished videos go to Sean in the chat. Never commit video files to the repo.
