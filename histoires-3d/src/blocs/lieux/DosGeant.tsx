import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { Panneau } from "../Lieux";
import type { V3 } from "../poses";
import { AmbianceLieu, type Ciel, choix, figurant, hasard, Lot, Maillage, NuagesBlocs } from "./outils";
import { arbre, cloture, FLEURS, lampadaire, maison } from "./pieces";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// LA VILLE SUR LE DOS D'UN ANIMAL GÉANT (lieu très demandé par la niche, 8 déc 2026).
// Une petite ville (maisons colorées, rue pavée, place avec fontaine, clocher, jardins, gens) posée sur
// le dos d'une baleine qui nage ou d'une tortue géante qui nage / marche.
//
//   <DosGeant animal="baleine" />                                   baleine dans la mer, plein jour
//   <DosGeant animal="tortue" milieu="sol" ambiance="couchant" />   tortue qui marche, coucher de soleil
//   <DosGeant animal="tortue" milieu="mer" />                       tortue de mer (nageoires)
//
// Repères (1 unité ≈ 1 m, un perso adulte ≈ 2,7) :
//  - le sol de la ville est à y = 0 : plateau x -11 → 11, z -20 → 22 ; la rue principale suit l'axe z (x -2,5 → 2,5) ;
//  - la place et sa fontaine : (0, 0, -6) ; le clocher au bout de la rue : (0, 0, -17) ;
//  - la tête de l'animal est vers -z (au-delà de z = -24) : une caméra dans la rue qui regarde vers -z la voit au fond ;
//  - eau à y = -4 (MER_Y) ; sol à y = -16 (SOL_Y, tortue qui marche) ;
//  - baleine : grosse tête (yeux, sourire, mâchoire blanche) de z -42 à -21, évent et jet à z -27, queue vers z +53 ;
//    tortue : cou et tête à (0, 3, -37), quatre pattes (sol) ou nageoires (mer).
// Bons cadrages : dans la rue [1.4, 3.0, 16] → [-0.4, 2.8, -4] fov 54 ;
//   baleine vue de 3/4 avant [30, 9, -80] → [0, 3, -12] fov 46 ; tortue vue de 3/4 avant [-26, 12, -84] → [0, -1, -16] fov 50.
// Props : animal ("baleine" | "tortue"), milieu ("mer" | "sol", tortue seulement), ambiance ("jour" | "couchant" | "nuit"),
// jet (0 → 1 : taille du jet d'eau de la baleine, 0 = pas de jet), gens (false = rue vide), enseignes (false = sans panneaux).
// Performance : tout le décor fixe est fusionné en 3 maillages (un Lot mat, un Lot lumineux, l'eau).
// ═══════════════════════════════════════════════════════════════════════════════════════════

export type AnimalGeant = "baleine" | "tortue";
const PI = Math.PI;
const MER_Y = -4; // niveau de la mer
const SOL_Y = -16; // niveau du sol (tortue qui marche)

// ───────────── La ville du plateau ─────────────
const ville = (lot: Lot, lum: Lot, nuit: boolean, gens: boolean, eau = true) => {
  // plateau : terre (côtés), herbe, rue pavée, place
  lot.boite([22.4, 0.9, 42.4], [0, -0.45, 1], "#7a5a3a");
  lot.boite([22.2, 0.12, 42.2], [0, -0.04, 1], "#69b04f");
  for (let k = 0; k < 160; k++) {
    // touffes d'herbe et petites fleurs
    const x = (hasard(k * 3.7) - 0.5) * 21;
    const z = -19.5 + hasard(k * 5.3) * 41;
    if (Math.abs(x) < 3.2 || (z > -10 && z < -2 && Math.abs(x) < 7.5)) continue;
    lot.boite([0.3, 0.16, 0.3], [x, 0.06, z], hasard(k) > 0.7 ? choix(FLEURS, k) : "#57a043");
  }
  // la rue pavée (x -2,5 → 2,5) avec bordures
  for (let i = 0; i < 26; i++) {
    for (let j = 0; j < 5; j++) {
      const z = -19.2 + i * 1.6 + (j % 2) * 0.8;
      if (z > 21.6) continue;
      lot.boite([0.92, 0.08, 1.5], [-2 + j, 0.04, z], choix(["#b8b2a6", "#a9a397", "#c4beb2", "#9e988c"], i * 7 + j));
    }
  }
  for (const s of [-1, 1]) lot.boite([0.3, 0.16, 41.6], [s * 2.65, 0.08, 1.2], "#d8d2c4");
  // la place (dalles en damier) et sa fontaine
  for (let i = 0; i < 14; i++) {
    for (let j = 0; j < 7; j++) {
      lot.boite([0.98, 0.09, 0.98], [-6.5 + i, 0.045, -9 + j], (i + j) % 2 ? "#e6dfd0" : "#cfc6b4");
    }
  }
  lot.cylindre(1.9, 0.6, [0, 0.3, -5.5], "#bdb6a8", undefined, true);
  lot.cylindre(1.6, 0.1, [0, eau ? 0.62 : 0.2, -5.5], eau ? "#5fb8e8" : "#8f887a", undefined, true);
  lot.cylindre(0.35, 1.6, [0, 1.2, -5.5], "#bdb6a8", undefined, true);
  lot.cylindre(0.8, 0.2, [0, 2.0, -5.5], "#bdb6a8", undefined, true);
  if (eau) {
    lot.boule([0.5, 0.9, 0.5], [0, 2.5, -5.5], "#bfe9ff");
    for (let k = 0; k < 8; k++) lot.boule([0.22, 0.22, 0.22], [Math.sin(k) * 0.7, 1.4 + (k % 3) * 0.25, -5.5 + Math.cos(k) * 0.7], "#d8f2ff");
  }
  // bancs, arbres, stand de marché sur la place
  for (const s of [-1, 1]) {
    lot.dans([s * 5.4, 0, -5.5], (s * PI) / 2, () => {
      lot.boite([2.0, 0.12, 0.55], [0, 0.5, 0], "#b5763e");
      lot.boite([2.0, 0.45, 0.1], [0, 0.85, -0.25], "#b5763e");
      for (const x of [-0.85, 0.85]) lot.boite([0.1, 0.5, 0.5], [x, 0.25, 0], "#2c2f3a");
    });
    arbre(lot, [s * 6.3, 0, -8.4], 40 + s, 0.9);
    arbre(lot, [s * 6.3, 0, -2.6], 44 + s, 0.85);
  }
  lot.dans([-4.2, 0, -8.2], 0.3, () => {
    lot.boite([2.4, 0.9, 1.0], [0, 0.45, 0], "#a0703e");
    for (let k = 0; k < 6; k++) lot.boule([0.3, 0.3, 0.3], [-0.9 + k * 0.36, 1.0, 0.1], choix(["#e2453c", "#f2c230", "#7ac943", "#ff9a3a"], k));
    for (const x of [-1.1, 1.1]) lot.boite([0.1, 2.2, 0.1], [x, 1.1, -0.4], "#7a4e2c");
    for (let k = 0; k < 6; k++) lot.boite([0.45, 0.08, 1.4], [-1.12 + k * 0.45, 2.25, -0.1], k % 2 ? "#ffffff" : "#e2453c", [0.25, 0, 0]);
  });
  // les maisons : rangée ouest (façades vers +x) et rangée est (façades vers -x)
  const ouest = [14.5, 10, 5.5, 1, -12.5, -16.8];
  const est = [13.6, 9.1, 4.6, 0.1, -12.8];
  ouest.forEach((z, k) => lot.dans([-6.2, 0, z], PI / 2, () => maison(lot, lum, 3 + k * 5, 4.1, 3.6, nuit)));
  est.forEach((z, k) => lot.dans([6.2, 0, z], -PI / 2, () => maison(lot, lum, 61 + k * 7, 4.1, 3.6, nuit)));
  // le clocher au bout de la rue (horloge dessinée en blocs)
  lot.dans([0, 0, -17.2], 0, () => {
    lot.boite([3.4, 0.5, 3.4], [0, 0.25, 0], "#9e988c");
    lot.boite([3.0, 9, 3.0], [0, 4.9, 0], "#f2e6c8");
    for (const y of [3, 6, 9]) lot.boite([3.2, 0.2, 3.2], [0, y, 0], "#d8c8a0");
    lot.boite([1.4, 2.4, 0.1], [0, 1.6, 1.52], "#7a4e2c");
    lot.cylindre(0.9, 0.1, [0, 7.6, 1.56], "#ffffff", [PI / 2, 0, 0]);
    lot.cylindre(0.98, 0.06, [0, 7.6, 1.53], "#2c2f3a", [PI / 2, 0, 0]);
    lot.boite([0.08, 0.6, 0.04], [0, 7.85, 1.63], "#1a1420");
    lot.boite([0.45, 0.08, 0.04], [0.2, 7.6, 1.63], "#1a1420");
    lot.boite([3.1, 1.6, 3.1], [0, 10.2, 0], "#f2e6c8");
    for (const s of [-1, 1]) lot.boite([0.8, 1.1, 3.2], [s * 0.7, 10.2, 0], "#3a3040");
    lot.pyramide(3.4, 3.4, 3.4, [0, 12.7, 0], "#3f6fb5", 0);
    lot.boite([0.1, 1.2, 0.1], [0, 15.0, 0], "#e8c25a");
    lot.boite([0.6, 0.1, 0.1], [0, 15.2, 0], "#e8c25a");
  });
  // jardins à l'arrière des maisons : clôtures, potager, cabane, linge, tonneaux
  for (const s of [-1, 1]) {
    cloture(lot, [s * 10.8, 0, -19.6], [s * 10.8, 0, 21.6]);
    for (let k = 0; k < 6; k++) {
      const z = -15 + k * 6.6;
      lot.boite([1.6, 0.25, 2.4], [s * 9.4, 0.12, z], "#6a4a30");
      for (let r = 0; r < 3; r++) lot.boule([0.36, 0.3, 0.36], [s * 9.4 + (r - 1) * 0.45, 0.4, z - 0.6 + hasard(k + r) * 1.2], choix(["#7ac943", "#e2453c", "#ff9a3a"], k * 3 + r));
    }
    lot.dans([s * 9.2, 0, s > 0 ? -6 : -4], 0, () => {
      lot.boite([2.0, 1.8, 1.8], [0, 0.9, 0], "#a0703e");
      lot.toit(2.0, 2.0, 0.8, 1.8, "#7a4e2c");
    });
    for (let k = 0; k < 2; k++) lot.cylindre(0.4, 0.9, [s * 8.2, 0.45, 18 - k * 0.9], "#8a5a30");
    // corde à linge
    lot.boite([0.08, 2.2, 0.08], [s * 9.0, 1.1, 15], "#7a4e2c");
    lot.boite([0.08, 2.2, 0.08], [s * 9.0, 1.1, 19.5], "#7a4e2c");
    lot.boite([0.03, 0.03, 4.5], [s * 9.0, 2.1, 17.25], "#f4f0e8");
    for (let k = 0; k < 5; k++) lot.boite([0.05, 0.6, 0.55], [s * 9.0, 1.75, 15.6 + k * 0.85], choix(["#ff8fb1", "#7fb8ff", "#ffffff", "#ffd23f", "#7fe0c0"], k + (s > 0 ? 3 : 0)));
  }
  // entrée de la ville (côté queue) : arche en bois, pots de fleurs
  lot.dans([0, 0, 20.8], 0, () => {
    for (const s of [-1, 1]) {
      lot.boite([0.4, 3.6, 0.4], [s * 3.1, 1.8, 0], "#8a5a30");
      lot.boite([0.9, 0.6, 0.9], [s * 4.0, 0.3, 0.4], "#c06a4a");
      lot.boule([0.9, 0.7, 0.9], [s * 4.0, 0.8, 0.4], "#4fa64a");
    }
    lot.boite([7.0, 0.5, 0.5], [0, 3.7, 0], "#8a5a30");
  });
  // lampadaires le long de la rue
  for (const z of [17, 9, 1, -13]) for (const s of [-1, 1]) lampadaire(lot, lum, [s * 3.3, 0, z + (s > 0 ? 2 : 0)], nuit);
  // tonneaux, caisses, vélos, poubelles devant les maisons
  for (let k = 0; k < 10; k++) {
    const s = k % 2 ? 1 : -1;
    const z = -14 + k * 3.6;
    if (z > -10 && z < -2) continue;
    if (hasard(k * 4.4) > 0.5) lot.cylindre(0.32, 0.8, [s * 3.7, 0.4, z], "#8a5a30");
    else lot.boite([0.7, 0.6, 0.7], [s * 3.7, 0.3, z], "#b08a5a");
  }
  // les habitants
  if (gens) {
    const places: [number, number, number][] = [
      [-1.4, -4.2, 0.4], [1.6, -3.8, -0.6], [-3.8, -6.8, 1.2], [3.6, -7.4, -1.6], [0.6, -10.5, 0.2], [-1.6, -12.5, 0.4],
      [1.9, -14.6, 3.1], [-4.6, -5.5, PI / 2], [4.8, -5.1, -PI / 2], [-0.8, 0.8, 2.9], [8.6, 12.2, -PI / 2], [-8.8, 3.2, PI / 2],
    ];
    places.forEach(([x, z, r], k) => figurant(lot, [x, 0.02, z], r, k * 11 + 3, 0.92));
  }
};

// ───────────── La baleine ─────────────
// Corps en tranches de 1,5 le long de z (tête vers -z). Chaque tranche = 8 couches de blocs dont la largeur suit
// une courbe bombée (section presque elliptique) : dos sombre, flancs plus clairs, ventre blanc à rainures.
const B_PEAU = ["#2b4468", "#2f4a70", "#34527a", "#3a5b85", "#41658f", "#4a6f98", "#557aa2", "#e9eef2"];
const B_VENTRE = "#e9eef2";
const B_SECTION = [0.8, 0.88, 0.93, 0.97, 0.99, 1.0, 0.99, 0.96];
// profil de la baleine : z → [demi-largeur, haut du dos]
const profilBaleine = (z: number): [number, number] => {
  if (z < -21) {
    // la tête : un front bombé qui dépasse la ville, puis le museau arrondi qui plonge vers l'eau
    const t = Math.min(1, (z + 42) / 21); // 0 au bout du museau, 1 au cou
    const bosse = Math.sin(Math.min(1, t * 1.3) * PI) * 2.4;
    return [6.5 + Math.sqrt(t) * 8.9, -2.6 + t * 2.5 + bosse];
  }
  if (z < 22) return [15.4 - Math.max(0, (z - 6) / 16) * 1.6, -0.1];
  const t = Math.min(1, (z - 22) / 26);
  return [13.8 - t * 10.5, -0.1 - t * 5.6];
};
const baleine = (lot: Lot, lum: Lot) => {
  for (let z = -42; z < 48; z += 1.5) {
    const [w, haut] = profilBaleine(z + 0.75);
    B_SECTION.forEach((k, j) => {
      const h = j === 7 ? 4 : 0.86;
      const y = haut - j * 0.86 - h / 2;
      const ventre = j === 7 || (z < -20 && y < -3.1); // mâchoire inférieure blanche sous la bouche
      lot.boite([w * 2 * k, h, 1.52], [0, y, z + 0.75], ventre ? B_VENTRE : B_PEAU[j]);
    });
  }
  // taches claires et bernacles sur le dos et les flancs
  for (let k = 0; k < 170; k++) {
    const z = -38 + hasard(k * 3.1) * 82;
    const [w, haut] = profilBaleine(z);
    const s = hasard(k * 7.7) > 0.5 ? 1 : -1;
    const j = Math.floor(hasard(k * 5.5) * 6);
    const x = s * (w * B_SECTION[j] + 0.03);
    const y = haut - 0.43 - j * 0.86;
    if (hasard(k * 9.1) > 0.65) {
      for (let b = 0; b < 4; b++) lot.boite([0.34, 0.3, 0.34], [x + s * 0.12, y + ((b % 2) - 0.5) * 0.3, z + b * 0.32], b % 2 ? "#e0dccf" : "#bdb8aa");
    } else lot.boite([0.12, 0.4 + hasard(k) * 0.35, 0.6 + hasard(k * 2) * 1.4], [x, y, z], "#7d9cc0");
  }
  for (let k = 0; k < 40; k++) {
    // taches sur le dessus de la tête
    const z = -38 + hasard(k * 4.3) * 16;
    const [w, haut] = profilBaleine(z);
    lot.boite([0.8 + hasard(k) * 1.2, 0.08, 0.6 + hasard(k * 3) * 0.8], [(hasard(k * 6.1) - 0.5) * w * 1.3, haut + 0.02, z], "#5a7fa8");
  }
  // l'évent (deux fentes) sur le front ; le jet est animé à part (<Jet>)
  const [, hEvent] = profilBaleine(-27);
  for (const s of [-1, 1]) lot.boite([0.5, 0.14, 1.2], [s * 0.45, hEvent + 0.05, -27], "#141c2a", [0, s * 0.25, 0]);
  // les yeux (gros, avec reflet et paupière), la bouche qui sourit, les sillons de la gorge
  for (const s of [-1, 1]) {
    const zo = -31.5;
    const [w] = profilBaleine(zo);
    const xo = s * (w * B_SECTION[3] + 0.08);
    lot.boite([0.3, 2.9, 3.0], [xo, -1.7, zo], "#ffffff");
    lot.boite([0.36, 1.7, 1.7], [xo + s * 0.04, -1.85, zo - 0.45], "#0f1420");
    lum.boite([0.1, 0.5, 0.5], [xo + s * 0.26, -1.35, zo - 0.75], "#ffffff");
    lot.boite([0.42, 0.5, 3.4], [xo + s * 0.03, -0.1, zo], B_PEAU[0], [s * 0.18, 0, 0]);
    // la bouche : une ligne sombre épaisse, du museau vers l'arrière, qui remonte en sourire
    for (let z = -42; z < -21; z += 1.5) {
      const [wz] = profilBaleine(z + 0.75);
      const t = (z + 42) / 21;
      lot.boite([0.3, 0.5, 1.58], [s * (wz * B_SECTION[5] + 0.06), -3.3 + t * t * 1.5, z + 0.75], "#121a28");
    }
    // sillons blancs de la gorge sous la bouche
    for (let k = 0; k < 3; k++) lot.boite([0.12, 0.1, 12], [s * (profilBaleine(-33)[0] * B_SECTION[6] + 0.1), -3.75 - k * 0.3, -34], "#c3ccd6");
    // nageoire pectorale (longue, à bord blanc), à fleur d'eau
    lot.dans([s * 17.5, MER_Y + 0.3, -12], s * -0.35, () => {
      lot.boite([10, 0.8, 3.8], [s * 2.8, 0, 0], B_PEAU[3], [0, 0, s * -0.12]);
      lot.boite([10, 0.5, 0.9], [s * 2.8, 0.1, -2.0], "#dfe6ee", [0, 0, s * -0.12]);
    });
  }
  // la bouche passe aussi sur le devant du museau
  lot.boite([profilBaleine(-41.5)[0] * 2 * B_SECTION[5], 0.5, 0.2], [0, -3.3, -42.05], "#121a28");
  // la queue qui sort de l'eau au bout : nageoire caudale en V, avec l'eau qui ruisselle
  lot.dans([0, -2.2, 53], 0, () => {
    lot.boite([3.6, 3.4, 5], [0, -1.6, -2.6], B_PEAU[3]);
    for (const s of [-1, 1]) {
      lot.boite([12, 0.9, 4.4], [s * 6.2, 1.5, 1.4], B_PEAU[1], [0.3, s * -0.38, s * 0.22]);
      lot.boite([11, 0.5, 1.2], [s * 6.0, 1.55, -0.9], B_VENTRE, [0.3, s * -0.38, s * 0.22]);
    }
    for (let k = 0; k < 10; k++) lot.boite([0.2, 1.2 + hasard(k) * 2, 0.2], [(hasard(k * 3) - 0.5) * 16, -1.2 - hasard(k * 5), 2 + hasard(k * 7)], "#d8f0ff");
  });
};

// ───────────── La tortue ─────────────
// La tête de la tortue, dans son propre repère (centre de la tête). `langue` 0 → 1 : elle tire la langue.
const teteTortue = (lot: Lot, lum: Lot, langue = 0) => {
  const PEAU = "#8fa86a";
  const PEAU2 = "#748c52";
  lot.boite([9, 6.6, 9], [0, 0, 0], PEAU);
  lot.boite([8.2, 1.2, 8.4], [0, 3.6, 0.2], PEAU2);
  lot.boite([8.6, 2.2, 3], [0, -2.4, -3.4], "#c8d89a");
  const av = -4.55; // face avant de la tête
  for (const s of [-1, 1]) {
    lot.boite([2.5, 2.6, 0.2], [s * 2.3, 1.3, av], "#ffffff");
    lot.boite([1.4, 1.6, 0.24], [s * 2.1, 1.1, av - 0.04], "#0f1420");
    lum.boite([0.45, 0.45, 0.1], [s * 1.75, 1.6, av - 0.2], "#ffffff");
    lot.boite([2.8, 0.5, 0.3], [s * 2.3, 2.85, av - 0.02], PEAU2, [0, 0, s * -0.15]);
    lot.boite([1.2, 0.6, 0.12], [s * 3.3, -0.9, av - 0.04], "#f2a0a0");
    lot.boite([0.4, 0.3, 0.14], [s * 0.6, -0.2, av - 0.06], "#2a3020");
  }
  // sourire : une bande sombre qui remonte aux deux bouts
  lot.boite([4.6, 0.4, 0.14], [0, -1.6, av - 0.05], "#2a3020");
  for (const s of [-1, 1]) lot.boite([0.9, 0.4, 0.14], [s * 2.6, -1.35, av - 0.05], "#2a3020", [0, 0, s * 0.5]);
  if (langue > 0) {
    // bouche ouverte et langue rose qui pend
    lot.boite([3.2, 1.3, 0.16], [0, -2.1, av - 0.08], "#2a1418");
    lot.boite([2.2, 0.5, 1.2 + langue * 2.2], [0, -2.5, av - 0.6 - langue * 1.1], "#ff7a9a");
    lot.boite([2.2, 1.0 + langue * 2.6, 0.5], [0, -3.0 - langue * 1.3, av - 1.2 - langue * 2.2], "#ff7a9a");
    lot.boite([0.12, 0.8 + langue * 2.2, 0.52], [0, -3.0 - langue * 1.2, av - 1.22 - langue * 2.2], "#e0587a");
  }
  for (let k = 0; k < 18; k++) lot.boite([0.9, 0.7, 0.9], [(hasard(k) - 0.5) * 7, 3.3 + hasard(k * 5) * 0.3, (hasard(k * 2) - 0.5) * 7], k % 2 ? PEAU2 : "#a0b87a");
};
export const TETE_TORTUE: V3 = [0, 3.2, -37.5];
// La tête seule, pour l'animer dans un épisode (avec <DosGeant animal="tortue" tete={false} />) :
// `tourne` = rotation autour de la verticale (radians), `penche` = vers le bas, `langue` 0 → 1, `saut` = décalage vertical.
export const TeteTortue: React.FC<{ readonly tourne?: number; readonly penche?: number; readonly langue?: number; readonly saut?: number }> = ({ tourne = 0, penche = 0, langue = 0, saut = 0 }) => {
  const l = Math.round(langue * 10) / 10;
  const { mat, lum } = useMemo(() => {
    const lumi = new Lot();
    const lot = new Lot().lier(lumi);
    teteTortue(lot, lumi, l);
    return { mat: lot.geometrie(), lum: lumi.geometrie() };
  }, [l]);
  return (
    <group position={[TETE_TORTUE[0], TETE_TORTUE[1] + saut, TETE_TORTUE[2] + 2.5]} rotation={[penche, tourne, 0]}>
      <group position={[0, 0, -2.5]}>
        <Maillage geo={mat} />
        <Maillage geo={lum} lumineux force={1.1} />
      </group>
    </group>
  );
};
const tortue = (lot: Lot, lum: Lot, milieu: "mer" | "sol", tete = true) => {
  const PEAU = "#8fa86a";
  const PEAU2 = "#748c52";
  const ECAILLE = ["#6b8e3a", "#5a7c30", "#7a9a44"];
  const BORD = "#8a6a3a";
  // la carapace : couches octogonales empilées (chaque couche = 2 pavés croisés + 1 pavé tourné à 45°)
  const couches = [
    [12.6, 22.6, 0],
    [14.2, 24.6, -1.3],
    [15.4, 26.4, -2.6],
    [16.2, 27.6, -3.9],
    [16.6, 28.2, -5.2],
  ];
  couches.forEach(([dx, dz, y], j) => {
    const c = j === 4 ? BORD : ECAILLE[j % 3];
    const h = 1.32;
    lot.boite([dx * 2, h, dz * 1.4], [0, y - h / 2, 1], c);
    lot.boite([dx * 1.4, h, dz * 2], [0, y - h / 2, 1], c);
    lot.boite([dx * 1.75, h, dz * 1.75], [0, y - h / 2, 1], c, [0, PI / 4, 0]);
  });
  // plaques (écailles) dessinées en relief sur les flancs
  for (let k = 0; k < 60; k++) {
    const a = (k / 60) * PI * 2;
    const j = 1 + (k % 3);
    const [dx, dz, y] = couches[j];
    const x = Math.sin(a) * dx * 0.98;
    const z = 1 + Math.cos(a) * dz * 0.98;
    lot.boite([1.6, 1.0, 0.25], [x, y - 0.66, z], k % 2 ? "#4f6e2a" : "#86a650", [0, a, 0]);
  }
  // dessous (plastron) et peau
  lot.boite([28, 3, 48], [0, -7.9, 1], "#d8c890");
  // cou (qui remonte) et grosse tête qui regarde devant : yeux sur la face avant, sourire, joues roses
  for (let k = 0; k < 5; k++) lot.boite([6.4 - k * 0.2, 4.6, 3.4], [0, -4.6 + k * 1.3, -25.5 - k * 2.0], k % 2 ? PEAU2 : PEAU, [-0.5, 0, 0]);
  if (tete) lot.dans([0, 3.2, -37.5], 0, () => teteTortue(lot, lum));
  // pattes (sol) ou nageoires (mer)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      if (milieu === "sol") {
        lot.dans([sx * 13, -6, 1 + sz * 15], 0, () => {
          for (let k = 0; k < 5; k++) lot.boite([5.2 - k * 0.2, 2.1, 5.2 - k * 0.2], [0, -k * 2, 0], k % 2 ? PEAU2 : PEAU);
          for (let g = 0; g < 3; g++) lot.boite([1.0, 0.8, 1.3], [(g - 1) * 1.6, -9.4, 2.4], "#d8d0b0");
        });
      } else {
        lot.boite([14, 1.2, 6], [sx * 20, MER_Y + 0.2, 1 + sz * 14], PEAU, [0, sx * sz * 0.5, sx * -0.1]);
      }
    }
  }
  // petite queue
  lot.boite([2.6, 2.4, 5], [0, -5.5, 30], PEAU, [0.3, 0, 0]);
};

// ───────────── Le milieu : la mer ou le sol ─────────────
const mer = (lot: Lot, animal: AnimalGeant) => {
  // écume autour du corps à la ligne de flottaison, vagues, petits bateaux, bouées
  for (let k = 0; k < 220; k++) {
    const a = (k / 220) * PI * 2;
    const rx = animal === "baleine" ? 16.4 : 18;
    const rz = animal === "baleine" ? 46 : 30;
    const x = Math.sin(a) * rx * (1 + hasard(k) * 0.12);
    const z = (animal === "baleine" ? 6 : 1) + Math.cos(a) * rz * (1 + hasard(k * 2) * 0.05);
    lot.boite([0.9 + hasard(k * 3) * 1.2, 0.12, 0.5 + hasard(k * 5) * 0.8], [x, MER_Y + 0.08, z], hasard(k * 7) > 0.3 ? "#ffffff" : "#d4f0ff", [0, a, 0]);
  }
  for (let k = 0; k < 260; k++) {
    const r = 24 + hasard(k * 1.7) * 160;
    const a = hasard(k * 2.9) * PI * 2;
    lot.boite([1.2 + hasard(k) * 2.5, 0.08, 0.3], [Math.sin(a) * r, MER_Y + 0.05, Math.cos(a) * r], hasard(k * 4) > 0.5 ? "#eaf7ff" : "#7fc4ee", [0, hasard(k * 8) * 0.6, 0]);
  }
  // bateau de pêche amarré par une corde et une échelle de corde le long du flanc
  lot.dans([animal === "baleine" ? 20.5 : 21, MER_Y, 4], 0.2, () => {
    lot.boite([2.4, 1.0, 5.4], [0, 0.3, 0], "#e2453c");
    lot.boite([2.6, 0.2, 5.6], [0, 0.85, 0], "#ffffff");
    lot.boite([1.4, 1.2, 1.6], [0, 1.5, 0.6], "#f4f0e8");
    lot.boite([0.12, 3.5, 0.12], [0, 2.5, -1.2], "#7a4e2c");
    lot.boite([0.08, 1.8, 1.4], [0, 3.0, -1.9], "#ffffff", [0, 0, 0]);
  });
  const xe = animal === "baleine" ? 15.6 : 16.6; // échelle de corde le long du flanc
  for (let k = 0; k < 9; k++) lot.boite([0.1, 0.1, 1.0], [xe, -0.6 - k * 0.6, 4], "#c8a06a");
  for (const z of [3.5, 4.5]) lot.boite([0.08, 5.6, 0.08], [xe, -3, z], "#a0703e");
  // autour de la tête : un voilier, un îlot avec un petit phare, des poissons qui sautent (pas d'eau vide à l'image)
  lot.dans([27, MER_Y, -30], -0.5, () => {
    lot.boite([2, 0.8, 4.6], [0, 0.3, 0], "#2d6fd1");
    lot.boite([2.2, 0.16, 4.8], [0, 0.75, 0], "#ffffff");
    lot.boite([0.12, 5.5, 0.12], [0, 3.4, 0.2], "#7a4e2c");
    lot.boite([0.06, 4.4, 2.4], [0, 3.6, -1.0], "#fff6e8");
    lot.boite([0.06, 0.5, 0.8], [0, 6.2, 0.6], "#e2453c");
  });
  lot.dans([-34, MER_Y, -40], 0.3, () => {
    lot.boule([9, 2.4, 7], [0, 0.2, 0], "#a89a8a");
    lot.boule([5, 1.6, 4], [1.5, 1.0, 0.5], "#7cbf6a");
    lot.cylindre(0.9, 5, [-1.2, 3.2, -0.5], "#ffffff", undefined, true);
    for (let k = 0; k < 2; k++) lot.cylindre(0.92, 0.6, [-1.2, 1.8 + k * 2.2, -0.5], "#e2453c", undefined, true);
    lot.boite([1.2, 0.9, 1.2], [-1.2, 6.1, -0.5], "#ffe9a8");
    lot.pyramide(1.6, 0.9, 1.6, [-1.2, 7.0, -0.5], "#e2453c", 0);
  });
  for (let k = 0; k < 7; k++) {
    const x = 6 + hasard(k * 4.1) * 30;
    const z = -48 - hasard(k * 2.7) * 22;
    lot.boite([0.9, 0.5, 0.25], [x, MER_Y + 1.2 + hasard(k) * 1.2, z], choix(["#f0a040", "#7fb0d8", "#c0c8d0"], k), [0, hasard(k * 9) * 3, 0.6]);
    for (let j = 0; j < 6; j++) lot.boite([0.5, 0.1, 0.5], [x + Math.sin(j) * 1.1, MER_Y + 0.08, z + Math.cos(j) * 1.1], "#ffffff", [0, j, 0]);
  }
  // mouettes (petits V blancs) au-dessus de la ville et de la tête
  for (let k = 0; k < 14; k++) {
    const p: [number, number, number] = [(hasard(k * 3.9) - 0.5) * 50, 12 + hasard(k * 1.9) * 12, -50 + hasard(k * 5.3) * 70];
    lot.dans(p, hasard(k) * 6, () => {
      lot.boite([0.9, 0.08, 0.3], [-0.42, 0.12, 0], "#ffffff", [0, 0, 0.35]);
      lot.boite([0.9, 0.08, 0.3], [0.42, 0.12, 0], "#ffffff", [0, 0, -0.35]);
      lot.boite([0.22, 0.2, 0.5], [0, 0, 0], "#f4f4f4");
    });
  }
  // bouées rouge et blanc
  for (const [x, z] of [[-24, -10], [26, -30], [-30, 30], [8, -52], [-12, -60]] as const) {
    lot.cylindre(0.7, 1.2, [x, MER_Y + 0.4, z], "#e2453c");
    lot.cylindre(0.72, 0.3, [x, MER_Y + 0.6, z], "#ffffff");
  }
};

const sol = (lot: Lot, collines = true) => {
  lot.boite([700, 1, 700], [0, SOL_Y - 0.5, 0], "#d8c08a");
  // chemin de terre que suit la tortue, cailloux, buissons, petits arbres (pour l'échelle), traces de pas
  lot.boite([40, 0.1, 500], [0, SOL_Y + 0.05, 0], "#c9a870");
  for (let k = 0; k < 340; k++) {
    const x = (hasard(k * 1.3) - 0.5) * 360;
    const z = (hasard(k * 2.1) - 0.5) * 360;
    if (Math.abs(x) < 17 && z > -48 && z < 32) continue;
    const t = hasard(k * 3.3);
    if (t > 0.75) arbre(lot, [x, SOL_Y, z], k, 1.4);
    else if (t > 0.45) lot.boule([2 + t * 3, 1.2 + t, 2 + t * 2], [x, SOL_Y + 0.4, z], choix(["#8a9a5a", "#7a8a4a", "#a0a868"], k));
    else lot.boite([1 + t * 4, 0.8 + t * 2, 1 + t * 3], [x, SOL_Y + 0.4, z], choix(["#a89a8a", "#b8aa98", "#948878"], k), [0, t * 3, 0]);
  }
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) lot.boite([5, 0.12, 5], [s * 13, SOL_Y + 0.08, 40 + k * 16 + (s > 0 ? 8 : 0)], "#b8986a");
  // le chemin n'est pas un aplat : cailloux, ornières, touffes d'herbe sur les bords, flaques
  for (let k = 0; k < 260; k++) {
    const x = (hasard(k * 5.7) - 0.5) * 40;
    const z = -160 + hasard(k * 6.3) * 220;
    const t = hasard(k * 2.2);
    if (Math.abs(x) > 16) lot.boite([0.6, 0.5, 0.6], [x, SOL_Y + 0.25, z], choix(["#7a8a4a", "#8a9a5a"], k));
    else if (t > 0.85) lot.boite([2.4, 0.04, 1.6], [x, SOL_Y + 0.12, z], "#8fb8d8", [0, t * 4, 0]);
    else lot.boite([0.3 + t * 0.6, 0.2 + t * 0.2, 0.3 + t * 0.5], [x, SOL_Y + 0.15, z], choix(["#a89a8a", "#948878", "#b8aa98"], k), [0, t * 5, 0]);
  }
  for (const x of [-6, 6]) lot.boite([1.2, 0.04, 220], [x, SOL_Y + 0.11, -50], "#b08a58");
  // prairie autour du chemin : plaques d'herbe, touffes, fleurs, petits habitants qui regardent passer la tortue
  for (let k = 0; k < 90; k++) {
    const x = (hasard(k * 6.1) - 0.5) * 220;
    const z = -150 + hasard(k * 7.7) * 260;
    if (Math.abs(x) < 21) continue;
    lot.boite([6 + hasard(k) * 14, 0.1, 5 + hasard(k * 2) * 12], [x, SOL_Y + 0.06, z], choix(["#a8b878", "#98b068", "#b8c080"], k), [0, hasard(k * 3) * 2, 0]);
  }
  for (let k = 0; k < 420; k++) {
    const x = (hasard(k * 8.3) - 0.5) * 160;
    const z = -130 + hasard(k * 9.1) * 200;
    if (Math.abs(x) < 20 && z > -48 && z < 32) continue;
    const fleur = hasard(k * 4.4) > 0.8;
    lot.boite(fleur ? [0.35, 0.35, 0.35] : [0.5, 0.6, 0.5], [x, SOL_Y + 0.3, z], fleur ? choix(["#f2c94c", "#ff5aa5", "#ffffff", "#e2453c"], k) : choix(["#6a9a3a", "#7aaa48", "#5a8a30"], k));
  }
  for (let k = 0; k < 8; k++) figurant(lot, [(k % 2 ? 1 : -1) * (24 + hasard(k) * 8), SOL_Y, -70 + k * 9], (k % 2 ? -1 : 1) * PI / 2, k * 11 + 70, 1);
  // collines au loin
  for (let k = 0; collines && k < 18; k++) {
    const a = (k / 18) * PI * 2;
    lot.boule([90, 30 + hasard(k) * 30, 60], [Math.sin(a) * 300, SOL_Y, Math.cos(a) * 300], choix(["#c9a870", "#b8986a", "#a8b878"], k));
  }
};

// Le jet d'eau de la baleine (animé), au-dessus de l'évent.
const Jet: React.FC<{ readonly force: number }> = ({ force }) => {
  const f = useCurrentFrame();
  if (force <= 0) return null;
  return (
    <group position={[0, profilBaleine(-27)[1] + 0.2, -27]} scale={force}>
      {Array.from({ length: 26 }).map((_, k) => {
        const t = ((k / 26 + f * 0.02) % 1) * 1.0;
        const r = 0.5 + t * 2.4;
        const a = k * 2.4;
        return (
          <mesh key={k} position={[Math.sin(a) * r * t, t * 12 - t * t * 2.5, Math.cos(a) * r * t]} scale={0.8 + t * 1.3}>
            <icosahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial color="#e8f6ff" roughness={0.3} transparent opacity={0.9 - t * 0.5} />
          </mesh>
        );
      })}
      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[0.55, 0.8, 10, 8]} />
        <meshStandardMaterial color="#d8f0ff" roughness={0.3} transparent opacity={0.75} />
      </mesh>
    </group>
  );
};

export const DosGeant: React.FC<{
  readonly animal?: AnimalGeant;
  readonly milieu?: "mer" | "sol";
  readonly ambiance?: Ciel;
  readonly jet?: number;
  readonly gens?: boolean;
  readonly enseignes?: boolean;
  readonly eau?: boolean; // false = fontaine de la place à sec
  readonly tete?: boolean; // false = tortue sans tête (à poser à part avec <TeteTortue />)
  readonly nuages?: boolean; // false = sans les nuages ni les collines du fond (pour poser les siens)
}> = ({ animal = "baleine", milieu = "mer", ambiance = "jour", jet = 1, gens = true, enseignes = true, eau = true, tete = true, nuages = true }) => {
  const ou = animal === "baleine" ? "mer" : milieu;
  const nuit = ambiance === "nuit";
  const { mat, lum } = useMemo(() => {
    const lumi = new Lot();
    const lot = new Lot().lier(lumi);
    ville(lot, lumi, nuit, gens, eau);
    if (animal === "baleine") baleine(lot, lumi);
    else tortue(lot, lumi, ou, tete);
    if (ou === "mer") mer(lot, animal);
    else sol(lot, nuages);
    return { mat: lot.geometrie(), lum: lumi.geometrie() };
  }, [animal, ou, nuit, gens, eau, tete, nuages]);
  return (
    <>
      <AmbianceLieu ciel={ambiance} soleil={ambiance === "couchant" ? [-60, 30, -50] : [50, 70, 40]} zone={34} />
      {nuages ? <NuagesBlocs couleur={ambiance === "couchant" ? "#ffd2c0" : nuit ? "#3a4580" : "#ffffff"} /> : null}
      <Maillage geo={mat} />
      <Maillage geo={lum} lumineux force={nuit ? 2.2 : 1.1} />
      {ou === "mer" ? (
        <mesh rotation={[-PI / 2, 0, 0]} position={[0, MER_Y, 0]} receiveShadow>
          <planeGeometry args={[1200, 1200]} />
          <meshStandardMaterial color={ambiance === "couchant" ? "#3a6aa8" : "#2f8fd0"} roughness={0.25} metalness={0.05} />
        </mesh>
      ) : null}
      {animal === "baleine" ? <Jet force={jet} /> : null}
      {enseignes ? (
        <>
          {/* enseignes des boutiques (rangée ouest, façades vers +x ; rangée est, vers -x) */}
          <Panneau p={[-4.35, 3.15, 10]} r={[0, PI / 2, 0]} texte="BOULANGERIE" fond="#c0392b" l={2.6} h={0.55} />
          <Panneau p={[4.35, 3.15, 4.6]} r={[0, -PI / 2, 0]} texte="ÉPICERIE" fond="#2f8f5b" l={2.4} h={0.55} />
          <Panneau p={[-4.35, 3.15, -12.5]} r={[0, PI / 2, 0]} texte="POISSONNERIE" fond="#2d6fd1" l={2.8} h={0.55} />
          <Panneau p={[0, 4.15, 21.06]} texte={animal === "baleine" ? "BIENVENUE À DOS-DE-BALEINE" : "BIENVENUE À CARAPACE-VILLE"} fond="#8a5a30" encre="#ffe9b0" l={5.8} h={0.75} />
        </>
      ) : null}
    </>
  );
};
