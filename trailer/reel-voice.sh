#!/bin/bash
# The Reel's soundtrack from Sean's voice memo:
#   trailer/reel-voice.sh <memo.m4a>   → trailer/out/reel-voice.wav
# Keeps 2.68 s (0.38 s before "Yo"; "Take 3!" is earlier) to 16.5 s (after "Globalio", before
# "Thanks for watching"); light noise reduction that learns the room from the quiet at
# 1.45-2.6 s; brought to -14 LUFS, peaks under -1.5 dB; silence up to the end of the end card.
set -euo pipefail
OUT="$(dirname "$0")/out"; mkdir -p "$OUT"
VOICE="highpass=f=80,asendcmd=c='1.45 afftdn sn start; 2.6 afftdn sn stop',afftdn=nr=10:nf=-30,atrim=2.68:16.52,asetpts=PTS-STARTPTS,acompressor=threshold=-20dB:ratio=2:attack=5:release=120,afade=t=in:d=0.04,afade=t=out:st=13.76:d=0.08"
loud() { ffmpeg -hide_banner -nostats "$@" -f null - 2>&1 | sed -n '/Summary/,$p' | awk '/I:/ {print $2; exit}'; }
gain=0
for _ in 1 2 3; do # the limiter takes a little back, so measure and correct
  ffmpeg -y -loglevel error -i "$1" -af "$VOICE,volume=${gain}dB,alimiter=limit=-1.8dB:attack=2:release=60:level=0,aresample=48000,apad=whole_dur=15.78" -ac 2 "$OUT/reel-voice.wav"
  now=$(loud -i "$OUT/reel-voice.wav" -af ebur128)
  gain=$(awk "BEGIN {print $gain - 14 - ($now)}")
done
echo "$OUT/reel-voice.wav: $now LUFS"
