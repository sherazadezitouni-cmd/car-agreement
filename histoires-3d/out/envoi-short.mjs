// Publication automatique avec Upload-Post (OPTION, seulement pour qui a déjà un compte et une clé). Mac et Windows.
// Même chose que envoi-short.sh, mais la clé UPLOAD_POST_KEY est lue dans .env (jamais affichée, jamais à exporter).
//
// Usage (depuis la racine du studio) :
//   node out/envoi-short.mjs --comptes
//        → liste les profils et comptes reliés à Upload-Post (lecture seule, rien n'est envoyé)
//   node out/envoi-short.mjs <vidéo> <id> <now|AAAA-MM-JJTHH:MM:SS> <légende TikTok> <titre YouTube> <description YouTube> [couverture]
//        [--plateformes youtube,tiktok] [--cover-ts 0] [--profil default] [--playlist <id>] [--essai]
//   Chaque texte peut être donné directement, ou par un fichier .txt (conseillé : pas de souci de guillemets) :
//   node out/envoi-short.mjs "out/Geant noir.mp4" geant now out/pub-geant-tiktok.txt out/pub-geant-titre.txt out/pub-geant-description.txt out/couverture-geant.png
//   --essai : affiche ce qui serait envoyé (sans la clé) et n'envoie RIEN.
// Heure : en heure de Paris (timezone=Europe/Paris ajouté). cover-ts : 0 par défaut (la 1re image = notre couverture).
// Écrit envoi-<id>.json (la réponse) et envoi-<id>.rid (le request_id) à la racine du studio.
// NE JAMAIS relancer « pour voir » : chaque lancement = un nouveau request_id = une nouvelle publication.
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import "../scripts/env.mjs";
import { existsSync, openAsBlob, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

const API = "https://api.upload-post.com/api";
const brut = process.argv.slice(2);
const options = {};
const pos = [];
for (let i = 0; i < brut.length; i++) {
  const a = brut[i];
  if (a === "--comptes" || a === "--essai") options[a.slice(2)] = true;
  else if (a.startsWith("--")) options[a.slice(2)] = brut[++i];
  else pos.push(a);
}
const cle = process.env.UPLOAD_POST_KEY ?? "";
const sansCle = () => {
  console.error("❌ Pas de clé Upload-Post (ligne UPLOAD_POST_KEY= vide ou absente dans .env) : rien n'a été envoyé.");
  console.error("   Upload-Post est une option : on peut publier à la main (references/09-publication.md §4 à §6).");
  console.error("   Si tu as un compte : node scripts/env-pret.mjs, colle la clé après UPLOAD_POST_KEY=, enregistre, puis relance.");
  process.exit(1);
};
const entetes = () => ({ Authorization: `Apikey ${cle}` });

if (options.comptes) {
  if (!cle) sansCle();
  const r = await fetch(`${API}/uploadposts/users`, { headers: entetes() });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error(`❌ Upload-Post refuse (${r.status}) : vérifie la clé sur upload-post.com (page API Keys).`);
    process.exit(1);
  }
  if (!d.profiles) console.log("réponse inattendue, clés :", Object.keys(d));
  for (const p of d.profiles ?? []) {
    const c = Object.entries(p.social_accounts ?? {})
      .filter(([, v]) => v)
      .map(([k, v]) => {
        const n = typeof v === "object" ? v.display_name || v.username || "" : "";
        return k + (n ? ` (${n})` : "");
      });
    console.log(`profil ${p.username} : ${c.join(", ") || "aucun compte relié"}`);
  }
  process.exit(0);
}

const [V, ID, QUAND, ...textes] = pos;
const [TT, YT, DESC, COUV] = textes;
if (!V || !ID || !QUAND || TT === undefined || YT === undefined || DESC === undefined) {
  console.error("Usage : node out/envoi-short.mjs <vidéo> <id> <now|AAAA-MM-JJTHH:MM:SS> <légende TikTok> <titre YouTube> <description YouTube> [couverture] [--plateformes youtube,tiktok] [--essai]");
  process.exit(1);
}
// Un texte qui est le chemin d'un fichier .txt existant est remplacé par le contenu du fichier.
const texte = (t) => (/\.txt$/i.test(t) && existsSync(t) ? readFileSync(t, "utf8").replace(/^﻿/, "").trim() : t);
const [tiktok, titre, description] = [texte(TT), texte(YT), texte(DESC)];
for (const f of [V, COUV].filter(Boolean)) {
  if (!existsSync(f)) {
    console.error(`❌ ${f} n'existe pas : rien n'a été envoyé.`);
    process.exit(1);
  }
}
if (QUAND !== "now" && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(QUAND)) {
  console.error(`❌ Heure « ${QUAND} » : écris now, ou AAAA-MM-JJTHH:MM:SS (heure de Paris). Rien n'a été envoyé.`);
  process.exit(1);
}
if ([tiktok, titre, description].some((t) => t.includes("#"))) {
  console.error("❌ Un des textes contient un « # » (règle du studio : aucun hashtag). Rien n'a été envoyé.");
  process.exit(1);
}
const plateformes = (options.plateformes ?? process.env.PLATEFORMES ?? "youtube tiktok").split(/[\s,]+/).filter(Boolean);
const RID = `short-${ID}-${Math.floor(Date.now() / 1000)}`;
const champs = [
  ["user", options.profil ?? process.env.PROFIL ?? "default"],
  ...plateformes.map((p) => ["platform[]", p]),
  ["title", tiktok], ["tiktok_title", tiktok], ["youtube_title", titre], ["youtube_description", description],
  ["categoryId", "1"], ["defaultLanguage", "fr"], ["defaultAudioLanguage", "fr-FR"], ["privacyStatus", "public"],
  ["selfDeclaredMadeForKids", "false"], ["containsSyntheticMedia", "true"], ["is_ai_generated", "true"], ["is_aigc", "true"],
  ["cover_timestamp", options["cover-ts"] ?? process.env.COVER_TS ?? "0"], ["async_upload", "true"], ["request_id", RID],
];
const playlist = options.playlist ?? process.env.PLAYLIST;
if (playlist) champs.push(["youtube_playlist_id", playlist]);
if (QUAND !== "now") champs.push(["scheduled_date", QUAND], ["timezone", "Europe/Paris"]);

if (options.essai) {
  console.log("(ESSAI : rien n'est envoyé)");
  console.log(`vidéo : ${V}${COUV ? ` · couverture YouTube : ${COUV}` : ""}`);
  for (const [k, v] of champs) console.log(`  ${k} = ${String(v).replace(/\n/g, " ⏎ ")}`);
  console.log(`clé Upload-Post : ${cle ? "présente dans .env (jamais affichée)" : "ABSENTE"}`);
  process.exit(0);
}
if (!cle) sansCle();

const form = new FormData();
for (const [k, v] of champs) form.append(k, v);
form.append("video", await openAsBlob(V, { type: "video/mp4" }), basename(V));
if (COUV) form.append("thumbnail", await openAsBlob(COUV, { type: "image/png" }), basename(COUV));
const r = await fetch(`${API}/upload`, { method: "POST", headers: { ...entetes(), "Idempotency-Key": RID }, body: form });
const reponse = await r.text();
writeFileSync(`envoi-${ID}.json`, reponse);
writeFileSync(`envoi-${ID}.rid`, `${RID}\n`);
console.log(reponse);
if (!r.ok) process.exit(1);
