// Statut d'une publication Upload-Post (Mac et Windows). Lecture seule ; la clé est lue dans .env, jamais affichée.
// Usage (depuis la racine du studio) : node out/statut-upload.mjs <id> [--brut]
//   <id> = l'id de l'histoire (lit envoi-<id>.rid), ou directement un request_id.
//   Interroge toutes les 10 s tant que c'est « processing » (~6 min au plus) : lance-le en arrière-plan.
//   --brut : affiche aussi la réponse complète (sans les champs de clé).
import "../scripts/racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import "../scripts/env.mjs";
import { existsSync, readFileSync } from "node:fs";

const args = process.argv.slice(2);
const brut = args.includes("--brut") || Boolean(process.env.BRUT);
const quoi = args.find((a) => !a.startsWith("--"));
if (!quoi) {
  console.error("Usage : node out/statut-upload.mjs <id de l'histoire | request_id> [--brut]");
  process.exit(1);
}
if (!process.env.UPLOAD_POST_KEY) {
  console.error("❌ Pas de clé Upload-Post dans .env (UPLOAD_POST_KEY=) : impossible de lire le statut.");
  process.exit(1);
}
const rid = existsSync(`envoi-${quoi}.rid`) ? readFileSync(`envoi-${quoi}.rid`, "utf8").trim() : quoi;
let d = {};
for (let i = 0; i < 40; i++) {
  const r = await fetch(`https://api.upload-post.com/api/uploadposts/status?request_id=${encodeURIComponent(rid)}`, {
    headers: { Authorization: `Apikey ${process.env.UPLOAD_POST_KEY}` },
  });
  d = JSON.parse((await r.text()).replace(/[\u0000-\u001f]+/g, " "));
  if (d.status !== "processing") break;
  await new Promise((ok) => setTimeout(ok, 10000));
}
console.log(d.status);
for (const r of d.results ?? []) {
  console.log(
    r.platform,
    r.success ? "ok" : r.status,
    r.post_url || r.url || "",
    r.error || r.error_message || "",
    "miniature:",
    r.thumbnail_set,
    r.thumbnail_pending ? "(en attente)" : "",
  );
}
if (brut) console.log(JSON.stringify(Object.fromEntries(Object.entries(d).filter(([k]) => !/key/i.test(k)))).slice(0, 3000));
