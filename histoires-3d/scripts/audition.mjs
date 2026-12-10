// Fait dire la même phrase à plusieurs voix, dans l'ordre, pour comparer à l'oreille.
// Usage : node scripts/audition.mjs "<phrase>" <idVoix1> <idVoix2> ...
// Écrit out/audition.mp3 (une seconde de silence entre chaque voix).
// Gratuit, sans ElevenLabs : node scripts/audition.mjs --aigue [fichier.mp3]
//   → out/audition-aigue.mp3 : la même audition « petite voix » (×1,2 et +3 demi-tons), pour entendre le narrateur final.
// À écouter : node scripts/ecouter.mjs out/audition.mp3  (Mac et Windows)
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import "./env.mjs";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { ffmpeg } from "./systeme.mjs";

const stop = (...lignes) => {
  console.error(lignes.join("\n"));
  process.exit(1);
};
const [phrase, ...ids] = process.argv.slice(2);
if (phrase === "--aigue") {
  const source = ids[0] ?? "out/audition.mp3";
  if (!existsSync(source)) stop(`❌ ${source} n'existe pas : fais d'abord l'audition (node scripts/audition.mjs "<phrase>" <id1> <id2>…).`);
  ffmpeg("-i", source, "-af", "atempo=1.2,asetrate=44100*1.189207,aresample=44100,atempo=0.840896", "out/audition-aigue.mp3");
  console.log("→ out/audition-aigue.mp3  (à écouter : node scripts/ecouter.mjs out/audition-aigue.mp3)");
  process.exit(0);
}
if (!phrase || ids.length === 0) {
  stop('Utilisation : node scripts/audition.mjs "<1re phrase de ton script>" <voice_id 1> <voice_id 2> …');
}
if (!process.env.ELEVENLABS_API_KEY) {
  stop(
    "❌ Pas de clé ElevenLabs (ligne ELEVENLABS_API_KEY= vide ou absente dans .env) : rien n'a été généré.",
    "   → Colle ta clé dans .env, puis vérifie-la : node scripts/verifier-elevenlabs.mjs",
  );
}
const mauvais = ids.filter((id) => !/^[A-Za-z0-9]{12,}$/.test(id));
if (mauvais.length) {
  stop(`❌ Ce n'est pas un identifiant de voix ElevenLabs : ${mauvais.join(", ")} (rien n'a été généré).`);
}
mkdirSync("out/audition", { recursive: true });
const fichiers = [];
for (const [i, id] of ids.entries()) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ text: phrase, model_id: "eleven_v4", language_code: "fr", voice_settings: { speed: 1.15 } }),
  });
  if (!r.ok) {
    console.log(`Voix ${i + 1} (${id}) : erreur ${r.status} ${(await r.text()).slice(0, 160)}`);
    continue;
  }
  const f = `out/audition/${i + 1}.mp3`;
  writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  fichiers.push(f);
  console.log(`Voix ${i + 1} : ${id}`);
}
if (fichiers.length === 0) {
  stop("❌ Aucune voix n'a parlé (voir les erreurs ci-dessus). Vérifie la clé et les voix : node scripts/verifier-elevenlabs.mjs --voix " + ids.join(","));
}
// Assemble : chaque voix normalisée au même volume, séparée par 1 s de silence.
const entrees = fichiers.flatMap((f) => ["-i", f]);
const silences = fichiers.slice(1).flatMap(() => ["-f", "lavfi", "-t", "1", "-i", "anullsrc=r=44100:cl=mono"]);
const norme = "loudnorm=I=-14:TP=-1:LRA=7,aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono";
const parties = fichiers.map((_, i) => `[${i}]${norme}[a${i}]`);
const blancs = fichiers.slice(1).map((_, i) => `[${fichiers.length + i}]aformat=sample_fmts=fltp[s${i}]`);
const ordre = fichiers.map((_, i) => (i === 0 ? `[a0]` : `[s${i - 1}][a${i}]`)).join("");
const filtre = [...parties, ...blancs, `${ordre}concat=n=${fichiers.length * 2 - 1}:v=0:a=1[o]`].join(";");
ffmpeg(...entrees, ...silences, "-filter_complex", filtre, "-map", "[o]", "out/audition.mp3");
rmSync("out/audition", { recursive: true, force: true });
console.log("→ out/audition.mp3  (à écouter : node scripts/ecouter.mjs out/audition.mp3)");
