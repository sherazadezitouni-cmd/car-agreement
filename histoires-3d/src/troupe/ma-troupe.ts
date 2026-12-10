// ═══════════════════════════════════════════════════════════════════════════════════════════
// MA TROUPE : les personnages récurrents de TES histoires.
// Troupe créée le 2026-12-10 à l'étape Ta troupe.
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
const KENZO: DefPerso = {
  id: "kenzo",
  nom: "Kenzo",
  echelle: 0.74,
  largeurTorse: 0.96,
  peau: "#c98f62",
  iris: "#3a2a1a",
  sourcils: "#1a1410",
  cheveux: "#1a1410",
  coiffure: "plat",
  chapeau: "casquette",
  couleurChapeau: "#ffd23a",
  echarpe: "#ffd23a",
  haut: "#4cc94a",
  manche: "#4cc94a",
  avantBras: "#4cc94a",
  pantalon: "#3a3f4a",
  chaussure: "#f4f4f2",
  torse: "sweat",
};

// Sa meilleure amie (couleur signature : violet).
const ROMY: DefPerso = {
  id: "romy",
  nom: "Romy",
  echelle: 0.73,
  largeurTorse: 0.92,
  peau: "#f2c7a2",
  iris: "#4a6a3a",
  sourcils: "#e2453c",
  cheveux: "#e2453c",
  coiffure: "queue",
  chouchou: "#16b3a6",
  cils: true,
  rousseur: true,
  echarpe: "#16b3a6",
  haut: "#7a4fd6",
  manche: "#7a4fd6",
  avantBras: "#7a4fd6",
  pantalon: "#3a3f4a",
  chaussure: "#f4f4f2",
  torse: "sweat",
};

// Sa maman (couleur signature : orange ; même peau et mêmes cheveux que Kenzo).
const SANDRA: DefPerso = {
  id: "sandra",
  nom: "Sandra",
  echelle: 0.96,
  largeurTorse: 0.94,
  peau: "#c98f62",
  iris: "#3a2a1a",
  sourcils: "#1a1410",
  cheveux: "#1a1410",
  coiffure: "chignon",
  cils: true,
  levres: "#b0405a",
  bouclesOreilles: true,
  haut: "#ff8a1f",
  manche: "#ff8a1f",
  avantBras: "#ff8a1f",
  pantalon: "#2c3e66",
  chaussure: "#f4f4f2",
  torse: "gilet-court",
};

// Sa grand-mère (couleur signature : bleu).
const GINETTE: DefPerso = {
  id: "ginette",
  nom: "Mamie Ginette",
  echelle: 0.86,
  largeurTorse: 1.08,
  peau: "#c98f62",
  joues: "#ff9a9a",
  iris: "#3a2a1a",
  sourcils: "#cfcfcf",
  cheveux: "#dadae2",
  coiffure: "chignon",
  cils: true,
  lunettes: "#e2453c",
  haut: "#2d6fd1",
  manche: "#2d6fd1",
  avantBras: "#2d6fd1",
  basGilet: "#2d6fd1",
  pantalon: "#5a4a6a",
  chaussure: "#d9c3a0",
  torse: "gilet-long",
};

// Le maire : le méchant comique, qui revient d'histoire en histoire (couleur signature : bordeaux).
const POGNON: DefPerso = {
  id: "pognon",
  nom: "M. Pognon",
  echelle: 1.04,
  largeurTorse: 1.3,
  peau: "#e8b48c",
  iris: "#4a3a2a",
  sourcils: "#d8d8d8",
  cheveux: "#d8d8d8",
  coiffure: "plaque",
  barbe: "#d8d8d8",
  lunettes: "#ffd23a",
  montre: true,
  haut: "#9b2d4a",
  manche: "#9b2d4a",
  avantBras: "#9b2d4a",
  pantalon: "#3a3f4a",
  chaussure: "#f4f4f2",
  torse: "costume",
};

// Le voisin (couleur signature : rose).
const ROGER: DefPerso = {
  id: "roger",
  nom: "Roger",
  echelle: 1.0,
  largeurTorse: 1.14,
  peau: "#f0c4a4",
  iris: "#3a2a1a",
  sourcils: "#7a4a22",
  cheveux: "#7a4a22",
  coiffure: "chauve",
  barbeCourte: true,
  dentsBonheur: true,
  haut: "#ff6fa8",
  manche: "#ff6fa8",
  avantBras: "#f0c4a4",
  pantalon: "#6b7a3a",
  revers: "#7d8c4a",
  chaussure: "#7a4a24",
  torse: "polo",
};

// Ordre : héros, ami(e), parent, grand-parent, méchant, voisin (la planche « Casting » les montre dans cet ordre).
export const MA_TROUPE: readonly MembreTroupe[] = [
  { role: "le héros (il raconte)", def: KENZO, voix: "IHngRooVccHyPqB4uQkG", age: 10, caractere: "distrait mais malin, il compte tout sur ses doigts" },
  { role: "sa meilleure amie", def: ROMY, age: 10, caractere: "fonceuse, n'a peur de rien" },
  { role: "sa maman", def: SANDRA, age: 38, caractere: "débordée et tendre" },
  { role: "sa grand-mère", def: GINETTE, age: 76, caractere: "farceuse, connaît tous les secrets de la ville" },
  { role: "le maire (le méchant)", def: POGNON, age: 60, caractere: "radin et frimeur, toujours puni à la fin" },
  { role: "le voisin", def: ROGER, age: 50, caractere: "bavard, toujours au courant de tout… en retard" },
];

// Raccourcis par rôle (ils gardent leur nom quand la troupe change : les histoires n'ont rien à modifier).
export const HEROS = KENZO;
export const AMI = ROMY;
export const PARENT = SANDRA;
export const GRAND_PARENT = GINETTE;
export const MECHANT = POGNON;
export const VOISIN = ROGER;

// Un membre de la troupe par son id (ex. membre("malo")).
export const membre = (id: string) => MA_TROUPE.find((m) => m.def.id === id);
