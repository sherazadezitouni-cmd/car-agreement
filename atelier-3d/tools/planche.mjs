// Planche-contact d'un épisode : une image par plan (à 60 % du plan), assemblées en grille.
// Sert à vérifier le cadrage AVANT de payer la voix (avec le minutage estimé) puis après l'alignement.
//   node tools/planche.mjs <slug> [--at 0.6] [--plans 0,3,5]
// Sortie : out/<slug>/planche.jpg (et les images seules dans out/lab/<slug>_NN.jpg)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const slug = args[0];
if (!slug) {
  console.error('usage : node tools/planche.mjs <slug> [--at 0.6] [--plans 0,3,5]');
  process.exit(1);
}
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const at = Number(opt('--at') ?? 0.6);
const D = path.join(ROOT, 'public', 'episodes', slug);
const timing = JSON.parse(fs.readFileSync(path.join(D, 'timing.json'), 'utf8'));
const ep = JSON.parse(fs.readFileSync(path.join(D, 'episode.json'), 'utf8'));
const fps = timing.fps || 30;
const only = opt('--plans')?.split(',').map(Number);
const jobs = timing.shots
  .map((s, i) => ({ i, frame: Math.round((s.start + at * s.dur) * fps) }))
  .filter(j => !only || only.includes(j.i))
  .map(j => ({ out: `${slug}_${String(j.i).padStart(2, '0')}`, id: 'Episode', props: { slug }, frame: j.frame }));
const v = spawnSync('node', [path.join(ROOT, 'tools', 'valider.mjs'), slug], { stdio: 'inherit', cwd: ROOT });
if (v.status !== 0) process.exit(1);
const OUT = path.join(ROOT, 'out', slug);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'out', 'lab'), { recursive: true });
const jobsFile = path.join(OUT, 'planche_jobs.json');
fs.writeFileSync(jobsFile, JSON.stringify(jobs, null, 1));
const r = spawnSync('node', [path.join(ROOT, 'tools', 'stills.cjs'), jobsFile], { stdio: 'inherit', cwd: ROOT });
if (r.status !== 0) process.exit(r.status ?? 1);

// grille : 4 colonnes en vertical (Short), 3 en horizontal ; plans dans l'ordre, de gauche à droite puis de haut en bas (pas de texte : certains ffmpeg n'ont pas drawtext)
const vertical = ep.format === 'short';
const cols = vertical ? 4 : 3;
const w = vertical ? 300 : 480;
const tmp = path.join(OUT, 'planche_tmp');
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
let n = 0;
for (const j of jobs) {
  const src = path.join(ROOT, 'out', 'lab', `${j.out}.jpg`);
  if (!fs.existsSync(src)) continue;
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', `scale=${w}:-2`, path.join(tmp, `${String(n++).padStart(3, '0')}.jpg`)], { stdio: 'inherit' });
}
const rows = Math.ceil(n / cols);
const sheet = path.join(OUT, 'planche.jpg');
const f = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, '%03d.jpg'), '-vf', `tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', sheet], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
if (f.status !== 0) process.exit(f.status ?? 1);
console.log(`planche : ${path.relative(ROOT, sheet)} (${n} plans)`);
