#!/bin/bash
# build-stop.sh <framesDir> <out.mp4>
set -e
FR="$1"; OUT="$2"
LIB="/Users/dan/Desktop/ubo-life-system/super-assistant/projects/edit-studio/library"
MUSIC="$LIB/music/Melody（Original Mix） - 南辰Music.m4a"
RISER="$LIB/sfx/升起（鋪陳）.wav"
DING="$LIB/sfx/叮.wav"
TOTAL=42.5; FOUT=40.7
ffmpeg -nostdin -loglevel error -y -framerate 12 -i "$FR/f%05d.jpg" \
 -i "$MUSIC" -i "$RISER" -i "$DING" \
 -filter_complex "[0:v]format=yuv420p,setsar=1[v]; \
   [1:a]atrim=0:$TOTAL,asetpts=N/SR/TB,afade=t=in:st=0:d=0.8,afade=t=out:st=$FOUT:d=1.8,volume=0.9[m]; \
   [2:a]adelay=28200|28200,volume=0.55[s1]; \
   [3:a]adelay=38100|38100,volume=0.5[s2]; \
   [m][s1][s2]amix=inputs=3:normalize=0:dropout_transition=0,alimiter=limit=0.95[a]" \
 -map "[v]" -map "[a]" -r 12 -c:v libx264 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$OUT"
echo "STOP OUT=$OUT"
