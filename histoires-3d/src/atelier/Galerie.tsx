import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene3D, usePoliceBlocs } from "../blocs/Scene3D";
import { Cam, Rue } from "../blocs/Decors";
import { RenduForce, RenduPhase } from "../blocs/Rendu";
import { A, type Acteur, type Cadre, cadre } from "../blocs/Montage3D";
import type { V3 } from "../blocs/poses";
import { policeAnton } from "../troupe/Kit";
import type { DefPerso } from "../blocs/troupe";
import { AMI, GRAND_PARENT, HEROS, MECHANT, PARENT, VOISIN } from "../troupe/ma-troupe";
import { Place } from "../blocs/Place";
import { Cantine, Chambre, Cinema, Ile, Plage } from "../blocs/Lieux";
import { Classe, Cour, Couloir, Mairie, SalleNotes } from "../blocs/Ecole";
import { SalleAManger } from "../blocs/Salle";
import { Banque, Bureau, Musee } from "../blocs/LieuxLong";
import { CielTour, MerNuages, SousSol, Tour, VilleGrise } from "../blocs/Tour";
import { Appart10, Cabine, Couloir2, LumiereInterieur, Palier50 } from "../blocs/TourDecors";
import { Etage1Details } from "../blocs/Etage1Details";
import { RueSousSol, type Commentaire } from "../blocs/RueSousSol";
import { DosGeant } from "../blocs/lieux/DosGeant";
import { Quartier } from "../blocs/lieux/Quartier";
import { MondeCoupe } from "../blocs/lieux/MondeCoupe";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// GALERIE DES LIEUX : une image fixe (1080 × 1920) par lieu disponible dans le studio, avec 2 ou 3
// personnages de TA troupe (src/troupe/ma-troupe.ts) dedans, la bonne lumière et un cadrage qui marche. Sert à choisir un lieu
// à l'étape 4 (on montre les images à l'utilisateur) et de modèle pour poser persos et caméra.
//
//   Toutes les images :  node out/galerie.mjs out/galerie
//   Quelques lieux     :  node out/galerie.mjs out/galerie dos-baleine,quartier 0,1
//   Une seule image    :  npx remotion still src/index.ts Galerie-quartier out/quartier.jpg --props='{"plan":1}' --gl=angle
//
// Chaque lieu = une entrée de LIEUX ci-dessous. `plans` donne 2 cadrages testés (pos, cible, fov) :
// recopie-les dans ton épisode comme point de départ. `force` = force de l'éclairage « studio »
// (RenduForce) : 1 de jour / en intérieur éclairé, 0,16 la nuit (comme le géant).
// ═══════════════════════════════════════════════════════════════════════════════════════════

const PI = Math.PI;

export type LieuGalerie = {
  readonly id: string; // identifiant (lettres, chiffres, tirets) → composition « Galerie-<id> »
  readonly titre: string; // nom affiché en haut de l'image
  readonly sous: string; // une ligne : ce que c'est
  readonly force: number; // RenduForce : 1 jour/intérieur, 0,16 nuit
  readonly plans: readonly [Cadre, Cadre]; // deux cadrages qui marchent
  readonly acteurs: readonly Acteur[];
  readonly decor: React.ReactNode;
  readonly appoint?: V3; // petite lampe d'appoint sur les visages (scènes sombres)
};

// Commentaires fictifs pour la rue des maisons (chaque maison porte une carte).
const COMMENTAIRES: (Commentaire | null)[] = [
  { pseudo: "@petitepomme", texte: "Moi je veux la maison rose !", likes: 312, couleur: "#ff6fa8" },
  { pseudo: "@leo_du_92", texte: "Partie 2 vite stp", likes: 128, couleur: "#4f9dff" },
  null,
  { pseudo: "@mamie.josette", texte: "Trop mignon cette rue", likes: 57, couleur: "#3ddc97" },
  { pseudo: "@samsam", texte: "Je m'installe ici", likes: 903, couleur: "#ffb020" },
  null,
  { pseudo: "@nina.lune", texte: "Et le voisin du 7 ?", likes: 44, couleur: "#b46aff" },
];

// Les persos de la galerie sont ceux de TA troupe (src/troupe/ma-troupe.ts) : le héros et son ami(e) au premier plan.
const heros = (p: V3, r: number, extra: Partial<Acteur> = {}): Acteur => ({ d: HEROS, p, r, expr: "joie", ...extra });
const ami = (p: V3, r: number, extra: Partial<Acteur> = {}): Acteur => ({ d: AMI, p, r, expr: "rire", pose: "salut", ...extra });
// Figurants neutres (camarades de classe, instit) : pas dans la troupe, juste pour remplir l'école.
const CAMARADE_1: DefPerso = { id: "camarade-1", nom: "Camarade", echelle: 0.72, largeurTorse: 0.94, peau: "#f3d0b4", iris: "#3a6a9a", sourcils: "#b8862e", cheveux: "#d9a441", coiffure: "longs", cils: true, haut: "#ff8a3d", manche: "#ff8a3d", avantBras: "#ff8a3d", pantalon: "#4a4d55", chaussure: "#f4f4f2", semelle: "#d8d8d4", torse: "gilet-court", chapeau: "noeud", couleurChapeau: "#2d6fd1" };
const CAMARADE_2: DefPerso = { id: "camarade-2", nom: "Camarade", echelle: 0.75, largeurTorse: 1.0, peau: "#a8714c", iris: "#2a1a10", sourcils: "#1a1410", cheveux: "#1a1410", coiffure: "plat", haut: "#7a4fd6", manche: "#7a4fd6", avantBras: "#7a4fd6", pantalon: "#2c2f3a", chaussure: "#e2453c", semelle: "#f4f4f2", torse: "sweat", chapeau: "casquette", couleurChapeau: "#2f8f5b" };
const INSTIT: DefPerso = { id: "instit", nom: "L'instit", echelle: 1.0, largeurTorse: 1.0, peau: "#e9bf9a", iris: "#4a3a2a", sourcils: "#3a2418", cheveux: "#3a2418", coiffure: "couettes", chouchou: "#2f8f5b", lunettes: "#2c2f3a", cils: true, haut: "#2f8f5b", manche: "#2f8f5b", avantBras: "#2f8f5b", pantalon: "#5a4a3a", chaussure: "#5a3a20", torse: "gilet-court", echarpe: "#f2c230" };

export const LIEUX: readonly LieuGalerie[] = [
  // ───────── Les nouveaux lieux (src/blocs/lieux/) ─────────
  {
    id: "dos-baleine",
    titre: "LA VILLE SUR LA BALEINE",
    sous: "une petite ville posée sur le dos d'une baleine géante",
    force: 1,
    decor: <DosGeant animal="baleine" />,
    acteurs: [heros([0.6, 0, 6.2], 0.25, { pose: "pointe" }), ami([-1.2, 0, 6.6], -0.2), { d: GRAND_PARENT, p: [2.4, 0, 4.6], r: -0.4, expr: "choc" }],
    plans: [cadre([1.4, 3.0, 16], [-0.4, 2.8, -4], 54), cadre([30, 9, -80], [0, 3, -12], 46)],
  },
  {
    id: "dos-tortue",
    titre: "LA VILLE SUR LA TORTUE",
    sous: "une ville sur la carapace d'une tortue géante qui marche",
    force: 1,
    decor: <DosGeant animal="tortue" milieu="sol" ambiance="couchant" />,
    acteurs: [heros([0.6, 0, 6.2], 0.25, { pose: "pointe", expr: "choc" }), ami([-1.2, 0, 6.6], -0.2, { expr: "joie" }), { d: GRAND_PARENT, p: [2.4, 0, 4.6], r: -0.4, expr: "joie" }],
    plans: [cadre([1.4, 3.0, 16], [-0.4, 2.8, -4], 54), cadre([-26, 12, -84], [0, -1, -16], 50)],
  },
  {
    id: "quartier",
    titre: "LE QUARTIER",
    sous: "rue de maisons colorées, jardins et fête des voisins",
    force: 1,
    decor: <Quartier />,
    acteurs: [heros([-1.8, 0, 4.4], 0.15, { pose: "salut" }), ami([0, 0, 4.7], 0, { pose: "joie" }), { d: PARENT, p: [1.8, 0, 4.3], r: -0.25, expr: "joie", objet: "verre" }],
    plans: [cadre([0.3, 5.2, 15.5], [0.3, 2.2, -2], 54), cadre([-22, 9, 14], [2, 2, -4], 48)],
  },
  {
    id: "monde-coupe",
    titre: "LE MONDE COUPÉ EN DEUX",
    sous: "à gauche le jour, à droite la nuit",
    force: 0.8,
    decor: <MondeCoupe mode="jour-nuit" />,
    acteurs: [heros([-1.3, 0, 5], 0.35, { expr: "joie", pose: "salut" }), { d: VOISIN, p: [1.3, 0, 5], r: -0.35, expr: "panique" }],
    plans: [cadre([0, 2.8, 15], [0, 4, -8], 56), cadre([0, 26, 34], [0, 0, -6], 50)],
  },
  {
    id: "monde-gris",
    titre: "LA MOITIÉ GRISE",
    sous: "à gauche les couleurs, à droite tout est gris",
    force: 1,
    decor: <MondeCoupe mode="couleur-gris" />,
    acteurs: [{ d: PARENT, p: [-1.3, 0, 5], r: 0.35, expr: "joie", pose: "salut" }, { d: VOISIN, p: [1.3, 0, 5], r: -0.35, expr: "triste" }],
    plans: [cadre([0, 2.8, 15], [0, 4, -8], 56), cadre([-8, 16, 26], [3, 1, -10], 50)],
  },
  // ───────── La ville de nuit du géant ─────────
  {
    id: "place",
    titre: "LA PLACE DE NUIT",
    sous: "la ville ultra détaillée du géant",
    force: 0.16,
    decor: <Place securite={false} />,
    acteurs: [heros([1.0, 0, 12.8], -0.15, { expr: "choc", pose: "pointe" }), { d: VOISIN, p: [-0.9, 0, 12.3], r: 0.2, expr: "panique" }],
    appoint: [0, 2.6, 16],
    plans: [cadre([0.2, 2.4, 22.5], [0, 5.0, 2], 50), cadre([14, 22, 26], [0, 2, 0], 55)],
  },
  // ───────── Rues et extérieurs ─────────
  {
    id: "rue-jour",
    titre: "LA RUE EN VILLE",
    sous: "immeubles, trottoir, voitures (jour, couchant ou nuit)",
    force: 1,
    decor: <Rue a="jour" />,
    acteurs: [heros([-0.8, 0, 1.0], 0.15, { pose: "salut" }), { d: VOISIN, p: [1.0, 0, 0.6], r: -0.2, expr: "malin", objet: "telephone", pose: "telephone" }],
    plans: [cadre([0.3, 2.4, 11], [0, 3, -8], 52), cadre([9, 4, 9], [-1, 1.8, -2], 52)],
  },
  {
    id: "rue-maisons",
    titre: "LA RUE DES MAISONS",
    sous: "petites maisons colorées, une carte au-dessus de chaque porte",
    force: 1,
    decor: <RueSousSol commentaires={COMMENTAIRES} />,
    acteurs: [heros([2.2, 0, 2.6], 0, { pose: "pointe" }), ami([0.4, 0, 2.9], 0.2)],
    plans: [cadre([1.6, 2.4, 10.5], [2, 2.4, -0.4], 55), cadre([-2.5, 2.3, 9.5], [3, 2.5, -0.4], 55)],
  },
  {
    id: "cour",
    titre: "LA COUR DE L'ÉCOLE",
    sous: "bâtiment, marelle, arbres, grillage",
    force: 1,
    decor: <Cour />,
    acteurs: [heros([-1.0, 0, 3.2], 0.2, { pose: "salut" }), { d: CAMARADE_1, p: [1.0, 0, 3.0], r: -0.2, expr: "rire" }, { d: CAMARADE_2, p: [2.6, 0, 2.2], r: -0.4, expr: "malin" }],
    plans: [cadre([0, 2.4, 12], [0, 3.2, -6], 55), cadre([5, 4, 14], [0.5, 2, -2], 52)],
  },
  {
    id: "mairie",
    titre: "LA MAIRIE",
    sous: "façade à colonnes, posée dans la rue en ville",
    force: 1,
    decor: (
      <>
        <Rue a="jour" />
        <Mairie p={[0, 0, -12.4]} />
      </>
    ),
    acteurs: [{ d: MECHANT, p: [-0.9, 0, 0.6], r: 0.2, expr: "fier" }, heros([1.0, 0, 1.0], -0.2)],
    plans: [cadre([0, 2.4, 11], [0, 3.6, -10], 55), cadre([-6, 2.4, 10], [1, 3.2, -9], 55)],
  },
  {
    id: "banque",
    titre: "LA BANQUE",
    sous: "façade dorée, posée dans la rue en ville",
    force: 1,
    decor: (
      <>
        <Rue a="jour" />
        <Banque p={[0, 0, -12.4]} />
      </>
    ),
    acteurs: [{ d: MECHANT, p: [-0.9, 0, 0.4], r: 0.2, expr: "malin" }, { d: PARENT, p: [1.0, 0, 0.8], r: -0.2, expr: "choc" }],
    plans: [cadre([0, 2.4, 11], [0, 3.6, -10], 55), cadre([5, 2.4, 9.5], [-0.5, 3.0, -8], 55)],
  },
  {
    id: "ile",
    titre: "L'ÎLE DÉSERTE",
    sous: "petite île, palmiers, mer",
    force: 1,
    decor: <Ile />,
    acteurs: [heros([-0.4, 0, 1.6], 0.2, { pose: "salut" }), { d: VOISIN, p: [1.3, 0, 1.2], r: -0.3, expr: "choc" }],
    plans: [cadre([0, 2.6, 10], [0, 1.6, 0], 50), cadre([9, 7, 9], [0, 0.8, 0], 50)],
  },
  {
    id: "plage",
    titre: "LA PLAGE AU COUCHER DU SOLEIL",
    sous: "sable, palmiers, banc, mer",
    force: 1,
    decor: <Plage />,
    acteurs: [{ d: PARENT, p: [-0.9, 0, 3.2], r: 0.2, expr: "tendre" }, { d: VOISIN, p: [0.9, 0, 3.4], r: -0.2, expr: "joie" }],
    plans: [cadre([0, 2.4, 12], [0, 2.4, -6], 52), cadre([-4.5, 2.4, 12], [0.5, 2.2, -2], 52)],
  },
  {
    id: "tour",
    titre: "LA TOUR GÉANTE",
    sous: "gratte-ciel de 100 étages au-dessus d'une ville grise",
    force: 1,
    decor: (
      <>
        <CielTour />
        <VilleGrise />
        <Tour />
        <MerNuages />
      </>
    ),
    acteurs: [heros([-0.7, 0, 22], 0.1, { expr: "choc", pose: "pointe" }), ami([0.9, 0, 21.6], -0.2, { expr: "choc", pose: "choc" })],
    plans: [cadre([1.5, 1.6, 31], [0, 14, 0], 60), cadre([120, 60, 160], [0, 120, 0], 55)],
  },
  // ───────── L'école (intérieurs) ─────────
  {
    id: "couloir-ecole",
    titre: "LE COULOIR DES CASIERS",
    sous: "casiers de couleur, couloir de l'école",
    force: 1,
    decor: <Couloir ouvert={4} />,
    acteurs: [heros([-1.0, 0, 0.6], 0.2, { expr: "choc" }), { d: CAMARADE_1, p: [0.9, 0, 0.4], r: -0.3, expr: "malin", pose: "croise" }],
    plans: [cadre([0, 2.3, 9], [0, 1.6, -2], 52), cadre([-3.5, 2.4, 7], [0.5, 1.5, -1.5], 52)],
  },
  {
    id: "classe",
    titre: "LA SALLE DE CLASSE",
    sous: "tableau, bureaux d'élèves",
    force: 1,
    decor: <Classe tableau="CONTRÔLE SURPRISE" />,
    acteurs: [{ d: INSTIT, p: [-3.4, 0, -2.6], r: 0.5, expr: "colere", pose: "pointe" }, heros([-0.9, 0, 1.2], PI, { expr: "choc" }), ami([1.5, 0, 1.2], PI, { expr: "neutre", pose: "repos" })],
    plans: [cadre([-0.4, 3.6, 6.8], [-0.6, 1.7, -3], 54), cadre([0.3, 2.4, -3.7], [0.2, 1.4, 2], 64)],
  },
  {
    id: "salle-ecrans",
    titre: "LA SALLE DES ÉCRANS",
    sous: "mur d'écrans de notes, console",
    force: 0.6,
    decor: <SalleNotes />,
    acteurs: [heros([-1.0, 0, 1.0], 0.2, { expr: "choc" }), ami([1.0, 0, 1.2], -0.2, { expr: "panique", pose: "choc" })],
    appoint: [0, 2.6, 4],
    plans: [cadre([0, 2.4, 8], [0, 2.2, -2.5], 55), cadre([2, 2.3, 8.5], [-0.3, 2.2, -2.5], 55)],
  },
  {
    id: "cantine",
    titre: "LA CANTINE",
    sous: "carrelage, grandes tables, bancs",
    force: 1,
    decor: <Cantine />,
    acteurs: [heros([0, 0, 1.4], 0, { pose: "salut" }), { d: CAMARADE_1, p: [-1.4, 0, 2.2], r: 0.3, expr: "rire" }],
    plans: [cadre([0, 2.6, 7.2], [0, 1.6, -2], 60), cadre([3.5, 2.8, 6.8], [-0.6, 1.3, 0], 58)],
  },
  // ───────── La maison ─────────
  {
    id: "chambre",
    titre: "LA CHAMBRE LA NUIT",
    sous: "lit, fenêtre avec la lune, bureau (existe aussi de jour)",
    force: 0.35,
    decor: <Chambre nuit lego />,
    acteurs: [heros([0.4, 0, 0.6], -0.2, { expr: "panique", pose: "choc" })],
    appoint: [1.5, 2.2, 3.5],
    plans: [cadre([0.5, 2.4, 7], [-0.6, 1.4, -1.2], 52), cadre([3.6, 3, 4.6], [-1.8, 0.9, -0.8], 58)],
  },
  {
    id: "salle-a-manger",
    titre: "LA SALLE À MANGER",
    sous: "table de famille dressée (existe aussi le soir)",
    force: 1,
    decor: <SalleAManger />,
    acteurs: [{ d: GRAND_PARENT, p: [0, 0, -1.5], r: 0, expr: "joie" }, { d: VOISIN, p: [-1.6, 0, -0.1], r: PI / 2, expr: "malin" }, { d: PARENT, p: [1.6, 0, -0.1], r: -PI / 2, expr: "choc" }],
    plans: [cadre([0, 3.2, 7.3], [0, 1.4, -1], 68), cadre([3.6, 2.8, 7], [-0.6, 1.3, -0.8], 62)],
  },
  // ───────── La Tour (intérieurs) ─────────
  {
    id: "sous-sol",
    titre: "LE SOUS-SOL",
    sous: "béton, matelas, une seule ampoule",
    force: 0.4,
    decor: <SousSol />,
    acteurs: [heros([-0.7, 0, 0.6], 0.2, { expr: "triste" }), { d: GRAND_PARENT, p: [1.0, 0, 0.3], r: -0.3, expr: "triste" }],
    plans: [cadre([0, 2.0, 8], [0, 1.6, -2], 56), cadre([-3.4, 2.6, 6.5], [0.6, 1.4, -1.5], 56)],
  },
  {
    id: "ascenseur",
    titre: "L'ASCENSEUR",
    sous: "cabine en laiton, portes ouvertes",
    force: 0.6,
    decor: (
      <>
        <LumiereInterieur fond="#1a1420" />
        <Cabine />
      </>
    ),
    acteurs: [heros([-0.5, 0, 0], 0, { expr: "choc" }), { d: VOISIN, p: [0.7, 0, -0.3], r: 0, expr: "froid", pose: "croise" }],
    plans: [cadre([0, 1.9, 8], [0, 1.7, 0], 42), cadre([2.2, 2.4, 5.5], [-0.2, 1.5, 0], 50)],
  },
  {
    id: "palier",
    titre: "LE PALIER DE LUXE",
    sous: "marbre, colonnes dorées, lustre",
    force: 1,
    decor: <Palier50 />,
    acteurs: [heros([-0.8, 0, 0.6], 0.1), { d: MECHANT, p: [1.0, 0, 0.4], r: -0.2, expr: "fier", pose: "hanches" }],
    plans: [cadre([0, 2.2, 9.5], [0, 2.0, -2.6], 52), cadre([5.5, 2.4, 7], [-1, 2, -2.4], 52)],
  },
  {
    id: "appartement",
    titre: "L'APPARTEMENT",
    sous: "mur crème, canapé, petite fenêtre",
    force: 1,
    decor: <Appart10 />,
    acteurs: [{ d: PARENT, p: [-0.8, 0, 0.2], r: 0.15, expr: "triste" }, heros([0.9, 0, 0.5], -0.2, { expr: "neutre" })],
    plans: [cadre([0, 2.4, 8.5], [0, 1.9, -2], 50), cadre([5.5, 2.6, 6.5], [-0.8, 1.6, -1.5], 50)],
  },
  {
    id: "couloir-hotel",
    titre: "LE COULOIR D'ÉTAGE",
    sous: "moquette rouge, portes numérotées, fenêtre au bout",
    force: 0.8,
    decor: <Couloir2 />,
    acteurs: [heros([-0.5, 0, -6], 0, { expr: "choc" }), { d: VOISIN, p: [0.7, 0, -7.2], r: 0, expr: "neutre" }],
    plans: [cadre([0, 1.8, 1.5], [0, 1.6, -12], 55), cadre([1.3, 2.6, -2], [-0.3, 1.3, -7.5], 55)],
  },
  {
    id: "couloir-vieux",
    titre: "LE VIEUX COULOIR",
    sous: "papier peint qui se décolle, radiateurs, portes",
    force: 0.8,
    decor: (
      <>
        <LumiereInterieur fond="#2a2433" chaud={0.9} />
        <pointLight position={[0, 3.0, -2]} intensity={6} distance={9} color="#ffd8a0" />
        <pointLight position={[0, 3.0, -8]} intensity={5} distance={9} color="#ffd8a0" />
        <Etage1Details nuit={0} sombre={0} />
      </>
    ),
    acteurs: [heros([-0.4, 0, -6], 0, { expr: "panique" }), { d: GRAND_PARENT, p: [0.6, 0, -7.4], r: 0, expr: "neutre" }],
    plans: [cadre([0, 1.8, 1.2], [0, 1.6, -11], 58), cadre([1.4, 2.5, -2.4], [-0.3, 1.3, -7.5], 60)],
  },
  // ───────── Lieux à thème ─────────
  {
    id: "cinema",
    titre: "LE CINÉMA",
    sous: "salle rouge, écran, fauteuils",
    force: 0.6,
    decor: <Cinema />,
    acteurs: [heros([-0.9, 0, -2.6], 0.15, { expr: "choc" }), ami([0.9, 0, -2.4], -0.15, { expr: "joie" })],
    plans: [cadre([0, 3.2, 7.4], [0, 2.4, -4], 55), cadre([5.5, 2.6, 1], [-1, 2, -3], 55)],
  },
  {
    id: "musee",
    titre: "LE MUSÉE",
    sous: "salle sombre, vitrines éclairées",
    force: 0.5,
    decor: <Musee />,
    acteurs: [heros([-0.6, 0, 2.6], 0.1, { expr: "choc" }), { d: GRAND_PARENT, p: [1.0, 0, 2.8], r: -0.2, expr: "fier" }],
    appoint: [0, 2.6, 6],
    plans: [cadre([0, 2.8, 10], [0, 2.0, -2], 55), cadre([4.5, 3, 8], [-0.5, 1.8, -1.5], 55)],
  },
  {
    id: "bureau",
    titre: "LE BUREAU DU PATRON",
    sous: "baies vitrées, piscine d'or",
    force: 1,
    decor: <Bureau />,
    acteurs: [{ d: MECHANT, p: [-1.0, 0, 1.0], r: 0.3, expr: "malin", pose: "hanches" }, heros([1.0, 0, 1.6], -0.3, { expr: "choc" })],
    plans: [cadre([0, 2.6, 9.5], [0, 1.8, -2], 52), cadre([4.5, 2.6, 7.5], [-0.4, 1.6, -1], 54)],
  },
];

// Titre en haut de l'image (police Anton, contour épais : lisible sur tous les fonds).
const TITRE: React.CSSProperties = { position: "absolute", left: 40, right: 40, textAlign: "center", fontFamily: policeAnton, color: "#fff", WebkitTextStroke: "14px #0a0a14", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.45)" };

export const ImageLieu: React.FC<{ readonly lieu: LieuGalerie; readonly plan?: number }> = ({ lieu, plan = 0 }) => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
  }
  const c = lieu.plans[plan === 1 ? 1 : 0];
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <RenduPhase.Provider value={4}>
        <RenduForce.Provider value={lieu.force}>
          <Scene3D cible={c.cible}>
            <Cam pos={c.pos} cible={c.cible} fov={c.fov} />
            {lieu.decor}
            {lieu.acteurs.map((a, k) => (
              <A key={k} a={a} />
            ))}
            {lieu.appoint ? <pointLight position={lieu.appoint} intensity={9} distance={9} color="#e8eeff" /> : null}
          </Scene3D>
        </RenduForce.Provider>
      </RenduPhase.Provider>
      <div style={{ ...TITRE, top: 90, fontSize: lieu.titre.length > 22 ? 86 : 104, lineHeight: 1.0 }}>{lieu.titre}</div>
      <div style={{ ...TITRE, top: lieu.titre.length > 22 ? 300 : 230, fontSize: 44, color: "#ffe066", WebkitTextStroke: "9px #0a0a14" }}>{lieu.sous}</div>
    </AbsoluteFill>
  );
};

// Une composition par lieu (enregistrées dans src/Root.tsx) : « Galerie-<id> », prop « plan » (0 ou 1).
export const COMPOSANTS_GALERIE = LIEUX.map((lieu) => {
  const C: React.FC<{ readonly plan?: number }> = ({ plan = 0 }) => <ImageLieu lieu={lieu} plan={plan} />;
  return { id: `Galerie-${lieu.id}`, C };
});
