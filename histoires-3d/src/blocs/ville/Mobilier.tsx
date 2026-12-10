import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toile } from "../dessins";
import { policeAnton } from "../../troupe/Kit";
import type { V3 } from "../poses";
import { AVENUES, PI, allumee, angleNorm, demiAvenue, hasard, polaire } from "./plan";

// Le mobilier urbain de la ville du Géant (module « Mobilier », 8 déc 2026) :
//   lampadaires anciens à grosses boules (trottoir intérieur, trottoir extérieur, 4 avenues jusqu'à ~105 m),
//   feux tricolores et poteaux de signalisation à l'entrée des avenues, arbres en bacs (pourtour de la place)
//   et en grilles (avenues), bancs, poubelles, bornes incendie, potelets, abribus à affiche lumineuse, kiosque à journaux,
//   arceaux à vélos, boîte aux lettres jaune, et les voitures garées (VoitureDetail).
// Tout ce qui se répète est fusionné (une géométrie à couleurs de sommets) ou instancié : ~25 appels de dessin.
// Les lumières (globes, feux, affiche, kiosque) sont des matières lumineuses (bloom), sans lampe three.js,
// et s'éteignent quand allumee(position, extinction, graine) devient faux.

// ───────────────────────────── Couleurs ─────────────────────────────
const FONTE = "#262b33"; // fonte des lampadaires (gris-noir bleuté)
const LAITON = "#b8913f"; // bagues dorées
const BOIS = "#a8693a";
const FER = "#2b3038";
const GALVA = "#8b929c"; // poteaux de signalisation
const VERT_K = "#2e5f49"; // kiosque
const VERT_K2 = "#244a39";
const PIERRE = "#c4bcae"; // bacs à arbres
const PIERRE2 = "#ddd5c7";
const TERRE = "#4a3426";
const TRONC = "#6e4b33";
const FEUILLES = ["#3f7d38", "#4f9644", "#2f6631", "#5fa84d", "#3a7340"];
const ROUGE_BORNE = "#cf2a2a";
const JAUNE_POSTE = "#f2c21b";
const BRUN_POTELET = "#3c2d26";

// ───────────────────────────── Outils de géométrie ─────────────────────────────
const M4 = (p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), new THREE.Vector3(s[0], s[1], s[2]));
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

const cacheGeo = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {
  let g = cacheGeo.get(k);
  if (!g) {
    g = f();
    cacheGeo.set(k, g);
  }
  return g;
};
const gBoite = (l: number, h: number, p: number, r = 0.04, seg = 1) =>
  memo(`b|${l}|${h}|${p}|${r}|${seg}`, () => new RoundedBoxGeometry(l, h, p, seg, Math.max(0.002, Math.min(r, l / 2 - 0.002, h / 2 - 0.002, p / 2 - 0.002))));
const gCyl = (rh: number, rb: number, h: number, seg = 12) => memo(`c|${rh}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rh, rb, h, seg));
const gTour = (pts: readonly (readonly [number, number])[], seg = 10) =>
  memo(`t|${pts.map((q) => q.join(",")).join(";")}|${seg}`, () => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg));
const gTore = (R: number, t: number, arc = 2 * PI) => memo(`o|${R}|${t}|${arc}`, () => new THREE.TorusGeometry(R, t, 6, 18, arc));
const gBoule = (seg = 20) => memo(`s|${seg}`, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)));
const gPlan = (l: number, h: number) => memo(`p|${l}|${h}`, () => new THREE.PlaneGeometry(l, h));
// Profil (x, y) extrudé en z (centré), arêtes biseautées.
const gProfil = (cle: string, pts: readonly (readonly [number, number])[], prof: number, bev: number) =>
  memo(`x|${cle}`, () => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), {
      depth: prof,
      bevelEnabled: bev > 0,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: 2,
      curveSegments: 4,
    });
    g.translate(0, 0, -prof / 2);
    g.clearGroups();
    return mergeVertices(g);
  });

// Atlas des panneaux : grille de 8 × 8 cases de 128 px. Région = [colonne, ligne, largeur, hauteur] en cases.
type Region = readonly [number, number, number, number];
const gPanneau = (reg: Region, l: number, h: number) =>
  memo(`a|${reg.join(",")}|${l}|${h}`, () => {
    const g = new THREE.PlaneGeometry(l, h);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      uv.setXY(i, (reg[0] + u * reg[2]) / 8, 1 - (reg[1] + reg[3]) / 8 + v * (reg[3] / 8));
    }
    return g;
  });

// Un « moule » : on y empile des pièces colorées (couleur par sommet), puis on fusionne en une seule géométrie.
class Moule {
  private parts: THREE.BufferGeometry[] = [];
  private pile: THREE.Matrix4[] = [new THREE.Matrix4()];
  private haut() {
    return this.pile[this.pile.length - 1];
  }
  dans(p: V3, ry: number, f: () => void, r?: V3) {
    this.pile.push(this.haut().clone().multiply(M4(p, r ?? [0, ry, 0])));
    f();
    this.pile.pop();
  }
  met(g: THREE.BufferGeometry, c: string, p?: V3, r?: V3, s?: V3) {
    let x = g.clone();
    x.clearGroups();
    for (const nom of Object.keys(x.attributes)) {
      if (nom !== "position" && nom !== "normal" && nom !== "uv") {
        x.deleteAttribute(nom);
      }
    }
    if (!x.index) {
      x = mergeVertices(x);
    }
    x.applyMatrix4(this.haut().clone().multiply(M4(p, r, s)));
    const n = x.attributes.position.count;
    if (!x.attributes.uv) {
      x.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    }
    const col = new THREE.Color(c);
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = col.r;
      a[i * 3 + 1] = col.g;
      a[i * 3 + 2] = col.b;
    }
    x.setAttribute("color", new THREE.BufferAttribute(a, 3));
    this.parts.push(x);
  }
  boite(t: V3, c: string, p?: V3, r?: V3, arrondi = 0.035, seg = 1) {
    this.met(gBoite(t[0], t[1], t[2], arrondi, seg), c, p, r);
  }
  cyl(rh: number, rb: number, h: number, c: string, p?: V3, r?: V3, seg = 12) {
    this.met(gCyl(rh, rb, h, seg), c, p, r);
  }
  // Barre (section carrée e) entre deux points du repère courant.
  barre(a: V3, b: V3, e: number, c: string) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const eu = new THREE.Euler().setFromQuaternion(q);
    this.met(gBoite(e, L + e * 0.6, e, e * 0.3), c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [eu.x, eu.y, eu.z]);
  }
  fusion() {
    return this.parts.length ? mergeGeometries(this.parts, false) : new THREE.BufferGeometry();
  }
}

// ───────────────────────────── Repères du plan ─────────────────────────────
// Point d'une avenue : d = distance au centre le long de l'avenue, s = décalage latéral (vers w = (cos v, 0, -sin v)).
const surAvenue = (v: number, d: number, s: number): V3 => [Math.sin(v) * d + Math.cos(v) * s, 0, Math.cos(v) * d - Math.sin(v) * s];
const rotY = (ry: number, l: V3): V3 => [l[0] * Math.cos(ry) + l[2] * Math.sin(ry), l[1], -l[0] * Math.sin(ry) + l[2] * Math.cos(ry)];
const ajoute = (p: V3, l: V3, ry: number): V3 => {
  const q = rotY(ry, l);
  return [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
};
const pres = (a: number, v: number, marge: number, R: number) => Math.abs(angleNorm(a - v)) < demiAvenue(R) + marge;
const presAvenue = (a: number, R: number, marge: number) => AVENUES.some((v) => pres(a, v, marge, R));
// Zones réservées : le centre de la place et le secteur sud du poste de sécurité.
const reserve = (p: V3) => Math.hypot(p[0], p[2]) < 16.2 || (p[0] > -7.6 && p[0] < 7.6 && p[2] > 4.6 && p[2] < 21.6);
const sud = (a: number, R: number) => R < 22.5 && Math.abs(angleNorm(a)) < 0.6;
// Caméras au sol de la vidéo (vue « la rue », sa symétrique, l'avenue ouest) : on laisse leur champ proche libre
// (rien à moins de 3,2 m ; rien de volumineux — arbre, banc — à moins de 10 m dans un cône de ±30° autour de la visée).
const CAMERAS: readonly (readonly [number, number, number, number])[] = [
  [12, 14, 22, 4],
  [-12, 14, -22, 4],
  [-14, 2, -60, 0],
];
const devantCamera = (p: V3, r: number, gros: boolean) =>
  CAMERAS.some(([x, z, cx, cz]) => {
    const dx = p[0] - x;
    const dz = p[2] - z;
    const d = Math.hypot(dx, dz);
    if (d < 3.2 + r) {
      return true;
    }
    if (!gros) {
      return false;
    }
    const vx = cx - x;
    const vz = cz - z;
    const cos = (dx * vx + dz * vz) / (d * Math.hypot(vx, vz));
    return d < 10 + r && cos > Math.cos(0.52);
  });

// ───────────────────────────── L'implantation (calculée une fois) ─────────────────────────────
type Pose = { readonly p: V3; readonly ry: number };
type Lampadaire = Pose & { readonly type: 0 | 1; readonly g: number }; // 0 = une grosse boule, 1 = deux boules
type Arbre = Pose & { readonly g: number; readonly bac: boolean; readonly R: number; readonly H: number };
type Auto = Pose & { readonly c: string };
type Signal = Pose & { readonly g: number; readonly etat: number }; // 0 rouge, 1 orange, 2 vert
type Face = { readonly reg: Region; readonly dos: Region; readonly l: number; readonly h: number; readonly y: number };
type Poteau = Pose & { readonly haut: number; readonly faces: readonly Face[] };

const R_REG = {
  plaques: [
    [0, 0, 4, 1],
    [4, 0, 4, 1],
    [0, 1, 4, 1],
    [4, 1, 4, 1],
    [0, 2, 4, 1],
  ] as readonly Region[],
  dos: [4, 2, 1, 1] as Region,
  giratoire: [0, 3, 2, 2] as Region,
  cedez: [2, 3, 2, 2] as Region,
  pieton: [4, 3, 2, 2] as Region,
  bus: [6, 3, 2, 2] as Region,
  interdit: [0, 5, 2, 2] as Region,
  plan: [2, 5, 2, 2] as Region,
  dosRond: [4, 5, 2, 2] as Region,
  dosTri: [6, 5, 2, 2] as Region,
  dosCarre: [5, 2, 1, 1] as Region,
  affiche1: [0, 7, 1, 1] as Region,
  affiche2: [1, 7, 1, 1] as Region,
  arret: [2, 7, 4, 1] as Region,
};
const NOMS_AVENUES = ["AVENUE DES TILLEULS", "BOULEVARD DE LA GARE", "AVENUE DU PARC", "RUE DU MARCHÉ"];

type Implantation = {
  readonly lampes: Lampadaire[];
  readonly arbres: Arbre[];
  readonly bancs: Pose[];
  readonly poubelles: Pose[];
  readonly bornes: Pose[];
  readonly potelets: Pose[];
  readonly autos: Auto[];
  readonly signaux: Signal[];
  readonly poteaux: Poteau[];
  readonly kiosque: Pose;
  readonly abribus: Pose;
  readonly boite: Pose;
  readonly arceaux: Pose;
};

const COULEURS_AUTOS = ["#c8322c", "#2f6fb8", "#e9e6df", "#f0c02a", "#3c8a5a", "#9aa3ad", "#1f232b", "#e07a2a", "#5bb5c9", "#7a3fa0", "#b8b0a0", "#d8506e", "#2e3f63", "#8fc46a"];

let implantationCache: Implantation | null = null;
const implantation = (): Implantation => {
  if (implantationCache) {
    return implantationCache;
  }
  const occ: { x: number; z: number; r: number }[] = [];
  const libre = (p: V3, r: number, gros = false) => !reserve(p) && !devantCamera(p, r, gros) && occ.every((o) => Math.hypot(o.x - p[0], o.z - p[2]) > o.r + r);
  const prend = (p: V3, r: number) => occ.push({ x: p[0], z: p[2], r });
  const essaie = (p: V3, r: number, gros = false) => {
    if (!libre(p, r, gros)) {
      return false;
    }
    prend(p, r);
    return true;
  };

  // Les pièces uniques d'abord.
  const aK = 2.72;
  const kiosque: Pose = { p: polaire(aK, 18.0), ry: aK + PI };
  prend(kiosque.p, 1.9);
  const vEst = AVENUES[1];
  const abribus: Pose = { p: surAvenue(vEst, 39.5, 4.95), ry: vEst - PI / 2 };
  prend(abribus.p, 2.4);
  const aB = 1.93;
  const boite: Pose = { p: polaire(aB, 20.55), ry: aB };
  prend(boite.p, 0.45);
  const aA = -2.05;
  const arceaux: Pose = { p: polaire(aA, 18.2), ry: aA };
  prend(arceaux.p, 2.0);

  // Feux tricolores et poteaux à l'entrée de chaque avenue.
  const signaux: Signal[] = [];
  const poteaux: Poteau[] = [];
  AVENUES.forEach((v, i) => {
    [-1, 1].forEach((sg, j) => {
      const p = surAvenue(v, 27.9, sg * 4.15);
      if (essaie(p, 0.45)) {
        signaux.push({ p, ry: v, g: 500 + i * 2 + j, etat: Math.floor(hasard(i * 7.3 + j * 2.1) * 3) });
      }
    });
    const pl = surAvenue(v, 29.7, -4.45);
    if (essaie(pl, 0.4)) {
      const reg = R_REG.plaques[i];
      poteaux.push({ p: pl, ry: v + PI, haut: 2.95, faces: [{ reg, dos: reg, l: 1.36, h: 0.34, y: 2.72 }] });
    }
    const pc = surAvenue(v, 29.7, 4.35);
    if (essaie(pc, 0.4)) {
      poteaux.push({
        p: pc,
        ry: v,
        haut: 2.75,
        faces: [
          { reg: R_REG.cedez, dos: R_REG.dosTri, l: 0.78, h: 0.78, y: 2.3 },
          { reg: R_REG.giratoire, dos: R_REG.dosRond, l: 0.62, h: 0.62, y: 1.55 },
        ],
      });
    }
    // panneau « passage piéton » côté place (sauf au sud)
    [-1, 1].forEach((sg) => {
      const a = v + sg * (demiAvenue(20.6) + 0.03);
      const p = polaire(a, 20.6);
      if (!sud(a, 20.6) && essaie(p, 0.35)) {
        poteaux.push({ p, ry: a, haut: 2.6, faces: [{ reg: R_REG.pieton, dos: R_REG.dosCarre, l: 0.6, h: 0.6, y: 2.25 }] });
      }
    });
  });
  // Plaque de la place et arrêt de bus.
  const aP = 2.42;
  const pp = polaire(aP, 20.6);
  if (essaie(pp, 0.4)) {
    poteaux.push({ p: pp, ry: aP + PI, haut: 2.95, faces: [{ reg: R_REG.plaques[4], dos: R_REG.plaques[4], l: 1.36, h: 0.34, y: 2.72 }] });
  }
  const pb = surAvenue(vEst, 42.7, 3.85);
  if (essaie(pb, 0.3)) {
    poteaux.push({ p: pb, ry: vEst - PI / 2, haut: 2.7, faces: [{ reg: R_REG.bus, dos: R_REG.bus, l: 0.5, h: 0.5, y: 2.42 }] });
  }

  // Lampadaires.
  const lampes: Lampadaire[] = [];
  const pas = (2 * PI) / 26;
  for (let k = 0; k < 26; k++) {
    const a = k * pas;
    const p = polaire(a, 20.3);
    if (!sud(a, 20.3) && !presAvenue(a, 20.3, 0.02) && essaie(p, 0.35)) {
      lampes.push({ p, ry: a, type: 0, g: 100 + k });
    }
  }
  for (let k = 0; k < 26; k++) {
    const a = (k + 0.5) * pas;
    const p = polaire(a, 25.75);
    if (!presAvenue(a, 25.75, 0.08) && essaie(p, 0.35)) {
      lampes.push({ p, ry: a, type: 1, g: 140 + k });
    }
  }
  AVENUES.forEach((v, i) => {
    [-1, 1].forEach((sg) => {
      for (let d = sg < 0 ? 34 : 39.5; d <= 105; d += 11) {
        const p = surAvenue(v, d, sg * 3.9);
        if (essaie(p, 0.35)) {
          lampes.push({ p, ry: v - PI / 2, type: 1, g: 200 + i * 40 + d });
        }
      }
    });
  });

  // Arbres : en bacs sur le pourtour de la place, en grilles le long des avenues.
  const arbres: Arbre[] = [];
  for (let k = 0; k < 26; k += 2) {
    const a = (k + 0.5) * pas;
    if (Math.abs(angleNorm(a)) < 0.7 || presAvenue(a, 18.0, 0.04)) {
      continue;
    }
    const p = polaire(a, 18.0);
    const h = hasard(k * 3.7 + 1);
    if (essaie(p, 0.95, true)) {
      arbres.push({ p, ry: h * 2 * PI, g: k, bac: true, R: 1.25 + 0.3 * h, H: 1.8 + 0.5 * hasard(k + 9) });
    }
  }
  AVENUES.forEach((v, i) => {
    [-1, 1].forEach((sg) => {
      for (let d = sg < 0 ? 39.5 : 34; d <= 100; d += 11) {
        const p = surAvenue(v, d, sg * 4.75);
        const h = hasard(i * 31 + d * 0.7 + sg);
        if (essaie(p, 0.8, true)) {
          arbres.push({ p, ry: h * 2 * PI, g: 60 + i * 20 + d, bac: false, R: 0.92 + 0.2 * h, H: 2.2 + 0.4 * hasard(d + i) });
        }
      }
    });
  });

  // Bancs (tournés vers le Géant) et poubelles sur le pourtour de la place.
  const bancs: Pose[] = [];
  const poubelles: Pose[] = [];
  for (let k = 1; k < 26; k += 2) {
    const a = (k + 0.5) * pas;
    if (Math.abs(angleNorm(a)) < 0.75 || presAvenue(a, 18.9, 0.04)) {
      continue;
    }
    const p = polaire(a, 18.9);
    if (essaie(p, 1.0, true)) {
      bancs.push({ p, ry: a + PI });
      const ap = a + 1.45 / 18.9;
      const q = polaire(ap, 18.95);
      if (hasard(k * 5.1) < 0.7 && essaie(q, 0.3)) {
        poubelles.push({ p: q, ry: ap + PI });
      }
    }
  }
  AVENUES.forEach((v, i) => {
    const q = surAvenue(v, 33.0, (i % 2 ? 1 : -1) * 5.3);
    if (essaie(q, 0.3)) {
      poubelles.push({ p: q, ry: v });
    }
  });

  // Bornes incendie.
  const bornes: Pose[] = [];
  AVENUES.forEach((v, i) => {
    const q = surAvenue(v, 28.9, (i % 2 ? -1 : 1) * 5.35);
    if (essaie(q, 0.25)) {
      bornes.push({ p: q, ry: v });
    }
  });
  for (const a of [1.12, -1.95, 2.95, -0.98]) {
    const q = polaire(a, 20.6);
    if (!sud(a, 20.6) && essaie(q, 0.25)) {
      bornes.push({ p: q, ry: a });
    }
  }

  // Potelets le long de la bordure intérieure (pas devant les passages piétons des avenues).
  const potelets: Pose[] = [];
  for (let a = 0; a < 2 * PI - 0.01; a += 0.1) {
    const q = polaire(a, 20.95);
    if (!sud(a, 20.95) && !presAvenue(a, 20.95, 0.05) && essaie(q, 0.1)) {
      potelets.push({ p: q, ry: a });
    }
  }

  // Voitures garées : sur la chaussée côté extérieur, dans le sens de la route, hors avenues ; puis dans les avenues.
  const autos: Auto[] = [];
  let n = 0;
  for (let k = 0; k < 32; k++) {
    const a = k * 0.2 + 0.07;
    if (presAvenue(a, 24.6, 0.17) || hasard(k * 3.1 + 0.4) < 0.1) {
      continue;
    }
    autos.push({ p: polaire(a, 24.6), ry: a, c: COULEURS_AUTOS[n++ % COULEURS_AUTOS.length] });
  }
  AVENUES.forEach((v, i) => {
    const liste: [number, number][] = [
      [37.5, -1],
      [44, 1],
      [58, -1],
      [71, 1],
      [86, -1],
    ];
    liste.forEach(([d, sg], j) => {
      if (hasard(i * 11 + j * 3.3) < 0.25 || (i === 1 && sg > 0 && d < 47)) {
        return;
      }
      autos.push({ p: surAvenue(v, d, sg * 2.6), ry: sg < 0 ? v - PI / 2 : v + PI / 2, c: COULEURS_AUTOS[n++ % COULEURS_AUTOS.length] });
    });
  });

  // Hauteur du sol (module Sol) : place à 0, bordure intérieure 0,125, trottoirs 0,135.
  const hauteur = (q: V3) => {
    const r = Math.hypot(q[0], q[2]);
    return r < 19.5 ? 0 : r > 20.8 && r < 21.05 ? 0.125 : 0.135;
  };
  const pose = <T extends Pose>(o: T): T => ({ ...o, p: [o.p[0], hauteur(o.p), o.p[2]] });
  implantationCache = {
    lampes: lampes.map(pose),
    arbres: arbres.map(pose),
    bancs: bancs.map(pose),
    poubelles: poubelles.map(pose),
    bornes: bornes.map(pose),
    potelets: potelets.map(pose),
    autos,
    signaux: signaux.map(pose),
    poteaux: poteaux.map(pose),
    kiosque: pose(kiosque),
    abribus: pose(abribus),
    boite: pose(boite),
    arceaux: pose(arceaux),
  };
  return implantationCache;
};

// ───────────────────────────── Les objets (dans un moule) ─────────────────────────────
const PIED: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.3, 0],
  [0.3, 0.13],
  [0.26, 0.17],
  [0.26, 0.4],
  [0.2, 0.46],
  [0.2, 0.54],
  [0.15, 0.62],
  [0.11, 0.92],
  [0.095, 1.06],
  [0.08, 1.2],
  [0.068, 4.25],
  [0, 4.25],
];
const GLOBE_A: { readonly l: V3; readonly r: number } = { l: [0, 5.12, 0], r: 0.42 };
const GLOBES_B: readonly { readonly l: V3; readonly r: number }[] = [
  { l: [-0.62, 4.99, 0], r: 0.34 },
  { l: [0.62, 4.99, 0], r: 0.34 },
];

const pied = (M: Moule) => {
  M.met(gTour(PIED, 10), FONTE);
  M.cyl(0.13, 0.13, 0.08, LAITON, [0, 1.12, 0], undefined, 10);
  M.cyl(0.092, 0.092, 0.06, LAITON, [0, 2.7, 0], undefined, 10);
  for (let k = 0; k < 4; k++) {
    M.dans([0, 0, 0], (k * PI) / 2 + PI / 4, () => M.boite([0.14, 0.1, 0.16], FONTE, [0.27, 0.05, 0], undefined, 0.03));
  }
  M.boite([0.02, 0.15, 0.1], LAITON, [0.262, 0.28, 0], undefined, 0.008);
};
const geoLampeA = () =>
  memo("lampeA", () => {
    const M = new Moule();
    pied(M);
    M.met(
      gTour(
        [
          [0.068, 4.2],
          [0.11, 4.24],
          [0.13, 4.3],
          [0.13, 4.4],
          [0.09, 4.46],
          [0.075, 4.54],
          [0.21, 4.68],
          [0.26, 4.72],
          [0.26, 4.77],
          [0.12, 4.79],
          [0, 4.79],
        ],
        10,
      ),
      FONTE,
    );
    M.cyl(0.14, 0.14, 0.05, LAITON, [0, 4.35, 0], undefined, 10);
    for (let k = 0; k < 4; k++) {
      M.dans([0, 0, 0], (k * PI) / 2 + PI / 4, () => M.boite([0.035, 0.34, 0.035], FONTE, [0.15, 4.56, 0], [0, 0, -0.62], 0.01));
    }
    // petite couronne sur le globe
    M.met(
      gTour(
        [
          [0.0, 5.5],
          [0.13, 5.5],
          [0.15, 5.54],
          [0.06, 5.6],
          [0.03, 5.72],
          [0, 5.76],
        ],
        8,
      ),
      FONTE,
    );
    return M.fusion();
  });
const geoLampeB = () =>
  memo("lampeB", () => {
    const M = new Moule();
    pied(M);
    M.met(
      gTour(
        [
          [0.068, 4.2],
          [0.1, 4.23],
          [0.12, 4.3],
          [0.12, 4.42],
          [0.08, 4.47],
          [0, 4.47],
        ],
        10,
      ),
      FONTE,
    );
    M.cyl(0.13, 0.13, 0.05, LAITON, [0, 4.33, 0], undefined, 10);
    for (const sg of [-1, 1]) {
      const pts: V3[] = [
        [sg * 0.05, 4.38, 0],
        [sg * 0.3, 4.37, 0],
        [sg * 0.5, 4.43, 0],
        [sg * 0.62, 4.53, 0],
      ];
      for (let i = 0; i < 3; i++) {
        M.barre(pts[i], pts[i + 1], 0.06, FONTE);
      }
      M.met(gTore(0.11, 0.018, PI * 1.5), FONTE, [sg * 0.27, 4.23, 0], [0, 0, sg > 0 ? 0 : PI]);
      M.met(
        gTour(
          [
            [0, 0],
            [0.05, 0],
            [0.15, 0.11],
            [0.19, 0.13],
            [0.19, 0.16],
            [0.08, 0.18],
            [0, 0.18],
          ],
          10,
        ),
        FONTE,
        [sg * 0.62, 4.52, 0],
      );
      M.met(
        gTour(
          [
            [0.0, 0.3],
            [0.1, 0.3],
            [0.12, 0.33],
            [0.04, 0.38],
            [0.02, 0.46],
            [0, 0.48],
          ],
          8,
        ),
        FONTE,
        [sg * 0.62, 4.99, 0],
      );
    }
    M.met(
      gTour(
        [
          [0, 4.46],
          [0.05, 4.48],
          [0.025, 4.62],
          [0.05, 4.68],
          [0, 4.8],
        ],
        8,
      ),
      LAITON,
    );
    return M.fusion();
  });

const banc = (M: Moule, b: Pose) =>
  M.dans(b.p, b.ry, () => {
    for (const z of [0.17, 0.01, -0.15]) {
      M.boite([1.9, 0.06, 0.14], BOIS, [0, 0.47, z], undefined, 0.02);
    }
    M.boite([1.9, 0.12, 0.05], BOIS, [0, 0.66, -0.28], [-0.18, 0, 0], 0.02);
    M.boite([1.9, 0.12, 0.05], BOIS, [0, 0.84, -0.31], [-0.18, 0, 0], 0.02);
    for (const x of [-0.82, 0.82]) {
      M.boite([0.07, 0.44, 0.08], FER, [x, 0.22, 0.18]);
      M.boite([0.07, 0.92, 0.08], FER, [x, 0.46, -0.27], [-0.18, 0, 0]);
      M.boite([0.07, 0.06, 0.52], FER, [x, 0.42, -0.03]);
      M.boite([0.07, 0.05, 0.44], FER, [x, 0.66, 0.0]);
      M.boite([0.06, 0.2, 0.06], FER, [x, 0.55, 0.19]);
    }
  });

const poubelle = (M: Moule, b: Pose) =>
  M.dans(b.p, b.ry, () => {
    M.cyl(0.2, 0.22, 0.08, FER, [0, 0.04, 0], undefined, 12);
    M.met(
      gTour(
        [
          [0, 0.08],
          [0.24, 0.08],
          [0.27, 0.12],
          [0.27, 0.8],
          [0.29, 0.82],
          [0.29, 0.88],
          [0.22, 0.89],
          [0.2, 0.84],
          [0, 0.84],
        ],
        12,
      ),
      "#2f5a3e",
    );
    M.cyl(0.275, 0.275, 0.05, "#3f7552", [0, 0.5, 0], undefined, 12);
    M.boite([0.16, 0.12, 0.03], "#e9e4d6", [0, 0.62, 0.27], undefined, 0.01);
  });

const borne = (M: Moule, b: Pose) =>
  M.dans(b.p, b.ry, () => {
    M.met(
      gTour(
        [
          [0, 0],
          [0.16, 0],
          [0.16, 0.07],
          [0.12, 0.1],
          [0.12, 0.6],
          [0.145, 0.62],
          [0.145, 0.67],
          [0.1, 0.74],
          [0.05, 0.78],
          [0, 0.79],
        ],
        10,
      ),
      ROUGE_BORNE,
    );
    M.cyl(0.04, 0.04, 0.07, "#c9ccd2", [0, 0.81, 0], undefined, 6);
    for (const sg of [-1, 1]) {
      M.cyl(0.05, 0.05, 0.14, ROUGE_BORNE, [sg * 0.15, 0.45, 0], [0, 0, PI / 2], 8);
      M.cyl(0.06, 0.06, 0.03, "#c9ccd2", [sg * 0.23, 0.45, 0], [0, 0, PI / 2], 8);
    }
    M.cyl(0.07, 0.07, 0.12, ROUGE_BORNE, [0, 0.38, 0.14], [PI / 2, 0, 0], 10);
    M.cyl(0.075, 0.075, 0.03, "#c9ccd2", [0, 0.38, 0.21], [PI / 2, 0, 0], 10);
    M.cyl(0.125, 0.125, 0.04, "#f2f2f2", [0, 0.55, 0], undefined, 10);
  });

const potelet = (M: Moule, b: Pose) =>
  M.dans(b.p, b.ry, () => {
    M.met(
      gTour(
        [
          [0, 0],
          [0.09, 0],
          [0.09, 0.06],
          [0.07, 0.1],
          [0.064, 0.82],
          [0.085, 0.84],
          [0.085, 0.88],
          [0.064, 0.9],
          [0.07, 0.95],
          [0.04, 1.0],
          [0, 1.01],
        ],
        8,
      ),
      BRUN_POTELET,
    );
    M.cyl(0.067, 0.067, 0.04, LAITON, [0, 0.7, 0], undefined, 8);
  });

const arbre = (M: Moule, a: Arbre) =>
  M.dans(a.p, a.ry, () => {
    const h = (i: number) => hasard(a.g * 17.3 + i * 4.1);
    let y0 = 0.02;
    if (a.bac) {
      M.boite([1.4, 0.55, 1.4], PIERRE, [0, 0.275, 0], undefined, 0.05);
      M.boite([1.52, 0.1, 1.52], PIERRE2, [0, 0.58, 0], undefined, 0.03);
      M.boite([1.22, 0.06, 1.22], TERRE, [0, 0.6, 0], undefined, 0.02);
      for (const x of [-0.35, 0.35]) {
        M.boite([0.5, 0.36, 0.03], "#b0a796", [x, 0.27, 0.705], undefined, 0.01);
      }
      // fleurs et petits buis autour du tronc
      const FLEURS = ["#f27aa8", "#ffd84a", "#f4f1ea", "#e8483f", "#b58cf0"];
      for (let i = 0; i < 14; i++) {
        const an = i * 0.449 + h(60) * 2;
        const rr = 0.32 + 0.22 * h(61 + i);
        const buis = i % 3 === 0;
        const t = buis ? 0.2 : 0.09;
        M.boite([t, buis ? 0.16 : 0.09, t], buis ? "#3f7d38" : FLEURS[Math.floor(h(80 + i) * FLEURS.length)], [Math.cos(an) * rr, 0.66 + (buis ? 0.06 : 0.06), Math.sin(an) * rr], [0, an, 0], buis ? 0.05 : 0.02);
      }
      y0 = 0.62;
    } else {
      M.boite([1.3, 0.05, 1.3], "#2b2e34", [0, 0.025, 0], undefined, 0.01);
      M.boite([1.05, 0.04, 1.05], TERRE, [0, 0.04, 0], undefined, 0.01);
      for (let k = 0; k < 4; k++) {
        const an = (k * PI) / 2 + PI / 4;
        M.cyl(0.018, 0.018, 1.2, FER, [Math.cos(an) * 0.32, 0.62, Math.sin(an) * 0.32], undefined, 5);
      }
      M.met(gTore(0.32, 0.02), FER, [0, 1.2, 0], [PI / 2, 0, 0]);
      M.met(gTore(0.32, 0.02), FER, [0, 0.45, 0], [PI / 2, 0, 0]);
    }
    const H = a.H;
    M.boite([0.26, H + 0.2, 0.26], TRONC, [0, y0 + (H + 0.2) / 2 - 0.1, 0], [0.04 * (h(1) - 0.5), 0, 0.05 * (h(2) - 0.5)], 0.06);
    for (let b = 0; b < 3; b++) {
      const an = b * 2.1 + h(3) * 3;
      const dx = Math.cos(an);
      const dz = Math.sin(an);
      M.boite([0.13, 0.85, 0.13], TRONC, [dx * 0.22, y0 + H - 0.15 + b * 0.12, dz * 0.22], [0.75 * dz, 0, -0.75 * dx], 0.04);
    }
    const R = a.R;
    const yc = y0 + H + R * 0.55;
    M.boite([R * 1.25, R * 1.05, R * 1.25], FEUILLES[2], [0, yc, 0], [0, h(4) * PI, 0], R * 0.14, 2);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const phi = i * 2.39996 + h(5) * 6;
      const t = (i / (n - 1)) * 2 - 1;
      const rad = R * 0.62 * Math.sqrt(1 - t * t * 0.55);
      const s = R * (0.62 + 0.28 * h(10 + i));
      M.boite([s, s * 0.92, s], FEUILLES[Math.floor(h(20 + i) * FEUILLES.length)], [Math.cos(phi) * rad, yc + t * R * 0.5, Math.sin(phi) * rad], [0.25 * (h(30 + i) - 0.5), h(40 + i) * PI, 0.25 * (h(50 + i) - 0.5)], s * 0.16, 2);
    }
    M.boite([R * 0.8, R * 0.7, R * 0.8], FEUILLES[3], [0.1 * R, yc + R * 0.78, -0.05 * R], [0, h(6) * PI, 0], R * 0.13, 2);
  });

const signalCorps = (M: Moule, s: Signal) =>
  M.dans(s.p, s.ry, () => {
    M.met(
      gTour(
        [
          [0, 0],
          [0.16, 0],
          [0.16, 0.08],
          [0.1, 0.14],
          [0.075, 0.3],
          [0.07, 2.5],
          [0, 2.5],
        ],
        10,
      ),
      "#3a3f47",
    );
    M.boite([0.36, 1.0, 0.24], "#16181c", [0, 2.95, 0], undefined, 0.05);
    for (const sz of [-1, 1]) {
      M.boite([0.54, 1.16, 0.02], "#121316", [0, 2.95, sz * 0.13], undefined, 0.008);
      M.boite([0.56, 0.03, 0.025], "#e8e6df", [0, 3.54, sz * 0.13], undefined, 0.005);
      for (let j = 0; j < 3; j++) {
        M.boite([0.25, 0.03, 0.15], "#16181c", [0, 3.25 - j * 0.3 + 0.12, sz * 0.21], [sz * 0.15, 0, 0], 0.01);
      }
      M.boite([0.2, 0.42, 0.03], "#16181c", [0, 2.05, sz * 0.08], undefined, 0.02);
    }
    M.boite([0.22, 0.5, 0.14], "#1d1f24", [0, 2.05, 0], undefined, 0.03);
    M.boite([0.13, 0.2, 0.1], "#d8c23a", [0.0, 1.1, 0.1], undefined, 0.02);
  });
// Lentilles (repère local du feu) : 3 feux voiture × 2 faces + 2 feux piétons × 2 faces.
const lentillesSignal = (s: Signal) => {
  const out: { l: V3; sc: V3; couleur: number; actif: boolean }[] = [];
  for (const sz of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      out.push({ l: [0, 3.25 - j * 0.3, sz * 0.145], sc: [0.1, 0.1, 0.035], couleur: j, actif: s.etat === j });
    }
    const pietonVert = s.etat === 0;
    out.push({ l: [0, 2.16, sz * 0.1], sc: [0.07, 0.07, 0.025], couleur: 3, actif: !pietonVert });
    out.push({ l: [0, 1.94, sz * 0.1], sc: [0.07, 0.07, 0.025], couleur: 4, actif: pietonVert });
  }
  return out;
};
const FEU_ALLUME = [new THREE.Color(3.2, 0.2, 0.12), new THREE.Color(3.2, 1.35, 0.06), new THREE.Color(0.18, 2.8, 1.1), new THREE.Color(3.0, 0.2, 0.12), new THREE.Color(0.2, 2.6, 1.2)];
const FEU_ETEINT = [new THREE.Color("#4a1517"), new THREE.Color("#4a330d"), new THREE.Color("#12392a"), new THREE.Color("#4a1517"), new THREE.Color("#12392a")];

const poteau = (M: Moule, S: Moule, t: Poteau) =>
  M.dans(t.p, t.ry, () => {
    M.cyl(0.045, 0.05, t.haut, GALVA, [0, t.haut / 2, 0], undefined, 8);
    M.cyl(0.055, 0.055, 0.04, "#5f656e", [0, t.haut, 0], undefined, 8);
    for (const f of t.faces) {
      M.boite([0.09, 0.05, 0.1], "#5f656e", [0, f.y + f.h * 0.28, 0], undefined, 0.01);
      M.boite([0.09, 0.05, 0.1], "#5f656e", [0, f.y - f.h * 0.28, 0], undefined, 0.01);
      S.dans(t.p, t.ry, () => {
        S.met(gPanneau(f.reg, f.l, f.h), "#ffffff", [0, f.y, 0.055]);
        S.met(gPanneau(f.dos, f.l, f.h), "#ffffff", [0, f.y, 0.045], [0, PI, 0]);
      });
    }
  });

const kiosqueCorps = (M: Moule, S: Moule, k: Pose) => {
  M.dans(k.p, k.ry, () => {
    M.boite([2.7, 0.2, 1.9], VERT_K2, [0, 0.1, 0], undefined, 0.05);
    M.boite([2.5, 2.1, 1.7], VERT_K, [0, 1.25, 0], undefined, 0.06);
    // encadrement de la vitrine (vitrine lumineuse posée sur la face avant)
    M.boite([2.1, 0.1, 0.08], VERT_K2, [0, 1.98, 0.88], undefined, 0.02);
    for (const x of [-1.0, 1.0]) {
      M.boite([0.1, 1.0, 0.08], VERT_K2, [x, 1.5, 0.88], undefined, 0.02);
    }
    M.boite([2.3, 0.08, 0.45], "#8a5a32", [0, 1.0, 1.05], undefined, 0.02);
    const piles = ["#f2efe6", "#e8e2d0", "#f4d36b", "#9fc6e8", "#f2efe6", "#e88a7a", "#d8d2c4"];
    piles.forEach((c, i) => {
      const x = -0.95 + i * 0.32;
      M.boite([0.26, 0.05, 0.2], c, [x, 1.07, 1.06], [0, 0.1 * (hasard(i) - 0.5), 0], 0.01);
      if (i % 2 === 0) {
        M.boite([0.26, 0.05, 0.2], piles[(i + 3) % piles.length], [x, 1.12, 1.05], [0, 0.1 * (hasard(i + 5) - 0.5), 0], 0.01);
      }
    });
    for (const x of [-0.8, 0, 0.8]) {
      M.boite([0.6, 0.6, 0.03], "#3b7459", [x, 0.55, 0.86], undefined, 0.01);
    }
    M.boite([3.0, 0.16, 2.2], VERT_K2, [0, 2.38, 0], undefined, 0.04);
    M.boite([3.02, 0.05, 2.22], "#c9a24a", [0, 2.29, 0], undefined, 0.01);
    M.boite([2.4, 0.22, 1.6], VERT_K, [0, 2.57, 0], undefined, 0.05);
    M.boite([1.5, 0.2, 1.0], VERT_K2, [0, 2.78, 0], undefined, 0.05);
    M.met(
      gTour(
        [
          [0, 2.86],
          [0.12, 2.88],
          [0.07, 2.98],
          [0.1, 3.04],
          [0.0, 3.22],
        ],
        8,
      ),
      "#c9a24a",
    );
    // panneau de l'enseigne (la face lumineuse est à part)
    M.boite([2.25, 0.4, 0.06], VERT_K2, [0, 2.66, 1.0], undefined, 0.02);
    // store rayé
    for (let i = 0; i < 6; i++) {
      M.boite([0.4, 0.04, 0.62], i % 2 ? "#f1e6cc" : "#c8423a", [-1.0 + i * 0.4, 2.12, 1.17], [0.38, 0, 0], 0.01);
    }
  });
  S.dans(k.p, k.ry, () => {
    S.met(gPanneau(R_REG.affiche1, 1.0, 1.0), "#ffffff", [1.256, 1.35, 0], [0, PI / 2, 0]);
    S.met(gPanneau(R_REG.affiche2, 1.0, 1.0), "#ffffff", [-1.256, 1.35, 0], [0, -PI / 2, 0]);
    S.met(gPanneau(R_REG.plan, 0.9, 0.9), "#ffffff", [0, 1.35, -0.856], [0, PI, 0]);
  });
};

const abribusCorps = (M: Moule, S: Moule, V: Moule, b: Pose) => {
  M.dans(b.p, b.ry, () => {
    for (const x of [-1.95, 1.95]) {
      for (const z of [-0.55, 0.5]) {
        M.boite([0.08, 2.36, 0.08], "#3a3f48", [x, 1.18, z], undefined, 0.02);
      }
    }
    M.boite([0.08, 2.36, 0.08], "#3a3f48", [0, 1.18, -0.55], undefined, 0.02);
    M.boite([4.4, 0.12, 1.55], "#3a3f48", [0, 2.41, -0.02], undefined, 0.04);
    M.boite([4.3, 0.04, 1.45], "#c8d0d8", [0, 2.49, -0.02], undefined, 0.01);
    M.boite([4.4, 0.3, 0.06], "#1f3f7a", [0, 2.27, 0.74], undefined, 0.02);
    M.boite([3.9, 0.06, 0.06], "#3a3f48", [0, 0.2, -0.55], undefined, 0.02);
    M.boite([3.9, 0.06, 0.06], "#3a3f48", [0, 2.3, -0.55], undefined, 0.02);
    M.boite([1.8, 0.06, 0.34], "#9aa3ad", [0.6, 0.52, -0.33], undefined, 0.02);
    for (const x of [-0.1, 1.3]) {
      M.boite([0.06, 0.5, 0.28], "#3a3f48", [x, 0.25, -0.35], undefined, 0.02);
    }
    M.boite([0.18, 2.05, 1.15], "#2c3139", [-1.95, 1.24, -0.02], undefined, 0.03);
  });
  S.dans(b.p, b.ry, () => {
    S.met(gPanneau(R_REG.arret, 2.4, 0.26), "#ffffff", [0.6, 2.27, 0.772]);
    S.met(gPanneau(R_REG.plan, 0.8, 0.8), "#ffffff", [1.2, 1.4, -0.52]);
  });
  V.dans(b.p, b.ry, () => {
    V.met(gPlan(3.82, 2.0), "#ffffff", [0, 1.25, -0.55]);
    V.met(gPlan(1.0, 2.0), "#ffffff", [1.95, 1.25, -0.03], [0, PI / 2, 0]);
  });
};

const boiteLettres = (M: Moule, b: Pose) =>
  M.dans(b.p, b.ry, () => {
    M.boite([0.1, 0.88, 0.1], "#3a3f47", [0, 0.44, 0], undefined, 0.02);
    M.boite([0.5, 0.55, 0.36], JAUNE_POSTE, [0, 1.12, 0], undefined, 0.05);
    M.cyl(0.25, 0.25, 0.36, JAUNE_POSTE, [0, 1.38, 0], [PI / 2, 0, 0], 14);
    M.boite([0.3, 0.035, 0.03], "#1d1f24", [0, 1.26, 0.18], undefined, 0.01);
    M.boite([0.505, 0.07, 0.365], "#2a4fb0", [0, 0.92, 0], undefined, 0.01);
    M.boite([0.2, 0.1, 0.02], "#f4f4f0", [0, 1.06, 0.18], undefined, 0.005);
  });

const velo = (M: Moule, p: V3, c: string) =>
  M.dans(p, 0, () => {
    for (const z of [-0.5, 0.5]) {
      M.met(gTore(0.3, 0.03), "#1b1c21", [0, 0.33, z], [0, PI / 2, 0]);
      M.cyl(0.03, 0.03, 0.1, "#9aa0aa", [0, 0.33, z], [0, 0, PI / 2], 6);
    }
    const bb: V3 = [0, 0.36, -0.05];
    const se: V3 = [0, 0.86, -0.2];
    const hd: V3 = [0, 0.88, 0.36];
    M.barre(bb, se, 0.045, c);
    M.barre(se, hd, 0.045, c);
    M.barre(bb, hd, 0.045, c);
    M.barre(hd, [0, 0.33, 0.5], 0.04, c);
    M.barre(bb, [0, 0.33, -0.5], 0.035, c);
    M.barre(se, [0, 0.33, -0.5], 0.035, c);
    M.boite([0.1, 0.04, 0.22], "#15161a", [0, 0.92, -0.22], undefined, 0.015);
    M.barre(hd, [0, 1.0, 0.32], 0.035, "#15161a");
    M.boite([0.5, 0.035, 0.035], "#15161a", [0, 1.0, 0.32], undefined, 0.01);
  });
const arceauxCorps = (M: Moule, b: Pose) =>
  M.dans(b.p, b.ry, () => {
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.85;
      M.boite([0.06, 0.8, 0.06], "#5a606a", [x, 0.4, -0.32], undefined, 0.02);
      M.boite([0.06, 0.8, 0.06], "#5a606a", [x, 0.4, 0.32], undefined, 0.02);
      M.boite([0.06, 0.06, 0.7], "#5a606a", [x, 0.8, 0], undefined, 0.02);
    }
    velo(M, [-0.85, 0, 0.05], "#d0403a");
    velo(M, [0.425, 0, -0.05], "#2f9aa8");
  });

// ───────────────────────────── Les géométries du décor (une fois) ─────────────────────────────
type Decor = {
  readonly pres: THREE.BufferGeometry; // tout ce qui est à moins de 42 m
  readonly loin: THREE.BufferGeometry; // le reste (avenues)
  readonly panneaux: THREE.BufferGeometry; // faces des panneaux (atlas)
  readonly vitres: THREE.BufferGeometry; // verre de l'abribus
};
let decorCache: Decor | null = null;
const decor = (I: Implantation): Decor => {
  if (decorCache) {
    return decorCache;
  }
  const P = new Moule();
  const L = new Moule();
  const S = new Moule();
  const V = new Moule();
  const choix = (p: V3) => (Math.hypot(p[0], p[2]) < 42 ? P : L);
  I.arbres.forEach((a) => arbre(choix(a.p), a));
  I.bancs.forEach((b) => banc(choix(b.p), b));
  I.poubelles.forEach((b) => poubelle(choix(b.p), b));
  I.bornes.forEach((b) => borne(choix(b.p), b));
  I.potelets.forEach((b) => potelet(choix(b.p), b));
  I.signaux.forEach((s) => signalCorps(choix(s.p), s));
  I.poteaux.forEach((t) => poteau(choix(t.p), S, t));
  kiosqueCorps(P, S, I.kiosque);
  abribusCorps(P, S, V, I.abribus);
  boiteLettres(P, I.boite);
  arceauxCorps(P, I.arceaux);
  decorCache = { pres: P.fusion(), loin: L.fusion(), panneaux: S.fusion(), vitres: V.fusion() };
  return decorCache;
};

// ───────────────────────────── Textures dessinées ─────────────────────────────
const ATLAS = () =>
  toile(`mobilier-atlas-v2|${policeAnton}`, 1024, 1024, (c) => {
    const K = 128;
    const marge = 6;
    const zone = (r: Region) => ({ x: r[0] * K + marge, y: r[1] * K + marge, l: r[2] * K - 2 * marge, h: r[3] * K - 2 * marge });
    const texte = (t: string, x: number, y: number, lmax: number, taille: number, couleur: string) => {
      c.fillStyle = couleur;
      c.textAlign = "center";
      c.textBaseline = "middle";
      let s = taille;
      c.font = `${s}px ${policeAnton}`;
      while (c.measureText(t).width > lmax && s > 10) {
        s -= 2;
        c.font = `${s}px ${policeAnton}`;
      }
      c.fillText(t, x, y);
    };
    c.clearRect(0, 0, 1024, 1024);
    // plaques de rues (bleu, cadre vert, filet blanc)
    const plaques = [...NOMS_AVENUES, "PLACE DE LA LUMIÈRE"];
    R_REG.plaques.forEach((r, i) => {
      const z = zone(r);
      c.fillStyle = "#2c6b3a";
      c.beginPath();
      c.roundRect(z.x, z.y, z.l, z.h, 14);
      c.fill();
      c.fillStyle = "#1f4e9c";
      c.beginPath();
      c.roundRect(z.x + 9, z.y + 9, z.l - 18, z.h - 18, 9);
      c.fill();
      c.strokeStyle = "#ffffff";
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(z.x + 16, z.y + 16, z.l - 32, z.h - 32, 6);
      c.stroke();
      texte(plaques[i], z.x + z.l / 2, z.y + z.h / 2 + 3, z.l - 60, 70, "#ffffff");
    });
    // dos (métal gris)
    const dos = (r: Region) => {
      const z = zone(r);
      c.fillStyle = "#7d838c";
      c.fillRect(z.x, z.y, z.l, z.h);
    };
    dos(R_REG.dos);
    dos(R_REG.dosCarre);
    // giratoire : rond bleu, trois flèches blanches
    {
      const z = zone(R_REG.giratoire);
      const cx = z.x + z.l / 2;
      const cy = z.y + z.h / 2;
      const R = z.l / 2;
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(cx, cy, R, 0, 2 * PI);
      c.fill();
      c.fillStyle = "#1f5fbf";
      c.beginPath();
      c.arc(cx, cy, R - 8, 0, 2 * PI);
      c.fill();
      c.strokeStyle = "#ffffff";
      c.fillStyle = "#ffffff";
      c.lineWidth = 16;
      for (let k = 0; k < 3; k++) {
        const a0 = (k * 2 * PI) / 3 - PI / 2;
        const a1 = a0 + 1.45;
        c.beginPath();
        c.arc(cx, cy, R * 0.5, a0, a1);
        c.stroke();
        const hx = cx + Math.cos(a1) * R * 0.5;
        const hy = cy + Math.sin(a1) * R * 0.5;
        const tx = -Math.sin(a1);
        const ty = Math.cos(a1);
        c.beginPath();
        c.moveTo(hx + tx * 26, hy + ty * 26);
        c.lineTo(hx + Math.cos(a1) * 22 - tx * 4, hy + Math.sin(a1) * 22 - ty * 4);
        c.lineTo(hx - Math.cos(a1) * 22 - tx * 4, hy - Math.sin(a1) * 22 - ty * 4);
        c.closePath();
        c.fill();
      }
    }
    // cédez le passage : triangle pointe en bas
    const triangle = (r: Region, fond: string, bord: string | null) => {
      const z = zone(r);
      const tri = (m: number) => {
        c.beginPath();
        c.moveTo(z.x + m * 1.2, z.y + m * 0.7);
        c.lineTo(z.x + z.l - m * 1.2, z.y + m * 0.7);
        c.lineTo(z.x + z.l / 2, z.y + z.h - m * 1.4);
        c.closePath();
      };
      if (bord) {
        c.fillStyle = bord;
        tri(4);
        c.fill();
        c.fillStyle = fond;
        tri(30);
        c.fill();
      } else {
        c.fillStyle = fond;
        tri(4);
        c.fill();
      }
    };
    triangle(R_REG.cedez, "#ffffff", "#d42a2a");
    triangle(R_REG.dosTri, "#7d838c", null);
    // passage piéton : carré bleu, triangle blanc, piéton
    {
      const z = zone(R_REG.pieton);
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.roundRect(z.x, z.y, z.l, z.h, 18);
      c.fill();
      c.fillStyle = "#1f5fbf";
      c.beginPath();
      c.roundRect(z.x + 8, z.y + 8, z.l - 16, z.h - 16, 12);
      c.fill();
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.moveTo(z.x + z.l / 2, z.y + 26);
      c.lineTo(z.x + z.l - 26, z.y + z.h - 30);
      c.lineTo(z.x + 26, z.y + z.h - 30);
      c.closePath();
      c.fill();
      c.fillStyle = "#1b1b1b";
      for (let k = 0; k < 4; k++) {
        c.fillRect(z.x + 62 + k * 30, z.y + z.h - 58, 18, 14);
      }
      const px = z.x + z.l / 2;
      const py = z.y + 100;
      c.beginPath();
      c.arc(px + 4, py - 22, 11, 0, 2 * PI);
      c.fill();
      c.lineWidth = 10;
      c.strokeStyle = "#1b1b1b";
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(px + 2, py - 8);
      c.lineTo(px - 4, py + 30);
      c.lineTo(px - 22, py + 58);
      c.moveTo(px - 4, py + 30);
      c.lineTo(px + 18, py + 58);
      c.moveTo(px - 20, py + 10);
      c.lineTo(px + 2, py - 2);
      c.lineTo(px + 22, py + 18);
      c.stroke();
    }
    // arrêt de bus
    {
      const z = zone(R_REG.bus);
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.roundRect(z.x, z.y, z.l, z.h, 22);
      c.fill();
      c.fillStyle = "#1f4e9c";
      c.beginPath();
      c.roundRect(z.x + 10, z.y + 10, z.l - 20, z.h - 20, 16);
      c.fill();
      texte("BUS", z.x + z.l / 2, z.y + 82, z.l - 50, 96, "#ffffff");
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.roundRect(z.x + 60, z.y + 150, z.l - 120, 56, 10);
      c.fill();
      c.fillStyle = "#1f4e9c";
      for (let k = 0; k < 3; k++) {
        c.fillRect(z.x + 72 + k * 40, z.y + 160, 30, 20);
      }
    }
    // sens interdit
    {
      const z = zone(R_REG.interdit);
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(z.x + z.l / 2, z.y + z.h / 2, z.l / 2, 0, 2 * PI);
      c.fill();
      c.fillStyle = "#d42a2a";
      c.beginPath();
      c.arc(z.x + z.l / 2, z.y + z.h / 2, z.l / 2 - 6, 0, 2 * PI);
      c.fill();
      c.fillStyle = "#ffffff";
      c.fillRect(z.x + 40, z.y + z.h / 2 - 20, z.l - 80, 40);
    }
    // plan du quartier
    {
      const z = zone(R_REG.plan);
      c.fillStyle = "#f3efe2";
      c.fillRect(z.x, z.y, z.l, z.h);
      c.fillStyle = "#cfe3c2";
      c.fillRect(z.x + 20, z.y + 30, 60, 50);
      c.fillRect(z.x + 160, z.y + 150, 60, 60);
      c.strokeStyle = "#b8b2a2";
      c.lineWidth = 16;
      const cx = z.x + z.l / 2;
      const cy = z.y + z.h / 2;
      c.beginPath();
      c.arc(cx, cy, 50, 0, 2 * PI);
      c.moveTo(cx, z.y);
      c.lineTo(cx, z.y + z.h);
      c.moveTo(z.x, cy);
      c.lineTo(z.x + z.l, cy);
      c.stroke();
      c.strokeStyle = "#1f4e9c";
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(z.x + 10, z.y + 200);
      c.lineTo(cx - 40, cy + 40);
      c.lineTo(z.x + z.l - 10, z.y + 20);
      c.stroke();
      c.fillStyle = "#e0302a";
      c.beginPath();
      c.arc(cx + 30, cy + 30, 10, 0, 2 * PI);
      c.fill();
      texte("VOUS ÊTES ICI", cx, z.y + z.h - 18, z.l - 30, 22, "#333333");
    }
    // dos rond
    {
      const z = zone(R_REG.dosRond);
      c.fillStyle = "#7d838c";
      c.beginPath();
      c.arc(z.x + z.l / 2, z.y + z.h / 2, z.l / 2, 0, 2 * PI);
      c.fill();
    }
    // affichettes du kiosque
    {
      const z = zone(R_REG.affiche1);
      const g = c.createLinearGradient(0, z.y, 0, z.y + z.h);
      g.addColorStop(0, "#f7c948");
      g.addColorStop(1, "#e2573a");
      c.fillStyle = g;
      c.fillRect(z.x, z.y, z.l, z.h);
      c.fillStyle = "#3a1d5a";
      c.beginPath();
      c.arc(z.x + z.l / 2, z.y + 50, 26, 0, 2 * PI);
      c.fill();
      texte("CIRQUE", z.x + z.l / 2, z.y + 98, z.l - 14, 30, "#ffffff");
      const z2 = zone(R_REG.affiche2);
      c.fillStyle = "#1d6b7a";
      c.fillRect(z2.x, z2.y, z2.l, z2.h);
      c.fillStyle = "#9fe0d0";
      for (let k = 0; k < 5; k++) {
        c.fillRect(z2.x + 10 + k * 21, z2.y + 70 - k * 9, 14, 20 + k * 9);
      }
      texte("CONCERT", z2.x + z2.l / 2, z2.y + 24, z2.l - 14, 26, "#ffffff");
    }
    // bandeau de l'abribus
    {
      const z = zone(R_REG.arret);
      c.fillStyle = "#1f3f7a";
      c.fillRect(z.x, z.y, z.l, z.h);
      texte("ARRÊT  ·  PLACE DE LA LUMIÈRE", z.x + z.l / 2, z.y + z.h / 2 + 2, z.l - 30, 60, "#ffffff");
    }
  });

const AFFICHE = () =>
  toile(`mobilier-affiche-v1|${policeAnton}`, 512, 896, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 896);
    g.addColorStop(0, "#22105a");
    g.addColorStop(0.55, "#b8307a");
    g.addColorStop(1, "#ff9a3c");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 896);
    c.fillStyle = "#ffffff";
    for (let k = 0; k < 40; k++) {
      c.globalAlpha = 0.4 + 0.6 * hasard(k * 1.7);
      c.fillRect(hasard(k * 3.1) * 512, hasard(k * 5.3) * 400, 3, 3);
    }
    c.globalAlpha = 1;
    c.fillStyle = "#ffe9a8";
    c.beginPath();
    c.arc(256, 380, 120, 0, 2 * PI);
    c.fill();
    c.fillStyle = "#3a1650";
    for (let k = 0; k < 9; k++) {
      const h = 120 + hasard(k * 2.7) * 220;
      c.fillRect(k * 58 - 6, 896 - h - 120, 52, h + 120);
    }
    c.fillStyle = "#ffd36a";
    for (let k = 0; k < 60; k++) {
      const x = Math.floor(hasard(k * 4.1) * 9) * 58 + 6 + Math.floor(hasard(k * 6.7) * 3) * 14;
      const y = 896 - 60 - hasard(k * 8.3) * 260;
      c.fillRect(x, y, 8, 10);
    }
    c.fillStyle = "#ffffff";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `140px ${policeAnton}`;
    c.fillText("NUITS", 256, 130);
    c.font = `56px ${policeAnton}`;
    c.fillText("DE LA VILLE", 256, 220);
    c.font = `30px ${policeAnton}`;
    c.fillText("EXPOSITION · ENTRÉE LIBRE", 256, 856);
  });
const MAGAZINES = () =>
  toile("mobilier-magazines-v1", 512, 256, (c) => {
    c.fillStyle = "#ffe6b0";
    c.fillRect(0, 0, 512, 256);
    const coul = ["#e2573a", "#2f6fb8", "#f2c21b", "#3c8a5a", "#c2307a", "#5bb5c9", "#ffffff", "#7a3fa0"];
    for (let r = 0; r < 3; r++) {
      c.fillStyle = "#8a5a32";
      c.fillRect(0, 78 + r * 84, 512, 6);
      for (let k = 0; k < 9; k++) {
        const i = r * 9 + k;
        const x = 8 + k * 56;
        const y = 10 + r * 84;
        c.fillStyle = coul[Math.floor(hasard(i * 2.3) * coul.length)];
        c.fillRect(x, y, 48, 66);
        c.fillStyle = "rgba(255,255,255,0.85)";
        c.fillRect(x + 4, y + 5, 40, 9);
        c.fillStyle = "rgba(0,0,0,0.35)";
        c.beginPath();
        c.arc(x + 24, y + 40, 10 + hasard(i) * 6, 0, 2 * PI);
        c.fill();
      }
    }
  });
const ENSEIGNE = () =>
  toile(`mobilier-presse-v1|${policeAnton}`, 512, 96, (c) => {
    c.fillStyle = "#1d4a36";
    c.fillRect(0, 0, 512, 96);
    c.strokeStyle = "#e7c46a";
    c.lineWidth = 5;
    c.strokeRect(6, 6, 500, 84);
    c.fillStyle = "#fff4d0";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `62px ${policeAnton}`;
    c.fillText("PRESSE · JOURNAUX", 256, 52);
  });
const ROND = () =>
  toile("mobilier-rond-v1", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.6)");
    g.addColorStop(0.65, "rgba(255,255,255,0.18)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// ───────────────────────────── Matières ─────────────────────────────
let matHalo: THREE.ShaderMaterial | null = null;
// Halo doux toujours face caméra (instancié) : additif, s'efface avec la distance.
const haloMat = () => {
  if (!matHalo) {
    matHalo = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vCouleur;
        varying float vFondu;
        void main() {
          vUv = uv;
          vCouleur = instanceColor;
          vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float s = length(instanceMatrix[0].xyz);
          float d = length(c.xyz);
          c.xyz += normalize(-c.xyz) * min(s * 0.45, d * 0.4);
          c.xy += position.xy * s;
          vFondu = 1.0 - smoothstep(60.0, 150.0, d);
          gl_Position = projectionMatrix * c;
        }`,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vCouleur;
        varying float vFondu;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float a = pow(max(0.0, 1.0 - d), 2.4);
          gl_FragColor = vec4(vCouleur * a * vFondu, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
  }
  return matHalo;
};
const mats = new Map<string, THREE.Material>();
const enCache = <T extends THREE.Material>(k: string, f: () => T): T => {
  let m = mats.get(k);
  if (!m) {
    m = f();
    mats.set(k, m);
  }
  return m as T;
};
const peinture = (c: string) => enCache(`peinture|${c}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0.12 }));
const matDetailsAuto = () => enCache("autoDetails", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.08 }));
const matVitres = () => enCache("autoVitres", () => new THREE.MeshStandardMaterial({ color: "#2b3a52", roughness: 0.08, metalness: 0.3 }));

// ───────────────────────────── La voiture détaillée ─────────────────────────────
type GeosVoiture = { readonly carro: THREE.BufferGeometry; readonly details: THREE.BufferGeometry; readonly vitres: THREE.BufferGeometry };
let voitureCache: GeosVoiture | null = null;
const PHARES_L: readonly V3[] = [
  [1.805, 0.86, 0.55],
  [1.805, 0.86, -0.55],
];
const FEUX_AR_L: readonly V3[] = [
  [-1.805, 0.86, 0.56],
  [-1.805, 0.86, -0.56],
];
const voitureGeos = (): GeosVoiture => {
  if (voitureCache) {
    return voitureCache;
  }
  const C = new Moule();
  const D = new Moule();
  const V = new Moule();
  const B = "#ffffff";
  // caisse (profil latéral extrudé, arêtes biseautées), largeur totale 1,70
  C.met(
    gProfil(
      "caisse",
      [
        [-1.76, 0.34],
        [1.74, 0.34],
        [1.8, 0.5],
        [1.8, 0.8],
        [1.7, 0.94],
        [0.85, 1.02],
        [-1.3, 1.04],
        [-1.74, 1.0],
        [-1.8, 0.8],
        [-1.8, 0.48],
      ],
      1.62,
      0.04,
    ),
    B,
  );
  // habitacle vitré + toit + montants
  V.met(
    gProfil(
      "serre",
      [
        [0.85, 1.0],
        [0.2, 1.7],
        [-0.92, 1.7],
        [-1.42, 1.02],
      ],
      1.36,
      0.03,
    ),
    B,
  );
  C.boite([1.18, 0.09, 1.46], B, [-0.36, 1.735, 0], undefined, 0.04);
  for (const z of [-0.7, 0.7]) {
    C.barre([0.86, 1.0, z], [0.21, 1.71, z], 0.07, B);
    C.barre([-0.93, 1.71, z], [-1.43, 1.03, z], 0.07, B);
    const zs = z > 0 ? 0.718 : -0.718;
    C.boite([2.25, 0.06, 0.03], B, [-0.3, 1.05, zs], undefined, 0.01);
    C.boite([1.16, 0.05, 0.03], B, [-0.36, 1.69, zs], undefined, 0.01);
    C.boite([0.1, 0.64, 0.03], B, [-0.32, 1.37, zs], undefined, 0.01);
    C.met(gBoite(0.85, 0.2, 0.03, 0.01), B, [-1.1, 1.31, zs], [0, 0, Math.atan2(-0.68, -0.5)]);
    C.met(gBoite(0.8, 0.1, 0.03, 0.01), B, [0.58, 1.31, zs], [0, 0, Math.atan2(0.71, -0.65)]);
    // rétroviseurs
    C.boite([0.16, 0.11, 0.1], B, [0.66, 1.12, z > 0 ? 0.95 : -0.95], undefined, 0.03);
    D.boite([0.08, 0.04, 0.12], "#1a1c21", [0.68, 1.1, z > 0 ? 0.87 : -0.87], undefined, 0.01);
  }
  // passages de roue, pneus, jantes
  for (const x of [-1.15, 1.15]) {
    D.cyl(0.5, 0.5, 1.705, "#0d0e11", [x, 0.42, 0], [PI / 2, 0, 0], 18);
    for (const sz of [-1, 1]) {
      D.cyl(0.42, 0.42, 0.26, "#1b1c21", [x, 0.42, sz * 0.79], [PI / 2, 0, 0], 18);
      D.cyl(0.27, 0.27, 0.27, "#c3c8d0", [x, 0.42, sz * 0.795], [PI / 2, 0, 0], 16);
      D.cyl(0.19, 0.19, 0.275, "#4d525b", [x, 0.42, sz * 0.795], [PI / 2, 0, 0], 14);
      D.cyl(0.075, 0.075, 0.285, "#e0e3e8", [x, 0.42, sz * 0.795], [PI / 2, 0, 0], 10);
      for (let k = 0; k < 5; k++) {
        const an = (k * 2 * PI) / 5;
        D.boite([0.05, 0.19, 0.012], "#c3c8d0", [x + Math.sin(an) * 0.1, 0.42 + Math.cos(an) * 0.1, sz * 0.932], [0, 0, -an], 0.004);
      }
    }
  }
  // pare-chocs, calandre, optiques, plaques
  D.boite([0.18, 0.22, 1.74], "#2b2d33", [1.8, 0.48, 0], undefined, 0.05);
  D.boite([0.18, 0.22, 1.74], "#2b2d33", [-1.8, 0.48, 0], undefined, 0.05);
  D.boite([0.05, 0.15, 0.86], "#17191d", [1.83, 0.73, 0], undefined, 0.015);
  D.boite([0.055, 0.025, 0.84], "#9aa0aa", [1.835, 0.73, 0], undefined, 0.008);
  for (const p of PHARES_L) {
    D.boite([0.07, 0.13, 0.36], "#dfe6ee", p, undefined, 0.03);
  }
  for (const p of FEUX_AR_L) {
    D.boite([0.07, 0.15, 0.36], "#a3141e", p, undefined, 0.03);
  }
  for (const sx of [-1, 1]) {
    D.boite([0.03, 0.13, 0.5], "#f1f1ec", [sx * 1.905, 0.5, 0], undefined, 0.01);
    D.boite([0.032, 0.13, 0.06], "#2a4fb0", [sx * 1.905, 0.5, sx * 0.22], undefined, 0.005);
  }
  // lignes de portières, poignées, bas de caisse, essuie-glaces, pot d'échappement
  for (const x of [0.62, -0.42]) {
    D.boite([0.018, 0.56, 1.705], "#1a1c21", [x, 0.72, 0], undefined, 0.004);
  }
  for (const x of [0.36, -0.66]) {
    D.boite([0.15, 0.035, 1.716], "#c9ccd2", [x, 0.93, 0], undefined, 0.008);
  }
  D.boite([2.0, 0.08, 1.705], "#23252b", [0, 0.4, 0], undefined, 0.02);
  D.boite([3.2, 0.1, 1.4], "#101114", [0, 0.3, 0], undefined, 0.02);
  for (const z of [-0.3, 0.3]) {
    D.boite([0.03, 0.02, 0.5], "#111214", [0.8, 1.08, z], [0, 0.25, 0], 0.005);
  }
  D.cyl(0.04, 0.04, 0.16, "#777b82", [-1.86, 0.32, -0.5], [0, 0, PI / 2], 8);
  voitureCache = { carro: C.fusion(), details: D.fusion(), vitres: V.fusion() };
  return voitureCache;
};

// Voiture détaillée : avant vers +x local, longueur ~3,6, roues r 0,42 (comme Voiture de Decors.tsx).
export const VoitureDetail: React.FC<{ readonly p: V3; readonly r?: number; readonly c: string; readonly phares?: number }> = ({ p, r = 0, c, phares = 0 }) => {
  const g = voitureGeos();
  const on = phares > 0.05;
  const k = Math.min(1, phares);
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <mesh geometry={g.carro} material={peinture(c)} castShadow receiveShadow />
      <mesh geometry={g.details} material={matDetailsAuto()} castShadow receiveShadow />
      <mesh geometry={g.vitres} material={matVitres()} castShadow receiveShadow />
      {on ? (
        <>
          {PHARES_L.map((q, i) => (
            <group key={`p${i}`} position={[q[0] + 0.006, q[1], q[2]]}>
              <mesh>
                <boxGeometry args={[0.075, 0.135, 0.365]} />
                <meshBasicMaterial color={new THREE.Color(2.6 * k, 2.45 * k, 2.1 * k)} toneMapped={false} />
              </mesh>
              <mesh position={[0.12, 0, 0]}>
                <sphereGeometry args={[0.2, 12, 10]} />
                <meshBasicMaterial color="#fff4d0" transparent opacity={0.3 * k} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
              </mesh>
            </group>
          ))}
          {FEUX_AR_L.map((q, i) => (
            <mesh key={`f${i}`} position={[q[0] - 0.006, q[1], q[2]]}>
              <boxGeometry args={[0.075, 0.155, 0.365]} />
              <meshBasicMaterial color={new THREE.Color(1.8 * k, 0.08, 0.1)} toneMapped={false} />
            </mesh>
          ))}
        </>
      ) : null}
    </group>
  );
};

// ───────────────────────────── Briques instanciées ─────────────────────────────
const matrice = (p: V3, ry: number) => M4(p, [0, ry, 0]);

const Troupe: React.FC<{ readonly geo: THREE.BufferGeometry; readonly mat: THREE.Material; readonly poses: readonly Pose[]; readonly couleurs?: readonly string[] }> = ({ geo, mat, poses, couleurs }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = ref.current;
    if (!o) {
      return;
    }
    poses.forEach((q, i) => {
      o.setMatrixAt(i, matrice(q.p, q.ry));
      if (couleurs) {
        o.setColorAt(i, new THREE.Color(couleurs[i]));
      }
    });
    o.instanceMatrix.needsUpdate = true;
    if (o.instanceColor) {
      o.instanceColor.needsUpdate = true;
    }
    o.computeBoundingSphere();
  }, [poses, couleurs]);
  return <instancedMesh ref={ref} args={[geo, mat, poses.length]} receiveShadow />;
};

type Feu = { readonly m: THREE.Matrix4; readonly on: boolean; readonly cOn: THREE.Color; readonly cOff: THREE.Color };
// Deux maillages instanciés : les lumières allumées (matière lumineuse) et les éteintes (verre sombre).
const Feux: React.FC<{ readonly feux: readonly Feu[] }> = ({ feux }) => {
  const refOn = useRef<THREE.InstancedMesh>(null);
  const refOff = useRef<THREE.InstancedMesh>(null);
  const matOn = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const matOff = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.1 }), []);
  useLayoutEffect(() => {
    const a = refOn.current;
    const b = refOff.current;
    if (!a || !b) {
      return;
    }
    feux.forEach((f, i) => {
      a.setMatrixAt(i, f.on ? f.m : ZERO);
      b.setMatrixAt(i, f.on ? ZERO : f.m);
      a.setColorAt(i, f.cOn);
      b.setColorAt(i, f.cOff);
    });
    for (const o of [a, b]) {
      o.instanceMatrix.needsUpdate = true;
      if (o.instanceColor) {
        o.instanceColor.needsUpdate = true;
      }
      o.computeBoundingSphere();
    }
  }, [feux]);
  return (
    <>
      <instancedMesh ref={refOn} args={[gBoule(20), matOn, feux.length]} />
      <instancedMesh ref={refOff} args={[gBoule(20), matOff, feux.length]} />
    </>
  );
};

type Lueur = { readonly p: V3; readonly s: number; readonly c: THREE.Color };
const Halos: React.FC<{ readonly halos: readonly Lueur[]; readonly max: number }> = ({ halos, max }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const o = ref.current;
    if (!o) {
      return;
    }
    for (let i = 0; i < max; i++) {
      const h = halos[i];
      o.setMatrixAt(i, h ? M4(h.p, [0, 0, 0], [h.s, h.s, h.s]) : ZERO);
      o.setColorAt(i, h ? h.c : new THREE.Color(0, 0, 0));
    }
    o.instanceMatrix.needsUpdate = true;
    if (o.instanceColor) {
      o.instanceColor.needsUpdate = true;
    }
  }, [halos, max]);
  return <instancedMesh ref={ref} args={[gPlan(2, 2), haloMat(), max]} frustumCulled={false} renderOrder={5} />;
};
// Flaques de lumière au sol sous les lampadaires (disques additifs).
const Flaques: React.FC<{ readonly flaques: readonly Lueur[]; readonly max: number }> = ({ flaques, max }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: ROND(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), []);
  useLayoutEffect(() => {
    const o = ref.current;
    if (!o) {
      return;
    }
    for (let i = 0; i < max; i++) {
      const h = flaques[i];
      o.setMatrixAt(i, h ? M4(h.p, [-PI / 2, 0, 0], [h.s, h.s, 1]) : ZERO);
      o.setColorAt(i, h ? h.c : new THREE.Color(0, 0, 0));
    }
    o.instanceMatrix.needsUpdate = true;
    if (o.instanceColor) {
      o.instanceColor.needsUpdate = true;
    }
  }, [flaques, max]);
  return <instancedMesh ref={ref} args={[gPlan(2, 2), mat, max]} frustumCulled={false} renderOrder={4} />;
};

// Voitures garées : trois maillages instanciés (carrosserie colorée, détails, vitres).
const Garees: React.FC<{ readonly autos: readonly Auto[] }> = ({ autos }) => {
  const g = voitureGeos();
  const carro = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.32, metalness: 0.12 }), []);
  const couleurs = useMemo(() => autos.map((a) => a.c), [autos]);
  return (
    <>
      <Troupe geo={g.carro} mat={carro} poses={autos} couleurs={couleurs} />
      <Troupe geo={g.details} mat={matDetailsAuto()} poses={autos} />
      <Troupe geo={g.vitres} mat={matVitres()} poses={autos} />
    </>
  );
};

// Panneau lumineux (affiche, vitrine, enseigne) : allumé = très clair (bloom), éteint = sombre.
const Lumineux: React.FC<{ readonly geo: THREE.BufferGeometry; readonly tex: THREE.Texture; readonly on: boolean; readonly force: number }> = ({ geo, tex, on, force }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  mat.color.setRGB(on ? force : 0.07, on ? force : 0.075, on ? force : 0.095);
  return <mesh geometry={geo} material={mat} />;
};

// ───────────────────────────── Le module ─────────────────────────────
const CHAUD_GLOBE = new THREE.Color(2.5, 2.15, 1.6);
const GLOBE_ETEINT = new THREE.Color("#4c556b");
const HALO_CHAUD = new THREE.Color(1.0, 0.7, 0.38);
const FLAQUE_CHAUDE = new THREE.Color(0.36, 0.24, 0.11);

export const MobilierVille: React.FC<{ readonly extinction?: number; readonly mouille?: number }> = ({ extinction = 0, mouille = 0 }) => {
  const I = implantation();
  const D = decor(I);
  const lampesA = useMemo(() => I.lampes.filter((l) => l.type === 0), [I]);
  const lampesB = useMemo(() => I.lampes.filter((l) => l.type === 1), [I]);
  const matDecor = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 - 0.42 * mouille, metalness: 0.04 }), [mouille]);
  const matFonte = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 - 0.3 * mouille, metalness: 0.35 }), [mouille]);
  const matPanneaux = useMemo(() => new THREE.MeshStandardMaterial({ map: ATLAS(), alphaTest: 0.5, roughness: 0.5, metalness: 0.1 }), []);
  const matVerre = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9d4e6", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide }), []);

  // Panneaux lumineux (géométries en coordonnées du monde).
  const lum = useMemo(() => {
    const A = new Moule();
    A.dans(I.abribus.p, I.abribus.ry, () => {
      A.met(gPlan(0.95, 1.78), "#ffffff", [-1.95 + 0.092, 1.24, -0.02], [0, PI / 2, 0]);
      A.met(gPlan(0.95, 1.78), "#ffffff", [-1.95 - 0.092, 1.24, -0.02], [0, -PI / 2, 0]);
    });
    const K = new Moule();
    K.dans(I.kiosque.p, I.kiosque.ry, () => K.met(gPlan(1.9, 0.86), "#ffffff", [0, 1.5, 0.856]));
    const E = new Moule();
    E.dans(I.kiosque.p, I.kiosque.ry, () => E.met(gPlan(2.12, 0.32), "#ffffff", [0, 2.66, 1.035]));
    return { affiche: A.fusion(), vitrine: K.fusion(), enseigne: E.fusion() };
  }, [I]);

  // Ce qui dépend de l'extinction : globes, feux, halos, flaques.
  const lumieres = useMemo(() => {
    const feux: Feu[] = [];
    const halos: Lueur[] = [];
    const flaques: Lueur[] = [];
    I.lampes.forEach((l) => {
      const on = allumee(l.p, extinction, l.g);
      const globes = l.type === 0 ? [GLOBE_A] : GLOBES_B;
      for (const gl of globes) {
        const w = ajoute(l.p, gl.l, l.ry);
        feux.push({ m: M4(w, [0, 0, 0], [gl.r, gl.r, gl.r]), on, cOn: CHAUD_GLOBE, cOff: GLOBE_ETEINT });
        if (on) {
          halos.push({ p: w, s: l.type === 0 ? 1.4 : 1.1, c: HALO_CHAUD.clone().multiplyScalar(l.type === 0 ? 0.5 : 0.42) });
        }
      }
      if (on) {
        const d = Math.hypot(l.p[0], l.p[2]);
        const f = 1 - Math.min(1, Math.max(0, (d - 50) / 60));
        if (f > 0.02) {
          flaques.push({ p: [l.p[0], 0.17, l.p[2]], s: l.type === 0 ? 3.6 : 3.1, c: FLAQUE_CHAUDE.clone().multiplyScalar(f) });
        }
      }
    });
    I.signaux.forEach((s) => {
      const on = allumee(s.p, extinction, s.g);
      for (const le of lentillesSignal(s)) {
        const w = ajoute(s.p, le.l, s.ry);
        const allume = on && le.actif;
        feux.push({ m: M4(w, [0, s.ry, 0], le.sc), on: allume, cOn: FEU_ALLUME[le.couleur], cOff: FEU_ETEINT[le.couleur] });
        if (allume) {
          halos.push({ p: w, s: 0.55, c: FEU_ALLUME[le.couleur].clone().multiplyScalar(0.14) });
        }
      }
    });
    const kiosque = allumee(I.kiosque.p, extinction, 900);
    const abribus = allumee(I.abribus.p, extinction, 901);
    return { feux, halos, flaques, kiosque, abribus };
  }, [I, extinction]);
  const maxHalos = useMemo(() => I.lampes.reduce((n, l) => n + (l.type === 0 ? 1 : 2), 0) + I.signaux.length * 10, [I]);

  return (
    <group>
      <mesh geometry={D.pres} material={matDecor} receiveShadow />
      <mesh geometry={D.loin} material={matDecor} receiveShadow />
      <mesh geometry={D.panneaux} material={matPanneaux} receiveShadow />
      <mesh geometry={D.vitres} material={matVerre} renderOrder={3} />
      <Troupe geo={geoLampeA()} mat={matFonte} poses={lampesA} />
      <Troupe geo={geoLampeB()} mat={matFonte} poses={lampesB} />
      <Feux feux={lumieres.feux} />
      <Halos halos={lumieres.halos} max={maxHalos} />
      <Flaques flaques={lumieres.flaques} max={I.lampes.length} />
      <Garees autos={I.autos} />
      <Lumineux geo={lum.affiche} tex={AFFICHE()} on={lumieres.abribus} force={1.35} />
      <Lumineux geo={lum.vitrine} tex={MAGAZINES()} on={lumieres.kiosque} force={1.15} />
      <Lumineux geo={lum.enseigne} tex={ENSEIGNE()} on={lumieres.kiosque} force={1.7} />
    </group>
  );
};
