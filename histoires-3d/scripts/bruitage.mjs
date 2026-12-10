// Génère un bruitage court avec ElevenLabs (sound-generation) : node scripts/bruitage.mjs <nom> "<description anglaise>" [durée s]
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import "./env.mjs";
import { writeFileSync } from "node:fs";
const [nom, texte, duree = "1"] = process.argv.slice(2);
if (!nom || !texte) {
  console.error('Utilisation : node scripts/bruitage.mjs <nom> "<description en anglais>" [durée en s]');
  process.exit(1);
}
if (!process.env.ELEVENLABS_API_KEY) {
  console.error("❌ Pas de clé ElevenLabs (ligne ELEVENLABS_API_KEY= vide ou absente dans .env) : rien n'a été généré.");
  console.error("   → Colle ta clé dans .env, puis vérifie-la : node scripts/verifier-elevenlabs.mjs");
  process.exit(1);
}
const r = await fetch("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", {
  method: "POST",
  headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY, "Content-Type": "application/json" },
  body: JSON.stringify({ text: texte, duration_seconds: Number(duree), prompt_influence: 0.6 }),
});
if (!r.ok) {
  const detail = await r.text();
  console.error(`❌ ElevenLabs refuse le bruitage (${r.status}) : rien n'a été écrit.`);
  if (/invalid_api_key/.test(detail)) console.error("   → Clé refusée : node scripts/verifier-elevenlabs.mjs");
  else if (/permission|missing_permissions/i.test(detail)) console.error("   → Il manque le droit « Sound Effects » à ta clé (elevenlabs.io → API Keys).");
  else if (/quota/i.test(detail)) console.error("   → Plus assez de caractères ce mois-ci : node scripts/verifier-elevenlabs.mjs");
  else console.error(`   ${detail.slice(0, 200)}`);
  process.exit(1);
}
writeFileSync(`public/sons/${nom}.mp3`, Buffer.from(await r.arrayBuffer()));
console.log(`public/sons/${nom}.mp3`);
