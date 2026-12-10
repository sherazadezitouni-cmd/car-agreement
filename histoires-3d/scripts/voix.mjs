// Génère la voix off de chaque scène d'un épisode, puis écrit src/voix/<épisode>.ts
// (durées + minutage des sous-titres).
// Avec ELEVENLABS_API_KEY (dans .env) : voix ElevenLabs, sous-titres calés mot à mot sur l'audio.
// Sans clé, le script s'arrête (sauf --brouillon : voix de l'ordinateur, minutage estimé, jamais pour publier).
// Usage : node scripts/voix.mjs <épisode> [scènes à refaire…] [--brouillon]   (ex. node scripts/voix.mjs theo formation)
// Marche pareil sur Mac et Windows (ffmpeg / ffprobe lancés directement, sans shell).
// Brouillon : Mac = commande « say » ; Windows = synthèse vocale de Windows (PowerShell, System.Speech) ;
// Linux = espeak-ng ou espeak s'il est installé. « --mac » reste accepté (ancien nom de --brouillon).
// Aucune voix par défaut : chaque épisode donne la voix de son narrateur (`export const voix = "…"`)
// et de ses personnages (`export const persos = { … }`), choisies à l'étape « Ta troupe » (TROUPE.md).
// Dans `dit`, les [indications] en anglais règlent le ton (jouées, pas lues).
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import "./env.mjs";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { duree, ffmpeg as ffmpegBrut, lancer, MAC, WIN } from "./systeme.mjs";

const ELEVENLABS = {
  modele: "eleven_v4", // comprend les indications de jeu entre [crochets]
  vitesse: 1.15, // 0,7 à 1,2
};
// Brouillon : voix française de l'ordinateur (Mac : « Thomas » ; Windows : la 1re voix française installée).
const BROUILLON = { voixMac: "Thomas", debitMac: 185 };

// Volume cible des Shorts : -14 LUFS.
const NORMALISATION = "loudnorm=I=-14:TP=-1:LRA=7,aresample=44100";


const arguments_ = process.argv.slice(2);
const modeBrouillon = arguments_.includes("--brouillon") || arguments_.includes("--mac");
const [episode, ...aRefaire] = arguments_.filter((a) => !a.startsWith("--"));
if (!episode) {
  throw new Error("Précise l'épisode : node scripts/voix.mjs kevin");
}
// Voix du narrateur : `export const voix = "…"` (obligatoire). Dialogues : `export const persos = { juge: "ID_VOIX", ... }`
// puis `qui: "juge"` sur un bloc (ou `voix: "ID_VOIX"` directement). Chaque personnage parle avec sa propre voix.
// Ton par épisode : `export const vitesse = 1.2` (plus rapide) ou `export const modele = "..."`.
const { scenes, voix: voixEpisode, persos = {}, vitesse = ELEVENLABS.vitesse, modele = ELEVENLABS.modele } = await import(
  `./episodes/${episode}.mjs`
);
const idVoix = voixEpisode;

// --brouillon reste gratuit même si une clé est dans .env : on n'appelle jamais ElevenLabs en brouillon.
const avecCle = Boolean(process.env.ELEVENLABS_API_KEY) && !modeBrouillon;
const arret = (...lignes) => {
  console.error(lignes.join("\n"));
  process.exit(1);
};
if (!avecCle && !modeBrouillon) {
  arret(
    "❌ Pas de clé ElevenLabs (ligne ELEVENLABS_API_KEY= vide ou absente dans .env) : rien n'a été généré.",
    "   → Colle ta clé dans .env, puis vérifie-la : node scripts/verifier-elevenlabs.mjs",
    "   (Brouillon sans clé avec la voix de l'ordinateur, jamais pour publier : ajoute --brouillon.)",
  );
}

// Avant de toucher au moindre fichier : chaque bloc doit avoir une voix choisie.
const voixValide = (id) => typeof id === "string" && /^[A-Za-z0-9]{12,}$/.test(id);
const manques = new Set();
const aVerifierVoix = new Map(); // id → qui la porte
for (const scene of scenes) {
  for (const b of scene.blocs) {
    const qui = b.voix ? "d'un bloc avec `voix:`" : b.qui ? `de « ${b.qui} »` : "du narrateur";
    const id = b.voix ?? (b.qui ? persos[b.qui] : idVoix);
    if (!voixValide(id)) {
      manques.add(qui);
    } else if (!aVerifierVoix.has(id)) {
      aVerifierVoix.set(id, qui);
    }
  }
}
// (Brouillon sans clé : la voix de l'ordinateur lit tout, pas besoin des voix ElevenLabs.)
if (manques.size > 0 && avecCle) {
  arret(
    ...[...manques].map((qui) => `❌ Choisis d'abord la voix ${qui} (étape Ta troupe), puis note son identifiant dans TROUPE.md.`),
    `   Dans scripts/episodes/${episode}.mjs : \`export const voix = "…"\` pour le narrateur, \`export const persos = { nom: "…" }\` pour les autres.`,
    "   Rien n'a été généré, aucun crédit dépensé.",
  );
}
// Les voix sont-elles dans le compte ? (lecture gratuite, avant de dépenser quoi que ce soit)
if (avecCle) {
  for (const [id, qui] of aVerifierVoix) {
    const r = await fetch(`https://api.elevenlabs.io/v1/voices/${id}`, { headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY } });
    if (r.ok) {
      continue;
    }
    const texte = await r.text();
    if (r.status === 404 || /voice_not_found|not.found/i.test(texte)) {
      arret(
        `❌ La voix ${qui} (${id}) n'est pas dans ton compte ElevenLabs : rien n'a été généré.`,
        "   → Voix de la bibliothèque : ajoute-la à ton compte (« Add to my voices »), ou choisis-en une autre (étape Ta troupe).",
      );
    }
    if (/invalid_api_key/.test(texte)) {
      arret("❌ ElevenLabs refuse la clé. Vérifie-la : node scripts/verifier-elevenlabs.mjs");
    }
    // Autre refus (droit « Voices » en lecture absent…) : on ne bloque pas, la génération dira si ça coince.
    console.log(`⚠ Impossible de vérifier la voix ${qui} avant de commencer (${r.status}). On continue.`);
    break;
  }
}

const INDICATION = /^\[[^\]]*\]\s*/;
// Petit blanc entre deux voix différentes (rythme d'un dialogue).
const PAUSE_REPLIQUE = 0.12;

// ffmpeg de l'ordinateur (installé à l'étape 2), lancé sans shell : marche pareil sur Mac et Windows.
const ffmpeg = (...args) => ffmpegBrut(...args);

const voixDuBloc = (b) => {
  if (b.voix) {
    return b.voix;
  }
  if (b.qui) {
    if (!persos[b.qui]) {
      throw new Error(`Le personnage « ${b.qui} » n'a pas de voix dans \`persos\`.`);
    }
    return persos[b.qui];
  }
  return idVoix;
};

const parler = async (id, texte) => {
  const reponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${id}/with-timestamps?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ text: texte, model_id: modele, language_code: "fr", voice_settings: { speed: vitesse } }),
  });
  if (!reponse.ok) {
    throw new Error(`ElevenLabs ${reponse.status} : ${await reponse.text()}`);
  }
  return reponse.json();
};

// Renvoie { fichier, debuts } : début (s) de chaque bloc dans l'audio final de la scène.
// Les blocs qui se suivent avec la même voix sont générés en une fois ; chaque morceau est
// coupé au plus près de la parole, puis tout est assemblé et normalisé (-14 LUFS).
const avecElevenLabs = async (scene) => {
  const morceauxVoix = [];
  for (const b of scene.blocs) {
    const v = voixDuBloc(b);
    const dernier = morceauxVoix.at(-1);
    if (dernier && dernier.voix === v) {
      dernier.blocs.push(b);
    } else {
      morceauxVoix.push({ voix: v, blocs: [b] });
    }
  }

  const dossier = `public/voix/${episode}`;
  const fichiersWav = [];
  const debuts = [];
  const mots = [];
  let t = 0;
  for (const [i, m] of morceauxVoix.entries()) {
    const { audio_base64, alignment } = await parler(m.voix, m.blocs.map((b) => b.dit).join(" "));
    const brut = `${dossier}/${scene.id}-${i}-brut.mp3`;
    writeFileSync(brut, Buffer.from(audio_base64, "base64"));

    // Le bloc commence au premier mot prononcé (après l'éventuelle [indication]).
    let position = 0;
    const locaux = m.blocs.map((b) => {
      const decalage = b.dit.match(INDICATION)?.[0].length ?? 0;
      const x = alignment.character_start_times_seconds[position + decalage];
      position += b.dit.length + 1;
      return x;
    });
    const coupe = Math.max(0, locaux[0] - 0.03);
    const fin = alignment.character_end_times_seconds.at(-1) + 0.08;
    const wav = `${dossier}/${scene.id}-${i}.wav`;
    ffmpeg("-i", brut, "-ss", String(coupe), "-to", String(fin), "-ar", "44100", "-ac", "1", wav);
    rmSync(brut);

    locaux.forEach((x) => debuts.push(t + x - coupe));

    // Minutage de chaque mot prononcé (hors [indications]) pour des sous-titres calés sur la voix.
    const texteM = m.blocs.map((b) => b.dit).join(" ");
    let dansTag = false;
    let courant = null;
    for (let k = 0; k < texteM.length; k++) {
      const ch = texteM[k];
      if (ch === "[") { dansTag = true; }
      if (dansTag) { if (ch === "]") { dansTag = false; } if (courant) { mots.push(courant); courant = null; } continue; }
      if (/\s/.test(ch)) { if (courant) { mots.push(courant); courant = null; } continue; }
      const debutC = alignment.character_start_times_seconds[k];
      const finC = alignment.character_end_times_seconds[k];
      if (!courant) { courant = { w: ch, s: debutC, e: finC }; } else { courant.w += ch; courant.e = finC; }
    }
    if (courant) { mots.push(courant); }
    for (let k = mots.length - 1; k >= 0 && mots[k].decale === undefined; k--) {
      mots[k].s = Math.round((t + mots[k].s - coupe) * 1000);
      mots[k].e = Math.round((t + mots[k].e - coupe) * 1000);
      mots[k].decale = true;
    }
    t += duree(wav) + PAUSE_REPLIQUE;
    fichiersWav.push(wav);
  }

  const fichier = `voix/${episode}/${scene.id}.mp3`;
  const entrees = fichiersWav.flatMap((f) => ["-i", f]);
  const blancs = fichiersWav.slice(1).flatMap(() => ["-f", "lavfi", "-t", String(PAUSE_REPLIQUE), "-i", "anullsrc=r=44100:cl=mono"]);
  const ordre = fichiersWav.map((_, i) => (i === 0 ? "[0]" : `[${fichiersWav.length + i - 1}][${i}]`)).join("");
  const filtre = `${ordre}concat=n=${fichiersWav.length * 2 - 1}:v=0:a=1,${NORMALISATION}[o]`;
  ffmpeg(...entrees, ...blancs, "-filter_complex", filtre, "-map", "[o]", "-b:a", "192k", `public/${fichier}`);
  fichiersWav.forEach((f) => rmSync(f));
  return { fichier, debuts, mots: mots.map(({ w, s, e }) => ({ w, s, e })) };
};

// Brouillon (sans clé) : la voix de l'ordinateur lit le texte → un .wav brut, converti par ffmpeg en 44,1 kHz mono.
const parlerOrdinateur = (texte, brut) => {
  const propre = texte.replace(/\[[^\]]*\]\s*/g, "");
  if (MAC) {
    const r = lancer("say", ["-v", BROUILLON.voixMac, "-r", String(BROUILLON.debitMac), "-o", brut, propre], { silencieux: true });
    if (r.status !== 0) throw new Error(`say a échoué : ${r.stderr.trim()}`);
    return;
  }
  if (WIN) {
    // Le texte passe par un fichier UTF-8 (pas de souci d'accents ni de guillemets) ; le script PowerShell est encodé
    // en base64 (-EncodedCommand), donc aucun guillemet à échapper sur la ligne de commande.
    const fichierTexte = join(tmpdir(), `studio-voix-${process.pid}.txt`);
    writeFileSync(fichierTexte, propre, "utf8");
    const q = (p) => `'${p.replace(/'/g, "''")}'`;
    const ps = [
      "Add-Type -AssemblyName System.Speech",
      "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer",
      "$fr = $s.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'fr*' } | Select-Object -First 1",
      "if ($fr) { $s.SelectVoice($fr.VoiceInfo.Name) } else { [Console]::Error.WriteLine('PAS_DE_VOIX_FR') }",
      "$s.Rate = 1",
      `$s.SetOutputToWaveFile(${q(resolve(brut))})`,
      `$s.Speak([IO.File]::ReadAllText(${q(fichierTexte)}, [Text.Encoding]::UTF8))`,
      "$s.Dispose()",
    ].join("; ");
    const r = lancer("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")], { silencieux: true });
    rmSync(fichierTexte, { force: true });
    if (/PAS_DE_VOIX_FR/.test(r.stderr)) {
      console.log("⚠ Aucune voix française dans Windows : le brouillon est lu avec la voix par défaut (accent anglais).");
      console.log("  (Paramètres Windows → Heure et langue → Voix → Ajouter des voix → Français.)");
    }
    if (r.status !== 0 || !existsSync(brut)) throw new Error(`La synthèse vocale de Windows a échoué : ${r.stderr.trim().slice(0, 400)}`);
    return;
  }
  const espeak = ["espeak-ng", "espeak"].find((e) => spawnSync(e, ["--version"], { stdio: "ignore" }).status === 0);
  if (!espeak) throw new Error("Brouillon impossible ici : pas de voix d'ordinateur (installe espeak-ng), ou utilise ElevenLabs.");
  lancer(espeak, ["-v", "fr", "-w", brut, propre], { silencieux: true });
};

const avecOrdinateur = (scene, texte) => {
  const fichier = `voix/${episode}/${scene.id}.wav`;
  const brut = `public/voix/${episode}/${scene.id}-brut.${MAC ? "aiff" : "wav"}`;
  parlerOrdinateur(texte, brut);
  ffmpeg("-i", brut, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", `public/${fichier}`);
  rmSync(brut);
  // Répartit la durée entre les blocs selon leur nombre de lettres.
  const total = duree(`public/${fichier}`);
  const poids = scene.blocs.map((b) => b.dit.length + 3);
  const somme = poids.reduce((a, b) => a + b, 0);
  let t = 0;
  const debuts = poids.map((p) => {
    const debut = t;
    t += (p / somme) * total;
    return debut;
  });
  return { fichier, debuts };
};

// Scènes à refaire (toutes si aucune n'est précisée) ; les autres sont reprises telles quelles.
const sortie = `src/voix/${episode}.ts`;
const existant =
  aRefaire.length > 0 && existsSync(sortie)
    ? JSON.parse(readFileSync(sortie, "utf8").replace(/^\/\/.*\r?\n/, "").replace("export const voix = ", "").replace(/ as const;\s*$/, ""))
    : {};
if (aRefaire.length === 0) {
  rmSync(`public/voix/${episode}`, { recursive: true, force: true });
}
mkdirSync(`public/voix/${episode}`, { recursive: true });

console.log(
  avecCle
    ? "Voix : ElevenLabs"
    : `Voix : celle de l'ordinateur (brouillon gratuit${modeBrouillon ? ", --brouillon" : ""}, aucun appel ElevenLabs) : jamais pour publier`,
);

const resultat = {};
for (const scene of scenes) {
  if (aRefaire.length > 0 && !aRefaire.includes(scene.id) && existant[scene.id]) {
    resultat[scene.id] = existant[scene.id];
    continue;
  }
  const texte = scene.blocs.map((b) => b.dit).join(" ");
  const { fichier, debuts, mots } = avecCle ? await avecElevenLabs(scene) : avecOrdinateur(scene, texte);
  const total = duree(`public/${fichier}`);
  resultat[scene.id] = {
    src: fichier,
    durationInSeconds: Math.round(total * 1000) / 1000,
    captions: scene.blocs.map((b, i) => ({
      text: b.affiche,
      startMs: Math.round(debuts[i] * 1000),
      endMs: Math.round((i + 1 < debuts.length ? debuts[i + 1] : total) * 1000),
    })),
    ...(mots ? { mots } : {}),
  };
  console.log(`${scene.id}: ${total.toFixed(2)} s`);
}

writeFileSync(
  `src/voix/${episode}.ts`,
  `// Fichier généré par scripts/voix.mjs ${episode} — ne pas modifier à la main.\n` +
    `export const voix = ${JSON.stringify(resultat, null, 2)} as const;\n`,
);
