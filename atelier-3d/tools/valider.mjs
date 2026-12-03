// Vérifie episode.json avec les règles du moteur (sons, accessoires, décors, poses inconnus…) et affiche les problèmes
// en clair. planche.mjs le lance avant de rendre ; à lancer aussi après chaque modification du builder.
//   node tools/valider.mjs <slug>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const slug = process.argv[2];
if (!slug) {
  console.error('usage : node tools/valider.mjs <slug>');
  process.exit(1);
}
const tmp = path.join(os.tmpdir(), `valider-${process.pid}.mjs`);
await build({ entryPoints: [path.join(ROOT, 'src', 'episode', 'validate.ts')], bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'error' });
const { validate } = await import(pathToFileURL(tmp).href);
fs.rmSync(tmp, { force: true });
const ep = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'episodes', slug, 'episode.json'), 'utf8'));
const problems = validate(ep);
if (problems.length) {
  console.error(`${problems.length} problème(s) dans ${slug} :\n- ` + problems.join('\n- '));
  process.exit(1);
}
console.log(`episode.json valide (${ep.shots.length} plans)`);
