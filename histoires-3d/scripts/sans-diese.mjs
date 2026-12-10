// Vérifie qu'il n'y a AUCUN « # » dans les textes de publication (règle du studio : pas de hashtag).
// Usage : node scripts/sans-diese.mjs <fichier> [fichier…]
// Affiche le nombre de « # » par fichier (et les lignes concernées). Code 0 = aucun, 1 = au moins un.
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync, readFileSync } from "node:fs";

const fichiers = process.argv.slice(2);
if (!fichiers.length) {
  console.error("Usage : node scripts/sans-diese.mjs <fichier> [fichier…]");
  process.exit(1);
}
let total = 0;
for (const f of fichiers) {
  if (!existsSync(f)) {
    console.error(`❌ ${f} n'existe pas.`);
    process.exit(1);
  }
  const lignes = readFileSync(f, "utf8").split(/\r?\n/);
  const n = lignes.reduce((t, l) => t + (l.match(/#/g)?.length ?? 0), 0);
  total += n;
  console.log(`${f} : ${n} « # »${n ? "" : " ✅"}`);
  lignes.forEach((l, k) => l.includes("#") && console.log(`   ligne ${k + 1} : ${l.trim().slice(0, 120)}`));
}
process.exit(total ? 1 : 0);
