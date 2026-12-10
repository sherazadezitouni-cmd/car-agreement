// Vérifie que la clé ElevenLabs du studio marche, SANS dépenser un seul crédit et SANS jamais afficher la clé.
// Usage (depuis la racine du studio) :
//   node scripts/verifier-elevenlabs.mjs                       → la clé, le forfait, les caractères restants
//   node scripts/verifier-elevenlabs.mjs --voix id1,id2        → + chaque voix est-elle utilisable par ce compte ?
//   node scripts/verifier-elevenlabs.mjs --episode <id>        → + les voix de scripts/episodes/<id>.mjs
// Code de sortie : 0 = tout va bien, 1 = quelque chose à corriger (le message dit quoi).
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync, readFileSync } from "node:fs";

// --- 1. Lire la clé comme les autres scripts (env.mjs), en notant d'où elle vient -------------------
const LIGNE = /^\s*ELEVENLABS_API_KEY\s*=\s*(.*?)\s*$/;
const aEnv = existsSync(".env");
let ligneEnv = null; // undefined = pas de ligne, "" = ligne vide
let cleEnvFichier = "";
let cleCollee = false; // une ligne qui ressemble à une clé, mais pas au bon endroit
if (aEnv) {
  for (const ligne of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = ligne.match(LIGNE);
    if (m) {
      ligneEnv = m[1].replace(/^["']|["']$/g, "");
      cleEnvFichier = ligneEnv;
    } else if (/^\s*sk_[A-Za-z0-9]{20,}\s*$/.test(ligne)) {
      cleCollee = true;
    }
  }
}
const depuisTerminal = Boolean(process.env.ELEVENLABS_API_KEY);
await import("./env.mjs");
const cle = process.env.ELEVENLABS_API_KEY ?? "";

const args = process.argv.slice(2);
const valeur = (nom) => {
  const i = args.indexOf(nom);
  return i >= 0 ? args[i + 1] : undefined;
};
const idsDemandes = (valeur("--voix") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const episode = valeur("--episode");

const stop = (...lignes) => {
  console.log(lignes.join("\n"));
  process.exit(1);
};

if (!cle) {
  if (!aEnv) {
    stop(
      "❌ Pas de fichier .env dans ce dossier.",
      "   → Lance ce script depuis la racine du studio (là où il y a package.json).",
      existsSync(".env.exemple")
        ? "   → Puis crée le fichier (et ouvre-le) : node scripts/env-pret.mjs  et colle ta clé après ELEVENLABS_API_KEY="
        : "   → Crée un fichier .env avec la ligne ELEVENLABS_API_KEY= suivie de ta clé.",
    );
  }
  if (ligneEnv === null) {
    stop(
      "❌ Le fichier .env n'a pas de ligne ELEVENLABS_API_KEY=",
      "   → Ajoute une ligne qui commence exactement par ELEVENLABS_API_KEY= (en majuscules), colle ta clé juste après,",
      "     enregistre (Cmd+S sur Mac, Ctrl+S sur Windows) et relance.",
    );
  }
  stop(
    "❌ La ligne ELEVENLABS_API_KEY= est vide dans .env.",
    cleCollee
      ? "   → Une clé semble collée sur une autre ligne : déplace-la juste après ELEVENLABS_API_KEY= (même ligne)."
      : "   → Colle ta clé juste après le « = », sans espace ni guillemets.",
    "   → As-tu bien enregistré le fichier (Cmd+S sur Mac, Ctrl+S sur Windows) avant de fermer l'éditeur ?",
  );
}

// env.mjs ne remplace jamais une variable déjà présente : celle du terminal passe avant .env.
const origine = !depuisTerminal
  ? "lue dans .env"
  : cleEnvFichier
    ? "trouvée dans l'environnement du terminal (elle passe avant celle de .env)"
    : "trouvée dans l'environnement du terminal, pas dans .env";
if (/\s/.test(cle)) {
  stop(
    "❌ La clé contient un espace ou un retour à la ligne.",
    "   → Dans .env, la clé doit tenir sur la même ligne que ELEVENLABS_API_KEY=, sans espace. Recolle-la et enregistre.",
  );
}
if (!cle.startsWith("sk_")) {
  console.log("⚠ La clé ne commence pas par « sk_ » comme les clés ElevenLabs habituelles : vérifie que tu as copié la bonne chose.");
}

// --- 2. Interroger ElevenLabs (lecture seule : aucun crédit dépensé) --------------------------------
const entetes = { "xi-api-key": cle };
const lire = async (chemin) => {
  let r;
  try {
    r = await fetch(`https://api.elevenlabs.io${chemin}`, { headers: entetes });
  } catch {
    stop("❌ Impossible de joindre ElevenLabs : vérifie ta connexion Internet, puis relance.");
  }
  const texte = await r.text();
  let json = null;
  try {
    json = JSON.parse(texte);
  } catch {}
  const detail = json?.detail ?? {};
  return { ok: r.ok, code: r.status, json, statut: detail.status ?? "", message: String(detail.message ?? texte).slice(0, 200) };
};

// Traduit un refus en français, avec la case à cocher.
const DROITS = {
  user_read: "« User » (ou « Utilisateur ») en Read / lecture",
  voices_read: "« Voices » en Read / lecture",
  text_to_speech: "« Text to Speech » en Access",
  sound_generation: "« Sound Effects » en Access",
};
const droitManquant = (message) => {
  const m = message.match(/permission\s+([a-z_]+)/i);
  return m ? m[1] : null;
};
const expliquerRefus = (rep, quoi) => {
  if (rep.statut === "invalid_api_key" || (rep.code === 401 && !droitManquant(rep.message))) {
    stop(
      "❌ ElevenLabs refuse la clé (clé invalide).",
      `   (${origine})`,
      "   → Elle a peut-être été mal copiée (un caractère en moins), supprimée ou désactivée sur elevenlabs.io.",
      "   → Recrée une clé (MCP et API → Clés API → Créer une clé), recolle-la dans .env, enregistre, relance.",
    );
  }
  const droit = droitManquant(rep.message);
  if (droit) {
    return `il manque le droit ${DROITS[droit] ?? droit} (${quoi})`;
  }
  return `erreur ${rep.code} (${quoi}) : ${rep.message}`;
};

const abo = await lire("/v1/user/subscription");
let avertissements = [];
if (abo.ok) {
  const a = abo.json;
  const restant = Math.max(0, (a.character_limit ?? 0) - (a.character_count ?? 0));
  const fmt = (n) => n.toLocaleString("fr-FR");
  console.log("✅ Clé ElevenLabs OK");
  console.log(`   Forfait : ${a.tier ?? "?"}${a.status && a.status !== "active" ? ` (statut : ${a.status})` : ""}`);
  console.log(`   Caractères ce mois-ci : ${fmt(a.character_count ?? 0)} utilisés sur ${fmt(a.character_limit ?? 0)} → ${fmt(restant)} restants`);
  if (a.next_character_count_reset_unix) {
    console.log(`   Remise à zéro le : ${new Date(a.next_character_count_reset_unix * 1000).toLocaleDateString("fr-FR")}`);
  }
  console.log(`   ≈ ${Math.floor(restant / 1800)} vidéo(s) de 75 s possibles avec ce qui reste (≈ 1 500 à 1 800 caractères par vidéo)`);
  if (restant < 1800) {
    avertissements.push("Il reste moins de 1 800 caractères : pas assez pour la voix d'une vidéo entière ce mois-ci.");
  }
} else {
  // Clé sans le droit « User » : on vérifie quand même qu'elle marche avec la liste des voix.
  const raison = expliquerRefus(abo, "pour lire ton forfait");
  const test = await lire("/v1/voices?page_size=1");
  if (!test.ok) {
    const r2 = expliquerRefus(test, "pour lire tes voix");
    stop(
      "❌ La clé est reconnue, mais elle n'a pas les bons droits.",
      `   - ${raison}`,
      `   - ${r2}`,
      "   → Sur elevenlabs.io : MCP et API → Clés API → ta clé → modifier les droits (ou recrée-la) et coche :",
      "     Text to Speech (Accès), Voix (Lire), Sound Effects (Accès), Utilisateur (Accès).",
    );
  }
  console.log("✅ Clé ElevenLabs OK (elle marche)");
  console.log(`   Forfait et caractères restants : invisibles, ${raison}.`);
  console.log("   → Pas grave pour fabriquer. Pour les voir ici, ajoute ce droit à la clé ; sinon regarde la page Abonnement sur elevenlabs.io.");
}
console.log(`   Clé ${origine} (jamais affichée).`);

// --- 3. Les voix : sont-elles utilisables par ce compte ? -------------------------------------------
const aVerifier = idsDemandes.map((id) => ({ id, role: "" }));
if (episode) {
  const fichier = `scripts/episodes/${episode}.mjs`;
  if (!existsSync(fichier)) {
    stop(`❌ ${fichier} n'existe pas : vérifie le nom de l'épisode.`);
  }
  const ep = await import(`./episodes/${episode}.mjs`);
  aVerifier.push({ id: ep.voix, role: "narrateur" }); // absente → « pas de voix choisie »
  for (const [role, id] of Object.entries(ep.persos ?? {})) {
    aVerifier.push({ id, role });
  }
}

let voixKo = 0;
if (aVerifier.length > 0) {
  console.log("\nVoix :");
  for (const { id, role } of aVerifier) {
    const voixValide = typeof id === "string" && /^[A-Za-z0-9]{12,}$/.test(id);
    const r = voixValide ? await lire(`/v1/voices/${encodeURIComponent(id)}`) : null;
    const pour = role ? ` [${role}]` : "";
    if (!voixValide) {
      voixKo++;
      console.log(`   ❌${pour || ` « ${id} »`} : pas de voix choisie. Choisis-la d'abord (étape Ta troupe) et note son identifiant dans TROUPE.md.`);
      continue;
    }
    if (r.ok) {
      const v = r.json;
      const langue = v.labels?.language ?? (v.verified_languages ?? []).map((l) => l.language).join("/") ?? "";
      console.log(`   ✅ ${id}${pour} : ${v.name}${langue ? ` (${langue})` : ""} : utilisable`);
    } else if (r.code === 404 || r.code === 400 || /voice_not_found|not.found|does not exist/i.test(r.statut + r.message)) {
      voixKo++;
      console.log(`   ❌ ${id}${pour} : pas dans ton compte ElevenLabs.`);
      console.log("      → Si c'est une voix de la bibliothèque : ajoute-la (Voice Library → la voix → « Add to my voices »).");
      console.log("      → Sinon, choisis ou crée une autre voix pour ce perso (dis à Claude : « aide-moi à choisir la voix de … »).");
    } else {
      voixKo++;
      console.log(`   ❌ ${id}${pour} : ${expliquerRefus(r, "pour lire cette voix")}`);
    }
  }
}

for (const a of avertissements) {
  console.log(`⚠ ${a}`);
}
console.log("\n(Aucun crédit dépensé : ce script ne fait que lire.)");
process.exit(voixKo > 0 ? 1 : 0);
