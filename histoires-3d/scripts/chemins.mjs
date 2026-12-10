// Affiche les chemins absolus utiles (pour le workflow de relecture) et les dates du jour, sur Mac comme sur Windows.
// Usage (depuis la racine du studio) : node scripts/chemins.mjs
// Les chemins sont écrits avec des « / » (Windows les accepte aussi), sans « ~ ».
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const slash = (p) => p.replace(/\\/g, "/");
const jour = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const auj = new Date();
const demain = new Date(auj.getTime() + 864e5);
console.log(`HOME    = ${slash(homedir())}`);
console.log(`studio  = ${slash(process.cwd())}`);
// Le skill peut être dans ~/.claude/skills (installé à la main) ou ailleurs (ajouté dans les réglages de Claude) :
// l'installateur note son vrai chemin dans .skill-chemin.
const note = existsSync(".skill-chemin") ? readFileSync(".skill-chemin", "utf8").trim() : "";
const classique = `${homedir()}/.claude/skills/studio-roblox`;
const skill = [note, classique].find((d) => d && existsSync(join(d, "SKILL.md")));
console.log(`skill   = ${skill ? slash(skill) : "(introuvable ici : prends le dossier du skill donné quand il se charge)"}`);
console.log(`aujourd'hui = ${jour(auj)}   demain = ${jour(demain)}`);
