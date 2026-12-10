import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { Panneau } from "../Lieux";
import { VoitureDetail } from "../ville/Mobilier";
import type { V3 } from "../poses";
import { AmbianceLieu, type Ciel, choix, figurant, hasard, Lot, Maillage, NuagesBlocs } from "./outils";
import { arbre, FLEURS, lampadaire } from "./pieces";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// LE QUARTIER : une rue résidentielle de jour (lieu très demandé par la niche, 8 déc 2026).
// Rangée de pavillons colorés avec jardins de devant (clôtures blanches, boîtes aux lettres, haies, fleurs),
// la rue avec ses voitures garées, et devant, le terrain de la FÊTE DES VOISINS : guirlandes d'ampoules,
// fanions, grande table (nappe, gâteau, boissons), barbecue, ballons, toboggan et balançoire.
//
//   <Quartier />                          plein jour, fête installée
//   <Quartier fete={false} />             terrain vide (pelouse, jeux)
//   <Quartier ambiance="couchant" />      fin de journée : les guirlandes et les fenêtres brillent
//
// Repères (1 unité ≈ 1 m, un perso adulte ≈ 2,7) :
//  - la rue suit l'axe x : chaussée z -9 → -3, trottoir d'en face z -11 → -9, trottoir côté fête z -3 → -1,2 ;
//  - les pavillons : façades vers +z, alignées vers z = -19 (x de -42 à 42, un tous les 10,5) ;
//  - le terrain de la fête : pelouse z -1,2 → 12, x -12 → 12. La grande table est à (4,8, 0, 1),
//    le barbecue à (-5,2, 0, 0,6), les jeux à gauche (x -9). Les persos se placent vers z 2 → 4, x -2 → 3 ;
//  - la banderole « FÊTE DES VOISINS » est à (0, 2,55, -0,84) : avec une caméra assez haute (y ≈ 5), elle passe au-dessus des têtes.
// Bons cadrages : la fête de face [0.3, 5.2, 15.5] → [0.3, 2.2, -2] fov 54 (persos vers z 4,5) ;
//   de biais [-22, 9, 14] → [2, 2, -4] fov 48.
// Performance : décor fixe fusionné (un Lot mat, un Lot lumineux) ; seules les voitures et les ballons sont à part.
// ═══════════════════════════════════════════════════════════════════════════════════════════

const PI = Math.PI;
const MURS_Q = ["#f6c6d0", "#bfe3f2", "#fbe3a6", "#c8eac0", "#e2d0f4", "#ffd6b0", "#f4f0e4", "#b8d8e8", "#f9d2e6"];
const TOITS_Q = ["#4a5568", "#a0463c", "#3f6fb5", "#6a4a3a", "#2f6a5a", "#8a3f5a"];
const PORTES = ["#c0392b", "#2d6fd1", "#2f8f5b", "#f2c230", "#7a4e2c", "#1f2a44"];

// ───────────── Un pavillon (repère local : façade vers +z, sol à y = 0) ─────────────
// Rez-de-chaussée + étage, toit à deux pans (faîte le long de x), lucarne, cheminée, porche à colonnes,
// garage (une fois sur deux), fenêtres à volets et jardinières. Largeur ≈ 8, profondeur 6.
const pavillon = (lot: Lot, lum: Lot, n: number, soir: boolean) => {
  const mur = choix(MURS_Q, n);
  const toit = choix(TOITS_Q, n + 3);
  const blanc = "#fbf8f0";
  const garage = hasard(n * 5.1) > 0.45;
  const L = garage ? 6.2 : 7.4;
  const P = 6;
  const H = 6.0;
  const x0 = garage ? -1.2 : 0;
  // socle, murs, bandeau, chaînages
  lot.boite([L + 0.2, 0.4, P + 0.2], [x0, 0.2, 0], "#a8a39a");
  lot.boite([L, H - 0.4, P], [x0, 0.4 + (H - 0.4) / 2, 0], mur);
  lot.boite([L + 0.14, 0.18, P + 0.14], [x0, 3.2, 0], blanc);
  for (const sx of [-1, 1]) lot.boite([0.26, H - 0.4, 0.26], [x0 + (sx * L) / 2, 0.4 + (H - 0.4) / 2, P / 2 - 0.02], blanc);
  // bardage horizontal à l'étage (fines lattes)
  for (let k = 0; k < 7; k++) lot.boite([L + 0.02, 0.05, 0.04], [x0, 3.5 + k * 0.36, P / 2 + 0.01], k % 2 ? blanc : mur);
  // toit + lucarne + cheminée + gouttière
  const ht = 2.6;
  lot.toit(L + 0.6, P + 1.0, ht, H, toit, "#2c2f3a");
  lot.boite([L + 0.9, 0.12, 0.16], [x0, H - 0.05, P / 2 + 0.55], "#d8d8d8");
  lot.dans([x0 + 0.6, H + 0.5, 1.6], 0, () => {
    lot.boite([1.6, 1.4, 1.6], [0, 0.6, 0], mur);
    lot.toit(1.7, 1.8, 0.7, 1.3, toit, "#2c2f3a");
    lot.boite([1.1, 0.9, 0.06], [0, 0.6, 0.82], blanc);
    (soir ? lum : lot).boite([0.9, 0.7, 0.05], [0, 0.6, 0.85], soir ? "#ffd27a" : "#9fd2ee");
  });
  lot.boite([0.7, 2.2, 0.7], [x0 - L * 0.3, H + 1.6, -1.2], "#b0685a");
  lot.boite([0.85, 0.16, 0.85], [x0 - L * 0.3, H + 2.75, -1.2], "#6a6a6a");
  // porte + porche (dalle, 2 colonnes, petit toit), numéro, lampe, paillasson
  const px = x0 + (garage ? 1.4 : -1.6);
  const z0 = P / 2;
  lot.boite([1.3, 2.4, 0.1], [px, 0.4 + 1.2, z0 + 0.02], blanc);
  lot.boite([1.05, 2.2, 0.1], [px, 0.4 + 1.1, z0 + 0.06], choix(PORTES, n + 1));
  for (let k = 0; k < 2; k++) lot.boite([0.7, 0.6, 0.04], [px, 1.2 + k * 0.85, z0 + 0.12], "#ffffff");
  lot.boite([0.12, 0.12, 0.08], [px + 0.36, 1.5, z0 + 0.15], "#e8c25a");
  lot.boite([2.6, 0.3, 1.8], [px, 0.15, z0 + 0.9], "#c9c2b4");
  lot.boite([1.0, 0.04, 0.6], [px, 0.32, z0 + 0.5], "#8a5a30");
  for (const s of [-1, 1]) lot.boite([0.22, 2.7, 0.22], [px + s * 1.15, 1.65, z0 + 1.6], blanc);
  lot.boite([2.9, 0.18, 2.0], [px, 3.05, z0 + 0.9], blanc);
  lot.boite([3.0, 0.16, 2.1], [px, 3.22, z0 + 0.85], toit, [-0.12, 0, 0]);
  lot.boite([0.5, 0.35, 0.05], [px - 1.0, 2.6, z0 + 0.06], "#1f2a44");
  lum.boite([0.12, 0.16, 0.12], [px + 0.95, 2.55, z0 + 0.15], soir ? "#ffd27a" : "#fff3c8");
  // fenêtres
  const fen = (x: number, y: number, j: number, l = 1.3) => {
    lot.boite([l + 0.2, 1.35, 0.08], [x, y, z0 + 0.02], blanc);
    (soir && hasard(n * 9 + j) > 0.25 ? lum : lot).boite([l, 1.15, 0.06], [x, y, z0 + 0.05], soir ? choix(["#ffd27a", "#ffe3a0", "#ffc46a"], n + j) : "#93cdea");
    lot.boite([0.06, 1.15, 0.04], [x, y, z0 + 0.09], blanc);
    lot.boite([l, 0.06, 0.04], [x, y + 0.15, z0 + 0.09], blanc);
    for (const s of [-1, 1]) lot.boite([0.4, 1.25, 0.06], [x + s * (l / 2 + 0.3), y, z0 + 0.06], choix(["#3f7fbf", "#2f8f5b", "#ffffff", "#c0392b", "#5a6a7a"], n + 4));
    lot.boite([l + 0.3, 0.1, 0.3], [x, y - 0.72, z0 + 0.14], blanc);
    if (y < 3) {
      lot.boite([l, 0.26, 0.3], [x, y - 0.56, z0 + 0.25], "#9a5a3a");
      for (let f = 0; f < 6; f++) lot.boule([0.2, 0.2, 0.2], [x - l / 2 + 0.12 + f * (l / 5.2), y - 0.36, z0 + 0.28], choix(FLEURS, n + j * 5 + f));
    }
  };
  const fx = garage ? [x0 - 1.4] : [x0 + 1.5];
  fx.forEach((x, j) => fen(x, 1.9, j));
  [x0 - L * 0.28, x0 + L * 0.28].forEach((x, j) => fen(x, 4.6, j + 3, 1.1));
  // garage accolé (porte sectionnelle), allée en dalles
  if (garage) {
    lot.dans([x0 + L / 2 + 1.9, 0, 0.2], 0, () => {
      lot.boite([3.8, 3.2, 5.6], [0, 1.6, 0], mur);
      lot.boite([4.2, 0.3, 6.0], [0, 3.3, 0], toit);
      lot.boite([3.0, 2.5, 0.1], [0, 1.25, 2.82], blanc);
      for (let k = 0; k < 5; k++) lot.boite([2.8, 0.44, 0.06], [0, 0.3 + k * 0.48, 2.87], k % 2 ? "#e8e4da" : "#f4f2ec");
      lot.boite([3.0, 0.1, 6.5], [0, 0.05, 6.0], "#bdb6a8");
      // panier de basket au-dessus du garage
      lot.boite([1.2, 0.8, 0.06], [0, 3.9, 2.9], "#ffffff");
      lot.boite([0.5, 0.35, 0.04], [0, 3.8, 2.94], "#e2453c");
      lot.cylindre(0.3, 0.05, [0, 3.5, 3.2], "#e2453c");
    });
  }
};

// ───────────── Le jardin de devant (repère du pavillon) ─────────────
const jardin = (lot: Lot, n: number) => {
  // pelouse, allée, clôture blanche à piquets, boîte aux lettres, haie, massifs, arbre ou sapin
  lot.boite([10.4, 0.1, 5.2], [0, 0.05, 5.6], "#6dbb4f");
  const garage = hasard(n * 5.1) > 0.45; // même tirage que pavillon() : l'allée du garage est à x 1,9 → 5,7
  const px = garage ? 0.2 : -1.6;
  const libre = (x: number) => Math.abs(x - px) > 0.8 && !(garage && x > 2.1 && x < 5.5);
  lot.boite([1.4, 0.06, 5], [px, 0.11, 5.6], "#d8d0c0");
  for (let k = 0; k < 4; k++) lot.boite([1.2, 0.04, 0.7], [px, 0.15, 3.8 + k * 1.2], "#c9c2b4");
  for (let i = 0; i < 22; i++) {
    const x = -5 + i * 0.48;
    if (!libre(x)) continue;
    lot.boite([0.14, 1.0, 0.08], [x, 0.5, 8.1], "#ffffff");
    lot.boite([0.1, 0.1, 0.08], [x, 1.04, 8.1], "#ffffff", [0, 0, PI / 4]);
  }
  // lisses de la clôture, en tronçons entre l'allée piétonne et l'allée du garage
  const troncons: [number, number][] = garage ? [[-5.1, px - 0.8], [px + 0.8, 2.0]] : [[-5.1, px - 0.8], [px + 0.8, 5.1]];
  for (const y of [0.35, 0.75]) for (const [a, b] of troncons) lot.boite([b - a, 0.08, 0.06], [(a + b) / 2, y, 8.08], "#ffffff");
  // boîte aux lettres sur un poteau
  lot.boite([0.12, 1.2, 0.12], [px + 1.2, 0.6, 8.5], "#7a4e2c");
  lot.boite([0.4, 0.4, 0.7], [px + 1.2, 1.35, 8.5], choix(["#2d6fd1", "#e2453c", "#2f8f5b", "#1f2a44"], n));
  lot.boite([0.06, 0.3, 0.06], [px + 1.43, 1.6, 8.6], "#e2453c");
  // haie basse le long de la maison, massifs de fleurs
  for (let k = 0; k < 7; k++) {
    const x = -4.6 + k * 1.4;
    if (Math.abs(x - px) < 1.4 || (garage && x > 1.4)) continue;
    lot.boule([1.3, 0.9, 0.9], [x, 0.5, 3.6], choix(["#3f8f3a", "#4fa64a", "#57a043"], n + k));
  }
  const xf = garage ? -1.6 : 1.2; // massif de fleurs le long de la clôture
  for (let k = 0; k < 14; k++) lot.boule([0.26, 0.26, 0.26], [xf - 1.4 + hasard(n * 3 + k) * 2.8, 0.2, 7.0 + hasard(n + k * 2) * 0.8], choix(FLEURS, n + k));
  const xa = garage ? -3.8 : 3.6; // l'arbre ne bouche ni l'allée ni le garage
  if (hasard(n * 2.3) > 0.4) arbre(lot, [xa, 0, 6.3], n, 1.05);
  else {
    // sapin en étages
    for (let k = 0; k < 4; k++) lot.pyramide(2.6 - k * 0.5, 1.4, 2.6 - k * 0.5, [xa, 1.2 + k * 0.9, 6.3], "#2f7a3a");
    lot.boite([0.3, 0.8, 0.3], [xa, 0.4, 6.3], "#6a4a2a");
  }
  // un vélo couché ou des jouets sur la pelouse
  if (hasard(n * 7.7) > 0.5) {
    const xv = garage ? -1.6 : -3.4;
    lot.cylindre(0.35, 0.06, [xv, 0.12, 5.4], "#2c2f3a", [0, 0, PI / 2]);
    lot.cylindre(0.35, 0.06, [xv + 1, 0.12, 5.4], "#2c2f3a", [0, 0, PI / 2]);
    lot.boite([1.1, 0.08, 0.08], [xv + 0.5, 0.16, 5.4], choix(["#e2453c", "#2d6fd1", "#f2c230"], n));
  } else lot.boule([0.5, 0.5, 0.5], [garage ? -1.6 : -3, 0.3, 5.6], choix(["#e2453c", "#2d6fd1", "#f2c230"], n + 2));
};

// Guirlande d'ampoules colorées (fil + ampoules lumineuses) entre deux points, avec un creux.
const guirlande = (lot: Lot, lum: Lot, a: V3, b: V3, n = 22, creux = 0.7) => {
  const cols = ["#ff4d5e", "#ffd23f", "#4fd6ff", "#7cff6b", "#ff8fd8", "#ffb050"];
  for (let k = 0; k < n; k++) {
    const t0 = k / n;
    const t1 = (k + 1) / n;
    const p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * creux, a[2] + (b[2] - a[2]) * t];
    const p0 = p(t0);
    const p1 = p(t1);
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
    const ry = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
    const rx = -Math.asin((p1[1] - p0[1]) / L);
    lot.boite([0.03, 0.03, L], [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], "#2c2f3a", [rx, ry, 0]);
    const m = p((t0 + t1) / 2);
    lum.boule([0.16, 0.22, 0.16], [m[0], m[1] - 0.16, m[2]], cols[k % cols.length]);
  }
};
// Fanions triangulaires (en blocs) entre deux points.
const fanions = (lot: Lot, a: V3, b: V3, n = 16, creux = 0.5) => {
  const cols = ["#e2453c", "#ffffff", "#2d6fd1", "#f2c230", "#2f8f5b", "#ff8fd8"];
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * creux;
    const z = a[2] + (b[2] - a[2]) * t;
    const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2;
    for (let r = 0; r < 3; r++) lot.boite([0.5 - r * 0.15, 0.14, 0.03], [x, y - 0.1 - r * 0.14, z], cols[k % cols.length], [0, ry, 0]);
  }
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
  lot.boite([0.025, 0.025, L], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - creux * 0.6, (a[2] + b[2]) / 2], "#f4f0e8", [0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0]);
};

// ───────────── Le terrain de la fête des voisins ─────────────
const fete = (lot: Lot, lum: Lot, avecFete: boolean) => {
  // pelouse tondue en bandes, bordure, chemin de dalles
  for (let k = 0; k < 14; k++) lot.boite([24, 0.1, 1.0], [0, 0.05, -0.7 + k], k % 2 ? "#74c255" : "#6ab84c");
  for (let k = 0; k < 120; k++) {
    const x = (hasard(k * 2.7) - 0.5) * 23;
    const z = hasard(k * 4.1) * 12.5 - 0.6;
    lot.boite([0.22, 0.14, 0.22], [x, 0.1, z], hasard(k) > 0.75 ? choix(FLEURS, k) : "#5aa843");
  }
  // jeux : toboggan, balançoire, bac à sable
  lot.dans([-9.5, 0, 4.5], 0.4, () => {
    for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) lot.boite([0.12, 2.6, 0.12], [s * 0.6, 1.3, z], "#2d6fd1");
    lot.boite([1.4, 0.12, 1.4], [0, 2.2, 0], "#f2c230");
    for (let k = 0; k < 6; k++) lot.boite([0.08, 0.06, 1.2], [-0.6, 0.35 + k * 0.36, -0.75 - k * 0.02], "#e2453c", [0, 0, 0]);
    lot.boite([1.0, 0.1, 3.6], [0, 1.1, 2.3], "#e2453c", [-0.62, 0, 0]);
    for (const s of [-1, 1]) lot.boite([0.08, 0.3, 3.6], [s * 0.5, 1.25, 2.3], "#e2453c", [-0.62, 0, 0]);
  });
  lot.dans([-8.5, 0, 9], 0, () => {
    for (const s of [-1, 1]) {
      lot.boite([0.14, 3.2, 0.14], [s * 2, 1.6, -0.6], "#7a4e2c", [0.18, 0, 0]);
      lot.boite([0.14, 3.2, 0.14], [s * 2, 1.6, 0.6], "#7a4e2c", [-0.18, 0, 0]);
    }
    lot.boite([4.3, 0.18, 0.18], [0, 3.15, 0], "#7a4e2c");
    for (const x of [-0.9, 0.9]) {
      for (const s of [-0.25, 0.25]) lot.boite([0.03, 2.2, 0.03], [x + s, 1.95, 0], "#5a5a5a");
      lot.boite([0.7, 0.08, 0.35], [x, 0.85, 0], x < 0 ? "#2f8f5b" : "#f2c230");
    }
  });
  lot.boite([3, 0.3, 3], [-4.5, 0.15, 9.5], "#c9a46a");
  lot.boite([2.6, 0.12, 2.6], [-4.5, 0.32, 9.5], "#f2dca0");
  lot.boite([0.5, 0.4, 0.5], [-4.2, 0.5, 9.2], "#e2453c");
  if (!avecFete) return;
  // poteaux et guirlandes d'ampoules + fanions bien au-dessus du terrain (assez haut pour ne pas cacher la banderole)
  const poteaux: V3[] = [[-11, 0, -0.6], [11, 0, -0.6], [-11, 0, 8], [11, 0, 8]];
  poteaux.forEach((p) => {
    lot.boite([0.22, 6.4, 0.22], [p[0], 3.2, p[2]], "#8a5a30");
    lot.boite([0.6, 0.2, 0.6], [p[0], 0.1, p[2]], "#6a4a2a");
  });
  guirlande(lot, lum, [-11, 6.2, -0.6], [11, 6.2, -0.6], 30, 0.9);
  guirlande(lot, lum, [-11, 6.2, 8], [11, 6.2, 8], 30, 0.9);
  guirlande(lot, lum, [-11, 6.2, -0.6], [11, 6.2, 8], 34, 1.2);
  fanions(lot, [-11, 5.9, 8], [11, 5.9, -0.6], 26, 0.9);
  fanions(lot, [-11, 5.8, 8], [11, 5.8, 8], 24, 0.7);
  // la grande table : tréteaux, nappe à carreaux (damier), gâteau, saladiers, bouteilles, gobelets, assiettes
  lot.dans([4.8, 0, 1.0], -0.08, () => {
    for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) lot.boite([0.1, 0.78, 0.1], [s * 2.0, 0.39, z], "#8a5a30");
    lot.boite([5, 0.08, 1.4], [0, 0.82, 0], "#ffffff");
    for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) lot.boite([0.5, 0.02, 0.466], [-2.25 + i * 0.5, 0.87, -0.466 + j * 0.466], "#e2453c");
    lot.boite([5.04, 0.36, 0.02], [0, 0.66, 0.72], "#ffffff");
    for (let i = 0; i < 10; i += 2) lot.boite([0.5, 0.36, 0.025], [-2.25 + i * 0.5, 0.66, 0.725], "#e2453c");
    // gâteau à étages avec bougies
    lot.cylindre(0.38, 0.26, [-0.4, 1.01, 0], "#f8d8e8");
    lot.cylindre(0.26, 0.22, [-0.4, 1.25, 0], "#ffffff");
    for (let k = 0; k < 5; k++) {
      lot.boite([0.03, 0.14, 0.03], [-0.4 + Math.sin(k * 1.26) * 0.16, 1.43, Math.cos(k * 1.26) * 0.16], "#7fb8ff");
      lum.boite([0.04, 0.06, 0.04], [-0.4 + Math.sin(k * 1.26) * 0.16, 1.53, Math.cos(k * 1.26) * 0.16], "#ffd27a");
    }
    // saladiers, chips, fruits
    lot.cylindre(0.32, 0.18, [1.0, 0.98, -0.2], "#7fb8ff");
    for (let k = 0; k < 6; k++) lot.boule([0.14, 0.12, 0.14], [1.0 + Math.sin(k) * 0.16, 1.09, -0.2 + Math.cos(k) * 0.16], "#7ac943");
    lot.cylindre(0.3, 0.14, [-1.6, 0.96, 0.15], "#f2c230");
    for (let k = 0; k < 7; k++) lot.boule([0.12, 0.08, 0.12], [-1.6 + Math.sin(k * 2) * 0.15, 1.05, 0.15 + Math.cos(k * 2) * 0.15], "#f8b840");
    // bouteilles et gobelets
    for (let k = 0; k < 4; k++) {
      lot.cylindre(0.08, 0.5, [1.9 - k * 0.25, 1.11, 0.35], choix(["#2f8f5b", "#e2453c", "#ff9a3a", "#7fb8ff"], k));
      lot.cylindre(0.04, 0.1, [1.9 - k * 0.25, 1.41, 0.35], "#ffffff");
    }
    for (let k = 0; k < 8; k++) lot.cylindre(0.07, 0.16, [-2.2 + k * 0.55, 0.94, -0.45], choix(["#e2453c", "#2d6fd1", "#f2c230"], k));
    for (let k = 0; k < 4; k++) lot.cylindre(0.22, 0.03, [-2.0 + k * 1.2, 0.88, 0.4], "#ffffff");
    // chaises pliantes
    for (let k = 0; k < 3; k++) {
      lot.dans([-1.6 + k * 1.6, 0, -1.3], PI, () => {
        lot.boite([0.6, 0.06, 0.55], [0, 0.5, 0], "#f2f2f2");
        lot.boite([0.6, 0.55, 0.06], [0, 0.8, -0.28], "#f2f2f2");
        for (const s of [-1, 1]) lot.boite([0.05, 1.0, 0.05], [s * 0.28, 0.5, 0], "#9aa5b3", [0.25 * s, 0, 0]);
      });
    }
  });
  // barbecue (cuve, grille, saucisses, fumée en boules grises), glacière
  lot.dans([-5.2, 0, 0.6], 0.3, () => {
    for (const s of [-1, 1]) lot.boite([0.08, 0.9, 0.08], [s * 0.4, 0.45, 0], "#2c2f3a");
    lot.boite([1.2, 0.4, 0.7], [0, 1.05, 0], "#1f2328");
    lot.boite([1.15, 0.04, 0.65], [0, 1.27, 0], "#5a5a5a");
    for (let k = 0; k < 5; k++) lot.boite([0.12, 0.1, 0.5], [-0.4 + k * 0.2, 1.33, 0], "#a8502a");
    for (let k = 0; k < 7; k++) lot.boule([0.4 + k * 0.08, 0.4 + k * 0.08, 0.4 + k * 0.08], [Math.sin(k) * 0.2 + k * 0.05, 1.7 + k * 0.38, Math.cos(k) * 0.1], k % 2 ? "#d8d8d8" : "#c4c4c4");
    lot.boite([0.9, 0.6, 0.55], [1.3, 0.3, 0.2], "#2d6fd1");
    lot.boite([0.92, 0.12, 0.57], [1.3, 0.66, 0.2], "#ffffff");
  });
  // banderole entre deux piquets, au fond du terrain (le texte est posé à part avec <Panneau>)
  for (const s of [-1, 1]) lot.boite([0.12, 2.9, 0.12], [s * 3.3, 1.45, -0.9], "#8a5a30");
  // couvertures de pique-nique, cadeaux
  lot.boite([2.4, 0.04, 2.0], [-1.5, 0.12, 7.5], "#ff8fb1");
  for (let k = 0; k < 6; k++) lot.boite([0.4, 0.045, 2.0], [-2.5 + k * 0.4 + 0.2, 0.13, 7.5], k % 2 ? "#ffffff" : "#ff8fb1");
  for (let k = 0; k < 3; k++) {
    const c = choix(["#9b59d0", "#2d6fd1", "#f2c230"], k);
    lot.boite([0.5, 0.45, 0.5], [7.8 + k * 0.6, 0.27, 2.6 + (k % 2) * 0.4], c);
    lot.boite([0.52, 0.08, 0.12], [7.8 + k * 0.6, 0.5, 2.6 + (k % 2) * 0.4], "#ffffff");
  }
  // des enfants et des voisins (figurants) un peu plus loin
  const gens: [number, number, number, number][] = [
    [-7.6, 6.4, 0.6, 0.7], [-6.4, 7.6, -2.4, 0.66], [7.2, 6.8, PI + 0.4, 0.95], [8.6, 6.2, PI - 0.6, 0.92], [-2.8, 9.8, 0.3, 0.68], [9.6, 0.4, -1.2, 0.95],
  ];
  gens.forEach(([x, z, r, k], i) => figurant(lot, [x, 0.08, z], r, i * 13 + 5, k));
};

// ───────────── La rue (chaussée, trottoirs, lampadaires, passages, plaques) ─────────────
const rue = (lot: Lot, lum: Lot, soir: boolean) => {
  lot.boite([200, 0.1, 6], [0, 0.0, -6], "#565b66");
  for (let k = 0; k < 40; k++) lot.boite([2.2, 0.02, 0.2], [-88 + k * 4.5, 0.06, -6], "#f4f1e6");
  for (let k = 0; k < 60; k++) lot.boite([0.8 + hasard(k) * 1.5, 0.02, 0.5 + hasard(k * 2)], [-90 + hasard(k * 3) * 180, 0.055, -8.5 + hasard(k * 4) * 5], "#4e535d");
  for (const [z0, z1] of [[-11, -9], [-3, -1.2]] as const) {
    lot.boite([200, 0.2, z1 - z0], [0, 0.1, (z0 + z1) / 2], "#d6d1c7");
    for (let k = 0; k < 120; k++) lot.boite([0.04, 0.02, z1 - z0], [-90 + k * 1.5, 0.21, (z0 + z1) / 2], "#bdb7ac");
    lot.boite([200, 0.24, 0.24], [0, 0.12, z0 === -11 ? -9.02 : -2.98], "#b9b3aa");
  }
  // passage piéton, bouches d'égout, lampadaires, panneau de rue
  for (let k = 0; k < 7; k++) lot.boite([0.6, 0.03, 4.4], [-14 + k * 1.0, 0.06, -6], "#f4f1e6");
  for (const x of [-20, 6, 26]) lot.cylindre(0.4, 0.03, [x, 0.07, -3.6], "#3a3d44");
  for (const x of [-24, -8, 8, 24]) lampadaire(lot, lum, [x, 0.2, -10.2], soir);
  for (const x of [-16, 16]) lampadaire(lot, lum, [x, 0.2, -2.0], soir);
};

// ───────────── Le fond : 2e rangée de toits, arbres, collines ─────────────
const fond = (lot: Lot) => {
  for (let k = 0; k < 18; k++) {
    const x = -80 + k * 9.5 + hasard(k) * 3;
    const h = 5 + hasard(k * 2) * 3;
    lot.dans([x, 0, -32], 0, () => {
      lot.boite([7.4, h, 6], [0, h / 2, 0], choix(MURS_Q, k + 4));
      lot.toit(7.8, 6.8, 2.4, h, choix(TOITS_Q, k + 1), "#2c2f3a");
    });
  }
  for (let k = 0; k < 40; k++) arbre(lot, [-90 + hasard(k * 1.9) * 180, 0, -24 - hasard(k * 3.3) * 18], k + 100, 1.2 + hasard(k) * 0.8);
  for (let k = 0; k < 9; k++) lot.boule([70, 22 + hasard(k) * 18, 40], [-160 + k * 40, -2, -110 - hasard(k * 2) * 30], choix(["#7cbf6a", "#8acb74", "#6aae5c"], k));
};

// Ballons de la fête (bougent un peu au vent) : à part du Lot pour pouvoir flotter.
const Ballons: React.FC<{ readonly p: V3 }> = ({ p }) => {
  const f = useCurrentFrame();
  const cols = ["#ff4d6d", "#ffd23f", "#4fa3ff", "#7ac943", "#ff8fd8"];
  return (
    <group position={p as [number, number, number]}>
      {cols.map((c, k) => {
        const a = k * 1.3 + Math.sin(f / 25 + k) * 0.08;
        const x = Math.sin(a) * 0.45;
        const z = Math.cos(a) * 0.3;
        const y = 2.4 + (k % 3) * 0.35;
        return (
          <group key={k}>
            <mesh position={[x, y, z]} scale={[0.38, 0.46, 0.38]} castShadow>
              <sphereGeometry args={[1, 16, 12]} />
              <meshStandardMaterial color={c} roughness={0.25} />
            </mesh>
            <mesh position={[x / 2, y / 2, z / 2]} rotation={[z * 0.3, 0, -x * 0.3]}>
              <cylinderGeometry args={[0.01, 0.01, y, 4]} />
              <meshStandardMaterial color="#f4f0e8" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const VOITURES: readonly [number, number, string][] = [
  [-19, -4.2, "#e2453c"],
  [-6.5, -4.2, "#f4f4f2"],
  [13, -4.2, "#2d6fd1"],
  [-30, -7.8, "#f2c230"],
  [20, -7.8, "#3a4a5a"],
];

export const Quartier: React.FC<{ readonly ambiance?: Ciel; readonly fete?: boolean; readonly voitures?: boolean }> = ({ ambiance = "jour", fete: avecFete = true, voitures = true }) => {
  const soir = ambiance !== "jour";
  const { mat, lum } = useMemo(() => {
    const lumi = new Lot();
    const lot = new Lot().lier(lumi);
    // sol de base (pelouse au loin)
    lot.boite([400, 0.1, 400], [0, -0.06, 0], "#6aae5c");
    for (let k = 0; k < 9; k++) {
      const x = -42 + k * 10.5;
      lot.dans([x, 0, -19], 0, () => {
        pavillon(lot, lumi, k * 7 + 2, soir);
        jardin(lot, k * 7 + 2);
      });
    }
    rue(lot, lumi, soir);
    fete(lot, lumi, avecFete);
    fond(lot);
    return { mat: lot.geometrie(), lum: lumi.geometrie() };
  }, [soir, avecFete]);
  return (
    <>
      <AmbianceLieu ciel={ambiance} soleil={ambiance === "couchant" ? [-50, 26, 40] : [35, 55, 45]} zone={30} brume={[70, 360]} />
      <NuagesBlocs couleur={ambiance === "couchant" ? "#ffd2c0" : ambiance === "nuit" ? "#3a4580" : "#ffffff"} graine={3} />
      <Maillage geo={mat} />
      <Maillage geo={lum} lumineux force={soir ? 2.4 : 1.3} />
      {voitures ? VOITURES.map(([x, z, c], k) => <VoitureDetail key={k} p={[x, 0.05, z]} r={z > -6 ? 0 : PI} c={c} />) : null}
      {avecFete ? (
        <>
          <Ballons p={[2.0, 0, 1.2]} />
          <Ballons p={[-11, 0, 8]} />
          <Panneau p={[0, 2.55, -0.84]} texte="FÊTE DES VOISINS" fond="#ffd23f" encre="#c0392b" l={6.4} h={0.9} />
        </>
      ) : null}
    </>
  );
};
