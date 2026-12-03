// Miniature verticale d'un Short : un plan de l'épisode, rejoué en image fixe, sous 1 à 3 lignes de gros texte.
//   node tools/miniature.mjs <slug> <n° du plan> "LIGNE 1" "LIGNE 2" [--t 1.2] [--jaune 2]
//   --t      instant du plan en secondes (défaut 1,0 : choisis le moment le plus expressif)
//   --jaune  numéro de la ligne à mettre en jaune (le mot qui accroche)
// Sortie : out/<slug>/miniature.png (1080×1920). Ensuite : node tools/premiere-image.mjs final/<titre>.mp4 out/<slug>/miniature.png final/<titre> (miniature).mp4
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
const t = Number(opt('--t') ?? 1.0);
const jaune = Number(opt('--jaune') ?? 0);
const [slug, n, ...texts] = args;
if (!slug || n === undefined || !texts.length) {
  console.error('usage : node tools/miniature.mjs <slug> <n° du plan> "LIGNE 1" ["LIGNE 2"] [--t 1.2] [--jaune 2]');
  process.exit(1);
}
const ep = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'episodes', slug, 'episode.json'), 'utf8'));
const shot = ep.shots[Number(n)];
if (!shot) {
  console.error(`pas de plan ${n} (l'épisode en a ${ep.shots.length}, numérotés à partir de 0)`);
  process.exit(1);
}
const { vo, overlays, sfx, ...staged } = shot; // le plan sans sous-titres, textes ni sons
const lines = texts.map((text, i) => ({ text: text.toUpperCase(), ...(jaune === i + 1 ? { color: '#ffd23f' } : {}) }));
const OUT = path.join(ROOT, 'out', slug);
fs.mkdirSync(OUT, { recursive: true });
const props = path.join(OUT, 'miniature_props.json');
fs.writeFileSync(props, JSON.stringify({ slug, shot: staged, t, lines }));
const out = path.join(OUT, 'miniature.png');
const r = spawnSync('npx', ['remotion', 'still', 'Cover', out, `--props=${props}`, '--gl=angle', '--log=error'], { stdio: 'inherit', cwd: ROOT, shell: process.platform === 'win32' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(path.relative(ROOT, out));
