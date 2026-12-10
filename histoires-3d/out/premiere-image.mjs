// premiere-image.mjs <vidéo> <miniature.png> <sortie.mp4>   (Mac, Windows, Linux : même chose que premiere-image.sh)
// Ajoute la miniature comme toute première image (1 image = 1/30 s) pour que TikTok et YouTube
// la prennent comme couverture (règle maison du studio). Le son est décalé d'autant (silence).
// ex. node out/premiere-image.mjs "out/Geant noir norm.mp4" out/couverture-geant.png "out/Geant noir.mp4"
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync } from "node:fs";
import { ffmpeg, ffprobe } from "../scripts/systeme.mjs";

const [V, C, S] = process.argv.slice(2);
if (!V || !C || !S) {
  console.error('Usage : node out/premiere-image.mjs "<vidéo>" <miniature.png> "<sortie.mp4>"');
  process.exit(1);
}
for (const f of [V, C]) {
  if (!existsSync(f)) {
    console.error(`❌ ${f} n'existe pas.`);
    process.exit(1);
  }
}
if (V === S) {
  console.error("❌ La sortie doit être un autre fichier que la vidéo d'entrée.");
  process.exit(1);
}
const lire = (champ) => ffprobe("-select_streams", "v:0", "-show_entries", `stream=${champ}`, "-of", "csv=p=0", V).split(/\r?\n/)[0].trim().replace(/,+$/, "");
const FPS = lire("r_frame_rate"); // ex. 30/1
const W = lire("width");
const H = lire("height");
const [n, d] = FPS.split("/").map(Number);
const D = String(Math.round(((d || 1) / n) * 1e6) / 1e6); // durée d'une image, ex. 0.033333
ffmpeg(
  "-loop", "1", "-framerate", FPS, "-t", D, "-i", C,
  "-f", "lavfi", "-t", D, "-i", "anullsrc=r=48000:cl=stereo",
  "-i", V,
  "-filter_complex",
  `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},format=yuv420p,setsar=1[v0];` +
    `[2:v]fps=${FPS},format=yuv420p,setsar=1[v1];[2:a]aresample=48000[a1];[v0][1:a][v1][a1]concat=n=2:v=1:a=1[v][a]`,
  "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", S,
);
console.log(S);
