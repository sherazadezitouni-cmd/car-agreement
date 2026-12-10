// Vérifications techniques d'une vidéo (Mac et Windows) : taille d'image, cadence, pistes, durée, poids, volume (LUFS),
// et la 1re image extraite dans out/controle/premiere-image.jpg (à lire pour voir la couverture).
// Usage : node out/controle-video.mjs "<vidéo.mp4>" [--sans-image]
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { ffmpeg, ffprobe, volumeLUFS } from "../scripts/systeme.mjs";

const args = process.argv.slice(2);
const video = args.find((a) => !a.startsWith("--"));
if (!video || !existsSync(video)) {
  console.error('Usage : node out/controle-video.mjs "<vidéo.mp4>" [--sans-image]');
  process.exit(1);
}
const info = JSON.parse(ffprobe("-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate", "-of", "json", video));
const v = info.streams.find((s) => s.codec_type === "video");
const audio = info.streams.filter((s) => s.codec_type === "audio").length;
const duree = Number(info.format.duration);
console.log(video);
console.log(`  image : ${v ? `${v.width}×${v.height}, ${v.r_frame_rate} i/s` : "AUCUNE piste vidéo"}`);
console.log(`  son : ${audio ? `${audio} piste(s) audio` : "AUCUNE piste audio"}`);
console.log(`  durée : ${duree.toFixed(2)} s`);
console.log(`  poids : ${(statSync(video).size / 1e6).toFixed(1)} Mo`);
if (audio) {
  const l = volumeLUFS(video);
  console.log(`  volume intégré : ${l === null ? "?" : `${l.toFixed(1)} LUFS`}`);
}
if (!args.includes("--sans-image") && v) {
  mkdirSync(join("out", "controle"), { recursive: true });
  const img = join("out", "controle", "premiere-image.jpg");
  ffmpeg("-i", video, "-frames:v", "1", img);
  console.log(`  1re image : ${img}`);
}
