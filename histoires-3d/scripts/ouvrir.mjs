// Ouvre un fichier ou un dossier pour l'utilisateur, sur Mac comme sur Windows.
// Usage : node scripts/ouvrir.mjs <fichier|dossier> [--essai]
//   .env, .txt, .md → l'éditeur de texte (TextEdit sur Mac, Bloc-notes sur Windows) ;
//   un dossier → le Finder (Mac) ou l'Explorateur (Windows) ; le reste → l'application par défaut.
//   --essai : affiche seulement ce qui serait lancé.
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync, statSync } from "node:fs";
import { basename } from "node:path";
import { commandeOuvrir, ouvrirAvecSysteme } from "./systeme.mjs";

const args = process.argv.slice(2);
const essai = args.includes("--essai");
const chemin = args.find((a) => !a.startsWith("--"));
if (!chemin) {
  console.error("Usage : node scripts/ouvrir.mjs <fichier|dossier> [--essai]");
  process.exit(1);
}
if (!existsSync(chemin)) {
  console.error(`❌ ${chemin} n'existe pas.`);
  process.exit(1);
}
const dossier = statSync(chemin).isDirectory();
const opts = { dossier, texte: !dossier && (/^\.env/.test(basename(chemin)) || /\.(txt|md)$/i.test(chemin)) };
if (essai) {
  const [cmd, a] = commandeOuvrir(chemin, opts);
  console.log(`(essai) ${cmd} ${a.join(" ")}`);
  process.exit(0);
}
ouvrirAvecSysteme(chemin, opts);
console.log(`✓ Ouvert : ${chemin}`);
