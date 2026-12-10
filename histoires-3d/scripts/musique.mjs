// La musique de fond du studio (public/musique/fond.mp3), sur Mac comme sur Windows.
// Usage (depuis la racine du studio) :
//   node scripts/musique.mjs                 → les 5 mp3 les plus récents du dossier Téléchargements + l'état de fond.mp3
//   node scripts/musique.mjs "<fichier.mp3>" → le range comme public/musique/fond.mp3 (l'ancien devient fond-ancien.mp3),
//                                              puis affiche sa durée, son volume et le MUSIQUE_VOLUME conseillé
//   node scripts/musique.mjs --mesure        → durée, volume (LUFS) et MUSIQUE_VOLUME conseillé pour fond.mp3
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { duree, volumeLUFS } from "./systeme.mjs";

const FOND = join("public", "musique", "fond.mp3");
const arg = process.argv[2];
const fmt = (s) => `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")} s`;

const mesurer = (f) => {
  const d = duree(f);
  const l = volumeLUFS(f);
  console.log(`  durée : ${fmt(d)}${d < 90 ? "  (courte : elle bouclera ; une piste plus longue évite une coupure audible)" : ""}`);
  if (l === null) {
    console.log("  volume : impossible à mesurer");
    return;
  }
  // Le volume 0,1 du géant est réglé pour une musique à -16,5 LUFS.
  const conseil = 0.1 * 10 ** (-(l + 16.5) / 20);
  console.log(`  volume : ${l.toFixed(1)} LUFS → MUSIQUE_VOLUME conseillé : ${conseil.toFixed(2)} (0,1 pour -16,5 LUFS)`);
};

if (!arg) {
  const tele = join(homedir(), "Downloads");
  const mp3 = existsSync(tele)
    ? readdirSync(tele).filter((f) => /\.mp3$/i.test(f)).map((f) => ({ f: join(tele, f), t: statSync(join(tele, f)).mtimeMs })).sort((a, b) => b.t - a.t).slice(0, 5)
    : [];
  console.log(mp3.length ? `mp3 les plus récents dans ${tele} :` : `Aucun mp3 dans ${tele}.`);
  for (const { f, t } of mp3) console.log(`  ${new Date(t).toLocaleString("fr-FR")}  ${f}`);
  console.log(existsSync(FOND) ? `${FOND} : en place` : `${FOND} : absente (la vidéo sortira sans musique)`);
  process.exit(0);
}
if (arg === "--mesure") {
  if (!existsSync(FOND)) {
    console.error(`❌ ${FOND} n'existe pas encore.`);
    process.exit(1);
  }
  console.log(FOND);
  mesurer(FOND);
  process.exit(0);
}
if (!existsSync(arg)) {
  console.error(`❌ ${arg} n'existe pas.`);
  process.exit(1);
}
duree(arg); // vérifie que c'est bien un fichier audio lisible
mkdirSync(join("public", "musique"), { recursive: true });
if (existsSync(FOND)) renameSync(FOND, join("public", "musique", "fond-ancien.mp3"));
copyFileSync(arg, FOND);
console.log(`✓ Musique rangée : ${FOND}`);
mesurer(FOND);
