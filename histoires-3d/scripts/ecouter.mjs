// Fait écouter (ou regarder) un fichier son ou vidéo à l'utilisateur, sur Mac comme sur Windows.
// Usage : node scripts/ecouter.mjs <fichier> [--essai]
//   Mac : afplay (joue le son ici, rend la main à la fin) ; une vidéo s'ouvre dans le lecteur (open).
//   Windows : ouvre le fichier dans le lecteur par défaut (cmd /c start "" <fichier>), rend la main tout de suite.
//   Linux : xdg-open.
//   --essai : affiche seulement ce qui serait lancé, sans rien jouer.
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { MAC, commandeOuvrir, lancer, ouvrirAvecSysteme } from "./systeme.mjs";

const args = process.argv.slice(2);
const essai = args.includes("--essai");
const fichier = args.find((a) => !a.startsWith("--"));
if (!fichier) {
  console.error("Usage : node scripts/ecouter.mjs <fichier son ou vidéo> [--essai]");
  process.exit(1);
}
if (!existsSync(fichier)) {
  console.error(`❌ ${fichier} n'existe pas.`);
  process.exit(1);
}
const son = /\.(mp3|wav|m4a|aac|aiff?)$/i.test(fichier);
if (MAC && son) {
  if (essai) {
    console.log(`(essai) afplay ${resolve(fichier)}`);
    process.exit(0);
  }
  console.log(`♪ Lecture de ${fichier}…`);
  process.exit(lancer("afplay", [resolve(fichier)]).status);
}
if (essai) {
  const [cmd, a] = commandeOuvrir(fichier);
  console.log(`(essai) ${cmd} ${a.join(" ")}`);
  process.exit(0);
}
ouvrirAvecSysteme(fichier);
console.log(`♪ ${fichier} est ouvert dans le lecteur de l'ordinateur.`);
