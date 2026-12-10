import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "../poses";
import { nuance, toile } from "../dessins";
import { policeAnton } from "../../troupe/Kit";
import { allumee, angleNorm, AVENUE_L, COULEURS_FACADES, COULEURS_FENETRES, hasard, PI, R_FACADE } from "./plan";

// Les immeubles autour de la place (version « ultra détaillée », 8 déc 2026).
// Un anneau continu d'immeubles droits, tangents au cercle R_FACADE, coupé par les 4 avenues ; le long de chaque
// avenue, deux immeubles de flanc (le premier prolonge l'immeuble d'angle, en L). Chaque façade porte :
// rez-de-chaussée de boutiques (vitrines éclairées, portes, stores rayés, enseignes lumineuses, appliques),
// vraies fenêtres en relief (encadrement, appui, linteau, petits bois, vitre en retrait), bandeaux, corniche,
// chaînes d'angle, volets, jardinières, balcons filants ou individuels, gouttières, escaliers de secours en zigzag,
// toits à acrotère (cheminées, clims, châteaux d'eau, antennes, édicules).
// Performance : tout est fusionné en 7 maillages (statique, métal, vitres, vitrines, enseignes, enseignes
// verticales, petites lumières) ; les couleurs des lumières ne sont recalculées que quand `extinction` change.

const R = R_FACADE;
const DEMI_AV = AVENUE_L / 2;
const H_RDC = 4.4; // hauteur du rez-de-chaussée (boutiques)
const OFF = 0.31; // écart angulaire entre l'axe d'une avenue et la normale de l'immeuble d'angle
const FIN_FLANC = 46; // les immeubles de flanc vont jusqu'à la ville lointaine
const PROF = 10;
const PROF_FLANC = 8;

// ───────────── Repère d'une façade ─────────────
// A = bord gauche, B = bord droit (vus depuis la rue). Coordonnées locales : u vers la droite, v vers le haut,
// d vers la rue (d < 0 = dans l'immeuble).
type Face = { readonly M: THREE.Matrix4; readonly W: number; readonly n: V3; readonly a: number };
const faceDe = (A: V3, B: V3): Face => {
  const dx = B[0] - A[0];
  const dz = B[2] - A[2];
  const W = Math.hypot(dx, dz);
  const rx = dx / W;
  const rz = dz / W;
  const n: V3 = [-rz, 0, rx];
  const phi = Math.atan2(n[0], n[2]);
  return { M: new THREE.Matrix4().makeRotationY(phi).setPosition(A[0], 0, A[2]), W, n, a: Math.atan2(-n[0], -n[2]) };
};
const VT = new THREE.Vector3();
const point = (F: Face, u: number, v: number, d: number): V3 => {
  VT.set(u, v, d).applyMatrix4(F.M);
  return [VT.x, VT.y, VT.z];
};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ───────────── Les lots (un lot = un immeuble) ─────────────
type Lot = {
  readonly id: number;
  readonly cle: string;
  readonly F: Face;
  readonly u0: number;
  readonly u1: number;
  readonly prof: number;
  readonly n: number; // étages au-dessus du rez-de-chaussée
  readonly fh: number; // hauteur d'étage
  readonly nMain: number; // étages de la façade principale (le reste est en retrait)
  readonly hB: number; // haut du corps principal
  readonly hT: number; // haut total (avec le retrait)
  readonly retrait: boolean;
  readonly couleur: string;
  readonly style: number; // 0 haussmannien, 1 volets, 2 moderne, 3 pastel à jardinières
  readonly cadre: string;
  readonly volet: string;
  readonly rdc: string;
  readonly chaine: boolean; // chaînes d'angle
  readonly flanc: boolean;
  readonly capToit: number;
  extG: number; // hauteur du prolongement caché côté u < u0 (0 = aucun)
  extD: number;
  escalier: number; // colonne de l'escalier de secours (-1 = aucun)
  enseigneV: number; // enseigne verticale (-1 = aucune)
  cotes: Cote[]; // murs latéraux visibles au-dessus d'un voisin plus bas (on y met aussi des fenêtres)
};
type Cote = { readonly F: Face; readonly W: number; readonly yMin: number };

const VOLETS = ["#3f7a5a", "#3b5f8f", "#ece6d8", "#8a4a3a", "#4f8a96", "#6a6f3a"];
let dernierCouleur = -1;
const nouveauLot = (id: number, cle: string, F: Face, u0: number, u1: number, o: { prof?: number; nMin?: number; nMax?: number; flanc?: boolean; modele?: Lot; style?: number; cap?: number }): Lot => {
  const g = id * 17.31 + 5;
  const m = o.modele;
  if (m) {
    return { ...m, id, cle, F, u0, u1, prof: o.prof ?? PROF_FLANC, flanc: true, extG: 0, extD: 0, escalier: -1, enseigneV: -1, retrait: false, nMain: m.nMain, hT: m.hB, cotes: [] };
  }
  const style = o.style ?? Math.floor(hasard(g + 1) * 4);
  let ci = Math.floor(hasard(g + 2) * COULEURS_FACADES.length);
  if (ci === dernierCouleur) {
    ci = (ci + 3) % COULEURS_FACADES.length;
  }
  dernierCouleur = ci;
  const couleur = COULEURS_FACADES[ci];
  const fh = [3.2, 3.1, 3.0, 3.1][style];
  const nMin = o.nMin ?? 4;
  const nMax = o.nMax ?? 12;
  const n = nMin + Math.floor(hasard(g + 3) * (nMax - nMin + 1));
  const retrait = !o.flanc && n >= 8 && hasard(g + 4) < 0.5;
  const nMain = retrait ? n - 2 : n;
  const hB = H_RDC + nMain * fh + 1.0;
  const hT = retrait ? hB + 2 * fh + 0.7 : hB;
  const cadre = style === 0 ? "#f3ede2" : style === 1 ? "#fbfaf6" : style === 2 ? "#3a3d4a" : nuance(couleur, -0.38);
  return {
    id,
    cle,
    F,
    u0,
    u1,
    prof: o.prof ?? PROF,
    n,
    fh,
    nMain,
    hB,
    hT,
    retrait,
    couleur,
    style,
    cadre,
    volet: VOLETS[Math.floor(hasard(g + 5) * VOLETS.length)],
    rdc: style === 0 ? "#d6ccba" : nuance(couleur, -0.2),
    chaine: style === 1 || style === 3 || hasard(g + 6) < 0.3,
    flanc: !!o.flanc,
    capToit: o.cap ?? 6,
    extG: 0,
    extD: 0,
    escalier: -1,
    enseigneV: -1,
    cotes: [],
  };
};
// Mur latéral d'un lot (côté u0 ou u1), visible au-dessus de yMin.
const cote = (l: Lot, cotE: 0 | 1, yMin: number) => {
  if (l.hB - yMin < 3.6) {
    return;
  }
  const F =
    cotE === 0
      ? faceDe(point(l.F, l.u0, 0, -l.prof), point(l.F, l.u0, 0, 0))
      : faceDe(point(l.F, l.u1, 0, 0), point(l.F, l.u1, 0, -l.prof));
  l.cotes.push({ F, W: l.prof, yMin });
};

const LOTS: Lot[] = (() => {
  const lots: Lot[] = [];
  let id = 0;
  for (let q = 0; q < 4; q++) {
    const av = (q * PI) / 2;
    const avB = av + PI / 2;
    const t1 = av + OFF;
    const tN = avB - OFF;
    const w0 = 0.85 + hasard(q * 11 + 1) * 0.4;
    const w1 = 0.85 + hasard(q * 11 + 2) * 0.4;
    const th = [t1, t1 + ((tN - t1) * w0) / (w0 + w1), tN];
    const segs: Lot[][] = [];
    for (let i = 0; i < 3; i++) {
      const t = th[i];
      const sL = i === 0 ? (DEMI_AV - R * Math.sin(t - av)) / Math.cos(t - av) : -R * Math.tan((t - th[i - 1]) / 2);
      const sR = i === 2 ? (-DEMI_AV - R * Math.sin(t - avB)) / Math.cos(t - avB) : R * Math.tan((th[i + 1] - t) / 2);
      const nT: V3 = [Math.sin(t), 0, Math.cos(t)];
      const tT: V3 = [Math.cos(t), 0, -Math.sin(t)];
      const A = add(mul(nT, R), tT, sR);
      const B = add(mul(nT, R), tT, sL);
      const F = faceDe(A, B);
      const seg: Lot[] = [];
      if (i === 1) {
        if (F.W > 11.5 && hasard(q * 5 + 0.7) < 0.75) {
          const us = F.W * (0.42 + hasard(q * 5 + 0.9) * 0.16);
          seg.push(nouveauLot(id++, `q${q}-m0`, F, 0, us, {}));
          seg.push(nouveauLot(id++, `q${q}-m1`, F, us, F.W, q === 0 ? { nMin: 3, nMax: 3, cap: 2.4 } : {}));
        } else {
          seg.push(nouveauLot(id++, `q${q}-m0`, F, 0, F.W, q === 0 ? { nMin: 3, nMax: 3, cap: 2.4 } : {}));
        }
      } else {
        // immeuble d'angle (en L avec son flanc) ; l'est et le nord portent les fenêtres des voisins : styles calmes
        const est = (q === 0 && i === 2) || (q === 1 && i === 0);
        const cap = q === 0 && i === 0 ? 3 : 8; // la vue aérienne (vue 7) passe au-dessus de l'angle sud-est
        seg.push(nouveauLot(id++, `q${q}-c${i}`, F, 0, F.W, { nMin: 3, nMax: cap, style: est ? (i === 2 ? 1 : 3) : undefined, cap: q === 0 && i === 0 ? 2.4 : 6 }));
      }
      segs.push(seg);
      lots.push(...seg);
      // immeubles de flanc le long de l'avenue
      if (i === 0 || i === 2) {
        const ax = i === 0 ? av : avB;
        const uA: V3 = [Math.sin(ax), 0, Math.cos(ax)];
        const tA: V3 = [Math.cos(ax), 0, -Math.sin(ax)];
        const C = i === 0 ? B : A;
        const zC = dot(C, uA);
        const L = FIN_FLANC - zC;
        const lm = 8.5 + hasard(q * 7 + i) * 2.5;
        const coin = seg[0];
        if (i === 0) {
          const Ff = faceDe(C, add(mul(uA, FIN_FLANC), tA, DEMI_AV));
          lots.push(nouveauLot(id++, `q${q}-f${i}a`, Ff, 0, lm, { modele: coin }));
          lots.push(nouveauLot(id++, `q${q}-f${i}b`, Ff, lm, L, { prof: PROF_FLANC, nMin: 4, nMax: 9, flanc: true, cap: coin.capToit }));
        } else {
          const Ff = faceDe(add(mul(uA, FIN_FLANC), tA, -DEMI_AV), C);
          lots.push(nouveauLot(id++, `q${q}-f${i}b`, Ff, 0, L - lm, { prof: PROF_FLANC, nMin: 4, nMax: 9, flanc: true }));
          lots.push(nouveauLot(id++, `q${q}-f${i}a`, Ff, L - lm, L, { modele: coin }));
        }
      }
    }
    // prolongements cachés derrière les angles (bouchent le coin entre deux immeubles tangents)
    for (let i = 0; i < 3; i++) {
      const s = segs[i];
      const gauche = s[0]; // touche u = 0 (côté segment i + 1)
      const droite = s[s.length - 1]; // touche u = W (côté segment i - 1)
      if (i < 2) {
        const v = segs[i + 1][segs[i + 1].length - 1];
        gauche.extG = Math.min(gauche.hB, v.hB);
      }
      if (i > 0) {
        const v = segs[i - 1][0];
        droite.extD = Math.min(droite.hB, v.hB);
      }
      if (i < 2) {
        cote(gauche, 0, gauche.extG);
      }
      if (i > 0) {
        cote(droite, 1, droite.extD);
      }
      for (let k = 0; k + 1 < s.length; k++) {
        cote(s[k], 1, s[k + 1].hB);
        cote(s[k + 1], 0, s[k].hB);
      }
    }
  }
  // flancs : murs entre l'immeuble d'angle et le suivant le long de l'avenue
  for (let q = 0; q < 4; q++) {
    [0, 2].forEach((i) => {
      const a = lots.filter((l) => l.cle === `q${q}-f${i}a`)[0];
      const b = lots.filter((l) => l.cle === `q${q}-f${i}b`)[0];
      if (a && b) {
        const [g, d] = i === 0 ? [a, b] : [b, a];
        cote(g, 1, d.hB);
        cote(d, 0, g.hB);
      }
    });
  }
  // escaliers de secours (comme l'original) et enseignes verticales
  const parCle = (c: string) => lots.filter((l) => l.cle === c)[0];
  const esc = ["q1-f0b", "q2-f0b", "q3-f0b", "q1-m0"];
  esc.forEach((c, k) => {
    const l = parCle(c);
    if (l) {
      l.escalier = k % 2 === 0 ? 0 : 1;
    }
  });
  ["q1-m1", "q2-m0", "q0-f2b", "q3-m0"].forEach((c, k) => {
    const l = parCle(c);
    if (l) {
      l.enseigneV = k;
    }
  });
  return lots;
})();

// ───────────── Les fenêtres (positions calculées une fois, sans THREE.Object) ─────────────
type FenD = { lot: Lot; F: Face; cote: boolean; u: number; v: number; d: number; ww: number; wh: number; k: number; c: number; balcon: number; porte: boolean; retrait: boolean };
const colonnes = (a: number, b: number, pas: number) => {
  const m = 0.75;
  const L = b - a - 2 * m;
  const n = Math.max(1, Math.round(L / pas));
  return Array.from({ length: n }, (_, i) => a + m + ((i + 0.5) * L) / n);
};
const pasLot = (l: Lot) => (l.style === 2 ? 2.9 : 2.45);
// balcon : 0 aucun, 1 balcon filant (tout l'étage), 2 balcon individuel
const balconEtage = (l: Lot, k: number) => (l.style === 0 && (k === 1 || (k === l.nMain - 1 && l.nMain >= 4)) ? 1 : 0);
const fenetresLot = (l: Lot): FenD[] => {
  const out: FenD[] = [];
  const pas = pasLot(l);
  const ww0 = l.style === 2 ? 1.55 : l.style === 0 ? 1.15 : 1.2;
  const cm = colonnes(l.u0, l.u1, pas);
  const ecart = cm.length > 1 ? cm[1] - cm[0] : l.u1 - l.u0;
  const ww = Math.min(ww0, ecart * 0.58);
  for (let k = 0; k < l.nMain; k++) {
    const y = H_RDC + k * l.fh;
    const bf = balconEtage(l, k);
    cm.forEach((u, c) => {
      const bi = bf === 0 && l.style === 2 && k >= 1 && hasard(l.id * 31 + k * 7 + c * 3) < 0.3 ? 2 : 0;
      const porte = bf > 0 || bi > 0;
      const wh = porte ? l.fh * 0.74 : l.fh * 0.56;
      const v = porte ? y + 0.2 + wh / 2 : y + l.fh * 0.5;
      out.push({ lot: l, F: l.F, cote: false, u, v, d: 0, ww, wh, k, c, balcon: bf || bi, porte, retrait: false });
    });
  }
  if (l.retrait) {
    const cr = colonnes(l.u0 + 1.2, l.u1 - 1.2, pas);
    for (let j = 0; j < 2; j++) {
      const y = l.hB + j * l.fh;
      cr.forEach((u, c) => out.push({ lot: l, F: l.F, cote: false, u, v: y + l.fh * 0.5 + 0.1, d: -1.5, ww, wh: l.fh * 0.56, k: l.nMain + j, c, balcon: 0, porte: false, retrait: true }));
    }
  }
  l.cotes.forEach((C) => {
    const cc = colonnes(0, C.W, 2.6);
    for (let k = 0; k < l.nMain; k++) {
      const v = H_RDC + k * l.fh + l.fh * 0.5;
      if (v - l.fh * 0.28 < C.yMin + 1.0) {
        continue;
      }
      cc.forEach((u, c) => out.push({ lot: l, F: C.F, cote: true, u, v, d: 0, ww: Math.min(ww, 1.2), wh: l.fh * 0.56, k, c, balcon: 0, porte: false, retrait: false }));
    }
  });
  return out;
};

type Fenetre = FenD & { p: V3; a: number; allume0: boolean; graine: number; variante: number; teinte: number; force: number };
const FENETRES: Fenetre[] = (() => {
  const out: Fenetre[] = [];
  let gi = 0;
  LOTS.forEach((l) => {
    const frac = 0.42 + hasard(l.id * 3.3 + 0.2) * 0.28;
    fenetresLot(l).forEach((f) => {
      const g = gi++ + 0.37;
      out.push({
        ...f,
        p: point(f.F, f.u, f.v, f.d + 0.06),
        a: f.F.a,
        allume0: hasard(g * 1.7 + 4.1) < frac,
        graine: g,
        variante: Math.floor(hasard(g * 2.3 + 1.9) * 4),
        teinte: hasard(g * 5.1 + 0.3) < 0.72 ? Math.floor(hasard(g * 3.7) * 4) : 4 + Math.floor(hasard(g * 4.9) * 4),
        force: 1.05 + hasard(g * 6.1) * 0.35,
      });
    });
  });
  return out;
})();

const choisir = <T,>(liste: T[], n: number) => (liste.length <= n ? liste : Array.from({ length: n }, (_, j) => liste[Math.floor(((j + 0.5) * liste.length) / n)]));
const polaire = (p: V3) => Math.atan2(p[0], p[2]);
const reserve = (f: Fenetre) => {
  f.allume0 = true;
  f.teinte = f.teinte % 3;
  f.variante = f.variante === 2 ? 0 : f.variante;
  f.force = 1.25;
};
const estCoin = (f: Fenetre, c: string[]) => c.indexOf(f.lot.cle) >= 0;
const COINS_EST = ["q0-c2", "q1-c0"];
const COINS_NORD = ["q1-c2", "q2-c0"];

// Sept fenêtres de la façade nord (de part et d'autre de l'avenue nord), entre 4 et 12 m.
export const FENETRES_ORIGINE: { readonly p: V3; readonly a: number }[] = (() => {
  // toutes sur le même immeuble (l'angle nord-est de l'avenue nord), pour qu'un seul plan les montre toutes les sept
  const cands = FENETRES.filter((f) => estCoin(f, ["q1-c2"]) && !f.retrait && !f.cote && f.v > 4 && f.v < 12 && Math.abs(angleNorm(f.a - PI)) < 0.35).sort((x, y) => x.v - y.v || polaire(x.p) - polaire(y.p));
  // une fenêtre sur deux en quinconce : bien réparties sur la façade
  const ch = choisir(cands, 7);
  ch.forEach(reserve);
  return ch.map((f) => ({ p: f.p, a: f.a }));
})();

// Fenêtres où se penchent les voisins : 14 sur la façade est (de part et d'autre de l'avenue est), puis 16 ailleurs.
export const FENETRES_VOISINS: { readonly p: V3; readonly a: number }[] = (() => {
  const est = FENETRES.filter((f) => estCoin(f, COINS_EST) && !f.retrait && !f.cote && f.v > 3 && f.v < 14 && f.a > 1.25 && f.a < 1.9).sort(
    (x, y) => Math.abs(angleNorm(polaire(x.p) - PI / 2)) - Math.abs(angleNorm(polaire(y.p) - PI / 2)),
  );
  const e = est.slice(0, 14).sort((x, y) => polaire(x.p) - polaire(y.p) || x.v - y.v);
  const ailleurs = FENETRES.filter(
    (f) => !f.lot.flanc && !estCoin(f, COINS_EST) && !estCoin(f, COINS_NORD) && !f.retrait && !f.cote && f.k <= 2 && f.lot.escalier < 0 && Math.abs(angleNorm(f.a)) >= 0.7 && f.v > 4,
  ).sort((x, y) => angleNorm(x.a - 0.7) - angleNorm(y.a - 0.7) || x.k - y.k);
  const a = choisir(ailleurs, 16);
  const tout = e.concat(a);
  tout.forEach(reserve);
  return tout.map((f) => ({ p: f.p, a: f.a }));
})();

// ───────────── Enseignes ─────────────
const ENSEIGNES: readonly (readonly [string, string, string])[] = [
  ["BOULANGERIE", "#8a2b2b", "#ffe9b0"],
  ["CAFÉ", "#1f4d3a", "#fff2c8"],
  ["PRESSING", "#1d3f7a", "#e8f4ff"],
  ["TABAC", "#a11d1d", "#ffffff"],
  ["HÔTEL", "#2a2350", "#ffd98a"],
  ["ÉPICERIE", "#2f6b2f", "#fff5d0"],
  ["LIBRAIRIE", "#5a2a1a", "#ffe6b8"],
  ["FLEURS", "#b0306a", "#fff0f6"],
  ["PIZZERIA", "#1f6a38", "#fff3cf"],
  ["BRASSERIE", "#6a1f2a", "#ffd98a"],
  ["PHARMACIE", "#13824a", "#ffffff"],
  ["BOUCHERIE", "#7a1414", "#ffffff"],
  ["FROMAGERIE", "#c48a14", "#2a1a08"],
  ["LAVERIE", "#2a6fa8", "#ffffff"],
  ["OPTICIEN", "#30304a", "#bfe3ff"],
  ["COIFFURE", "#6a2a7a", "#ffe0ff"],
  ["CRÊPERIE", "#1d4f7a", "#ffe9b0"],
  ["BISTROT", "#3a2a1a", "#ffcf70"],
  ["PÂTISSERIE", "#d0608a", "#ffffff"],
  ["PRIMEUR", "#3e7a1f", "#fff8c8"],
  ["QUINCAILLERIE", "#4a4a52", "#ffd050"],
  ["CINÉMA", "#8a1020", "#ffe070"],
  ["BAR", "#14143a", "#ff7ad0"],
  ["CHAUSSURES", "#2a3a4a", "#ffffff"],
];
const VERTICALES: readonly (readonly [string, string])[] = [
  ["HÔTEL", "#ffd98a"],
  ["CINÉMA", "#ff5a6a"],
  ["BAR", "#ff7ad0"],
  ["CAFÉ", "#7ae0ff"],
];

// ───────────── Textures (canvas, en cache) ─────────────
const texVitres = () =>
  toile("imm-vitres-v2", 512, 768, (c) => {
    for (let v = 0; v < 4; v++) {
      const x0 = (v % 2) * 256;
      const y0 = Math.floor(v / 2) * 384;
      c.save();
      c.beginPath();
      c.rect(x0, y0, 256, 384);
      c.clip();
      const g = c.createLinearGradient(0, y0, 0, y0 + 384);
      g.addColorStop(0, "#f4f4f4");
      g.addColorStop(1, "#b4b4b4");
      c.fillStyle = g;
      c.fillRect(x0, y0, 256, 384);
      if (v === 1) {
        // rideaux (deux tons)
        [0, 1].forEach((s) => {
          const xr = s === 0 ? x0 : x0 + 256 - 78;
          c.fillStyle = "#c88c9c";
          c.beginPath();
          c.moveTo(xr, y0);
          c.lineTo(xr + 78, y0);
          c.quadraticCurveTo(s === 0 ? xr + 30 : xr + 48, y0 + 250, xr + 78 * (s === 0 ? 0.6 : 0.4), y0 + 384);
          c.lineTo(s === 0 ? xr : xr + 78, y0 + 384);
          c.closePath();
          c.fill();
          c.strokeStyle = "rgba(90,40,60,0.45)";
          c.lineWidth = 5;
          for (let k = 1; k < 4; k++) {
            c.beginPath();
            c.moveTo(xr + k * 19, y0);
            c.lineTo(xr + k * 19 + (s === 0 ? -6 : 6), y0 + 330);
            c.stroke();
          }
        });
        c.fillStyle = "#a86a7c";
        c.fillRect(x0, y0, 256, 26);
      } else if (v === 2) {
        // store à lamelles à moitié baissé
        c.fillStyle = "#e2d2a8";
        c.fillRect(x0, y0, 256, 150);
        c.strokeStyle = "rgba(120,100,60,0.55)";
        c.lineWidth = 4;
        for (let y = y0 + 10; y < y0 + 150; y += 14) {
          c.beginPath();
          c.moveTo(x0, y);
          c.lineTo(x0 + 256, y);
          c.stroke();
        }
        c.fillStyle = "#9a8458";
        c.fillRect(x0, y0 + 146, 256, 10);
      } else if (v === 3) {
        // suspension et plante
        c.strokeStyle = "#555";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x0 + 150, y0);
        c.lineTo(x0 + 150, y0 + 70);
        c.stroke();
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(x0 + 150, y0 + 88, 28, 0, PI * 2);
        c.fill();
        c.fillStyle = "#3e6a3a";
        for (let k = 0; k < 7; k++) {
          c.beginPath();
          c.ellipse(x0 + 60 + Math.cos(k) * 26, y0 + 290 - k * 9, 26, 12, k * 0.6, 0, PI * 2);
          c.fill();
        }
        c.fillStyle = "#8a5030";
        c.fillRect(x0 + 34, y0 + 318, 56, 66);
        c.fillStyle = "#7a6a5a";
        c.fillRect(x0 + 150, y0 + 300, 106, 14);
      }
      // reflet en diagonale (se voit surtout sur les vitres éteintes)
      c.fillStyle = "rgba(255,255,255,0.42)";
      c.beginPath();
      c.moveTo(x0 + 20, y0 + 384);
      c.lineTo(x0 + 96, y0 + 384);
      c.lineTo(x0 + 256, y0 + 60);
      c.lineTo(x0 + 256, y0 - 40);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.25)";
      c.beginPath();
      c.moveTo(x0 + 120, y0 + 384);
      c.lineTo(x0 + 140, y0 + 384);
      c.lineTo(x0 + 256, y0 + 150);
      c.lineTo(x0 + 256, y0 + 110);
      c.closePath();
      c.fill();
      c.restore();
    }
  });
const RECT_VITRE = (v: number): readonly [number, number, number, number] => {
  const col = v % 2;
  const row = Math.floor(v / 2);
  return [col * 0.5 + 0.004, 1 - (row + 1) * 0.5 + 0.004, col * 0.5 + 0.496, 1 - row * 0.5 - 0.004];
};

const texVitrines = () =>
  toile("imm-vitrines-v2", 1024, 256, (c) => {
    for (let v = 0; v < 2; v++) {
      const x0 = v * 512;
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#fff8e8");
      g.addColorStop(1, v === 0 ? "#f0c890" : "#e8a868");
      c.fillStyle = g;
      c.fillRect(x0, 0, 512, 256);
      // plafonnier
      for (let k = 0; k < 3; k++) {
        c.fillStyle = "#ffffff";
        c.fillRect(x0 + 70 + k * 170, 4, 90, 10);
      }
      if (v === 0) {
        // étagères garnies
        [70, 130, 190].forEach((y, r) => {
          c.fillStyle = "#7a5030";
          c.fillRect(x0 + 10, y, 492, 8);
          for (let x = x0 + 16; x < x0 + 496; x += 22) {
            const h = 18 + hasard(x * 0.13 + r * 7) * 30;
            c.fillStyle = ["#d04848", "#e8a030", "#4a8ad0", "#5aa84a", "#f0e0c0", "#a050a0"][Math.floor(hasard(x * 0.31 + r) * 6)];
            c.fillRect(x, y - h, 16, h);
          }
        });
        c.fillStyle = "#6a4028";
        c.fillRect(x0, 222, 512, 34);
      } else {
        // salle de café : comptoir, tables, chaises
        c.fillStyle = "#5a3420";
        c.fillRect(x0 + 300, 150, 200, 106);
        c.fillStyle = "#3a2214";
        for (let k = 0; k < 3; k++) {
          const x = x0 + 40 + k * 90;
          c.fillRect(x, 176, 60, 8);
          c.fillRect(x + 26, 184, 8, 60);
          c.fillRect(x - 14, 196, 10, 50);
          c.fillRect(x + 64, 196, 10, 50);
        }
        c.fillStyle = "#2f6a3a";
        c.beginPath();
        c.arc(x0 + 470, 110, 30, 0, PI * 2);
        c.fill();
        c.fillStyle = "#c08850";
        for (let k = 0; k < 6; k++) {
          c.fillRect(x0 + 310 + k * 30, 120, 18, 26);
        }
      }
    }
  });

const texEnseignes = () =>
  toile(`imm-enseignes-v2|${policeAnton}`, 1024, 128 * ENSEIGNES.length, (c) => {
    ENSEIGNES.forEach(([t, fond, encre], r) => {
      const y0 = r * 128;
      c.fillStyle = fond;
      c.fillRect(0, y0, 1024, 128);
      c.strokeStyle = encre;
      c.globalAlpha = 0.7;
      c.lineWidth = 6;
      c.strokeRect(10, y0 + 10, 1004, 108);
      c.globalAlpha = 1;
      c.fillStyle = encre;
      c.textAlign = "center";
      c.textBaseline = "middle";
      let taille = 92;
      c.font = `${taille}px ${policeAnton}`;
      while (c.measureText(t).width > 900 && taille > 40) {
        taille -= 4;
        c.font = `${taille}px ${policeAnton}`;
      }
      c.shadowColor = encre;
      c.shadowBlur = 10;
      c.fillText(t, 512, y0 + 68);
      c.shadowBlur = 0;
    });
  });

const texVerticales = () =>
  toile(`imm-verticales-v2|${policeAnton}`, 512, 512, (c) => {
    VERTICALES.forEach(([t, neon], k) => {
      const x0 = k * 128;
      c.fillStyle = "#1a1430";
      c.fillRect(x0, 0, 128, 512);
      c.strokeStyle = neon;
      c.lineWidth = 7;
      c.strokeRect(x0 + 8, 8, 112, 496);
      c.fillStyle = neon;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const lettres = t.split("");
      const pas = 470 / lettres.length;
      c.font = `${Math.min(84, pas * 0.95)}px ${policeAnton}`;
      c.shadowColor = neon;
      c.shadowBlur = 12;
      lettres.forEach((l, i) => c.fillText(l, x0 + 64, 22 + pas * (i + 0.5)));
      c.shadowBlur = 0;
    });
  });

// ───────────── Paquets de géométrie fusionnée ─────────────
type Item = { debut: number; nb: number; on: THREE.Color; off: THREE.Color; p: V3; graine: number; allume0: boolean };
class Paquet {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  uv: number[] = [];
  idx: number[] = [];
  nv = 0;
  items: Item[] = [];
  private v = new THREE.Vector3();
  private nm = new THREE.Matrix3();
  ajoute(g: THREE.BufferGeometry, m: THREE.Matrix4, c: THREE.Color, r?: readonly [number, number, number, number]) {
    const base = this.nv;
    const p = g.getAttribute("position");
    const n = g.getAttribute("normal");
    const t = g.getAttribute("uv");
    this.nm.getNormalMatrix(m);
    for (let k = 0; k < p.count; k++) {
      this.v.fromBufferAttribute(p, k).applyMatrix4(m);
      this.pos.push(this.v.x, this.v.y, this.v.z);
      this.v.fromBufferAttribute(n, k).applyMatrix3(this.nm).normalize();
      this.nor.push(this.v.x, this.v.y, this.v.z);
      this.col.push(c.r, c.g, c.b);
      const uu = t.getX(k);
      const vv = t.getY(k);
      if (r) {
        this.uv.push(r[0] + uu * (r[2] - r[0]), r[1] + vv * (r[3] - r[1]));
      } else {
        this.uv.push(uu, vv);
      }
    }
    const ix = g.getIndex();
    if (ix) {
      for (let k = 0; k < ix.count; k++) {
        this.idx.push(base + ix.getX(k));
      }
    } else {
      for (let k = 0; k < p.count; k++) {
        this.idx.push(base + k);
      }
    }
    this.nv += p.count;
    return base;
  }
  geometrie() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(new THREE.Uint32BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    return g;
  }
}

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
const CONE = new THREE.ConeGeometry(0.5, 1, 12);
const PLAN = new THREE.PlaneGeometry(1, 1);
const couleurs = new Map<string, THREE.Color>();
const col = (h: string) => {
  let c = couleurs.get(h);
  if (!c) {
    c = new THREE.Color(h);
    couleurs.set(h, c);
  }
  return c;
};
const M4 = new THREE.Matrix4();
const T4 = new THREE.Matrix4();
const R4 = new THREE.Matrix4();
const S4 = new THREE.Matrix4();
const EU = new THREE.Euler();
const loc = (F: Face, u: number, v: number, d: number, su: number, sv: number, sd: number, rot?: V3) => {
  M4.copy(F.M).multiply(T4.makeTranslation(u, v, d));
  if (rot) {
    M4.multiply(R4.makeRotationFromEuler(EU.set(rot[0], rot[1], rot[2])));
  }
  return M4.multiply(S4.makeScale(su, sv, sd));
};

type Donnees = {
  statique: THREE.BufferGeometry;
  metal: THREE.BufferGeometry;
  lumineux: { geo: THREE.BufferGeometry; items: Item[]; tex: "vitres" | "vitrines" | "enseignes" | "verticales" | null }[];
};
let CACHE: Donnees | null = null;

const construire = (): Donnees => {
  if (CACHE) {
    return CACHE;
  }
  const S = new Paquet();
  const Mt = new Paquet();
  const V = new Paquet();
  const Vi = new Paquet();
  const E = new Paquet();
  const Bl = new Paquet();
  const Lu = new Paquet();
  const bx = (P: Paquet, F: Face, u: number, v: number, d: number, su: number, sv: number, sd: number, c: string, rot?: V3, tpl: THREE.BufferGeometry = BOX) => P.ajoute(tpl, loc(F, u, v, d, su, sv, sd, rot), col(c));
  const lumiere = (P: Paquet, pieces: () => void, on: string, k: number, off: string, p: V3, graine: number, allume0 = true, offK = 1) => {
    const debut = P.nv;
    pieces();
    const o = new THREE.Color(on).multiplyScalar(k);
    const f = new THREE.Color(off).multiplyScalar(offK);
    P.items.push({ debut, nb: P.nv - debut, on: o, off: f, p, graine, allume0 });
  };
  const METAL = "#2a2d35";
  const FER = "#1e2026";

  // ── fenêtres ──
  FENETRES.forEach((f) => {
    const l = f.lot;
    const F = f.F;
    const { u, v, ww, wh, d } = f;
    // vitre (lumière)
    lumiere(
      V,
      () => V.ajoute(PLAN, loc(F, u, v, d + 0.02, ww, wh, 1), col("#ffffff"), RECT_VITRE(f.variante)),
      COULEURS_FENETRES[f.teinte],
      f.force * 1.3, // plus lumineux : la vague d'extinction doit se voir nettement
      hasard(f.graine * 9.1) < 0.5 ? "#26315a" : "#1f2849",
      f.p,
      f.graine,
      f.allume0,
    );
    const c = l.cadre;
    // encadrement en relief (la vitre paraît en retrait), appui, linteau, petits bois
    bx(S, F, u - ww / 2 - 0.08, v, d + 0.07, 0.16, wh + 0.16, 0.14, c);
    bx(S, F, u + ww / 2 + 0.08, v, d + 0.07, 0.16, wh + 0.16, 0.14, c);
    bx(S, F, u, v + wh / 2 + 0.12, d + 0.1, ww + 0.5, 0.24, 0.2, c);
    if (l.style === 0 && !f.retrait) {
      bx(S, F, u, v + wh / 2 + 0.14, d + 0.16, 0.3, 0.34, 0.22, "#fbf7ee"); // clé de voûte
    }
    if (!f.porte) {
      bx(S, F, u, v - wh / 2 - 0.06, d + 0.15, ww + 0.44, 0.12, 0.3, c);
    }
    const bois = l.style === 2 ? "#3a3d4a" : "#f6f3ec";
    bx(S, F, u, v, d + 0.05, 0.07, wh, 0.06, bois);
    bx(S, F, u, v + wh * 0.22, d + 0.05, ww, 0.07, 0.06, bois);
    if (l.style !== 2) {
      bx(S, F, u, v - wh * 0.16, d + 0.05, ww, 0.05, 0.05, bois);
    }
    // volets ouverts
    if (l.style === 1 && !f.retrait) {
      [-1, 1].forEach((s) => {
        const uc = u + s * (ww / 2 + 0.2 + ww / 4);
        bx(S, F, uc, v, d + 0.05, ww / 2 + 0.04, wh + 0.06, 0.06, l.volet);
        for (let k = 0; k < 6; k++) {
          bx(S, F, uc, v - wh / 2 + 0.18 + (k * (wh - 0.3)) / 5, d + 0.09, ww / 2 - 0.08, 0.04, 0.03, nuance(l.volet, -0.3));
        }
      });
    }
    // jardinières fleuries, ou climatiseur de fenêtre
    const fleurs = l.style === 3 && !f.porte && hasard(f.graine * 3.9) < 0.55;
    if ((l.style === 2 || l.style === 3) && !fleurs && !f.porte && !f.retrait && hasard(f.graine * 7.3) < 0.14) {
      bx(S, F, u + ww * 0.15, v - wh / 2 - 0.36, d + 0.3, 0.72, 0.46, 0.52, "#d4d6da");
      bx(S, F, u + ww * 0.15, v - wh / 2 - 0.36, d + 0.565, 0.6, 0.34, 0.02, "#6a6e78");
      bx(Mt, F, u + ww * 0.15, v - wh / 2 - 0.62, d + 0.3, 0.6, 0.04, 0.04, METAL);
    }
    if (fleurs) {
      bx(S, F, u, v - wh / 2 - 0.26, d + 0.32, ww + 0.1, 0.26, 0.3, "#8a5a3a");
      bx(S, F, u, v - wh / 2 - 0.08, d + 0.32, ww, 0.14, 0.24, "#3f7a3a");
      for (let k = 0; k < 4; k++) {
        bx(S, F, u - ww / 2 + 0.15 + (k * (ww - 0.3)) / 3, v - wh / 2 + 0.02, d + 0.3 + (k % 2) * 0.06, 0.16, 0.14, 0.14, ["#ff6a8a", "#ffd040", "#ff4a4a", "#f0a0ff"][(k + f.c) % 4]);
      }
    }
    // garde-corps de fenêtre (haussmannien)
    if (l.style === 0 && !f.porte && !f.retrait) {
      const yb = v - wh / 2;
      bx(Mt, F, u, yb + 0.55, d + 0.2, ww + 0.12, 0.05, 0.05, FER);
      bx(Mt, F, u, yb + 0.12, d + 0.2, ww + 0.12, 0.05, 0.05, FER);
      for (let k = 0; k < 6; k++) {
        bx(Mt, F, u - ww / 2 + (k * ww) / 5, yb + 0.33, d + 0.2, 0.035, 0.44, 0.035, FER);
      }
    }
    // balcon individuel
    if (f.balcon === 2) {
      const y = v - wh / 2 - 0.2;
      const bw = ww + 1.0;
      bx(S, F, u, y + 0.07, d + 0.45, bw, 0.14, 0.9, "#cfd2d8");
      bx(Mt, F, u, y + 1.05, d + 0.87, bw, 0.06, 0.06, METAL);
      bx(Mt, F, u, y + 0.25, d + 0.87, bw, 0.05, 0.05, METAL);
      [-1, 1].forEach((s) => bx(Mt, F, u + (s * bw) / 2, y + 1.05, d + 0.45, 0.05, 0.06, 0.9, METAL));
      for (let k = 0; k <= Math.round(bw / 0.2); k++) {
        bx(Mt, F, u - bw / 2 + (k * bw) / Math.round(bw / 0.2), y + 0.62, d + 0.87, 0.035, 0.82, 0.035, METAL);
      }
    }
  });

  // ── lots : corps, bandeaux, corniches, chaînes d'angle, gouttières, toits ──
  let ens = 0;
  let nVit = 0;
  LOTS.forEach((l) => {
    const F = l.F;
    const W = l.u1 - l.u0;
    const uc = (l.u0 + l.u1) / 2;
    const g0 = l.id * 13.7;
    S.ajoute(new RoundedBoxGeometry(W, l.hB, l.prof, 2, 0.14), loc(F, uc, l.hB / 2, -l.prof / 2, 1, 1, 1), col(l.couleur));
    if (l.extG > 0) {
      bx(S, F, l.u0 - 1.6, l.extG / 2, -l.prof / 2 - 0.05, 3.2, l.extG - 0.05, l.prof - 0.6, nuance(l.couleur, -0.1));
    }
    if (l.extD > 0) {
      bx(S, F, l.u1 + 1.6, l.extD / 2, -l.prof / 2 - 0.05, 3.2, l.extD - 0.05, l.prof - 0.6, nuance(l.couleur, -0.1));
    }
    const clair = nuance(l.couleur, 0.32);
    const corn = l.style === 0 ? "#eee6d6" : clair;
    // socle, habillage du rez-de-chaussée, entablement
    bx(S, F, uc, 0.18, 0.05, W, 0.36, 0.1, "#4a4c56");
    bx(S, F, uc, (H_RDC - 0.3) / 2 + 0.3, 0.03, W, H_RDC - 0.3, 0.06, l.rdc);
    bx(S, F, uc, H_RDC - 0.12, 0.15, W, 0.46, 0.3, l.style === 0 ? "#e6dccb" : nuance(l.couleur, 0.2));
    // bandeaux d'étage
    for (let k = 1; k < l.nMain; k++) {
      if (l.style === 0 || l.style === 2 || k % 2 === 0) {
        bx(S, F, uc, H_RDC + k * l.fh - 0.05, 0.06, W, 0.18, 0.12, clair);
      }
    }
    // corniche
    bx(S, F, uc, l.hB - 0.5, 0.25, W + 0.2, 0.32, 0.5, corn);
    bx(S, F, uc, l.hB - 0.24, 0.35, W + 0.36, 0.2, 0.7, nuance(corn, 0.2));
    // murs latéraux visibles : corniche et bandeaux qui font le tour
    l.cotes.forEach((C) => {
      bx(S, C.F, C.W / 2, l.hB - 0.5, 0.25, C.W, 0.32, 0.5, corn);
      bx(S, C.F, C.W / 2, l.hB - 0.24, 0.35, C.W, 0.2, 0.7, nuance(corn, 0.2));
      for (let k = 1; k < l.nMain; k++) {
        const y = H_RDC + k * l.fh;
        if (y > C.yMin + 0.9 && (l.style === 0 || l.style === 2 || k % 2 === 0)) {
          bx(S, C.F, C.W / 2, y - 0.05, 0.06, C.W - 0.2, 0.18, 0.12, clair);
        }
      }
    });
    // acrotère et toit
    // immeuble en L (angle + flanc) : pas d'acrotère à l'intérieur du L, ni à l'arrière
    const angle = /-c[02]$/.test(l.cle) || /-f[02]a$/.test(l.cle);
    const cle = l.cle;
    const sansG = (/-c2$/.test(cle) || /-f0a$/.test(cle)) && angle;
    const sansD = (/-c0$/.test(cle) || /-f2a$/.test(cle)) && angle;
    const acro = (u0: number, u1: number, z0: number, z1: number, h: number, interieur = false) => {
      const w = u1 - u0;
      const p = z1 - z0;
      const cu = (u0 + u1) / 2;
      const cz = (z0 + z1) / 2;
      const ang = angle && !interieur;
      bx(S, F, cu, h + 0.03 + (l.flanc ? 0.012 : 0), cz, w - 0.4, 0.06, p - 0.4, "#4e5060");
      bx(S, F, cu, h + 0.35, z1 - 0.14, w, 0.7, 0.28, nuance(l.couleur, 0.12));
      if (!ang) {
        bx(S, F, cu, h + 0.35, z0 + 0.14, w, 0.7, 0.28, nuance(l.couleur, 0.05));
      }
      if (!(ang && sansG)) {
        bx(S, F, u0 + 0.14, h + 0.35, cz, 0.28, 0.7, p, nuance(l.couleur, 0.08));
      }
      if (!(ang && sansD)) {
        bx(S, F, u1 - 0.14, h + 0.35, cz, 0.28, 0.7, p, nuance(l.couleur, 0.08));
      }
      bx(S, F, cu, h + 0.74, z1 - 0.14, w + 0.08, 0.08, 0.38, "#d8d8dc");
    };
    acro(l.u0, l.u1, -l.prof, 0, l.hB);
    let hToit = l.hB;
    let tu0 = l.u0;
    let tu1 = l.u1;
    let tz0 = -l.prof;
    let tz1 = 0;
    if (l.retrait) {
      const rw = W - 2.4;
      const rp = l.prof - 2.5;
      S.ajoute(new RoundedBoxGeometry(rw, l.hT - l.hB, rp, 2, 0.12), loc(F, uc, (l.hB + l.hT) / 2, -1.5 - rp / 2, 1, 1, 1), col(nuance(l.couleur, 0.06)));
      for (let j = 1; j < 2; j++) {
        bx(S, F, uc, l.hB + j * l.fh - 0.05, -1.44, rw, 0.16, 0.12, clair);
      }
      bx(S, F, uc, l.hT - 0.3, -1.3, rw + 0.2, 0.3, 0.45, corn);
      // garde-corps de la terrasse
      bx(Mt, F, uc, l.hB + 1.65, -0.35, W - 0.6, 0.05, 0.05, METAL);
      acro(uc - rw / 2, uc + rw / 2, -1.5 - rp, -1.5, l.hT, true);
      hToit = l.hT;
      tu0 = uc - rw / 2;
      tu1 = uc + rw / 2;
      tz0 = -1.5 - rp;
      tz1 = -1.5;
    }
    // chaînes d'angle
    if (l.chaine) {
      const q = l.style === 0 ? "#efe7d8" : nuance(l.couleur, 0.42);
      let j = 0;
      for (let y = H_RDC + 0.15; y < l.hB - 1.0; y += 0.64) {
        const w = j % 2 === 0 ? 0.9 : 0.55;
        bx(S, F, l.u0 + w / 2 + 0.02, y + 0.26, 0.035, w, 0.52, 0.07, q);
        bx(S, F, l.u1 - w / 2 - 0.02, y + 0.26, 0.035, w, 0.52, 0.07, q);
        j++;
      }
    }
    // gouttière
    const ug = hasard(g0 + 1) < 0.5 ? l.u1 - 0.3 : l.u0 + 0.3;
    bx(S, F, ug, (l.hB - 0.9) / 2 + 0.3, 0.13, 0.14, l.hB - 0.9, 0.14, "#5d6370", undefined, CYL);
    for (let y = H_RDC; y < l.hB - 1; y += l.fh) {
      bx(S, F, ug, y + 0.4, 0.12, 0.22, 0.07, 0.22, "#4a4f5a");
    }
    bx(S, F, ug, l.hB - 0.85, 0.16, 0.34, 0.3, 0.3, "#5d6370");

    // ── boutiques du rez-de-chaussée ──
    const nb = Math.max(1, Math.round(W / 5.4));
    const uw = W / nb;
    for (let s = 0; s < nb; s++) {
      const ua = l.u0 + s * uw;
      const ub = ua + uw;
      const um = (ua + ub) / 2;
      const ie = (ens * 7 + 3 + l.id) % ENSEIGNES.length;
      ens++;
      const [nom, fond] = ENSEIGNES[ie];
      const peint = nuance(fond, -0.1);
      const gs = g0 + s * 3.1;
      // pilastres et bandeau d'enseigne
      bx(S, F, ua + 0.17, 1.7, 0.13, 0.34, 3.4, 0.22, peint);
      bx(S, F, ub - 0.17, 1.7, 0.13, 0.34, 3.4, 0.22, peint);
      bx(S, F, um, 3.63, 0.17, uw - 0.06, 0.8, 0.22, peint);
      bx(S, F, um, 3.24, 0.2, uw - 0.06, 0.06, 0.26, nuance(fond, 0.35));
      const pw = Math.min(uw - 0.7, 4.9);
      lumiere(E, () => E.ajoute(PLAN, loc(F, um, 3.63, 0.285, pw, Math.min(0.64, pw / 6), 1), col("#ffffff"), [0.002, 1 - (ie + 1) / ENSEIGNES.length + 0.002, 0.998, 1 - ie / ENSEIGNES.length - 0.002]), "#ffffff", 1.25, "#5a6080", point(F, um, 3.6, 0.3), gs, true, 0.32);
      // vitrine (éclairée) et sa menuiserie
      const porteU = ub - 0.34 - 0.65;
      const va = ua + 0.34;
      const vb = ub - 0.34 - 1.35;
      const vw = vb - va;
      const vm = (va + vb) / 2;
      const chaud = nom === "PHARMACIE" || nom === "LAVERIE" || nom === "OPTICIEN" ? "#e6f2ff" : "#fff0d6";
      lumiere(Vi, () => Vi.ajoute(PLAN, loc(F, vm, 1.85, 0.08, vw, 2.5, 1), col("#ffffff"), [(nVit % 2) * 0.5 + 0.004, 0.004, (nVit % 2) * 0.5 + 0.496, 0.996]), chaud, 1.1, "#141a2c", point(F, vm, 1.85, 0.1), gs + 0.5, hasard(gs * 2.2) < 0.85, 1);
      nVit++;
      bx(S, F, vm, 0.33, 0.1, vw, 0.56, 0.16, nuance(fond, -0.3));
      bx(S, F, vm, 3.13, 0.11, vw, 0.1, 0.12, peint);
      bx(S, F, vm, 2.55, 0.1, vw, 0.07, 0.08, peint);
      const nm = vw > 3 ? 2 : 1;
      for (let k = 1; k <= nm; k++) {
        bx(S, F, va + (k * vw) / (nm + 1), 1.85, 0.1, 0.08, 2.5, 0.08, peint);
      }
      bx(S, F, vb + 0.06, 1.7, 0.12, 0.14, 3.0, 0.14, peint);
      // porte vitrée et imposte
      bx(S, F, porteU, 1.3, 0.1, 1.08, 2.5, 0.08, nuance(fond, -0.35));
      lumiere(
        Lu,
        () => {
          Lu.ajoute(PLAN, loc(F, porteU, 1.72, 0.145, 0.62, 1.3, 1), col("#ffffff"));
          Lu.ajoute(PLAN, loc(F, porteU, 2.86, 0.08, 1.05, 0.42, 1), col("#ffffff"));
        },
        "#ffe2b0",
        0.95,
        "#161c2e",
        point(F, porteU, 2, 0.1),
        gs + 0.8,
      );
      bx(S, F, porteU, 2.6, 0.11, 1.25, 0.1, 0.1, peint);
      bx(S, F, porteU, 0.06, 0.2, 1.35, 0.12, 0.4, "#8a8c94");
      // appliques
      lumiere(
        Lu,
        () => {
          [ua + 0.17, ub - 0.17].forEach((x) => {
            bx(Lu, F, x, 3.0, 0.42, 0.16, 0.24, 0.16, "#ffffff");
          });
        },
        "#ffd890",
        1.7,
        "#2a2c34",
        point(F, um, 3, 0.4),
        gs + 1.1,
      );
      [ua + 0.17, ub - 0.17].forEach((x) => bx(Mt, F, x, 3.0, 0.3, 0.05, 0.05, 0.2, FER));
      // store rayé
      if (hasard(gs * 1.3 + 0.4) < 0.62) {
        const a0 = ua + 0.22;
        const aw = uw - 0.44;
        const m = Math.max(4, Math.round(aw / 0.38));
        const sw = aw / m;
        const al = 1.35;
        const an = 0.42;
        for (let k = 0; k < m; k++) {
          const cs = k % 2 === 0 ? fond : "#f2ede4";
          const x = a0 + (k + 0.5) * sw;
          bx(S, F, x, 3.18 - (al / 2) * Math.sin(an), 0.24 + (al / 2) * Math.cos(an), sw, 0.05, al, cs, [an, 0, 0]);
          bx(S, F, x, 3.18 - al * Math.sin(an) - 0.13, 0.24 + al * Math.cos(an), sw, 0.26, 0.04, cs);
        }
        [a0, a0 + aw].forEach((x) => bx(Mt, F, x, 3.18 - (al / 2) * Math.sin(an) - 0.05, 0.24 + (al / 2) * Math.cos(an), 0.04, 0.04, al, METAL, [an, 0, 0]));
      }
      // croix de pharmacie (perpendiculaire à la façade)
      if (nom === "PHARMACIE") {
        lumiere(
          Lu,
          () => {
            bx(Lu, F, ua + 0.35, H_RDC + 0.9, 0.75, 0.1, 0.8, 0.26, "#ffffff");
            bx(Lu, F, ua + 0.35, H_RDC + 0.9, 0.75, 0.1, 0.26, 0.8, "#ffffff");
          },
          "#30ff80",
          1.3,
          "#103a20",
          point(F, ua + 0.35, H_RDC + 0.9, 0.75),
          gs + 1.7,
        );
        bx(Mt, F, ua + 0.35, H_RDC + 0.9, 0.18, 0.06, 0.06, 0.36, FER);
      }
    }

    // ── enseigne verticale (néon) ──
    if (l.enseigneV >= 0) {
      const ue = l.u0 + 0.55;
      const yv = H_RDC + 2.3;
      bx(S, F, ue, yv, 0.72, 0.14, 3.25, 0.9, "#1a1a22");
      const r: readonly [number, number, number, number] = [l.enseigneV * 0.25 + 0.003, 0.003, l.enseigneV * 0.25 + 0.247, 0.997];
      lumiere(
        Bl,
        () => {
          Bl.ajoute(PLAN, loc(F, ue + 0.075, yv, 0.72, 0.8, 3.1, 1, [0, PI / 2, 0]), col("#ffffff"), r);
          Bl.ajoute(PLAN, loc(F, ue - 0.075, yv, 0.72, 0.8, 3.1, 1, [0, -PI / 2, 0]), col("#ffffff"), r);
        },
        "#ffffff",
        1.3,
        "#50506a",
        point(F, ue, yv, 0.7),
        g0 + 9,
        true,
        0.35,
      );
      [yv - 1.2, yv + 1.2].forEach((y) => bx(Mt, F, ue, y, 0.14, 0.06, 0.06, 0.3, FER));
    }

    // ── escalier de secours en zigzag ──
    if (l.escalier >= 0) {
      const cm = colonnes(l.u0, l.u1, pasLot(l));
      const ue = cm[Math.min(l.escalier, cm.length - 1)];
      const lw = 3.4;
      const pd = 1.15;
      for (let k = 0; k < l.nMain; k++) {
        const y = H_RDC + k * l.fh;
        bx(Mt, F, ue, y + 0.02, pd / 2, lw, 0.08, pd, METAL);
        bx(Mt, F, ue, y + 1.0, pd, lw, 0.05, 0.05, METAL);
        bx(Mt, F, ue, y + 0.5, pd, lw, 0.04, 0.04, METAL);
        [-1, 1].forEach((s) => {
          bx(Mt, F, ue + (s * lw) / 2, y + 1.0, pd / 2, 0.05, 0.05, pd, METAL);
          bx(Mt, F, ue + (s * lw) / 2, y + 0.5, pd / 2, 0.04, 0.04, pd, METAL);
        });
        for (let b = 0; b <= 8; b++) {
          bx(Mt, F, ue - lw / 2 + (b * lw) / 8, y + 0.52, pd, 0.04, 1.0, 0.04, METAL);
        }
        // consoles sous la plateforme
        [-1, 1].forEach((s) => bx(Mt, F, ue + s * 1.4, y - 0.25, pd / 2, 0.06, 0.06, pd * 1.1, METAL, [-0.45, 0, 0]));
        // volée de marches vers la plateforme du dessus
        if (k < l.nMain - 1) {
          const dir = k % 2 === 0 ? 1 : -1;
          const du = 2.5;
          const dy = l.fh;
          const ang = Math.atan2(dy, du) * dir;
          const lg = Math.hypot(du, dy);
          [0.28, 0.86].forEach((dd) => bx(Mt, F, ue, y + dy / 2 + 0.05, dd, lg, 0.12, 0.04, METAL, [0, 0, ang]));
          for (let m = 1; m < 10; m++) {
            bx(Mt, F, ue - (dir * du) / 2 + (dir * du * m) / 10, y + 0.05 + (dy * m) / 10, 0.57, 0.24, 0.04, 0.56, METAL);
          }
        }
      }
      // échelle repliée sous la première plateforme
      const ux = ue + 1.25;
      [-0.2, 0.2].forEach((s) => bx(Mt, F, ux + s, H_RDC - 0.6, pd - 0.15, 0.05, 1.3, 0.05, METAL));
      for (let m = 0; m < 4; m++) {
        bx(Mt, F, ux, H_RDC - 1.1 + m * 0.3, pd - 0.15, 0.4, 0.035, 0.035, METAL);
      }
      // échelle vers le toit
      [-0.2, 0.2].forEach((s) => bx(Mt, F, ue - 1.2 + s, l.hB - 0.4, 0.5, 0.05, 2.6, 0.05, METAL));
    }

    // ── balcons filants ──
    for (let k = 0; k < l.nMain; k++) {
      if (balconEtage(l, k) !== 1) {
        continue;
      }
      const y = H_RDC + k * l.fh;
      const bw = W - 0.6;
      bx(S, F, uc, y + 0.08, 0.4, bw, 0.16, 0.8, "#ece4d4");
      colonnes(l.u0, l.u1, pasLot(l)).forEach((u) => {
        [-1, 1].forEach((s) => bx(S, F, u + s * 0.9, y - 0.12, 0.25, 0.16, 0.3, 0.45, "#e2d8c6"));
      });
      bx(Mt, F, uc, y + 1.1, 0.76, bw, 0.06, 0.06, FER);
      bx(Mt, F, uc, y + 0.26, 0.76, bw, 0.05, 0.05, FER);
      [-1, 1].forEach((s) => bx(Mt, F, uc + (s * bw) / 2, y + 1.1, 0.4, 0.05, 0.06, 0.8, FER));
      const nbb = Math.round(bw / 0.17);
      for (let b = 0; b <= nbb; b++) {
        const e = b % 4 === 0;
        bx(Mt, F, uc - bw / 2 + (b * bw) / nbb, y + 0.68, 0.76, e ? 0.06 : 0.03, 0.82, e ? 0.06 : 0.03, FER);
      }
    }

    // ── toit : cheminées, clims, château d'eau, antennes, édicule ──
    const ncu = Math.max(1, Math.floor((tu1 - tu0 - 1) / 3));
    let reservoir = false;
    let edicule = false;
    for (let cu = 0; cu < ncu; cu++) {
      for (let cz = 0; cz < 2; cz++) {
        const u = tu0 + 0.5 + ((cu + 0.5) * (tu1 - tu0 - 1)) / ncu + (hasard(g0 + cu * 3 + cz) - 0.5) * 0.6;
        const z = tz0 + ((cz + 0.5) * (tz1 - tz0)) / 2 + (hasard(g0 + cu * 5 + cz * 2) - 0.5) * 0.8;
        const r = hasard(g0 * 1.3 + cu * 7.1 + cz * 3.3);
        const h = hToit;
        if (r < 0.3) {
          const brique = hasard(g0 + cu) < 0.5 ? "#9a5a48" : "#b8aea0";
          bx(S, F, u, h + 0.7, z, 0.7, 1.4, 1.0, brique);
          bx(S, F, u, h + 1.45, z, 0.86, 0.12, 1.16, "#d8d2c8");
          [-0.22, 0.22].forEach((dz) => bx(S, F, u, h + 1.7, z + dz, 0.2, 0.4, 0.2, "#b86a48", undefined, CYL));
        } else if (r < 0.48) {
          bx(S, F, u, h + 0.45, z, 1.4, 0.9, 1.0, "#b8bcc4");
          bx(S, F, u, h + 0.92, z, 0.8, 0.05, 0.8, "#3a3d44", undefined, CYL);
          bx(S, F, u + 0.72, h + 0.45, z, 0.04, 0.7, 0.8, "#8a8e96");
        } else if (r < 0.62 && !reservoir && l.capToit > 5 && tu1 - tu0 > 4) {
          reservoir = true;
          [-1, 1].forEach((a) => [-1, 1].forEach((b) => bx(S, F, u + a * 0.8, h + 0.9, z + b * 0.8, 0.14, 1.8, 0.14, "#4a3a30")));
          bx(S, F, u, h + 1.86, z, 2.1, 0.12, 2.1, "#5a4636");
          bx(S, F, u, h + 3.1, z, 2.1, 2.4, 2.1, "#8b5a36", undefined, CYL);
          [2.3, 3.1, 3.9].forEach((y) => bx(S, F, u, h + y, z, 2.16, 0.07, 2.16, "#3a2e26", undefined, CYL));
          bx(S, F, u, h + 4.7, z, 2.3, 0.85, 2.3, "#4a3a30", undefined, CONE);
        } else if (r < 0.74) {
          const ha = Math.min(l.capToit, 2.8);
          bx(Mt, F, u, h + ha / 2, z, 0.06, ha, 0.06, METAL);
          [0.6, 0.85, 1.1].forEach((t, k) => bx(Mt, F, u, h + ha * t, z, 1.3 - k * 0.3, 0.04, 0.04, METAL));
          if (l.hT > 34) {
            lumiere(Lu, () => bx(Lu, F, u, h + ha + 0.12, z, 0.22, 0.22, 0.22, "#ffffff"), "#ff3030", 1.6, "#3a1212", point(F, u, h + ha, z), g0 + cu * 11 + cz);
          }
        } else if (r < 0.84 && !edicule && tu1 - tu0 > 4.5) {
          edicule = true;
          bx(S, F, u, h + 1.2, z, 2.2, 2.4, 2.0, nuance(l.couleur, -0.12));
          bx(S, F, u, h + 2.45, z, 2.4, 0.12, 2.2, "#d8d2c8");
          bx(S, F, u, h + 1.0, z + 1.01, 0.8, 1.8, 0.04, "#5a4a3a");
        }
      }
    }
  });

  const lumineux = (P: Paquet, tex: Donnees["lumineux"][number]["tex"]) => ({ geo: P.geometrie(), items: P.items, tex });
  CACHE = {
    statique: S.geometrie(),
    metal: Mt.geometrie(),
    lumineux: [lumineux(V, "vitres"), lumineux(Vi, "vitrines"), lumineux(E, "enseignes"), lumineux(Bl, "verticales"), lumineux(Lu, null)],
  };
  return CACHE;
};

// ───────────── Le composant ─────────────
export const ImmeublesPlace: React.FC<{ readonly extinction?: number; readonly mouille?: number }> = ({ extinction = 0, mouille = 0 }) => {
  const d = useMemo(() => {
    const base = construire();
    const tex = { vitres: texVitres(), vitrines: texVitrines(), enseignes: texEnseignes(), verticales: texVerticales() };
    const statique = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 });
    // légère lueur de la ville sur les façades (comme l'original : la nuit reste pastel et lisible)
    const lueur = { value: 0.12 };
    statique.onBeforeCompile = (sh) => {
      sh.uniforms.uLueur = lueur;
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uLueur;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLueur;");
    };
    statique.customProgramCacheKey = () => "immeubles-lueur";
    const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.35 });
    // chaque instance a ses propres couleurs de lumières (copie des géométries lumineuses)
    const lum = base.lumineux.map((x) => ({
      geo: x.geo.clone(),
      items: x.items,
      mat: new THREE.MeshBasicMaterial({ vertexColors: true, map: x.tex ? tex[x.tex] : null, toneMapped: false }),
    }));
    return { base, statique, metal, lum, lueur };
  }, []);
  useLayoutEffect(() => {
    d.lum.forEach(({ geo, items }) => {
      const a = geo.getAttribute("color") as THREE.BufferAttribute;
      const arr = a.array as Float32Array;
      items.forEach((it) => {
        const c = it.allume0 && allumee(it.p, extinction, it.graine) ? it.on : it.off;
        for (let k = it.debut; k < it.debut + it.nb; k++) {
          arr[k * 3] = c.r;
          arr[k * 3 + 1] = c.g;
          arr[k * 3 + 2] = c.b;
        }
      });
      a.needsUpdate = true;
    });
    d.lueur.value = 0.12 * (1 - 0.45 * extinction);
  }, [d, extinction]);
  useLayoutEffect(() => {
    d.statique.roughness = 0.88 - 0.5 * mouille;
    d.statique.color.setScalar(1 - 0.22 * mouille);
    d.metal.roughness = 0.5 - 0.25 * mouille;
  }, [d, mouille]);
  return (
    <group>
      <mesh geometry={d.base.statique} material={d.statique} receiveShadow />
      <mesh geometry={d.base.metal} material={d.metal} />
      {d.lum.map((x, k) => (
        <mesh key={k} geometry={x.geo} material={x.mat} />
      ))}
    </group>
  );
};
