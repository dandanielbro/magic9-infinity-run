#!/bin/bash
# build.sh <imgdir-with-sc1..sc9.png> <out.mp4>
set -e
SRC="$1"; OUT="$2"
WORK=/private/tmp/claude-501/s/381116688135/scratchpad
CAPS="$WORK/caps"
CL="$WORK/clips"; rm -rf "$CL"; mkdir -p "$CL"
LOGO="/Users/dan/Desktop/ubo-life-system/work/2026-12-23-公益路跑網站/影片素材/logo-完整版-去背.png"
DUR=(5.5 5 4.5 4.5 5 4 4.5 4.5 5)
CF=0.6

# per-scene clip: Ken Burns zoom + caption (sc1..sc8), sc9 = sky + logo
for i in $(seq 1 9); do
  d=${DUR[$((i-1))]}
  img="$SRC/sc$i.png"
  if [ "$i" -eq 9 ]; then
    # sky + logo fade-in centered in safe zone
    ffmpeg -nostdin -loglevel error -y -loop 1 -t $d -i "$img" -loop 1 -t $d -i "$LOGO" \
      -filter_complex "[0:v]scale=1414:2496,zoompan=z='min(zoom+0.0004,1.08)':d=$(echo "$d*30/1"|bc):x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30,setsar=1[bg]; \
        [1:v]scale=760:-1,format=rgba,fade=t=in:st=0.6:d=0.7:alpha=1[lg]; \
        [bg][lg]overlay=(W-w)/2:(H-h)/2:format=auto,format=yuv420p[v]" \
      -map "[v]" -r 30 "$CL/c$i.mp4"
  else
    cap="$CAPS/cap$i.png"
    ffmpeg -nostdin -loglevel error -y -loop 1 -t $d -i "$img" -loop 1 -t $d -i "$cap" \
      -filter_complex "[0:v]scale=1414:2496,zoompan=z='min(zoom+0.00055,1.09)':d=$(echo "$d*30/1"|bc):x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30,setsar=1[bg]; \
        [1:v]format=rgba,fade=t=in:st=0.4:d=0.5:alpha=1,fade=t=out:st=$(echo "$d-0.5"|bc):d=0.5:alpha=1[cap]; \
        [bg][cap]overlay=0:0:format=auto,format=yuv420p[v]" \
      -map "[v]" -r 30 "$CL/c$i.mp4"
  fi
  echo "clip $i ok"
done

# xfade concat
acc="$CL/c1.mp4"; accdur=${DUR[0]}
for i in $(seq 2 9); do
  d=${DUR[$((i-1))]}
  off=$(echo "$accdur-$CF"|bc)
  ffmpeg -nostdin -loglevel error -y -i "$acc" -i "$CL/c$i.mp4" \
    -filter_complex "[0][1]xfade=transition=fade:duration=$CF:offset=$off,format=yuv420p[v]" \
    -map "[v]" -r 30 "$CL/acc$i.mp4"
  acc="$CL/acc$i.mp4"
  accdur=$(echo "$accdur+$d-$CF"|bc)
  echo "merged $i (total ~${accdur}s)"
done
SILENT="$CL/silent.mp4"; cp "$acc" "$SILENT"
echo "silent done dur=~${accdur}s"

# ---- audio: music bed + 2 subtle sfx ----
LIB="/Users/dan/Desktop/ubo-life-system/super-assistant/projects/edit-studio/library"
MUSIC="$LIB/music/Melody（Original Mix） - 南辰Music.m4a"
RISER="$LIB/sfx/升起（鋪陳）.wav"
DING="$LIB/sfx/叮.wav"
TOTAL=$accdur
FOUT=$(echo "$TOTAL-1.8"|bc)
# riser into paper-plane takeoff (sc7 ~24.9s) ; ding at logo reveal (~33.6s)
ffmpeg -nostdin -loglevel error -y -i "$SILENT" -i "$MUSIC" -i "$RISER" -i "$DING" \
 -filter_complex "[1:a]atrim=0:$TOTAL,asetpts=N/SR/TB,afade=t=in:st=0:d=0.8,afade=t=out:st=$FOUT:d=1.8,volume=0.9[m]; \
   [2:a]adelay=24300|24300,volume=0.55[s1]; \
   [3:a]adelay=33600|33600,volume=0.5[s2]; \
   [m][s1][s2]amix=inputs=3:normalize=0:dropout_transition=0,alimiter=limit=0.95[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
echo "OUT=$OUT dur=~${accdur}s (with audio)"
