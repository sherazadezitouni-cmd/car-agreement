// Infos sur la voix d'un épisode (gratuit, rien n'est généré), sur Mac comme sur Windows.
// Usage (depuis la racine du studio) :
//   node scripts/infos.mjs devis <id>                       → caractères à générer (total et par voix) = le coût ElevenLabs
//   node scripts/infos.mjs durees <id>                      → durée de chaque scène + total
//   node scripts/infos.mjs mots <id> <scène>                → chaque mot de la scène avec son image (30 i/s)
//   node scripts/infos.mjs debuts <id> <fichier.tsx>        → début de chaque scène (s) dans la vidéo finale (+1 image de couverture)
//   node scripts/infos.mjs narration <id>                   → out/voix-<id>.mp3 : toutes les scènes à la suite, pour l'écouter
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ffmpeg, lireVoix } from "./systeme.mjs";

const [quoi, id, extra] = process.argv.slice(2);
const AIDE = "Usage : node scripts/infos.mjs devis|durees|narration <id>  ·  mots <id> <scène>  ·  debuts <id> <fichier.tsx>";
if (!quoi || !id) {
  console.error(AIDE);
  process.exit(1);
}

if (quoi === "devis") {
  const f = join("scripts", "episodes", `${id}.mjs`);
  if (!existsSync(f)) {
    console.error(`❌ ${f} n'existe pas.`);
    process.exit(1);
  }
  const { scenes } = await import(pathToFileURL(resolve(f)).href);
  const parVoix = {};
  let total = 0;
  for (const s of scenes) {
    for (const b of s.blocs) {
      const qui = b.qui ?? (b.voix ? `voix ${b.voix}` : "narrateur");
      parVoix[qui] = (parVoix[qui] ?? 0) + b.dit.length;
      total += b.dit.length;
    }
  }
  console.log(`Caractères : ${total}`);
  for (const [qui, n] of Object.entries(parVoix)) console.log(`  ${qui.padEnd(12)} ${n}`);
  console.log("(Les [indications] comptent aussi. Compare avec les caractères restants : node scripts/verifier-elevenlabs.mjs)");
} else if (quoi === "durees") {
  const v = lireVoix(id);
  let t = 0;
  for (const [k, s] of Object.entries(v)) {
    t += s.durationInSeconds;
    console.log(`${k.padEnd(12)} ${s.durationInSeconds.toFixed(1)} s`);
  }
  console.log(`TOTAL voix : ${t.toFixed(1)} s`);
} else if (quoi === "mots") {
  const v = lireVoix(id);
  if (!extra || !v[extra]) {
    console.error(`Précise la scène. Scènes : ${Object.keys(v).join(", ")}`);
    process.exit(1);
  }
  if (!v[extra].mots) {
    console.error("Pas de minutage mot à mot pour cette scène (voix brouillon) : seuls les débuts de blocs sont connus.");
    process.exit(1);
  }
  for (const m of v[extra].mots) console.log(`${String(Math.round(m.s * 0.03)).padStart(4)}  ${m.w}`);
} else if (quoi === "debuts") {
  if (!extra || !existsSync(extra)) {
    console.error("Précise le fichier de montage, ex. : node scripts/infos.mjs debuts geant src/episodes/geant/Geant.tsx");
    process.exit(1);
  }
  const v = lireVoix(id);
  let t = 1; // la couverture ajoutée en 1re image
  const sortie = [];
  for (const m of readFileSync(extra, "utf8").matchAll(/\{ id: "(\w+)", C: \w+(?:, extra: ([\d.]+))? \}/g)) {
    sortie.push(`${m[1]} ${(t / 30).toFixed(2)}`);
    t += Math.ceil((v[m[1]].durationInSeconds + 0.15 + (m[2] ? +m[2] : 0.35)) * 30);
  }
  console.log(sortie.join(", "));
} else if (quoi === "narration") {
  const v = lireVoix(id);
  mkdirSync("out", { recursive: true });
  const liste = join("out", `liste-voix-${id}.txt`);
  // Chemins absolus avec des « / » : ffmpeg les comprend sur Mac comme sur Windows.
  writeFileSync(liste, Object.values(v).map((s) => `file '${resolve("public", s.src).replace(/\\/g, "/").replace(/'/g, "'\\''")}'`).join("\n"));
  const sortie = join("out", `voix-${id}.mp3`);
  ffmpeg("-f", "concat", "-safe", "0", "-i", liste, "-c:a", "libmp3lame", "-b:a", "192k", sortie);
  rmSync(liste);
  console.log(`→ ${sortie}  (à écouter : node scripts/ecouter.mjs ${sortie})`);
} else {
  console.error(AIDE);
  process.exit(1);
}
