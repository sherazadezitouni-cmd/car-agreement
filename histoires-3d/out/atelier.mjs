// Usage : node out/atelier.mjs <entrée.tsx> <dossier> <vues séparées par des virgules> ["réglages"] [échelle]
// Rend l'image fixe « Atelier » pour chaque vue (un seul bundle). Fichiers : <dossier>/vue-<n>[-<suffixe>].jpg
// Réglages (Mac et Windows, toujours entre guillemets doubles) : "extinction=0.5 geant=false pos=0,1.6,17"
//   nombre → nombre, true/false → oui/non, a,b,c → liste de nombres, le reste → texte. L'ancien format JSON marche encore.
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
const [entree, dossier, vues, extra = "{}", echelle = "0.5"] = process.argv.slice(2);
mkdirSync(dossier, { recursive: true });
// "extinction=0.5 pos=0,1.6,17" → { extinction: 0.5, pos: [0, 1.6, 17] } (sans guillemets internes : marche dans tous les terminaux).
const valeur = (v) => (v === "true" ? true : v === "false" ? false : /^-?[\d.]+(,-?[\d.]+)+$/.test(v) ? v.split(",").map(Number) : v !== "" && Number.isFinite(+v) ? +v : v);
const props = extra.trim().startsWith("{")
  ? JSON.parse(extra)
  : Object.fromEntries(extra.split(/[\s;]+/).filter(Boolean).map((kv) => { const [k, ...r] = kv.split("="); return [k, valeur(r.join("="))]; }));
const suffixe = Object.keys(props).length ? "-" + Object.entries(props).map(([k, v]) => `${k}${typeof v === "object" ? "x" : v}`).join("_").replace(/[^\w.-]/g, "") : "";
const serveUrl = await bundle({ entryPoint: entree });
for (const v of vues.split(",")) {
  const inputProps = { vue: +v, ...props };
  const composition = await selectComposition({ serveUrl, id: "Atelier", inputProps });
  const out = `${dossier}/vue-${v}${suffixe}.jpg`;
  const t0 = Date.now();
  await renderStill({ serveUrl, composition, output: out, inputProps, imageFormat: "jpeg", scale: +echelle, chromiumOptions: { gl: "angle" } });
  console.log(out, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
