// Place le script à la racine du studio, quel que soit le dossier d'où on le lance (session de l'app Claude ouverte
// ailleurs, par exemple). Importé en PREMIER par tous les scripts de scripts/ et out/ : les chemins relatifs
// (.env, src/, public/, out/) marchent alors toujours. Mac et Windows.
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
if (process.cwd() !== RACINE) process.chdir(RACINE);
