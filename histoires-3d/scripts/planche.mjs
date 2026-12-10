// Assemble des images d'un dossier en une seule planche, pour les montrer d'un coup (Mac et Windows).
// Usage (depuis la racine du studio) : node scripts/planche.mjs <dossier> [début du nom] [--noms]
//   node scripts/planche.mjs out/atelier/<module> vue          → out/atelier/<module>/planche-vue.jpg (5 par ligne)
//   node scripts/planche.mjs out/controle <scène> --noms       → out/controle/planche-<scène>.jpg (6 par ligne, nom sous chaque image)
// Utilise le Python du studio (.venv, avec Pillow).
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync } from "node:fs";
import { join } from "node:path";
import { python } from "./systeme.mjs";

const args = process.argv.slice(2);
const noms = args.includes("--noms");
const [dossier, prefixe = ""] = args.filter((a) => !a.startsWith("--"));
if (!dossier || !existsSync(dossier)) {
  console.error("Usage : node scripts/planche.mjs <dossier> [début du nom] [--noms]");
  process.exit(1);
}
const sortie = join(dossier, `planche${prefixe ? `-${prefixe.replace(/[^\w.-]/g, "")}` : ""}.jpg`);
const [c, w, h] = noms ? [6, 432, 768] : [5, 270, 480];
const r = python(join("scripts", "outils", "planche.py"), [dossier, prefixe, sortie, String(c), String(w), String(h), noms ? "1" : "0"]);
process.exit(r.status);
