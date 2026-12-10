#!/bin/bash
# Ancienne version, Mac seulement (gardée pour les anciens studios). Utilise plutôt : node out/premiere-image.mjs (Mac et Windows).
# premiere-image.sh <vidéo> <miniature.png> <sortie.mp4>
# Ajoute la miniature comme toute première image (1 image = 1/30 s) pour que TikTok et YouTube
# la prennent comme couverture (règle maison du studio). Le son est décalé d'autant (silence).
set -e
V="$1"; C="$2"; S="$3"
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$V")
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$V")
H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$V")
D=$(python3 -c "n,d='$FPS'.split('/'); print(round(int(d)/int(n),6))")
ffmpeg -loglevel error -y \
  -loop 1 -framerate "$FPS" -t "$D" -i "$C" \
  -f lavfi -t "$D" -i anullsrc=r=48000:cl=stereo \
  -i "$V" \
  -filter_complex "[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},format=yuv420p,setsar=1[v0];[2:v]fps=${FPS},format=yuv420p,setsar=1[v1];[2:a]aresample=48000[a1];[v0][1:a][v1][a1]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$S"
echo "$S"
