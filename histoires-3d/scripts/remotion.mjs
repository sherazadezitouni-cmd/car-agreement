// Lance Remotion (rendu d'une vidéo ou d'une image) avec Node, sur Mac comme sur Windows, sans npx.
// Usage (depuis la racine du studio) : node scripts/remotion.mjs <commande remotion…>
//   ex. node scripts/remotion.mjs render src/index.ts GeantNoir out/test.mp4 --gl=angle --log=error --frames=0-89
//       node scripts/remotion.mjs still src/index.ts CarteAbonnement out/controle/carte-abonnement.png --frame=20 --gl=angle
// Exactement les mêmes arguments que « npx remotion … ».
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
import { remotion } from "./systeme.mjs";

const args = process.argv.slice(2);
if (!args.length) {
  console.error("Usage : node scripts/remotion.mjs render|still … (mêmes arguments que npx remotion)");
  process.exit(1);
}
process.exit(remotion(args).status);
