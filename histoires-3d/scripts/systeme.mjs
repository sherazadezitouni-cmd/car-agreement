// Petits outils communs pour que le studio marche pareil sur Mac, Windows (et Linux).
// Aucun shell : chaque programme est lancé directement avec ses arguments (pas de souci de guillemets ni d'espaces).
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

export const SYS = process.platform; // "darwin" (Mac), "win32" (Windows), "linux"
export const WIN = SYS === "win32";
export const MAC = SYS === "darwin";

// Lance un programme et attend la fin. Renvoie { status, stdout, stderr }. Arrête tout si le programme est introuvable.
export const lancer = (cmd, args, { silencieux = false, env, cwd } = {}) => {
  const r = spawnSync(cmd, args, {
    encoding: "utf8",
    stdio: silencieux ? ["ignore", "pipe", "pipe"] : "inherit",
    env: env ? { ...process.env, ...env } : process.env,
    cwd,
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (r.error?.code === "ENOENT") {
    console.error(`❌ Programme introuvable : ${cmd}. Vérifie les outils : node "<skill>/scripts/verifier-outils.mjs"`);
    process.exit(2);
  }
  if (r.error) throw r.error;
  return { status: r.status ?? 1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
};

// ffmpeg / ffprobe (installés à l'étape 2). Lève une erreur claire si ffmpeg échoue.
export const ffmpeg = (...args) => {
  const r = lancer("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { silencieux: true });
  if (r.status !== 0) throw new Error(`ffmpeg a échoué : ${r.stderr.trim().slice(-800)}`);
  return r;
};
export const ffprobe = (...args) => {
  const r = lancer("ffprobe", ["-v", "error", ...args], { silencieux: true });
  if (r.status !== 0) throw new Error(`ffprobe a échoué : ${r.stderr.trim().slice(-400)}`);
  return r.stdout.trim();
};
export const duree = (fichier) => Number(ffprobe("-show_entries", "format=duration", "-of", "csv=p=0", fichier));

// Volume intégré (LUFS) d'un fichier audio ou vidéo, mesuré par ffmpeg (ebur128).
export const volumeLUFS = (fichier) => {
  const r = lancer("ffmpeg", ["-hide_banner", "-nostats", "-i", fichier, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], { silencieux: true });
  const m = [...r.stderr.matchAll(/\bI:\s+(-?[\d.]+)\s+LUFS/g)].at(-1);
  return m ? Number(m[1]) : null;
};

// Le Python du studio (.venv créé à l'installation, avec Pillow) ; sinon le Python de l'ordinateur.
export const pythonDuStudio = () => {
  const venv = WIN ? join(".venv", "Scripts", "python.exe") : join(".venv", "bin", "python");
  if (existsSync(venv)) return { cmd: resolve(venv), venv: true };
  for (const p of WIN ? ["py", "python", "python3"] : ["python3", "python"]) {
    const r = spawnSync(p, ["--version"], { encoding: "utf8", windowsHide: true });
    if (!r.error && r.status === 0 && /Python 3/.test(`${r.stdout}${r.stderr}`)) return { cmd: p, venv: false };
  }
  return null;
};
// Lance un script Python en UTF-8 (sous Windows, sans ça, les accents et les flèches font planter l'affichage).
export const python = (script, args = [], opts = {}) => {
  const py = pythonDuStudio();
  if (!py) {
    console.error("❌ Python introuvable (ni .venv dans le studio, ni Python sur l'ordinateur). Vérifie : node \"<skill>/scripts/verifier-outils.mjs\"");
    process.exit(2);
  }
  return lancer(py.cmd, [script, ...args], { ...opts, env: { PYTHONUTF8: "1", PYTHONIOENCODING: "utf-8", ...(opts.env ?? {}) } });
};

// Le programme « remotion » du studio, lancé avec Node (pas de npx : sous Windows, npx.cmd / npx.ps1 posent problème).
export const remotionCli = () => {
  const req = createRequire(join(process.cwd(), "package.json"));
  let pkg;
  try {
    pkg = req.resolve("@remotion/cli/package.json");
  } catch {
    console.error("❌ Remotion introuvable : lance cette commande depuis la racine du studio (là où il y a package.json),");
    console.error("   et vérifie que l'installation est finie (dossier node_modules).");
    process.exit(2);
  }
  const bin = JSON.parse(readFileSync(pkg, "utf8")).bin;
  return join(pkg, "..", typeof bin === "string" ? bin : bin.remotion);
};
export const remotion = (args) => lancer(process.execPath, [remotionCli(), ...args]);

// Ouvre un fichier ou un dossier avec l'application par défaut de l'ordinateur, sans attendre.
// texte = true : éditeur de texte (TextEdit sur Mac, Bloc-notes sur Windows), pour .env et les .txt.
// dossier = true : le Finder (Mac) ou l'Explorateur (Windows).
export const commandeOuvrir = (chemin, { texte = false, dossier = false } = {}) => {
  const abs = resolve(chemin);
  if (MAC) return ["open", texte ? ["-e", abs] : [abs]];
  if (WIN) {
    if (texte) return ["notepad.exe", [abs]];
    if (dossier) return ["explorer.exe", [abs]];
    // « start » est une commande de cmd.exe : on lui passe la ligne telle quelle (chemin entre guillemets).
    return ["cmd.exe", ["/d", "/s", "/c", `"start "" "${abs}""`], { windowsVerbatimArguments: true }];
  }
  return ["xdg-open", [abs]];
};
export const ouvrirAvecSysteme = (chemin, opts) => {
  const [cmd, args, extra = {}] = commandeOuvrir(chemin, opts);
  const p = spawn(cmd, args, { detached: true, stdio: "ignore", windowsHide: false, ...extra });
  p.on("error", (e) => console.error(`❌ Impossible d'ouvrir ${chemin} (${cmd}) : ${e.message}`));
  p.unref();
  return [cmd, args];
};

// Lit src/voix/<épisode>.ts (écrit par voix.mjs) : { scène: { src, durationInSeconds, captions, mots } }.
export const lireVoix = (episode) => {
  const f = join("src", "voix", `${episode}.ts`);
  if (!existsSync(f)) {
    console.error(`❌ ${f} n'existe pas : la voix de « ${episode} » n'est pas encore générée (node scripts/voix.mjs ${episode}).`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(f, "utf8").replace(/^\/\/.*\r?\n/, "").replace("export const voix = ", "").replace(/ as const;\s*$/, ""));
};
