// ═══════════════════════════════════════════════════════════════════════════════════════════
// MA TROUPE : les personnages récurrents de TES histoires.
// Troupe de départ, neutre : elle est remplacée à l'étape « Ta troupe » (prénoms, looks, voix choisis avec toi).
//
// Les nouvelles histoires importent leurs persos d'ici (pas de src/blocs/troupe.ts, qui garde ceux de l'exemple) :
//   import { HEROS, AMI, MECHANT } from "../../troupe/ma-troupe";
// Pour un perso d'un seul épisode : { ...VOISIN, id: "voisin-pyjama", haut: "#6fb6e8" } dans src/episodes/<id>/persos.ts
// (toujours un `id` différent : les textures du visage et du torse sont rangées par id).
//
// Images : node out/casting.mjs troupe out/casting  →  planche de toute la troupe (prénom + rôle sous chacun)
//          node out/casting.mjs portrait <id> out/casting  →  gros plan d'un perso (miniature, fiche)
// Champs d'un perso (DefPerso) : voir src/blocs/troupe.ts (coiffures, chapeaux, écharpe, sac à dos…).
// ═══════════════════════════════════════════════════════════════════════════════════════════
import type { DefPerso } from "../blocs/troupe";

export type MembreTroupe = {
  readonly role: string; // ce qu'il est dans les histoires, en quelques mots (affiché sous lui sur la planche)
  readonly def: DefPerso; // son look en blocs 3D
  readonly voix?: string; // identifiant de sa voix ElevenLabs (rempli à l'étape de la voix)
  readonly age?: number;
  readonly caractere?: string; // une phrase : ce qui le rend drôle ou attachant
};

// Le héros, enfant, qui raconte (couleur signature : vert pomme, personne d'autre ne la porte).
const MALO: DefPerso = {
  id: "malo",
  nom: "Malo",
  echelle: 0.74,
  largeurTorse: 0.96,
  peau: "#c68a5e",
  iris: "#3a2a1a",
  sourcils: "#1e1a18",
  cheveux: "#1e1a18",
  coiffure: "crete",
  haut: "#4cc94a",
  manche: "#4cc94a",
  avantBras: "#4cc94a",
  pantalon: "#2c3e66",
  chaussure: "#ff8a1f",
  semelle: "#f4f4f2",
  torse: "sweat",
  sacADos: "#ff8a1f",
};

// Sa meilleure amie.
const INES: DefPerso = {
  id: "ines",
  nom: "Inès",
  echelle: 0.72,
  largeurTorse: 0.92,
  peau: "#8d5a3c",
  iris: "#2a1a10",
  sourcils: "#1a1410",
  cheveux: "#2a1a12",
  coiffure: "afro",
  chapeau: "serre-tete",
  couleurChapeau: "#ffd23a",
  cils: true,
  levres: "#b0405a",
  haut: "#16b3a6",
  manche: "#16b3a6",
  avantBras: "#16b3a6",
  pantalon: "#3a3f4a",
  chaussure: "#ff6fa8",
  semelle: "#f4f4f2",
  torse: "gilet-court",
};

// Sa maman.
const NADIA: DefPerso = {
  id: "nadia",
  nom: "Nadia",
  echelle: 0.96,
  largeurTorse: 0.94,
  peau: "#e8b48a",
  iris: "#4a6a3a",
  sourcils: "#5a2a14",
  cheveux: "#7a2e14",
  coiffure: "longs",
  cils: true,
  levres: "#c0506a",
  haut: "#9b2d4a",
  manche: "#9b2d4a",
  avantBras: "#9b2d4a",
  pantalon: "#2c2f3a",
  chaussure: "#6b3a1e",
  semelle: "#3a2a20",
  torse: "sweat",
  echarpe: "#e9b22e",
};

// Sa grand-mère.
const ODETTE: DefPerso = {
  id: "odette",
  nom: "Mamie Odette",
  echelle: 0.86,
  largeurTorse: 1.08,
  peau: "#f2cdb0",
  joues: "#ff9a9a",
  iris: "#5a7ab0",
  sourcils: "#cfcfcf",
  cheveux: "#dadae2",
  coiffure: "couettes",
  chouchou: "#ff6fa8",
  cils: true,
  lunettes: "#3a7bd5",
  haut: "#e86fa5",
  manche: "#e86fa5",
  avantBras: "#e86fa5",
  basGilet: "#e86fa5",
  pantalon: "#5a4a6a",
  chaussure: "#d9c3a0",
  torse: "gilet-long",
};

// Le maire : le méchant comique, qui revient d'histoire en histoire.
const DUCROC: DefPerso = {
  id: "ducroc",
  nom: "M. Ducroc",
  echelle: 1.06,
  largeurTorse: 1.26,
  peau: "#f0bfa0",
  joues: "#ff8a8a",
  iris: "#3a3a2a",
  sourcils: "#1a1410",
  cheveux: "#1a1410",
  coiffure: "plaque",
  barbeCourte: true,
  chapeau: "haut-de-forme",
  couleurChapeau: "#1a1a1e",
  chouchou: "#e2453c", // ruban du haut-de-forme
  haut: "#5b2a86",
  manche: "#5b2a86",
  avantBras: "#5b2a86",
  montre: true,
  pantalon: "#5b2a86",
  chaussure: "#1a1410",
  torse: "costume",
};

// Le voisin.
const RAOUL: DefPerso = {
  id: "raoul",
  nom: "Raoul",
  echelle: 1.0,
  largeurTorse: 1.14,
  peau: "#d9a07a",
  iris: "#3a2a1a",
  sourcils: "#4a3a2a",
  cheveux: "#4a3a2a",
  coiffure: "plat",
  barbeCourte: true,
  dentsBonheur: true,
  chapeau: "casquette",
  couleurChapeau: "#e2453c",
  haut: "#6fb6e8",
  manche: "#6fb6e8",
  avantBras: "#d9a07a",
  pantalon: "#6b7a3a",
  revers: "#7d8c4a",
  chaussure: "#7a4a24",
  torse: "polo",
};

// Ordre : héros, ami(e), parent, grand-parent, méchant, voisin (la planche « Casting » les montre dans cet ordre).
export const MA_TROUPE: readonly MembreTroupe[] = [
  { role: "le héros (il raconte)", def: MALO, age: 9, caractere: "curieux, un peu froussard, toujours partant" },
  { role: "sa meilleure amie", def: INES, age: 9, caractere: "maligne, n'a peur de rien, rit de tout" },
  { role: "sa maman", def: NADIA, age: 38, caractere: "douce, mais très stricte avec les règles de la ville" },
  { role: "sa grand-mère", def: ODETTE, age: 78, caractere: "farceuse, connaît tous les secrets de la ville" },
  { role: "le maire (le méchant)", def: DUCROC, age: 55, caractere: "gonflé, invente des lois absurdes, toujours puni à la fin" },
  { role: "le voisin", def: RAOUL, age: 45, caractere: "bavard, toujours dans son jardin, voit tout" },
];

// Raccourcis par rôle (ils gardent leur nom quand la troupe change : les histoires n'ont rien à modifier).
export const HEROS = MALO;
export const AMI = INES;
export const PARENT = NADIA;
export const GRAND_PARENT = ODETTE;
export const MECHANT = DUCROC;
export const VOISIN = RAOUL;

// Un membre de la troupe par son id (ex. membre("malo")).
export const membre = (id: string) => MA_TROUPE.find((m) => m.def.id === id);
