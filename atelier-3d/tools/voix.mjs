// La voix off d'un épisode avec ElevenLabs (clé dans le fichier .env : ELEVENLABS_API_KEY=…).
//   node tools/voix.mjs <slug>          → devis : sections, caractères (≈ crédits), rien n'est dépensé
//   node tools/voix.mjs <slug> --go     → génère la voix (dépense les crédits), la nettoie, puis cale chaque mot (align)
//   node tools/voix.mjs <slug> --go --refaire s02   → regénère seulement la section s02
// Règle maison : UNE seule voix, générée en UNE fois (le narrateur lit aussi les répliques, entre guillemets).
// Ne relance jamais --go « pour voir » : chaque génération est payée.
import '../scripts/env.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const slug = args[0];
if (!slug) {
  console.error('usage : node tools/voix.mjs <slug> [--go] [--refaire s01,s02]');
  process.exit(1);
}
const go = args.includes('--go');
const refaire = (args[args.indexOf('--refaire') + 1] || '').split(',').filter(x => args.includes('--refaire') && x);
const D = path.join(ROOT, 'public', 'episodes', slug);
const ep = JSON.parse(fs.readFileSync(path.join(D, 'episode.json'), 'utf8'));
const node = (...a) => {
  const r = spawnSync('node', a, { stdio: 'inherit', cwd: ROOT });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

if (!ep.voice?.id || ep.voice.id === 'A_CHOISIR') {
  console.error("Choisis d'abord la voix : node scripts/catalogue-voix.mjs, puis mets son ID dans voice.id (builder de l'épisode).");
  process.exit(1);
}
node(path.join(ROOT, 'tools', 'episode.mjs'), 'sections', slug);
const secs = JSON.parse(fs.readFileSync(path.join(D, 'sections.json'), 'utf8'));
const todo = secs.filter(s => refaire.length ? refaire.includes(s.id) : !s.file || !fs.existsSync(path.join(D, s.file)));
const chars = todo.reduce((a, s) => a + s.text.length, 0);
console.log(`\nÀ générer : ${todo.length} section(s), ${chars} caractères (≈ ${chars} crédits ElevenLabs), voix ${ep.voice.id}, modèle ${ep.voice.model || 'eleven_v4'}.`);
if (!go) {
  console.log('Rien n\'a été dépensé. Pour générer : node tools/voix.mjs ' + slug + ' --go');
  process.exit(0);
}
if (!process.env.ELEVENLABS_API_KEY) {
  console.error('Ajoute ta clé dans le fichier .env : ELEVENLABS_API_KEY=… (jamais dans le chat).');
  process.exit(1);
}
fs.mkdirSync(path.join(D, 'vo'), { recursive: true });
const pairs = [];
for (const s of todo) {
  const voice = Array.isArray(s.voice_id) ? s.voice_id[0] : s.voice_id;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: s.text, model_id: ep.voice.model || 'eleven_v4', language_code: ep.lang || 'fr', ...(ep.voice.settings ? { voice_settings: ep.voice.settings } : {}) }),
  });
  if (!res.ok) {
    console.error(`ElevenLabs ${res.status} sur ${s.id} : ${(await res.text()).slice(0, 400)}`);
    process.exit(1);
  }
  const src = path.join(D, 'vo', `${s.id}_elevenlabs.mp3`);
  fs.writeFileSync(src, Buffer.from(await res.arrayBuffer()));
  console.log(`✓ ${s.id} (${s.text.length} caractères)`);
  pairs.push(`${s.id}=${src}`);
}
// nettoyage (silences, volume, tempo) puis calage de chaque mot sur l'audio
node(path.join(ROOT, 'tools', 'episode.mjs'), 'fetch', slug, ...pairs);
node(path.join(ROOT, 'tools', 'episode.mjs'), 'align', slug);
console.log('\nVoix prête. Étape suivante : node tools/planche.mjs ' + slug + ' (cadrage sur le vrai minutage).');
