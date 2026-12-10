// Toute la chaîne du rendu final, en une commande (Mac et Windows) :
//   1. image + son bruts (Remotion, --gl=angle)   → out/<nom> brut.mp4
//   2. volume au standard TikTok/YouTube (−14 LUFS), image copiée → out/<nom> norm.mp4
//   3. la couverture (still 1080×1920)            → out/couverture-<id>.png
//   4. la couverture devient la 1re image          → out/<nom>.mp4  (premiere-image.mjs)
// Usage (depuis la racine du studio, en arrière-plan : ~7 min pour 75 s, ~9 min pour 100 s) :
//   node out/rendu-final.mjs <Compo> <Couverture> <id> "<nom>" [--depuis-brut]
//   ex. node out/rendu-final.mjs GeantNoir CouvertureGeant geant "Geant noir"
//   --depuis-brut : saute l'étape 1 (reprend out/<nom> brut.mp4 déjà rendu, pour refaire seulement le son et la couverture).
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg, lancer, remotion } from "../scripts/systeme.mjs";

const args = process.argv.slice(2);
const depuisBrut = args.includes("--depuis-brut");
const [compo, couverture, id, nom] = args.filter((a) => !a.startsWith("--"));
if (!compo || !couverture || !id || !nom) {
  console.error('Usage : node out/rendu-final.mjs <Compo> <Couverture> <id> "<nom>" [--depuis-brut]');
  process.exit(1);
}
const brut = join("out", `${nom} brut.mp4`);
const norm = join("out", `${nom} norm.mp4`);
const png = join("out", `couverture-${id}.png`);
const final = join("out", `${nom}.mp4`);
const etape = (n, texte) => console.log(`\n[${n}/4] ${texte}  (${new Date().toLocaleTimeString("fr-FR")})`);
const stop = (texte) => {
  console.error(`❌ ${texte}`);
  process.exit(1);
};

if (depuisBrut) {
  if (!existsSync(brut)) stop(`${brut} n'existe pas : relance sans --depuis-brut.`);
  console.log(`[1/4] repris : ${brut}`);
} else {
  etape(1, `Rendu de ${compo} → ${brut}`);
  if (remotion(["render", "src/index.ts", compo, brut, "--gl=angle", "--log=error"]).status !== 0) stop("le rendu a échoué (voir ci-dessus).");
}
etape(2, `Volume à −14 LUFS → ${norm}`);
ffmpeg("-i", brut, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", norm);
etape(3, `Couverture ${couverture} → ${png}`);
if (remotion(["still", "src/index.ts", couverture, png, "--gl=angle", "--log=error"]).status !== 0) stop("la couverture a échoué (voir ci-dessus).");
etape(4, `Couverture en 1re image → ${final}`);
if (lancer(process.execPath, [join("out", "premiere-image.mjs"), norm, png, final]).status !== 0) stop("premiere-image a échoué.");
console.log(`\n✓ Vidéo finale : ${final}`);
console.log(`  Contrôle : node out/controle-video.mjs "${final}"`);
