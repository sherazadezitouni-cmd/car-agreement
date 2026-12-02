// Fabrique src/voix/<episode>2.ts à partir d'une voix déjà générée : mêmes fichiers audio, même minutage,
// mais les sous-titres reprennent le texte prononcé (minuscules, ponctuation), pour le style 2.
// Usage : node scripts/sous-titres-minuscules.mjs <episode>
import { readFileSync, writeFileSync } from "node:fs";

const episode = process.argv[2];
const { scenes } = await import(`./episodes/${episode}.mjs`);
const source = readFileSync(`src/voix/${episode}.ts`, "utf8");
const voix = JSON.parse(source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1));
for (const scene of scenes) {
  scene.blocs.forEach((bloc, k) => {
    voix[scene.id].captions[k].text = bloc.dit.replace(/^\[[^\]]*\]\s*/, "");
  });
}
writeFileSync(`src/voix/${episode}2.ts`, `// Fichier généré par scripts/sous-titres-minuscules.mjs ${episode} — ne pas modifier à la main.\nexport const voix = ${JSON.stringify(voix, null, 2)} as const;\n`);
console.log(`→ src/voix/${episode}2.ts`);
