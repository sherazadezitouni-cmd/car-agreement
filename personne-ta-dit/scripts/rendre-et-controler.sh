#!/usr/bin/env bash
# Rend une composition, puis contrôle la vidéo image par image et RÉPARE les images cassées.
# Pourquoi : le rendu produit de temps en temps une image abîmée (bandes répétées, décor incomplet). On repère tout changement
# brusque qui n'est pas un changement de plan attendu, on re-rend ces images une par une (les images isolées sortent bien),
# et on les recolle dans la vidéo.
# Usage : scripts/rendre-et-controler.sh <Composition> <sortie.mp4> "<images attendues séparées par des espaces>"
set -euo pipefail
COMP="$1"; SORTIE="$2"; ATTENDUES="${3:-}"
NAV=/opt/pw-browsers/chromium
TMP="$(mktemp -d)"
BRUT="$TMP/brut.mp4"
npx remotion render "$COMP" "$BRUT" --browser-executable="$NAV" --log=error
detecte() {
  ffmpeg -hide_banner -i "$1" -vf "select='gt(scene,0.12)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | sed 's/pts_time://' | awk '{printf "%d ", $1*30+0.5}'
}
suspectes() {
  python3 -c "
import sys
vus=[int(x) for x in sys.argv[1].split()]
att=[int(x) for x in sys.argv[2].split()]
print(' '.join(str(v) for v in vus if not any(abs(v-a)<=2 for a in att)))" "$1" "$ATTENDUES"
}
VUS="$(detecte "$BRUT")"
SUS="$(suspectes "$VUS")"
echo "changements détectés : $VUS"
echo "images suspectes     : ${SUS:-aucune}"
ENTREES=(); FILTRE="[0:v]null[v0]"; k=0
for n in $SUS; do
  for m in $((n-1)) "$n" $((n+1)); do
    npx remotion still "$COMP" "$TMP/$m.png" --frame="$m" --browser-executable="$NAV" --log=error
    k=$((k+1)); ENTREES+=(-i "$TMP/$m.png")
    FILTRE="$FILTRE;[v$((k-1))][$k:v]overlay=enable='eq(n,$m)'[v$k]"
  done
done
ffmpeg -v error -y -i "$BRUT" "${ENTREES[@]}" -filter_complex "$FILTRE" -map "[v$k]" -map 0:a -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p -c:a copy -movflags +faststart "$SORTIE"
FIN="$(detecte "$SORTIE")"
echo "après réparation, suspectes : $(suspectes "$FIN" | sed 's/^$/aucune/')"
ls -la "$SORTIE"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$SORTIE"
ffmpeg -hide_banner -i "$SORTIE" -vn -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated"
rm -rf "$TMP"
