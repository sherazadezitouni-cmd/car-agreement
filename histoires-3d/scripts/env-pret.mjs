// Prépare le fichier .env (les clés secrètes du studio) SANS jamais afficher une clé.
// Usage (depuis la racine du studio) :
//   node scripts/env-pret.mjs                       → crée .env depuis .env.exemple s'il manque, puis l'ouvre
//                                                     (TextEdit sur Mac, Bloc-notes sur Windows) pour que l'utilisateur colle sa clé
//   node scripts/env-pret.mjs --cle UPLOAD_POST_KEY → dit seulement si la ligne est remplie (code 0) ou vide/absente (code 1)
//   --sans-ouvrir : crée le fichier sans l'ouvrir.
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { ouvrirAvecSysteme } from "./systeme.mjs";

const args = process.argv.slice(2);
const i = args.indexOf("--cle");
const nomCle = i >= 0 ? args[i + 1] : null;

if (nomCle) {
  if (!existsSync(".env")) {
    console.log(`${nomCle} : pas de fichier .env ici (lance la commande depuis la racine du studio).`);
    process.exit(1);
  }
  const ligne = readFileSync(".env", "utf8").split(/\r?\n/).find((l) => new RegExp(`^\\s*${nomCle}\\s*=`).test(l));
  const valeur = ligne ? ligne.replace(/^[^=]*=/, "").trim().replace(/^["']|["']$/g, "") : "";
  console.log(`${nomCle} : ${!ligne ? "ligne absente de .env" : valeur ? "remplie (valeur jamais affichée)" : "vide"}`);
  process.exit(valeur ? 0 : 1);
}

if (existsSync(".env")) {
  console.log("✓ .env existe déjà (rien n'a été écrasé).");
} else if (existsSync(".env.exemple")) {
  copyFileSync(".env.exemple", ".env");
  console.log("✓ .env créé à partir de .env.exemple.");
} else if (existsSync("package.json")) {
  writeFileSync(".env", "ELEVENLABS_API_KEY=\nUPLOAD_POST_KEY=\n");
  console.log("✓ .env créé (lignes ELEVENLABS_API_KEY= et UPLOAD_POST_KEY=).");
} else {
  console.error("❌ Lance cette commande depuis la racine du studio (là où il y a package.json).");
  process.exit(1);
}
if (!args.includes("--sans-ouvrir")) {
  ouvrirAvecSysteme(".env", { texte: true });
  console.log("✓ .env est ouvert dans l'éditeur de texte : colle la clé juste après le « = », enregistre (Cmd+S sur Mac, Ctrl+S sur Windows), ferme.");
}
