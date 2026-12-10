// Accélère les voix d'un épisode déjà généré (atempo), et recale durées et sous-titres.
// Usage : node scripts/accelere.mjs <épisode> <facteur> [scènes…]   (ex. node scripts/accelere.mjs larmes2 1.22)
// Avec des scènes, seules celles-là sont accélérées (utile après une régénération partielle).
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { execFileSync } from "node:child_process";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
const [ep, f, ...seules] = process.argv.slice(2);
const k = Number(f);
const fichier = `src/voix/${ep}.ts`;
const brut = readFileSync(fichier, "utf8");
const entete = brut.match(/^\/\/.*\r?\n/)?.[0] ?? "";
const v = JSON.parse(brut.replace(/^\/\/.*\r?\n/, "").replace("export const voix = ", "").replace(/ as const;\s*$/, ""));
for (const [id, s] of Object.entries(v)) {
  if (seules.length && !seules.includes(id)) {
    continue;
  }
  const mp3 = `public/${s.src}`;
  const tmp = mp3.replace(/(\.\w+)$/, ".tmp$1"); // .mp3 (ElevenLabs) ou .wav (brouillon)
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", mp3, "-filter:a", `atempo=${k}`, "-b:a", "128k", tmp]);
  renameSync(tmp, mp3);
  s.durationInSeconds = Math.round((s.durationInSeconds / k) * 1000) / 1000;
  for (const m of s.mots ?? []) {
    m.s = Math.round(m.s / k);
    m.e = Math.round(m.e / k);
  }
  for (const c of s.captions) {
    c.startMs = Math.round(c.startMs / k);
    c.endMs = Math.round(c.endMs / k);
  }
}
writeFileSync(fichier, `${entete}export const voix = ${JSON.stringify(v, null, 2)} as const;\n`);
const total = Object.values(v).reduce((t, s) => t + s.durationInSeconds, 0);
console.log(`${ep} accéléré ×${k} : ${total.toFixed(1)} s de voix`);
