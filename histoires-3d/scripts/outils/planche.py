# Assemble des images en une planche (pour les montrer d'un coup). Appelé par scripts/planche.mjs.
# Usage : planche.py <dossier> <début du nom> <sortie.jpg> <colonnes> <largeur> <hauteur> <noms 0|1>
import glob, os, sys
from PIL import Image, ImageDraw
d, prefixe, sortie, c, w, h, noms = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7] == "1"
fs = sorted(f for f in glob.glob(os.path.join(d, prefixe + "*.jpg")) + glob.glob(os.path.join(d, prefixe + "*.png"))
            if not os.path.basename(f).startswith("planche") and os.path.abspath(f) != os.path.abspath(sortie))
if not fs:
    sys.exit(f"Aucune image « {prefixe}*.jpg » dans {d}")
c = min(c, len(fs)); r = (len(fs) + c - 1) // c; haut = 22 if noms else 0
P = Image.new("RGB", (c * w, r * (h + haut)), "white"); D = ImageDraw.Draw(P)
for i, f in enumerate(fs):
    x, y = (i % c) * w, (i // c) * (h + haut)
    P.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y + haut))
    if noms:
        D.text((x + 6, y + 4), os.path.basename(f), fill="black")
P.save(sortie, quality=85)
print(sortie, f"({len(fs)} images)")
