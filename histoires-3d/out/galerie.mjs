// Galerie des lieux : rend une image par lieu (compositions « Galerie-<lieu> » de src/atelier/Galerie.tsx).
// Usage : node out/galerie.mjs <dossier> [lieux séparés par des virgules | tout] [plans : 0 | 1 | 0,1] [échelle]
//   node out/galerie.mjs out/galerie                       → tous les lieux, cadrage 0, échelle 0,5
//   node out/galerie.mjs out/galerie dos-baleine,quartier 0,1
//   node out/galerie.mjs out/galerie tout 0 1              → pleine résolution (1080 × 1920)
// Fichiers : <dossier>/<lieu>-<plan>.jpg, puis une planche <dossier>/planche.jpg si Python + Pillow (.venv) sont là.
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { pythonDuStudio } from "../scripts/systeme.mjs";

const [dossier = "out/galerie", lieux = "tout", plans = "0", echelle = "0.5"] = process.argv.slice(2);
mkdirSync(dossier, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const toutes = (await getCompositions(serveUrl)).filter((c) => c.id.startsWith("Galerie-"));
const voulus = lieux === "tout" ? toutes : lieux.split(",").map((l) => {
  const c = toutes.find((x) => x.id === `Galerie-${l.trim()}`);
  if (!c) throw new Error(`Lieu inconnu « ${l} ». Lieux : ${toutes.map((x) => x.id.slice(8)).join(", ")}`);
  return c;
});
for (const c of voulus) {
  for (const plan of plans.split(",")) {
    const inputProps = { plan: +plan };
    const composition = await selectComposition({ serveUrl, id: c.id, inputProps });
    const out = `${dossier}/${c.id.slice(8)}-${plan}.jpg`;
    const t0 = Date.now();
    await renderStill({ serveUrl, composition, output: out, inputProps, imageFormat: "jpeg", jpegQuality: 88, scale: +echelle, chromiumOptions: { gl: "angle" }, logLevel: "error" });
    console.log(out, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}
// Planche : toutes les images du dossier en une seule (5 par ligne), pour les montrer d'un coup.
// (Python du studio, .venv/bin/python sur Mac ou .venv\Scripts\python.exe sur Windows : voir scripts/systeme.mjs.)
const py = pythonDuStudio();
if (py?.venv) {
  const code = "import sys,glob,os;from PIL import Image;f=sorted(x for x in glob.glob(os.path.join(sys.argv[1],'*.jpg')) if 'planche' not in os.path.basename(x));w,h=270,480;S=Image.new('RGB',(w*min(5,len(f)),h*((len(f)+4)//5)));[S.paste(Image.open(x).resize((w,h)),((i%5)*w,(i//5)*h)) for i,x in enumerate(f)];S.save(os.path.join(sys.argv[1],'planche.jpg'),quality=85)";
  const r = spawnSync(py.cmd, ["-c", code, dossier], { stdio: "inherit", windowsHide: true });
  if (r.status === 0) console.log(join(dossier, "planche.jpg"));
}
