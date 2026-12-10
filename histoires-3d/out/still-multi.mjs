// Usage : node out/still-multi.mjs <épisode> <Composition> <fichier.tsx> <dossier> scène:image[,image…] … [--vider]
//   --vider : efface d'abord les anciennes images <dossier>/<scène>-*.jpg des scènes demandées (pour une planche propre).
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { readFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
const tous = process.argv.slice(2);
const vider = tous.includes("--vider");
const [ep, id, fichier, dossier, ...demandes] = tous.filter((a) => !a.startsWith("--"));
mkdirSync(dossier, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const v = JSON.parse(readFileSync(`src/voix/${ep}.ts`, "utf8").replace(/^\/\/.*\r?\n/, "").replace("export const voix = ", "").replace(/ as const;\s*$/, ""));
const liste = [...readFileSync(fichier, "utf8").matchAll(/\{ id: "(\w+)", C: \w+(?:, extra: ([\d.]+))? \}/g)].map((m) => [m[1], m[2] ? +m[2] : 0.35]);
const debut = {};
let t = 0;
for (const [sid, ex] of liste) { debut[sid] = t; t += Math.ceil((v[sid].durationInSeconds + 0.15 + ex) * 30); }
const composition = await selectComposition({ serveUrl, id });
if (vider) {
  const scenes = new Set(demandes.map((d) => d.split(":")[0]));
  for (const f of readdirSync(dossier)) {
    const m = f.match(/^(\w+)-\d+\.jpg$/);
    if (m && scenes.has(m[1])) rmSync(join(dossier, f));
  }
}
for (const d of demandes) {
  const [scene, fr] = d.split(":");
  if (!(scene in debut) || !fr || fr.split(",").some((x) => !Number.isFinite(+x))) {
    throw new Error(`« ${d} » : écris <scène>:<images> (une scène par argument, ex. ville:200,262 devant:150). Scènes : ${Object.keys(debut).join(", ")}`);
  }
  for (const f of fr.split(",")) {
    const out = `${dossier}/${scene}-${f.padStart(3, "0")}.jpg`;
    await renderStill({ serveUrl, composition, frame: debut[scene] + +f, output: out, imageFormat: "jpeg", scale: 0.4, chromiumOptions: { gl: "angle" } });
    console.log(out);
  }
}
