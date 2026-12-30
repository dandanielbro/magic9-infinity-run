#!/bin/bash
# build2.sh <mode: smooth|stop> <framesRoot(sc1..sc9 dirs)> <out.mp4>
set -e
MODE="$1"; FR="$2"; OUT="$3"
WORK=/private/tmp/claude-501/s/381116688135/scratchpad
CL="$WORK/clips_$MODE"; rm -rf "$CL"; mkdir -p "$CL"
LIB="/Users/dan/Desktop/ubo-life-system/super-assistant/projects/edit-studio/library"
MUSIC="$LIB/music/Melody（Original Mix） - 南辰Music.m4a"
RISER="$LIB/sfx/升起（鋪陳）.wav"
DING="$LIB/sfx/叮.wav"
DUR=(5.5 5 4.5 4.5 5 4 4.5 4.5 5)
if [ "$MODE" = "stop" ]; then FPS=12; else FPS=24; fi

# encode each scene from frames (fast)
for i in $(seq 1 9); do
  ffmpeg -nostdin -loglevel error -y -framerate $FPS -i "$FR/sc$i/f%04d.jpg" \
    -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -r $FPS "$CL/c$i.mp4"
  echo "enc $i ok"
done

if [ "$MODE" = "stop" ]; then
  # hard cuts via concat demuxer
  : > "$CL/list.txt"; for i in $(seq 1 9); do echo "file '$CL/c$i.mp4'" >> "$CL/list.txt"; done
  ffmpeg -nostdin -loglevel error -y -f concat -safe 0 -i "$CL/list.txt" -c copy "$CL/silent.mp4"
  TOTAL=42.5; FOUT=40.7; RISER_T=28200; DING_T=38100
else
  # xfade crossfades
  CF=0.5
  acc="$CL/c1.mp4"; accdur=${DUR[0]}
  for i in $(seq 2 9); do
    d=${DUR[$((i-1))]}; off=$(echo "$accdur-$CF"|bc)
    ffmpeg -nostdin -loglevel error -y -i "$acc" -i "$CL/c$i.mp4" \
      -filter_complex "[0][1]xfade=transition=fade:duration=$CF:offset=$off,format=yuv420p[v]" \
      -map "[v]" -r $FPS "$CL/acc$i.mp4"
    acc="$CL/acc$i.mp4"; accdur=$(echo "$accdur+$d-$CF"|bc)
  done
  cp "$acc" "$CL/silent.mp4"
  TOTAL=$accdur; FOUT=$(echo "$TOTAL-1.8"|bc); RISER_T=25200; DING_T=34100
fi
echo "silent done TOTAL=$TOTAL"

# audio: music bed + 2 sfx
ffmpeg -nostdin -loglevel error -y -i "$CL/silent.mp4" -i "$MUSIC" -i "$RISER" -i "$DING" \
 -filter_complex "[1:a]atrim=0:$TOTAL,asetpts=N/SR/TB,afade=t=in:st=0:d=0.8,afade=t=out:st=$FOUT:d=1.8,volume=0.9[m]; \
   [2:a]adelay=${RISER_T}|${RISER_T},volume=0.55[s1]; \
   [3:a]adelay=${DING_T}|${DING_T},volume=0.5[s2]; \
   [m][s1][s2]amix=inputs=3:normalize=0:dropout_transition=0,alimiter=limit=0.95[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
echo "OUT=$OUT (mode=$MODE, with audio)"