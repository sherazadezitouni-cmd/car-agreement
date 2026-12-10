import type { V3 } from "../poses";
import { choix, hasard, Lot } from "./outils";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// Pièces communes des lieux (fusionnées dans un Lot) : maison, arbre, lampadaire, clôture.
// Chaque fonction ajoute des blocs au Lot donné ; on l'appelle dans un useMemo (voir DosGeant, Quartier).
// ═══════════════════════════════════════════════════════════════════════════════════════════

const PI = Math.PI;

// Couleurs de la ville
export const MURS = ["#f4d5a6", "#f2b5c4", "#b9e0c8", "#bcd3f2", "#f7e9c8", "#e9c0f0", "#ffd28a", "#c9e8f0", "#f5bfa0"];
export const TOITS = ["#d9534a", "#3f6fb5", "#e08a3c", "#5a8f4a", "#8a4fa0", "#c44a6a", "#2f8a8a"];
export const VOLETS = ["#3f7fbf", "#2f8f5b", "#c0392b", "#f2c230", "#7a4e2c", "#ffffff"];
export const FLEURS = ["#ff4d6d", "#ffd23f", "#ffffff", "#ff8fd8", "#7fb8ff", "#ff9a3a"];

// ───────────── Une maison (coordonnées locales : façade vers +z, sol en y = 0) ─────────────
// n = graine (couleurs, étages, détails). Renvoie la hauteur du faîte.
export const maison = (lot: Lot, lum: Lot, n: number, l = 4, pr = 3.6, nuit = false) => {
  const etages = hasard(n * 3.3) > 0.45 ? 2 : 1;
  const h = 0.4 + etages * 2.9;
  const mur = choix(MURS, n);
  const toit = choix(TOITS, n + 5);
  const volet = choix(VOLETS, n + 9);
  const encadr = hasard(n * 7.1) > 0.5 ? "#ffffff" : "#f4ecdc";
  // socle en pierre, murs, chaînages d'angle
  lot.boite([l + 0.12, 0.42, pr + 0.12], [0, 0.21, 0], "#8d8a86");
  lot.boite([l, h - 0.4, pr], [0, 0.4 + (h - 0.4) / 2, 0], mur);
  for (const sx of [-1, 1]) {
    for (let k = 0; k < etages * 4; k++) {
      lot.boite([0.24, 0.32, 0.24], [(sx * l) / 2, 0.62 + k * 0.72, pr / 2 - 0.05], k % 2 ? encadr : "#d8d0c0");
    }
  }
  // bandeau entre les étages
  if (etages === 2) lot.boite([l + 0.1, 0.16, pr + 0.1], [0, 3.3, 0], encadr);
  // toit à deux pans + cheminée
  const ht = 1.5 + hasard(n * 2.7) * 0.6;
  lot.toit(l, pr + 0.5, ht, h, toit, "#f4f0e8");
  const cx = (hasard(n * 5.9) - 0.5) * l * 0.6;
  lot.boite([0.5, 1.3, 0.5], [cx, h + ht * 0.75, -pr * 0.18], "#b0685a");
  lot.boite([0.62, 0.14, 0.62], [cx, h + ht * 0.75 + 0.68, -pr * 0.18], "#7a7a7a");
  // porte (sur le côté gauche ou droit de la façade), marche, lampe
  const px = hasard(n * 4.1) > 0.5 ? -l * 0.25 : l * 0.25;
  const z0 = pr / 2;
  lot.boite([1.05, 2.1, 0.1], [px, 0.4 + 1.05, z0 + 0.02], encadr);
  lot.boite([0.85, 1.95, 0.1], [px, 0.4 + 0.98, z0 + 0.06], choix(["#7a4e2c", "#3f6fb5", "#c0392b", "#2f8f5b", "#5a3a2a"], n + 2));
  lot.boite([0.12, 0.12, 0.08], [px + 0.28, 0.4 + 0.95, z0 + 0.13], "#e8c25a");
  lot.boite([1.3, 0.2, 0.5], [px, 0.1, z0 + 0.25], "#a8a39a");
  lot.boite([0.16, 0.28, 0.16], [px + 0.7, 2.55, z0 + 0.12], "#2c2f3a");
  lum.boite([0.12, 0.16, 0.12], [px + 0.7, 2.42, z0 + 0.14], nuit ? "#ffd27a" : "#fff3c8");
  // fenêtres : encadrement, vitre, petits bois, volets, appui, jardinière fleurie
  const fen = (x: number, y: number, j: number) => {
    lot.boite([1.0, 1.15, 0.08], [x, y, z0 + 0.02], encadr);
    (nuit && hasard(n * 11 + j) > 0.3 ? lum : lot).boite([0.8, 0.95, 0.06], [x, y, z0 + 0.05], nuit ? choix(["#ffd27a", "#ffe3a0", "#ffc46a"], n + j) : "#8fcfee");
    lot.boite([0.06, 0.95, 0.04], [x, y, z0 + 0.09], encadr);
    lot.boite([0.8, 0.06, 0.04], [x, y + 0.1, z0 + 0.09], encadr);
    for (const s of [-1, 1]) lot.boite([0.36, 1.05, 0.06], [x + s * 0.7, y, z0 + 0.06], volet);
    lot.boite([1.1, 0.1, 0.26], [x, y - 0.62, z0 + 0.12], encadr);
    if (hasard(n * 13 + j) > 0.35) {
      lot.boite([0.9, 0.22, 0.24], [x, y - 0.5, z0 + 0.22], "#9a5a3a");
      for (let f = 0; f < 5; f++) lot.boule([0.18, 0.18, 0.18], [x - 0.36 + f * 0.18, y - 0.33, z0 + 0.24], choix(FLEURS, n + j * 7 + f));
    }
  };
  const xs = [-px];
  if (l > 4.2) xs.push(px * 0.1);
  xs.forEach((x, j) => fen(x, 1.75, j));
  if (etages === 2) [-l * 0.27, l * 0.27].forEach((x, j) => fen(x, 4.6, j + 4));
  // fenêtres des côtés (une par étage) pour les vues de biais
  for (const sx of [-1, 1]) {
    for (let e = 0; e < etages; e++) {
      lot.boite([0.08, 0.95, 0.75], [(sx * l) / 2 + sx * 0.02, 1.75 + e * 2.85, 0], encadr);
      (nuit ? lum : lot).boite([0.06, 0.78, 0.6], [(sx * l) / 2 + sx * 0.05, 1.75 + e * 2.85, 0], nuit ? "#ffcf7a" : "#8fcfee");
    }
  }
  // auvent rayé sur certaines maisons (boutiques)
  if (hasard(n * 17.3) > 0.55) {
    const c = choix(["#e2453c", "#2d6fd1", "#2f8f5b", "#f2a33a"], n + 1);
    for (let k = 0; k < 6; k++) lot.boite([l / 6, 0.08, 0.9], [-l / 2 + (k + 0.5) * (l / 6), 2.75, z0 + 0.42], k % 2 ? "#ffffff" : c, [0.35, 0, 0]);
  }
  return h + ht;
};

// Arbre en blocs : tronc + 3 boules de feuillage.
export const arbre = (lot: Lot, p: V3, n: number, k = 1, automne = false) => {
  const verts = automne ? ["#e08a3c", "#d9534a", "#f2c230"] : ["#4fa64a", "#3f8f3a", "#62b856", "#58a24e"];
  lot.dans(p, hasard(n) * PI, () => {
    lot.boite([0.36, 2.2, 0.36], [0, 1.1, 0], "#7a4e2c");
    lot.boule([2.2, 1.8, 2.2], [0, 2.7, 0], choix(verts, n));
    lot.boule([1.6, 1.4, 1.6], [0.5, 3.4, 0.2], choix(verts, n + 1));
    lot.boule([1.4, 1.2, 1.4], [-0.4, 3.6, -0.3], choix(verts, n + 2));
  }, k);
};

// Lampadaire de rue (globe lumineux).
export const lampadaire = (lot: Lot, lum: Lot, p: V3, nuit: boolean) => {
  lot.boite([0.3, 0.3, 0.3], [p[0], 0.15, p[2]], "#2c2f3a");
  lot.boite([0.14, 3.4, 0.14], [p[0], 1.85, p[2]], "#2c2f3a");
  lot.boite([0.5, 0.12, 0.5], [p[0], 3.55, p[2]], "#2c2f3a");
  // le globe ne brille que la nuit (de jour, un globe lumineux fait une tache blanche)
  if (nuit) lum.boule([0.46, 0.46, 0.46], [p[0], 3.85, p[2]], "#ffd890");
  else lot.boule([0.46, 0.46, 0.46], [p[0], 3.85, p[2]], "#f4f0e4");
};

// Clôture en bois le long d'un segment (piquets + 2 lisses).
export const cloture = (lot: Lot, a: V3, b: V3, c = "#c8a06a") => {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const L = Math.hypot(dx, dz);
  const n = Math.max(1, Math.round(L / 1.1));
  const ry = Math.atan2(dx, dz);
  for (let k = 0; k <= n; k++) lot.boite([0.16, 1.0, 0.16], [a[0] + (dx * k) / n, a[1] + 0.5, a[2] + (dz * k) / n], c);
  for (const y of [0.45, 0.85]) lot.boite([0.08, 0.1, L], [(a[0] + b[0]) / 2, a[1] + y, (a[2] + b[2]) / 2], c, [0, ry, 0]);
};

