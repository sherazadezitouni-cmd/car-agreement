// Images de casting de la troupe (compositions « Casting », « Propositions », « Portrait » de src/troupe/Casting.tsx).
// Usage (depuis la racine du studio) :
//   node out/casting.mjs troupe <dossier>                          → <dossier>/troupe.jpg : toute MA_TROUPE, prénom + rôle
//   node out/casting.mjs propositions <fichier.json> <dossier>     → <dossier>/<nom du fichier>.jpg : 2 à 6 looks, A, B, C…
//   node out/casting.mjs portrait <id> <dossier> [expression]      → <dossier>/portrait-<id>.jpg : gros plan + prénom
// Le fichier JSON des propositions : { "titre": "Quel look pour ton héros ?", "persos": [ { …DefPerso… }, … ] }
// (2 à 6 persos ; chaque perso peut ne donner que les champs utiles, le reste est complété).
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

const AIDE = `Utilisation :
  node out/casting.mjs troupe <dossier>
  node out/casting.mjs propositions <fichier.json> <dossier>
  node out/casting.mjs portrait <id> <dossier> [expression]
Exemples :
  node out/casting.mjs troupe out/casting
  node out/casting.mjs propositions out/casting/looks-heros.json out/casting
  node out/casting.mjs portrait malo out/casting joie`;

const stop = (msg) => {
  console.error(`✗ ${msg}\n\n${AIDE}`);
  process.exit(1);
};

const [mode, a, b, c] = process.argv.slice(2);
if (!mode) stop("Il manque ce qu'il faut rendre : troupe, propositions ou portrait.");
if (!existsSync("src/index.ts")) stop("Lance cette commande depuis la racine du studio (là où il y a le dossier src).");

let id;
let props = {};
let dossier;
let fichier;
if (mode === "troupe") {
  if (!a) stop("Il manque le dossier où ranger l'image (ex. out/casting).");
  id = "Casting";
  dossier = a;
  fichier = "troupe.jpg";
} else if (mode === "propositions") {
  if (!a) stop("Il manque le fichier JSON des propositions (ex. out/casting/looks-heros.json).");
  if (!b) stop("Il manque le dossier où ranger l'image (ex. out/casting).");
  if (!existsSync(a)) stop(`Le fichier « ${a} » n'existe pas.`);
  let json;
  try {
    json = JSON.parse(readFileSync(a, "utf8"));
  } catch (e) {
    stop(`Le fichier « ${a} » n'est pas un JSON valide : ${e.message}`);
  }
  const persos = Array.isArray(json) ? json : json.persos;
  if (!Array.isArray(persos) || persos.length < 2 || persos.length > 6) {
    stop(`Le fichier doit contenir « persos » : une liste de 2 à 6 persos (il y en a ${Array.isArray(persos) ? persos.length : 0}).`);
  }
  id = "Propositions";
  props = { titre: (Array.isArray(json) ? undefined : json.titre) ?? "Quel look ?", persos };
  dossier = b;
  fichier = `${basename(a).replace(/\.json$/i, "")}.jpg`;
} else if (mode === "portrait") {
  if (!a) {
    const ids = [...readFileSync("src/troupe/ma-troupe.ts", "utf8").matchAll(/^\s+id: "([^"]+)"/gm)].map((x) => x[1]);
    stop(`Il manque l'id du perso (dans src/troupe/ma-troupe.ts : ${ids.join(", ") || "aucun"}).`);
  }
  if (!b) stop("Il manque le dossier où ranger l'image (ex. out/casting).");
  id = "Portrait";
  props = { id: a, ...(c ? { expr: c } : {}) };
  dossier = b;
  fichier = `portrait-${a}${c ? `-${c}` : ""}.jpg`;
} else {
  stop(`« ${mode} » : je ne connais pas. Choisis troupe, propositions ou portrait.`);
}

mkdirSync(dossier, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const composition = await selectComposition({ serveUrl, id, inputProps: props });
const out = join(dossier, fichier);
const t0 = Date.now();
await renderStill({ serveUrl, composition, output: out, inputProps: props, imageFormat: "jpeg", jpegQuality: 90, chromiumOptions: { gl: "angle" }, logLevel: "error" });
console.log(out, `${((Date.now() - t0) / 1000).toFixed(1)} s`);
