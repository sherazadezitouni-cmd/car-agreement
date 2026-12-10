import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toile } from "../dessins";
import { panneau } from "../Lieux";
import { BROUILLARD } from "./Nuit";
import { AVENUES, AVENUE_L, COULEURS_FACADES, COULEURS_FENETRES, PI, angleNorm, hasard, seuilExtinction } from "./plan";

// La ville lointaine et le ciel (module « Horizon »).
//  - 4 couronnes de tours de r 45 à r 142 (25 → 90 m), plus une ligne d'horizon en silhouettes vers r 175 ;
//    les couloirs des avenues restent vides jusqu'à r 86, et chaque avenue se termine par une grande tour.
//  - tours en blocs biseautés : retraits empilés, corniches, bandeaux, toits (château d'eau, édicules, clim),
//    antennes et flèches à feu rouge, tours de verre à bandeaux lumineux, couronnes éclairées, enseignes de toit.
//  - toutes les lumières (fenêtres, bandeaux, couronnes, enseignes, feux, lampadaires d'avenue) s'éteignent
//    avec allumee() (seuil précalculé) : le lointain s'éteint en premier.
//  - le ciel : dôme en dégradé (zénith bleu nuit → horizon bleu-violet), lueur de ville chaude qui baisse
//    avec l'extinction, lune avec halo, étoiles, nuages doux éclairés en bleu. ciel < 0.5 : flash-back sans lune ni étoiles.
// Performance : tout est fusionné ou instancié (une vingtaine de draw calls), couleurs recalculées seulement
// quand extinction change. Aucune lampe : les lumières sont des matériaux lumineux (bloom au-dessus de 1).

// ───────────── Outils ─────────────
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const col = (s: string) => new THREE.Color(s);
const BRUME = col(BROUILLARD[0]);
// Part de brouillard vue depuis la place (les caméras sont près du centre).
const brume = (d: number) => clamp((d - BROUILLARD[1]) / (BROUILLARD[2] - BROUILLARD[1]), 0, 1);
// Couleur lumineuse « cuite » : la lumière perce le brouillard (k petit), le sombre s'y fond (k grand).
const cuit = (c: THREE.Color, d: number, k: number, mult = 1) => c.clone().multiplyScalar(mult).lerp(BRUME, brume(d) * k);

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const P = new THREE.Vector3();
const S = new THREE.Vector3();
const AXE_Y = new THREE.Vector3(0, 1, 0);
const matrice = (x: number, y: number, z: number, ry: number, sx = 1, sy = 1, sz = 1) => M.compose(P.set(x, y, z), Q.setFromAxisAngle(AXE_Y, ry), S.set(sx, sy, sz));

// Géométrie fusionnée à couleurs de sommets.
class Assembleur {
  readonly morceaux: THREE.BufferGeometry[] = [];
  ajoute(g: THREE.BufferGeometry, c: THREE.Color, m: THREE.Matrix4) {
    const h = g.index ? g.toNonIndexed() : g.clone();
    h.applyMatrix4(m);
    const n = h.attributes.position.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = c.r;
      a[i * 3 + 1] = c.g;
      a[i * 3 + 2] = c.b;
    }
    h.setAttribute("color", new THREE.BufferAttribute(a, 3));
    this.morceaux.push(h);
  }
  fusion() {
    const g = this.morceaux.length ? mergeGeometries(this.morceaux, false) : new THREE.BufferGeometry();
    this.morceaux.forEach((x) => x.dispose());
    g.computeBoundingSphere();
    return g;
  }
}

// Lot de lumières instanciées qui s'éteignent (couleur allumée, couleur éteinte, seuil d'extinction).
class Lot {
  readonly mats: number[] = [];
  readonly on: number[] = [];
  readonly off: number[] = [];
  readonly seuil: number[] = [];
  ajoute(m: THREE.Matrix4, on: THREE.Color, off: THREE.Color, seuil: number) {
    this.mats.push(...m.elements);
    this.on.push(on.r, on.g, on.b);
    this.off.push(off.r, off.g, off.b);
    this.seuil.push(seuil);
  }
}
// Lot d'objets instanciés fixes (appuis de fenêtres, balcons).
class LotFixe {
  readonly mats: number[] = [];
  readonly cols: number[] = [];
  ajoute(m: THREE.Matrix4, c: THREE.Color) {
    this.mats.push(...m.elements);
    this.cols.push(c.r, c.g, c.b);
  }
}

// Géométries de base (partagées).
const rboites = new Map<string, THREE.BufferGeometry>();
const rboite = (l: number, h: number, p: number, r = 0.35) => {
  const k = `${l.toFixed(2)}|${h.toFixed(2)}|${p.toFixed(2)}|${r}`;
  let g = rboites.get(k);
  if (!g) {
    const rr = Math.max(0.01, Math.min(r, l / 2 - 0.01, h / 2 - 0.01, p / 2 - 0.01));
    g = new RoundedBoxGeometry(l, h, p, 2, rr);
    rboites.set(k, g);
  }
  return g;
};
const BOITE = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
const CONE = new THREE.CylinderGeometry(0.04, 1, 1, 8);
const QUAD = new THREE.PlaneGeometry(1, 1);
const BOULE = new THREE.SphereGeometry(1, 10, 8);

// ───────────── Le plan des tours ─────────────
type Genre = "simple" | "retrait" | "verre" | "couronne";
type Tour = {
  readonly X: number;
  readonly Z: number;
  readonly ry: number;
  readonly l: number;
  readonly p: number;
  readonly H: number;
  readonly genre: Genre;
  readonly g: number;
  readonly anneau: number;
  readonly repere?: boolean;
};

// Vrai si le point (x, z) est dans le couloir d'une avenue (avant r = jusqua).
const dansCouloir = (x: number, z: number, jusqua: number) =>
  AVENUES.some((v) => {
    const le = x * Math.sin(v) + z * Math.cos(v);
    const tr = Math.abs(x * Math.cos(v) - z * Math.sin(v));
    return le > 0 && le < jusqua && tr < AVENUE_L / 2 + 1.2;
  });

const empiete = (X: number, Z: number, ry: number, l: number, p: number) => {
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const lx = (i / 4 - 0.5) * l;
      const lz = (j / 4 - 0.5) * p;
      const x = X + Math.cos(ry) * lx + Math.sin(ry) * lz;
      const z = Z - Math.sin(ry) * lx + Math.cos(ry) * lz;
      if (dansCouloir(x, z, 88)) {
        return true;
      }
    }
  }
  return false;
};

// azimut de la lune (angle depuis +z vers +x, comme le plan)
const AZ_LUNE = Math.atan2(-95, -230);

const ANNEAUX = [
  { r0: 45, r1: 62, l: [9, 14], p: [8, 12], h: [24, 38], gap: [1.5, 4.5] },
  { r0: 64, r1: 84, l: [11, 16], p: [10, 14], h: [32, 54], gap: [2, 5] },
  { r0: 86, r1: 110, l: [12, 19], p: [11, 16], h: [42, 70], gap: [2.5, 6] },
  { r0: 112, r1: 142, l: [14, 22], p: [12, 18], h: [52, 90], gap: [3, 7] },
] as const;

const planTours = (): Tour[] => {
  const tours: Tour[] = [];
  let g = 1;
  ANNEAUX.forEach((an, k) => {
    let a = hasard(k * 7.3) * 0.2;
    let lPrec = 0;
    const fin = a + 2 * PI;
    while (true) {
      g++;
      const l = an.l[0] + hasard(g * 1.7) * (an.l[1] - an.l[0]);
      const p = an.p[0] + hasard(g * 2.3) * (an.p[1] - an.p[0]);
      const gap = an.gap[0] + hasard(g * 3.1) * (an.gap[1] - an.gap[0]);
      a += (lPrec / 2 + gap + l / 2) / an.r0;
      lPrec = l;
      if (a + l / 2 / an.r0 > fin) {
        break;
      }
      const R = an.r0 + p / 2 + hasard(g * 4.7) * (an.r1 - an.r0 - p);
      const X = Math.sin(a) * R;
      const Z = Math.cos(a) * R;
      const ry = a + PI;
      if (empiete(X, Z, ry, l + 0.6, p + 0.6)) {
        continue;
      }
      const t = hasard(g * 5.9);
      let H = an.h[0] + Math.pow(hasard(g * 6.1), 1.3) * (an.h[1] - an.h[0]);
      if (hasard(g * 8.3) > 0.9) {
        H *= 1.25; // quelques flèches qui dépassent
      }
      // la lune (azimut fixe) doit rester visible depuis la place : la ligne des toits s'abaisse dans son secteur
      const ecartLune = Math.abs(angleNorm(a - AZ_LUNE));
      if (ecartLune < 0.3) {
        const plafond = (R + 12) * Math.tan((20 * PI) / 180);
        H = Math.min(H, plafond + (ecartLune / 0.3) * Math.max(0, H - plafond));
      }
      const genre: Genre = t < 0.3 ? "simple" : t < 0.62 ? "retrait" : t < 0.84 ? "verre" : "couronne";
      tours.push({ X, Z, ry, l, p, H: Math.min(H, 96), genre: k === 0 && genre === "verre" ? "simple" : genre, g, anneau: k });
    }
  });
  // Les grandes tours au bout des avenues.
  const reperes: { genre: Genre; H: number; l: number; p: number }[] = [
    { genre: "verre", H: 88, l: 17, p: 15 }, // sud
    { genre: "couronne", H: 92, l: 16, p: 16 }, // est
    { genre: "couronne", H: 96, l: 18, p: 17 }, // nord (derrière le Géant)
    { genre: "retrait", H: 86, l: 19, p: 16 }, // ouest
  ];
  AVENUES.forEach((v, i) => {
    const R = 98;
    const d = reperes[i];
    tours.push({ X: Math.sin(v) * R, Z: Math.cos(v) * R, ry: v + PI, l: d.l, p: d.p, H: d.H, genre: d.genre, g: 900 + i * 17, anneau: 2, repere: true });
  });
  return tours;
};

// ───────────── Construction ─────────────
type Donnees = {
  readonly opaque: THREE.BufferGeometry;
  readonly verre: THREE.BufferGeometry;
  readonly fenetres: Lot;
  readonly bandes: Lot;
  readonly feux: Lot;
  readonly appuis: LotFixe;
  readonly balcons: LotFixe;
  readonly enseignes: { readonly texte: string; readonly fond: string; readonly x: number; readonly y: number; readonly z: number; readonly ry: number; readonly l: number; readonly h: number; readonly seuil: number }[];
};

const FEN_ETEINTE = col("#27304c");
const BANDE_ETEINTE = col("#24344f");
const ROUGE = new THREE.Color(1, 0.08, 0.06);
const ROUGE_ETEINT = col("#3a1518");
const GRIS_TOIT = col("#5d6274");
const GRIS_FONCE = col("#3b3f4e");
const METAL = col("#7c8294");
const COULEURS_VERRE = ["#3d6585", "#477a8c", "#4f5f92", "#3b6d78", "#5a64a0"];
const COULEURS_COURONNE = ["#ffd27a", "#9fe6ff", "#ffb0d8", "#fff1cc", "#c8b4ff"];
const TEXTES_ENSEIGNES: [string, string][] = [
  ["HÔTEL", "#d23a5a"],
  ["CINÉMA", "#2a6fd6"],
  ["THÉÂTRE", "#b8326e"],
  ["GRAND HÔTEL", "#1f8a7a"],
  ["BOWLING", "#8a3ad2"],
  ["RADIO", "#d2692a"],
  ["PHARMACIE", "#1f9a4a"],
  ["CASINO", "#c4282e"],
];

const construire = (): Donnees => {
  const op = new Assembleur();
  const vr = new Assembleur();
  const fenetres = new Lot();
  const bandes = new Lot();
  const feux = new Lot();
  const appuis = new LotFixe();
  const balcons = new LotFixe();
  const enseignes: Donnees["enseignes"][number][] = [];
  let ig = 0; // compteur de graines

  const feu = (x: number, y: number, z: number, r: number, d: number) => {
    ig++;
    feux.ajoute(matrice(x, y, z, 0, r, r, r), cuit(ROUGE, d, 0.2, 3.2), cuit(ROUGE_ETEINT, d, 0.8), seuilExtinction([x, y, z], 700 + ig));
  };

  const tours = planTours();
  let nEnseignes = 0;
  tours.forEach((t) => {
    const { X, Z, ry, g } = t;
    const d = Math.hypot(X, Z);
    const cs = Math.cos(ry);
    const sn = Math.sin(ry);
    const wx = (lx: number, lz: number) => X + cs * lx + sn * lz;
    const wz = (lx: number, lz: number) => Z - sn * lx + cs * lz;
    // couleur de façade (un peu plus grise au loin)
    const base = col(COULEURS_FACADES[Math.floor(hasard(g * 9.1) * COULEURS_FACADES.length)]).lerp(col("#8c93b4"), 0.12 * t.anneau);
    const clair = base.clone().lerp(col("#ffffff"), 0.35);
    const fonce = base.clone().multiplyScalar(0.72);
    const verreC = col(COULEURS_VERRE[Math.floor(hasard(g * 9.7) * COULEURS_VERRE.length)]);
    const teinte = Math.floor(hasard(g * 10.3) * 4); // couleur dominante des fenêtres
    const taux = 0.34 + hasard(g * 10.9) * 0.24; // ~45 % allumées
    const fh = 3.1 + hasard(g * 11.3) * 0.5; // hauteur d'étage
    const colSp = 2.1 + hasard(g * 11.9) * 0.7; // espacement des fenêtres
    const avecBalcons = t.anneau <= 1 && t.genre === "simple" && hasard(g * 12.7) > 0.45;

    // Les volumes empilés.
    type Vol = { l: number; p: number; h: number; y0: number; cz: number };
    const vols: Vol[] = [];
    const H = t.H;
    if (t.genre === "simple") {
      vols.push({ l: t.l, p: t.p, h: H, y0: 0, cz: 0 });
    } else if (t.genre === "retrait") {
      const h1 = H * (0.52 + hasard(g * 13.1) * 0.1);
      const h2 = H * 0.28;
      vols.push({ l: t.l, p: t.p, h: h1, y0: 0, cz: 0 });
      vols.push({ l: t.l * 0.76, p: t.p * 0.74, h: h2, y0: h1, cz: -t.p * 0.08 });
      vols.push({ l: t.l * 0.5, p: t.p * 0.5, h: H - h1 - h2, y0: h1 + h2, cz: -t.p * 0.12 });
    } else if (t.genre === "verre") {
      const h1 = hasard(g * 13.7) > 0.5 ? H : H * 0.72;
      vols.push({ l: t.l, p: t.p, h: h1, y0: 0, cz: 0 });
      if (h1 < H) {
        vols.push({ l: t.l * 0.7, p: t.p * 0.7, h: H - h1, y0: h1, cz: 0 });
      }
    } else {
      const h1 = H * 0.66;
      const h2 = H * 0.16;
      vols.push({ l: t.l, p: t.p, h: h1, y0: 0, cz: 0 });
      vols.push({ l: t.l * 0.72, p: t.p * 0.72, h: h2, y0: h1, cz: 0 });
    }

    const verre = t.genre === "verre";
    vols.forEach((v, iv) => {
      const yc = v.y0 + v.h / 2;
      const m = matrice(wx(0, v.cz), yc - (iv === 0 ? 0.2 : 0), wz(0, v.cz), ry);
      (verre ? vr : op).ajoute(rboite(v.l, v.h + (iv === 0 ? 0.4 : 0), v.p, verre ? 0.25 : 0.45), verre ? verreC : base, m);
      // corniche (ou dalle de toit pour le verre)
      op.ajoute(rboite(v.l + 0.7, 0.75, v.p + 0.7, 0.2), verre ? METAL : clair, matrice(wx(0, v.cz), v.y0 + v.h + 0.2, wz(0, v.cz), ry));

      // Les trois faces visibles depuis la place : avant, droite, gauche.
      const faces = [
        { ox: 0, oz: v.p / 2, nx: 0, nz: 1, tx: 1, tz: 0, W: v.l, rot: 0 },
        { ox: v.l / 2, oz: 0, nx: 1, nz: 0, tx: 0, tz: -1, W: v.p, rot: PI / 2 },
        { ox: -v.l / 2, oz: 0, nx: -1, nz: 0, tx: 0, tz: 1, W: v.p, rot: -PI / 2 },
      ];
      faces.forEach((f, iF) => {
        const pt = (u: number, out: number) => [wx(f.ox + f.tx * u + f.nx * out, v.cz + f.oz + f.tz * u + f.nz * out), wz(f.ox + f.tx * u + f.nx * out, v.cz + f.oz + f.tz * u + f.nz * out)] as const;
        const rot = ry + f.rot;
        const y1 = v.y0 + (iv === 0 ? 1.4 : 0.9);
        const y2 = v.y0 + v.h - 1.0;
        const nRang = Math.max(1, Math.floor((y2 - y1) / fh));
        if (verre) {
          // bandeaux lumineux horizontaux, par étage et par tronçon
          const nSeg = f.W > 12 ? 3 : 2;
          const segW = (f.W - 0.8) / nSeg;
          for (let r = 0; r < nRang; r++) {
            const y = y1 + (r + 0.5) * fh;
            const etage = hasard(g * 31.7 + r * 3.3 + iF);
            for (let s = 0; s < nSeg; s++) {
              ig++;
              const u = -f.W / 2 + 0.4 + (s + 0.5) * segW;
              const [x, z] = pt(u, 0.07);
              const allume = hasard(ig * 1.31) < (etage > 0.8 ? 0.95 : etage < 0.2 ? 0.1 : 0.55);
              const c = allume ? col(hasard(ig * 2.1) > 0.45 ? "#bcd8ff" : hasard(ig * 2.7) > 0.4 ? "#ffe3a0" : "#d8c4ff") : BANDE_ETEINTE;
              bandes.ajoute(matrice(x, y, z, rot, segW - 0.15, fh * 0.46, 1), allume ? cuit(c, d, 0.32, 0.95) : cuit(c, d, 0.85), cuit(BANDE_ETEINTE, d, 0.85), allume ? seuilExtinction([x, y, z], ig) : -1);
            }
            // allège métallique entre deux étages
          }
          // meneaux verticaux (grille de la façade de verre)
          const nM = Math.floor(f.W / 1.7);
          for (let s = 1; s < nM; s++) {
            const u = -f.W / 2 + (s * f.W) / nM;
            const [x, z] = pt(u, 0.12);
            op.ajoute(BOITE, GRIS_FONCE, matrice(x, v.y0 + v.h / 2, z, rot, 0.14, v.h - 0.6, 0.18));
          }
          // lisses horizontales tous les deux étages
          for (let r = 0; r <= nRang; r += 2) {
            const [x, z] = pt(0, 0.12);
            op.ajoute(BOITE, METAL, matrice(x, y1 + r * fh, z, rot, f.W - 0.3, 0.16, 0.2));
          }
          return;
        }
        // façade pastel : bandeaux de corniche tous les 4 étages
        for (let r = 4; r < nRang; r += 4) {
          const [x, z] = pt(0, 0.1);
          op.ajoute(BOITE, clair, matrice(x, y1 + r * fh - 0.25, z, rot, f.W + 0.1, 0.28, 0.26));
        }
        // pilastres sur la face avant des tours à retraits
        const nCol = Math.max(1, Math.floor((f.W - 1.6) / colSp));
        const u0 = -((nCol - 1) * colSp) / 2;
        if (t.genre !== "simple" && iF === 0) {
          for (let c = 0; c <= nCol; c += 2) {
            const [x, z] = pt(u0 + (c - 0.5) * colSp, 0.1);
            op.ajoute(BOITE, fonce, matrice(x, v.y0 + v.h / 2, z, rot, 0.45, v.h - 0.4, 0.24));
          }
        }
        const ww = colSp * 0.52;
        const wh = fh * 0.56;
        for (let r = 0; r < nRang; r++) {
          const y = y1 + (r + 0.5) * fh;
          const etage = hasard(g * 37.1 + r * 5.7 + iv * 3.1);
          const k = etage > 0.86 ? 1.8 : etage < 0.14 ? 0.15 : 1;
          for (let c = 0; c < nCol; c++) {
            ig++;
            const u = u0 + c * colSp;
            const [x, z] = pt(u, 0.06);
            const allume = hasard(ig * 1.97) < taux * k;
            const ic = hasard(ig * 2.9) < 0.6 ? teinte : Math.floor(hasard(ig * 3.7) * COULEURS_FENETRES.length);
            const c0 = col(COULEURS_FENETRES[ic]);
            const fort = hasard(ig * 4.3) > 0.85 ? 1.55 : 1.15;
            fenetres.ajoute(
              matrice(x, y, z, rot, ww, wh, 1),
              allume ? cuit(c0, d, 0.3, fort) : cuit(FEN_ETEINTE, d, 0.8),
              cuit(FEN_ETEINTE, d, 0.8),
              allume ? seuilExtinction([x, y, z], ig) : -1,
            );
            if (avecBalcons && iF === 0 && r % 1 === 0 && c % 2 === 0 && iv === 0) {
              const [bx, bz] = pt(u + colSp / 2, 0.55);
              balcons.ajoute(matrice(bx, y - wh / 2 - 0.12, bz, rot, colSp * 1.7, 0.16, 1.1), clair);
              const [gx, gz] = pt(u + colSp / 2, 1.05);
              balcons.ajoute(matrice(gx, y - wh / 2 + 0.35, gz, rot, colSp * 1.7, 0.75, 0.08), col("#e8ecf4"));
            } else {
              const [ax, az] = pt(u, 0.12);
              appuis.ajoute(matrice(ax, y - wh / 2 - 0.08, az, rot, ww + 0.3, 0.14, 0.24), clair);
              if (t.anneau <= 2 && hasard(ig * 5.3) > 0.93) {
                // climatiseur accroché sous la fenêtre
                const [kx, kz] = pt(u + ww * 0.15, 0.3);
                balcons.ajoute(matrice(kx, y - wh / 2 - 0.5, kz, rot, 0.95, 0.62, 0.55), col("#c9ccd6"));
              }
            }
          }
        }
      });
    });

    // ── Le toit ──
    const top = vols[vols.length - 1];
    const yt = top.y0 + top.h + 0.55;
    const ld = (lx: number, lz: number) => [wx(lx, top.cz + lz), wz(lx, top.cz + lz)] as const;
    const hasardT = (n: number) => hasard(g * 41.3 + n);
    if (t.genre === "couronne") {
      // couronne à gradins éclairée + flèche
      const cc = col(COULEURS_COURONNE[Math.floor(hasardT(1) * COULEURS_COURONNE.length)]);
      const etages = [0.86, 0.66, 0.46];
      let y = yt;
      etages.forEach((f, i) => {
        const hh = 2.6 - i * 0.4;
        const [x, z] = ld(0, 0);
        op.ajoute(rboite(top.l * f, hh, top.p * f, 0.25), i % 2 ? clair : base, matrice(x, y + hh / 2, z, ry));
        // bandeau éclairé sur les trois faces visibles
        const faces = [
          { u: 0, w: top.l * f, n: (top.p * f) / 2, rot: 0, lat: false },
          { u: 0, w: top.p * f, n: (top.l * f) / 2, rot: PI / 2, lat: true },
          { u: 0, w: top.p * f, n: (top.l * f) / 2, rot: -PI / 2, lat: true },
        ];
        faces.forEach((fc, j) => {
          ig++;
          const lx = fc.lat ? (j === 1 ? fc.n + 0.06 : -fc.n - 0.06) : 0;
          const lz = fc.lat ? 0 : fc.n + 0.06;
          const [bx, bz] = ld(lx, lz);
          bandes.ajoute(matrice(bx, y + hh * 0.55, bz, ry + fc.rot, fc.w - 0.6, hh * 0.38, 1), cuit(cc, d, 0.2, 1.7), cuit(fonce.clone().multiplyScalar(0.35), d, 0.85), seuilExtinction([bx, y, bz], ig));
        });
        y += hh;
      });
      const hf = 10 + hasardT(2) * 8;
      const [x, z] = ld(0, 0);
      op.ajoute(CONE, METAL, matrice(x, y + hf / 2, z, ry, 1.1, hf, 1.1));
      op.ajoute(CYL, METAL, matrice(x, y + hf + 2, z, 0, 0.12, 4, 0.12));
      feu(x, y + hf + 4.1, z, 0.42, d);
    } else if (t.genre === "verre") {
      // couronne de verre éclairée ou grande antenne
      if (hasardT(3) > 0.45) {
        const cc = col(COULEURS_COURONNE[Math.floor(hasardT(4) * COULEURS_COURONNE.length)]);
        const hh = 3.2;
        const [x, z] = ld(0, 0);
        vr.ajoute(rboite(top.l * 0.92, hh, top.p * 0.92, 0.2), verreC, matrice(x, yt + hh / 2, z, ry));
        [0, 1, 2].forEach((j) => {
          ig++;
          const lat = j > 0;
          const n = lat ? (top.l * 0.92) / 2 + 0.06 : (top.p * 0.92) / 2 + 0.06;
          const [bx, bz] = ld(lat ? (j === 1 ? n : -n) : 0, lat ? 0 : n);
          bandes.ajoute(matrice(bx, yt + hh / 2, bz, ry + (lat ? (j === 1 ? PI / 2 : -PI / 2) : 0), (lat ? top.p : top.l) * 0.86, hh * 0.55, 1), cuit(cc, d, 0.2, 1.6), cuit(BANDE_ETEINTE, d, 0.85), seuilExtinction([bx, yt, bz], ig));
        });
      }
      const ha = 9 + hasardT(5) * 10;
      const [x, z] = ld(top.l * 0.2, -top.p * 0.15);
      op.ajoute(CYL, METAL, matrice(x, yt + ha / 2, z, 0, 0.22, ha, 0.22));
      op.ajoute(BOITE, METAL, matrice(x, yt + ha * 0.6, z, ry, 1.6, 0.12, 0.12));
      feu(x, yt + ha + 0.3, z, 0.45, d);
    } else {
      // toit plat : acrotère, édicule, château d'eau, climatiseurs, antennes
      const [ex, ez] = ld(-top.l * 0.22, -top.p * 0.18);
      op.ajoute(rboite(3.2, 3, 3.6, 0.15), fonce, matrice(ex, yt + 1.5, ez, ry));
      if (hasardT(6) > 0.4) {
        const [cx, cz] = ld(top.l * 0.22, -top.p * 0.1);
        for (const [a, b] of [
          [-0.9, -0.9],
          [0.9, -0.9],
          [-0.9, 0.9],
          [0.9, 0.9],
        ]) {
          const [px, pz] = [cx + Math.cos(ry) * a + Math.sin(ry) * b, cz - Math.sin(ry) * a + Math.cos(ry) * b];
          op.ajoute(BOITE, GRIS_FONCE, matrice(px, yt + 1, pz, ry, 0.18, 2, 0.18));
        }
        op.ajoute(CYL, col("#8a6a52"), matrice(cx, yt + 3.3, cz, 0, 1.4, 2.6, 1.4));
        op.ajoute(CONE, col("#6d5444"), matrice(cx, yt + 5.1, cz, 0, 1.5, 1, 1.5));
      }
      const nClim = 1 + Math.floor(hasardT(7) * 3);
      for (let i = 0; i < nClim; i++) {
        const [cx, cz] = ld((hasardT(8 + i) - 0.5) * top.l * 0.6, (hasardT(12 + i) - 0.2) * top.p * 0.5);
        op.ajoute(rboite(1.8, 1.1, 1.4, 0.12), GRIS_TOIT, matrice(cx, yt + 0.55, cz, ry));
      }
      if (hasardT(9) > 0.55 || t.H > 60) {
        const ha = 6 + hasardT(10) * 9;
        const [x, z] = ld(-top.l * 0.22, -top.p * 0.18);
        op.ajoute(CYL, METAL, matrice(x, yt + 3 + ha / 2, z, 0, 0.16, ha, 0.16));
        op.ajoute(BOITE, METAL, matrice(x, yt + 3 + ha * 0.55, z, ry, 1.4, 0.1, 0.1));
        op.ajoute(BOITE, METAL, matrice(x, yt + 3 + ha * 0.75, z, ry, 0.9, 0.1, 0.1));
        feu(x, yt + 3 + ha + 0.25, z, 0.36, d);
      }
      // enseigne de toit (anneaux proches seulement)
      if (t.anneau <= 1 && nEnseignes < TEXTES_ENSEIGNES.length && hasardT(11) > 0.62) {
        const [txt, fond] = TEXTES_ENSEIGNES[nEnseignes++];
        const lE = Math.min(top.l * 0.8, 3 + txt.length * 1.05);
        const hE = 2.6;
        const [sx, sz] = ld(0, top.p * 0.3);
        // pieds de l'enseigne
        for (const u of [-lE * 0.35, lE * 0.35]) {
          op.ajoute(BOITE, GRIS_FONCE, matrice(sx + Math.cos(ry) * u, yt + 0.9, sz - Math.sin(ry) * u, ry, 0.2, 1.8, 0.2));
        }
        op.ajoute(BOITE, GRIS_FONCE, matrice(sx, yt + 1.8 + hE / 2, sz - 0, ry, lE + 0.3, hE + 0.3, 0.2));
        const [fx, fz] = ld(0, top.p * 0.3 + 0.12);
        ig++;
        enseignes.push({ texte: txt, fond, x: fx, y: yt + 1.8 + hE / 2, z: fz, ry, l: lE, h: hE, seuil: seuilExtinction([fx, yt, fz], ig) });
      }
    }
  });

  // ── La ligne d'horizon (silhouettes noyées dans la brume) ──
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * 2 * PI + hasard(i * 3.3) * 0.05;
    const R = 168 + hasard(i * 4.1) * 18;
    const l = 12 + hasard(i * 5.3) * 16;
    const h = 22 + Math.pow(hasard(i * 6.7), 1.6) * 95;
    const X = Math.sin(a) * R;
    const Z = Math.cos(a) * R;
    op.ajoute(BOITE, col("#20264c"), matrice(X, h / 2, Z, a, l, h, 12));
    if (hasard(i * 7.1) > 0.55) {
      op.ajoute(BOITE, col("#20264c"), matrice(X, h + 4, Z, a, l * 0.5, 8, 7));
      op.ajoute(CYL, col("#20264c"), matrice(X, h + 14, Z, 0, 0.3, 12, 0.3));
      feu(X, h + 20.3, Z, 0.7, R);
    }
    // quelques fenêtres qui percent la brume
    for (let j = 0; j < 14; j++) {
      ig++;
      if (hasard(ig * 1.7) > 0.5) {
        continue;
      }
      const u = (hasard(ig * 2.3) - 0.5) * (l - 2);
      const y = 3 + hasard(ig * 3.1) * (h - 6);
      const x = X - Math.cos(a) * u * -1 - Math.sin(a) * 6.1;
      const z = Z + Math.sin(a) * u * -1 - Math.cos(a) * 6.1;
      fenetres.ajoute(matrice(x, y, z, a + PI, 1.4, 1.8, 1), cuit(col(COULEURS_FENETRES[ig % 8]), R, 0.45, 1.1), cuit(FEN_ETEINTE, R, 0.95), seuilExtinction([x, y, z], ig));
    }
  }

  // ── Les lampadaires des avenues, au-delà de la place (la vague d'extinction se lit le long des avenues) ──
  AVENUES.forEach((v, iv) => {
    const dx = Math.sin(v);
    const dz = Math.cos(v);
    for (let le = 48; le <= 140; le += 11) {
      for (const s of [-1, 1]) {
        const x = dx * le + dz * s * (AVENUE_L / 2 - 0.6);
        const z = dz * le - dx * s * (AVENUE_L / 2 - 0.6);
        const d = Math.hypot(x, z);
        const rot = v + (s > 0 ? PI / 2 : -PI / 2);
        op.ajoute(CYL, GRIS_FONCE, matrice(x, 2.8, z, 0, 0.12, 5.6, 0.12));
        const bx = x - dz * s * 0.7;
        const bz = z + dx * s * 0.7;
        op.ajoute(BOITE, GRIS_FONCE, matrice((x + bx) / 2, 5.55, (z + bz) / 2, rot, 1.4, 0.1, 0.1));
        ig++;
        feux.ajoute(matrice(bx, 5.4, bz, 0, 0.34, 0.34, 0.34), cuit(col("#ffd9a0"), d, 0.2, 2.4), cuit(col("#454a5a"), d, 0.8), seuilExtinction([bx, 5.4, bz], 400 + iv * 50 + ig));
      }
    }
  });

  return { opaque: op.fusion(), verre: vr.fusion(), fenetres, bandes, feux, appuis, balcons, enseignes };
};

let DONNEES: Donnees | null = null;
const donnees = () => {
  if (!DONNEES) {
    DONNEES = construire();
  }
  return DONNEES;
};

// ───────────── Textures ─────────────
const texFenetre = () =>
  toile("horizon-fenetre", 48, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "rgb(255,255,255)");
    g.addColorStop(1, "rgb(205,205,205)");
    c.fillStyle = g;
    c.fillRect(0, 0, 48, 64);
    c.fillStyle = "rgb(95,95,105)";
    c.fillRect(0, 0, 48, 4);
    c.fillRect(0, 60, 48, 4);
    c.fillRect(0, 0, 4, 64);
    c.fillRect(44, 0, 4, 64);
    c.fillRect(22, 0, 4, 64);
    c.fillRect(0, 22, 48, 3);
    // rideau sur un côté
    c.fillStyle = "rgba(120,110,100,0.35)";
    c.fillRect(30, 4, 14, 56);
  });

const ROND = () =>
  toile("horizon-rond", 32, 32, (c) => {
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.8)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
  });

const texLune = () =>
  toile("horizon-lune", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.save();
    c.beginPath();
    c.arc(128, 128, 120, 0, 2 * PI);
    c.clip();
    const g = c.createRadialGradient(108, 105, 10, 128, 128, 125);
    g.addColorStop(0, "#fffdf2");
    g.addColorStop(0.75, "#eef0ff");
    g.addColorStop(1, "#c8d0ef");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    // mers et cratères
    const taches: [number, number, number, number][] = [
      [95, 90, 34, 0.16],
      [150, 120, 26, 0.14],
      [120, 165, 30, 0.12],
      [170, 80, 14, 0.12],
      [75, 150, 16, 0.12],
      [160, 175, 10, 0.16],
      [105, 125, 8, 0.18],
      [185, 140, 9, 0.15],
      [140, 60, 7, 0.16],
    ];
    taches.forEach(([x, y, r, a]) => {
      const t = c.createRadialGradient(x, y, 0, x, y, r);
      t.addColorStop(0, `rgba(120,130,170,${a})`);
      t.addColorStop(0.7, `rgba(120,130,170,${a * 0.8})`);
      t.addColorStop(1, "rgba(120,130,170,0)");
      c.fillStyle = t;
      c.beginPath();
      c.arc(x, y, r, 0, 2 * PI);
      c.fill();
    });
    c.restore();
  });

const texHalo = () =>
  toile("horizon-halo", 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(220,228,255,0.9)");
    g.addColorStop(0.12, "rgba(200,212,255,0.45)");
    g.addColorStop(0.35, "rgba(160,176,240,0.12)");
    g.addColorStop(1, "rgba(140,150,230,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

// Nuage doux : bruit fractal, haut éclairé par la lune, bas plus sombre.
const texNuage = (v: number) =>
  toile(`horizon-nuage-${v}`, 256, 96, (c) => {
    const L = 256;
    const Hh = 96;
    const img = c.createImageData(L, Hh);
    const bruit = (x: number, y: number, s: number) => {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const fx = x - xi;
      const fy = y - yi;
      const h = (i: number, j: number) => hasard(i * 57.1 + j * 131.7 + s * 17.3);
      const ux = fx * fx * (3 - 2 * fx);
      const uy = fy * fy * (3 - 2 * fy);
      return (h(xi, yi) * (1 - ux) + h(xi + 1, yi) * ux) * (1 - uy) + (h(xi, yi + 1) * (1 - ux) + h(xi + 1, yi + 1) * ux) * uy;
    };
    for (let y = 0; y < Hh; y++) {
      for (let x = 0; x < L; x++) {
        let f = 0;
        let amp = 0.5;
        let fr = 1 / 32;
        for (let o = 0; o < 5; o++) {
          f += amp * bruit(x * fr, y * fr * 1.6, v * 10 + o);
          amp *= 0.5;
          fr *= 2;
        }
        const ex = (x - L / 2) / (L / 2);
        const ey = (y - Hh * 0.55) / (Hh * 0.45);
        const masque = clamp(1 - (ex * ex + ey * ey), 0, 1);
        const a = clamp((f - 0.42) * 3.2, 0, 1) * Math.pow(masque, 0.8);
        const haut = clamp(1 - y / Hh, 0, 1);
        const i = (y * L + x) * 4;
        img.data[i] = 70 + 110 * haut * f;
        img.data[i + 1] = 80 + 115 * haut * f;
        img.data[i + 2] = 130 + 115 * haut * f;
        img.data[i + 3] = 255 * a;
      }
    }
    c.putImageData(img, 0, 0);
  });

// ───────────── Le ciel ─────────────
const LUNE_DIR = new THREE.Vector3(-95, 120, -230).normalize();
const R_CIEL = 370;

const VERT_CIEL = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FRAG_CIEL = /* glsl */ `
uniform vec3 zenith;
uniform vec3 milieu;
uniform vec3 horizon;
uniform vec3 lueur;
uniform vec3 luneDir;
uniform vec3 luneCol;
uniform float lueurK;
uniform float luneK;
uniform float force;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  float hp = max(h, 0.0);
  vec3 c = mix(horizon, milieu, smoothstep(0.0, 0.22, hp));
  c = mix(c, zenith, smoothstep(0.18, 0.75, hp));
  // lueur chaude de la ville au ras de l'horizon
  c += lueur * lueurK * (exp(-hp * 9.0) * 0.85 + exp(-hp * 3.0) * 0.15);
  // sous l'horizon : brume de la ville
  if (h < 0.0) {
    c = mix(horizon + lueur * lueurK * 0.85, horizon * 0.55, clamp(-h * 5.0, 0.0, 1.0));
  }
  // halo de la lune
  float m = max(dot(d, luneDir), 0.0);
  c += luneCol * luneK * (pow(m, 60.0) * 0.22 + pow(m, 12.0) * 0.07 + pow(m, 3.0) * 0.025);
  c *= force;
  // tramage léger contre les bandes
  c += (h21(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;

const CielNuit: React.FC<{ readonly extinction: number; readonly ciel: number }> = ({ extinction, ciel }) => {
  const nuit = ciel >= 0.5;
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT_CIEL,
        fragmentShader: FRAG_CIEL,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          zenith: { value: col("#070b22") },
          milieu: { value: col("#1a1f52") },
          horizon: { value: col("#454a8e") },
          lueur: { value: col("#ff8a6a") },
          luneDir: { value: LUNE_DIR.clone() },
          luneCol: { value: col("#b8c6ff") },
          lueurK: { value: 0.45 },
          luneK: { value: 1 },
          force: { value: 1 },
        },
      }),
    [],
  );
  useLayoutEffect(() => {
    mat.uniforms.lueurK.value = 0.45 * (1 - 0.75 * extinction);
    mat.uniforms.luneK.value = nuit ? 1 : 0;
    mat.uniforms.force.value = nuit ? 1 - 0.18 * extinction : 0.42;
  }, [mat, extinction, nuit]);

  // les étoiles (deux tailles)
  const etoiles = useMemo(() => {
    const faire = (n: number, graine: number, taille: number, eclat: number) => {
      const pos = new Float32Array(n * 3);
      const cl = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const u = hasard(graine + i * 1.13);
        const h = 0.07 + Math.pow(hasard(graine + i * 2.71), 0.8) * 0.93;
        const a = u * 2 * PI;
        const rr = Math.sqrt(1 - h * h);
        pos[i * 3] = Math.cos(a) * rr * (R_CIEL - 15);
        pos[i * 3 + 1] = h * (R_CIEL - 15);
        pos[i * 3 + 2] = Math.sin(a) * rr * (R_CIEL - 15);
        const b = eclat * (0.35 + 0.65 * Math.pow(hasard(graine + i * 3.3), 2.2)) * clamp((h - 0.07) / 0.25, 0.15, 1);
        const teinte = hasard(graine + i * 4.9);
        const c = col(teinte > 0.85 ? "#ffd9b0" : teinte > 0.7 ? "#bcd0ff" : "#ffffff").multiplyScalar(b);
        cl.set([c.r, c.g, c.b], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.BufferAttribute(cl, 3));
      const m = new THREE.PointsMaterial({ size: taille, sizeAttenuation: false, vertexColors: true, map: ROND(), transparent: true, depthWrite: false, fog: false, toneMapped: false });
      const pts = new THREE.Points(g, m);
      pts.renderOrder = -9;
      pts.frustumCulled = false;
      return pts;
    };
    return [faire(1400, 11, 2.2, 0.9), faire(140, 77, 4.2, 1.8)];
  }, []);

  // les nuages
  const nuages = useMemo(() => {
    const liste: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const a = hasard(i * 9.7 + 3) * 2 * PI;
      const el = (4 + hasard(i * 5.3) * 24) * (PI / 180);
      const R = R_CIEL - 50 - i * 2;
      const w = 110 + hasard(i * 2.9) * 120;
      const h = w * (0.28 + hasard(i * 6.1) * 0.12);
      const m = new THREE.Mesh(
        QUAD,
        new THREE.MeshBasicMaterial({ map: texNuage(i % 3), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.55 + hasard(i * 7.7) * 0.3 }),
      );
      m.position.set(Math.cos(a) * Math.cos(el) * R, Math.sin(el) * R, Math.sin(a) * Math.cos(el) * R);
      m.lookAt(0, m.position.y * 0.6, 0);
      m.scale.set(w, h, 1);
      m.renderOrder = -7;
      m.frustumCulled = false;
      m.userData.el = el;
      m.userData.lune = Math.max(0, m.position.clone().normalize().dot(LUNE_DIR));
      liste.push(m);
    }
    return liste;
  }, []);
  useLayoutEffect(() => {
    const k = 1 - 0.75 * extinction;
    nuages.forEach((m) => {
      const mat = m.material as THREE.MeshBasicMaterial;
      const bas = 1 - clamp(m.userData.el / 0.45, 0, 1); // les nuages bas prennent la lueur de la ville
      const lune = Math.pow(m.userData.lune as number, 4);
      mat.color.setRGB(0.55 + 0.25 * lune + 0.35 * bas * k, 0.6 + 0.28 * lune + 0.12 * bas * k, 0.85 + 0.3 * lune).multiplyScalar(nuit ? 1 : 0.4);
    });
  }, [nuages, extinction, nuit]);

  const lune = useMemo(() => {
    const p = LUNE_DIR.clone().multiplyScalar(R_CIEL - 40);
    const disque = new THREE.Mesh(QUAD, new THREE.MeshBasicMaterial({ map: texLune(), transparent: true, depthWrite: false, fog: false, toneMapped: false, color: new THREE.Color(1.12, 1.12, 1.08) }));
    disque.position.copy(p);
    disque.lookAt(0, 0, 0);
    disque.scale.set(30, 30, 1);
    disque.renderOrder = -6;
    const halo = new THREE.Mesh(
      QUAD,
      new THREE.MeshBasicMaterial({ map: texHalo(), transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.42, 0.46, 0.6) }),
    );
    halo.position.copy(p.clone().multiplyScalar(1.02));
    halo.lookAt(0, 0, 0);
    halo.scale.set(170, 170, 1);
    halo.renderOrder = -8;
    return [halo, disque];
  }, []);

  return (
    <>
      <mesh material={mat} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[R_CIEL, 48, 32]} />
      </mesh>
      {nuit ? etoiles.map((o, i) => <primitive key={`e${i}`} object={o} />) : null}
      {nuit ? lune.map((o, i) => <primitive key={`l${i}`} object={o} />) : null}
      {nuages.map((o, i) => (
        <primitive key={`n${i}`} object={o} />
      ))}
    </>
  );
};

// ───────────── Les objets de la ville (par instance du composant) ─────────────
const instancie = (geo: THREE.BufferGeometry, mat: THREE.Material, mats: number[], cols?: number[]) => {
  const n = mats.length / 16;
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
  im.count = n;
  (im.instanceMatrix.array as Float32Array).set(mats);
  im.instanceMatrix.needsUpdate = true;
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3), 3);
  if (cols) {
    (im.instanceColor.array as Float32Array).set(cols);
  }
  im.frustumCulled = false;
  im.castShadow = false;
  im.receiveShadow = false;
  return im;
};

const colorie = (im: THREE.InstancedMesh, lot: Lot, extinction: number) => {
  const a = im.instanceColor;
  if (!a) {
    return;
  }
  const arr = a.array as Float32Array;
  const n = lot.seuil.length;
  for (let i = 0; i < n; i++) {
    const src = extinction < lot.seuil[i] ? lot.on : lot.off;
    arr[i * 3] = src[i * 3];
    arr[i * 3 + 1] = src[i * 3 + 1];
    arr[i * 3 + 2] = src[i * 3 + 2];
  }
  a.needsUpdate = true;
};

// Matériau à couleurs de sommets qui reçoit en plus un peu de « lumière de ville » (uniforme rebond).
const avecRebond = (mat: THREE.MeshStandardMaterial) => {
  const rebond = { value: 0.16 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.rebond = rebond;
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "uniform float rebond;\nvoid main() {")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * rebond;");
  };
  mat.userData.rebond = rebond;
  return mat;
};

export const HorizonVille: React.FC<{ readonly extinction?: number; readonly ciel?: number }> = ({ extinction = 0, ciel = 1 }) => {
  const objets = useMemo(() => {
    const d = donnees();
    // façades : un peu de lumière renvoyée par la ville (baisse avec l'extinction) pour que le pastel reste lisible
    const matOpaque = avecRebond(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 }));
    const opaque = new THREE.Mesh(d.opaque, matOpaque);
    const verre = new THREE.Mesh(d.verre, avecRebond(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.3, envMapIntensity: 1.4 })));
    [opaque, verre].forEach((m) => {
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
    });
    const fenetres = instancie(QUAD, new THREE.MeshBasicMaterial({ map: texFenetre(), toneMapped: false, fog: false }), d.fenetres.mats);
    const bandes = instancie(QUAD, new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }), d.bandes.mats);
    const feux = instancie(BOULE, new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }), d.feux.mats);
    const appuis = instancie(BOITE, new THREE.MeshStandardMaterial({ roughness: 0.85 }), d.appuis.mats, d.appuis.cols);
    const balcons = instancie(BOITE, new THREE.MeshStandardMaterial({ roughness: 0.8 }), d.balcons.mats, d.balcons.cols);
    const enseignes = d.enseignes.map((e) => {
      const m = new THREE.Mesh(QUAD, new THREE.MeshBasicMaterial({ map: panneau(e.texte, e.fond, "#ffffff", 512, Math.round((512 * e.h) / e.l)), toneMapped: false, fog: false }));
      m.position.set(e.x, e.y, e.z);
      m.rotation.y = e.ry;
      m.scale.set(e.l, e.h, 1);
      m.userData.seuil = e.seuil;
      m.userData.d = Math.hypot(e.x, e.z);
      return m;
    });
    return { opaque, verre, fenetres, bandes, feux, appuis, balcons, enseignes };
  }, []);

  useLayoutEffect(() => {
    const d = donnees();
    [objets.opaque, objets.verre].forEach((m) => {
      (m.material as THREE.MeshStandardMaterial).userData.rebond.value = 0.16 * (1 - 0.7 * extinction);
    });
    colorie(objets.fenetres, d.fenetres, extinction);
    colorie(objets.bandes, d.bandes, extinction);
    colorie(objets.feux, d.feux, extinction);
    objets.enseignes.forEach((m) => {
      const on = extinction < (m.userData.seuil as number);
      const k = brume(m.userData.d as number);
      (m.material as THREE.MeshBasicMaterial).color.setScalar(on ? 1.5 * (1 - 0.3 * k) : 0.12);
    });
  }, [objets, extinction]);

  return (
    <>
      <CielNuit extinction={extinction} ciel={ciel} />
      <primitive object={objets.opaque} />
      <primitive object={objets.verre} />
      <primitive object={objets.fenetres} />
      <primitive object={objets.bandes} />
      <primitive object={objets.feux} />
      <primitive object={objets.appuis} />
      <primitive object={objets.balcons} />
      {objets.enseignes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
};
