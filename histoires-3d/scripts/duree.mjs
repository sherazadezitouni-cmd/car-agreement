// Estime la durée d'une histoire AVANT de générer la voix (gratuit, aucun appel ElevenLabs).
// Usage (depuis la racine du studio) : node scripts/duree.mjs <id>
// Exemple : node scripts/duree.mjs geant
// Lit scripts/episodes/<id>.mjs et affiche, par scène : les mots, le début estimé, et chaque mot jaune
// (*entre étoiles*) qui ne sera pas prononcé (⚠). Puis le total : mots, scènes, caractères ElevenLabs,
// durée de la vidéo, position de la bascule et du CTA, et si on est dans la cible.
// Repères mesurés sur le géant (voix à 1,15 puis accélérée ×1,2 à l'étape 6) : ≈ 3,5 mots par seconde,
// plus ≈ 0,3 s par scène, plus ≈ 1 s de fin. Le géant : 338 mots → 101 s (format long).
// Cible standard : 70 à 80 s, 230 à 260 mots, 8 à 10 scènes. Au-delà de 280 mots : coupe.
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const id = process.argv[2];
if (!id) {
  console.error("Indique l'id de l'histoire, par exemple : node scripts/duree.mjs geant");
  process.exit(1);
}
const fichier = join(process.cwd(), "scripts", "episodes", `${id}.mjs`);
if (!existsSync(fichier)) {
  console.error(`✗ ${fichier} n'existe pas. Lance la commande depuis la racine du studio, avec l'id de l'histoire.`);
  process.exit(1);
}
const { scenes } = await import(pathToFileURL(fichier).href);

const MOTS_PAR_SECONDE = 3.5;
const PAR_SCENE = 0.3;
const FIN = 1;
const n = (x) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

let mots = 0;
let car = 0;
let t = 0;
let alertes = 0;
const debut = {};
for (const s of scenes) {
  const dits = s.blocs.map((b) => b.dit.replace(/\[[^\]]*\]/g, " ")).join(" ");
  const m = dits.split(/\s+/).filter((w) => n(w)).length;
  const dites = new Set(dits.split(/\s+/).map(n));
  const absents = s.blocs.flatMap((b) =>
    b.affiche.split("*").filter((_, i) => i % 2).join(" ").split(/\s+/).map(n).filter((w) => w && !dites.has(w)),
  );
  alertes += absents.length;
  car += s.blocs.reduce((a, b) => a + b.dit.length, 0);
  debut[s.id] = t;
  console.log(
    `${s.id.padEnd(10)} ${String(m).padStart(3)} mots  début ≈ ${Math.round(t)} s${absents.length ? "  ⚠ jaune non dit : " + absents.join(", ") : ""}`,
  );
  mots += m;
  t += m / MOTS_PAR_SECONDE + PAR_SCENE;
}

const total = t + FIN;
const pc = (x) => Math.round((100 * x) / total);
const bascule = debut.compris ?? debut.noir;
console.log("");
console.log(`TOTAL ${mots} mots · ${scenes.length} scènes · ${car} caractères ElevenLabs · vidéo ≈ ${Math.round(total)} s`);
if (bascule !== undefined) console.log(`Bascule ≈ ${Math.round(bascule)} s = ${pc(bascule)} % (viser 55 à 70 %)`);
if (debut.abonne !== undefined) console.log(`CTA ≈ ${Math.round(debut.abonne)} s = ${pc(debut.abonne)} % (viser 72 à 78 %)`);
if (mots > 280) console.log("⚠ Plus de 280 mots : coupe (sauf si on a choisi le format long de 95 à 115 s).");
else if (total > 82) console.log("⚠ Plus de 80 s : coupe un peu (sauf si on a choisi le format long de 95 à 115 s).");
else if (total < 66) console.log("Format très court (45 à 60 s) : bien si c'est voulu, sinon rallonge un peu.");
else console.log("✅ Dans la cible de 70 à 80 s.");
if (alertes) console.log(`⚠ ${alertes} mot(s) jaune(s) ne seront pas prononcés : corrige-les, puis relance.`);
