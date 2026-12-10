// La troupe en blocs (style « histoires animées en blocs ») : mêmes personnages que TROUPE.md v2,
// mêmes couleurs signature et mêmes tenues, mais modélisés en pavés 3D dans Remotion (three.js).

// Coiffures : plat (courts en épis), queue (queue de cheval), plaque (raie, gominés), chignon (permanente + chignon),
// chauve, longs (longs détachés jusqu'aux épaules), afro (gros volume bouclé), crete (crête / mèche relevée),
// couettes (deux couettes sur les côtés).
export type Coiffure = "plat" | "queue" | "plaque" | "chignon" | "chauve" | "longs" | "afro" | "crete" | "couettes";

// Ce qu'on porte sur la tête (couleur : couleurChapeau).
export type Chapeau = "casquette" | "bonnet" | "haut-de-forme" | "serre-tete" | "noeud";

export type DefPerso = {
  readonly id: string;
  readonly nom: string;
  readonly echelle: number; // taille globale (Lucas = 1)
  readonly largeurTorse: number;
  readonly peau: string;
  readonly joues?: string; // rougeur permanente des joues
  readonly iris: string;
  readonly sourcils: string;
  readonly cheveux: string;
  readonly coiffure: Coiffure;
  readonly rousseur?: boolean;
  readonly barbeCourte?: boolean; // petite barbe de 3 jours au menton
  readonly barbe?: string; // grosse barbe (couleur)
  readonly cils?: boolean;
  readonly levres?: string;
  readonly lunettes?: string; // monture (sur les yeux)
  readonly dentsBonheur?: boolean;
  readonly bouclesOreilles?: boolean;
  readonly haut: string; // couleur principale du torse
  readonly manche: string;
  readonly avantBras: string; // manche longue = couleur de la manche, manche courte = peau
  readonly montre?: boolean;
  readonly pantalon: string;
  readonly revers?: string; // bas de pantalon retroussé
  readonly chaussure: string;
  readonly semelle?: string;
  readonly basGilet?: string; // long gilet qui descend sur les hanches
  readonly torse: "sweat" | "gilet-court" | "costume" | "gilet-long" | "polo";
  readonly platre?: boolean; // bras droit dans le plâtre
  // ── Champs ajoutés le 9 déc 2026 (tous facultatifs : les persos existants ne changent pas) ──
  readonly chapeau?: Chapeau; // casquette, bonnet (à pompon), haut-de-forme, serre-tete, noeud (gros nœud dans les cheveux)
  readonly couleurChapeau?: string; // couleur du chapeau (sinon une couleur par défaut selon le chapeau)
  readonly chouchou?: string; // couleur des élastiques (queue, couettes) ; violet par défaut
  readonly echarpe?: string; // écharpe autour du cou (couleur)
  readonly sacADos?: string; // sac à dos (couleur)
};

export const LUCAS: DefPerso = {
  id: "lucas",
  nom: "Lucas",
  echelle: 1,
  largeurTorse: 1,
  peau: "#f2c7a2",
  iris: "#6e8f3a",
  sourcils: "#4a2e1d",
  cheveux: "#4a2e1d",
  coiffure: "plat",
  rousseur: true,
  barbeCourte: true,
  dentsBonheur: true,
  haut: "#ff7a1a",
  manche: "#ff7a1a",
  avantBras: "#ff7a1a",
  pantalon: "#4a4d55",
  chaussure: "#f4f4f2",
  semelle: "#d8d8d4",
  torse: "sweat",
};

export const CAMILLE: DefPerso = {
  id: "camille",
  nom: "Camille",
  echelle: 0.96,
  largeurTorse: 0.94,
  peau: "#f6d3b9",
  iris: "#3f9a5a",
  sourcils: "#9a6a3a",
  cheveux: "#dca94c",
  coiffure: "queue",
  rousseur: true,
  cils: true,
  levres: "#d0607a",
  bouclesOreilles: true,
  haut: "#8a4fd6",
  manche: "#8a4fd6",
  avantBras: "#8a4fd6",
  pantalon: "#8fb8e6",
  chaussure: "#f4f4f2",
  semelle: "#d8d8d4",
  torse: "gilet-court",
};

export const JULIEN: DefPerso = {
  id: "julien",
  nom: "Julien",
  echelle: 1.06,
  largeurTorse: 1,
  peau: "#f0c6a0",
  iris: "#6a8cab",
  sourcils: "#8a5a30",
  cheveux: "#7a4a26",
  coiffure: "plaque",
  haut: "#1f2d52",
  manche: "#1f2d52",
  avantBras: "#1f2d52",
  montre: true,
  pantalon: "#1f2d52",
  chaussure: "#6b3a1e",
  torse: "costume",
};

export const SYLVIE: DefPerso = {
  id: "sylvie",
  nom: "Sylvie",
  echelle: 0.9,
  largeurTorse: 1.1,
  peau: "#f3c8a8",
  joues: "#ff8a8a",
  iris: "#8a6a3a",
  sourcils: "#8a5a30",
  cheveux: "#b5532a",
  coiffure: "chignon",
  cils: true,
  lunettes: "#e0262e",
  bouclesOreilles: true,
  haut: "#11905e",
  manche: "#11905e",
  avantBras: "#11905e",
  pantalon: "#4a2f1e",
  chaussure: "#d9c3a0",
  basGilet: "#11905e",
  torse: "gilet-long",
};

export const GREG: DefPerso = {
  id: "greg",
  nom: "Greg",
  echelle: 1.03,
  largeurTorse: 1.18,
  peau: "#f4bf9e",
  joues: "#ff7d7d",
  iris: "#7fb8e0",
  sourcils: "#c8642a",
  cheveux: "#f4bf9e",
  coiffure: "chauve",
  barbe: "#c8642a",
  haut: "#ff7fb0",
  manche: "#ff7fb0",
  avantBras: "#f4bf9e",
  pantalon: "#d8c49a",
  revers: "#e6d6b2",
  chaussure: "#7a4a24",
  torse: "polo",
};

export const TROUPE_BLOCS = { lucas: LUCAS, camille: CAMILLE, julien: JULIEN, sylvie: SYLVIE, greg: GREG } as const;

// Figurants (rôles d'un épisode, pas de la troupe).
export const MARCHAND: DefPerso = {
  id: "marchand",
  nom: "Marchand",
  echelle: 1.02,
  largeurTorse: 1.12,
  peau: "#e3b38c",
  iris: "#5a3a20",
  sourcils: "#9a9a9a",
  cheveux: "#b8b8b8",
  coiffure: "plaque",
  barbeCourte: true,
  haut: "#2d6fd1",
  manche: "#2d6fd1",
  avantBras: "#e3b38c",
  pantalon: "#3a3f4a",
  chaussure: "#5a3a20",
  torse: "sweat",
};

export const ADO: DefPerso = {
  id: "ado",
  nom: "Ado",
  echelle: 0.92,
  largeurTorse: 0.92,
  peau: "#c98d64",
  iris: "#3a2a1a",
  sourcils: "#1e1a18",
  cheveux: "#1e1a18",
  coiffure: "plat",
  haut: "#2f8f5b",
  manche: "#2f8f5b",
  avantBras: "#2f8f5b",
  pantalon: "#6f93c4",
  chaussure: "#f4f4f2",
  semelle: "#d8d8d4",
  torse: "sweat",
};

export const INCONNUE: DefPerso = {
  id: "inconnue",
  nom: "Inconnue",
  echelle: 0.95,
  largeurTorse: 0.94,
  peau: "#f0c4a4",
  iris: "#4a6a8a",
  sourcils: "#3a2418",
  cheveux: "#3a2418",
  coiffure: "queue",
  cils: true,
  levres: "#c0506a",
  haut: "#e2453c",
  manche: "#e2453c",
  avantBras: "#e2453c",
  pantalon: "#2c2f3a",
  chaussure: "#f4f4f2",
  torse: "gilet-court",
};

// « Les larmes en or » v2
export const NOE: DefPerso = {
  id: "noe",
  nom: "Noé",
  echelle: 0.74,
  largeurTorse: 0.96,
  peau: "#f3c9a6",
  iris: "#4a7ab0",
  sourcils: "#5a3a22",
  cheveux: "#5a3a22",
  coiffure: "plat",
  rousseur: true,
  haut: "#ffc22e",
  manche: "#ffc22e",
  avantBras: "#ffc22e",
  pantalon: "#5b84c4",
  chaussure: "#e2453c",
  semelle: "#f4f4f2",
  torse: "sweat",
};

export const MARCEL: DefPerso = {
  id: "marcel",
  nom: "Marcel",
  echelle: 0.95,
  largeurTorse: 1.04,
  peau: "#efc3a2",
  iris: "#5a6a7a",
  sourcils: "#d8d8d8",
  cheveux: "#dcdcdc",
  coiffure: "plaque",
  barbe: "#e8e8e8",
  lunettes: "#3a3a3a",
  haut: "#c9b48a",
  manche: "#c9b48a",
  avantBras: "#c9b48a",
  pantalon: "#5a4a3a",
  chaussure: "#3a2a20",
  torse: "gilet-long",
};

export const POTE: DefPerso = { ...NOE, id: "pote", nom: "Pote", peau: "#c98d64", iris: "#3a2a1a", sourcils: "#1e1a18", cheveux: "#1e1a18", coiffure: "plaque", rousseur: false, haut: "#2d6fd1", manche: "#2d6fd1", avantBras: "#2d6fd1", chaussure: "#f4f4f2", platre: true };
export const ELEVE1: DefPerso = { ...NOE, id: "eleve1", nom: "Élève", haut: "#e2453c", manche: "#e2453c", avantBras: "#e2453c", cheveux: "#dca94c", coiffure: "queue", cils: true, rousseur: false, torse: "gilet-court", chaussure: "#f4f4f2" };
export const ELEVE2: DefPerso = { ...NOE, id: "eleve2", nom: "Élève", peau: "#8d5a3c", iris: "#2a1a10", sourcils: "#1a1410", cheveux: "#1a1410", haut: "#2f8f5b", manche: "#2f8f5b", avantBras: "#2f8f5b", rousseur: false, chaussure: "#2c2f3a" };
export const ELEVE3: DefPerso = { ...NOE, id: "eleve3", nom: "Élève", peau: "#f6d3b9", cheveux: "#2a1c18", coiffure: "chignon", cils: true, haut: "#8a4fd6", manche: "#8a4fd6", avantBras: "#8a4fd6", rousseur: false, torse: "gilet-court", chaussure: "#ff7fb0" };

// « Plus léger »
export const KYLIAN: DefPerso = { ...NOE, id: "kylian", nom: "Kylian", echelle: 0.84, largeurTorse: 1.1, peau: "#f0c4a4", iris: "#3a5a3a", sourcils: "#c89a4a", cheveux: "#e0b860", coiffure: "plaque", rousseur: false, haut: "#e2453c", manche: "#e2453c", avantBras: "#e2453c", pantalon: "#2c2f3a", chaussure: "#f4f4f2", semelle: "#2c2f3a", torse: "polo" };
export const NOE_MANTEAUX: DefPerso = { ...NOE, id: "noe-manteaux", largeurTorse: 1.6, haut: "#4a6fa8", manche: "#4a6fa8", avantBras: "#4a6fa8", pantalon: "#3a4f7a", torse: "gilet-long", basGilet: "#4a6fa8" };
export const PROF: DefPerso = { ...MARCEL, id: "prof", nom: "Prof", barbe: undefined, barbeCourte: true, lunettes: "#2c2f3a", cheveux: "#7a7a7a", haut: "#8a5a34", manche: "#8a5a34", avantBras: "#8a5a34", torse: "costume", pantalon: "#5a4a3a", chaussure: "#8f949c", semelle: "#6f747c" };
export const MAIRE: DefPerso = { ...JULIEN, id: "maire", nom: "Maire", echelle: 1.0, cheveux: "#9a9a9a", haut: "#2c2f3a", manche: "#2c2f3a", avantBras: "#2c2f3a", pantalon: "#2c2f3a" };

// « Les larmes en or » version longue
export const MOUCHOIR: DefPerso = { ...JULIEN, id: "mouchoir", nom: "M. Mouchoir", echelle: 1.06, largeurTorse: 1.08, peau: "#e8bfa0", iris: "#3a3a2a", sourcils: "#1a1410", cheveux: "#1a1410", coiffure: "plaque", barbeCourte: true, haut: "#3a3a4e", manche: "#3a3a4e", avantBras: "#3a3a4e", pantalon: "#3a3a4e", chaussure: "#1a1410", montre: true };
export const RAYE1: DefPerso = { ...MOUCHOIR, id: "raye1", nom: "Costume rayé", echelle: 1.1, peau: "#c98d64", cheveux: "#1a1410", coiffure: "chauve", barbeCourte: false, montre: false, lunettes: "#111111" };
export const RAYE2: DefPerso = { ...MOUCHOIR, id: "raye2", nom: "Costume rayé", echelle: 1.12, peau: "#f0c4a4", cheveux: "#c89a4a", coiffure: "plat", barbeCourte: false, montre: false, lunettes: "#111111" };
export const MAITRESSE: DefPerso = { ...CAMILLE, id: "maitresse", nom: "La maîtresse" };
export const COACH: DefPerso = { ...GREG, id: "coach", nom: "Le coach", haut: "#1a1a1a", manche: "#1a1a1a", avantBras: "#1a1a1a", torse: "sweat", pantalon: "#1a1a1a" };

// « Zéro sur vingt »
export const LINA: DefPerso = { ...NOE, id: "lina", nom: "Lina", echelle: 0.72, largeurTorse: 0.92, peau: "#d9a07a", iris: "#3a2a1a", sourcils: "#2a1c18", cheveux: "#2a1c18", coiffure: "queue", cils: true, levres: "#c0506a", rousseur: false, haut: "#2d6fd1", manche: "#2d6fd1", avantBras: "#2d6fd1", torse: "gilet-court", pantalon: "#3a3f4a", chaussure: "#f4f4f2" };
export const BROCHARD: DefPerso = { ...JULIEN, id: "brochard", nom: "M. Brochard", echelle: 1.05, largeurTorse: 1.12, peau: "#efc3a2", iris: "#5a4a3a", sourcils: "#7a7a7a", cheveux: "#8a8a8a", coiffure: "plaque", lunettes: "#2c2f3a", barbeCourte: true, haut: "#5a3a2a", manche: "#5a3a2a", avantBras: "#5a3a2a", pantalon: "#3a2a20", chaussure: "#1a1410", montre: true };
export const HUGO: DefPerso = { ...ELEVE2, id: "hugo", nom: "Hugo", peau: "#f6d3b9", cheveux: "#e0b860", coiffure: "plaque", haut: "#ffffff", manche: "#ffffff", avantBras: "#ffffff", torse: "polo" };
export const LIFTIER: DefPerso = { ...JULIEN, id: "liftier", nom: "Le liftier", cheveux: "#2a1c18", haut: "#b3202f", manche: "#b3202f", avantBras: "#b3202f", pantalon: "#1a1420", chaussure: "#1a1420" };
