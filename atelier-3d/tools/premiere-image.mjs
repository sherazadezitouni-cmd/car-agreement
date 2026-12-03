// Met la miniature en toute première image de la vidéo (1 image = 1/30 s) : TikTok et YouTube la prennent alors
// comme couverture, et le Short s'affiche avec ta miniature dans le flux et sur ta chaîne. Le son est décalé d'autant.
//   node tools/premiere-image.mjs <vidéo.mp4> <miniature.png> <sortie.mp4>
import { spawnSync } from 'node:child_process';

const [V, C, S] = process.argv.slice(2);
if (!V || !C || !S) {
  console.error('usage : node tools/premiere-image.mjs <vidéo.mp4> <miniature.png> <sortie.mp4>');
  process.exit(1);
}
const probe = e => spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', `stream=${e}`, '-of', 'csv=p=0', V], { encoding: 'utf8' }).stdout.trim();
const fps = probe('r_frame_rate'), W = probe('width'), H = probe('height');
const [n, d] = fps.split('/').map(Number);
const D = (d / n).toFixed(6);
const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y',
  '-loop', '1', '-framerate', fps, '-t', D, '-i', C,
  '-f', 'lavfi', '-t', D, '-i', 'anullsrc=r=48000:cl=stereo',
  '-i', V,
  '-filter_complex', `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${fps},format=yuv420p,setsar=1[v0];[2:v]fps=${fps},format=yuv420p,setsar=1[v1];[2:a]aresample=48000[a1];[v0][1:a][v1][a1]concat=n=2:v=1:a=1[v][a]`,
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', S], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(S);
