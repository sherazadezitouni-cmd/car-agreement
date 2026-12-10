// Lance un script Python du studio avec le bon Python, sur Mac comme sur Windows :
// .venv/bin/python (Mac) ou .venv\Scripts\python.exe (Windows), sinon le Python de l'ordinateur.
// Usage (depuis la racine du studio) : node scripts/py.mjs <script.py> [arguments…]
//   ex. node scripts/py.mjs scripts/outils/voix-aigue.py geant 3
//       node scripts/py.mjs out/relecture-prep.py "out/Geant noir.mp4" out/relecture
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { existsSync } from "node:fs";
import { python, pythonDuStudio } from "./systeme.mjs";

const [script, ...args] = process.argv.slice(2);
if (!script || script === "--quel") {
  const py = pythonDuStudio();
  console.log(py ? `Python utilisé : ${py.cmd}${py.venv ? " (celui du studio, .venv)" : " (celui de l'ordinateur : pas de .venv ici)"}` : "Aucun Python trouvé.");
  if (!script) console.log("Usage : node scripts/py.mjs <script.py> [arguments…]");
  process.exit(py ? 0 : 2);
}
if (!existsSync(script)) {
  console.error(`❌ ${script} n'existe pas (lance la commande depuis la racine du studio).`);
  process.exit(1);
}
process.exit(python(script, args).status);
