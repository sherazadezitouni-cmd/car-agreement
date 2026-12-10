import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { boite } from "../Perso";
import { toile } from "../dessins";
import type { V3 } from "../poses";
import { policeAnton } from "../../troupe/Kit";
import { hasard, PI } from "./plan";

// Le matériel de sécurité autour du Géant (module « Sécurité ») :
//  - EquipementProjecteur : pylône en treillis + plateforme + échelle à crinoline + lests + groupe électrogène rayé
//    jaune et noir + câble, dans le repère local du mât du projecteur k (+z local vers le Géant, y = 0 au sol) ;
//  - TeteProjecteur : la tête de projecteur de stade (3 × 2 cellules, ailettes, étrier), lentille vers +z local ;
//  - SecuritePlace : barrières Vauban (r 4,55), plaques DANGER, panneaux DANGER sur pied, cônes, sacs de sable,
//    poste de sécurité blanc à toit bleu.
// Tout ce qui se répète est fusionné en une seule géométrie à couleurs de sommets (peu d'appels de dessin).
// Les lumières de sécurité (projecteurs, voyants, poste) ne s'éteignent jamais avec la ville.

// ───────────── Outils : fusion de pièces colorées ─────────────
type Teinte = string | readonly [string, number]; // couleur, ou [couleur, intensité] pour les pièces lumineuses (> 1 = bloom)

const M = (p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), new THREE.Vector3(s[0], s[1], s[2]));

const couleur = (c: Teinte) => {
  const k = typeof c === "string" ? new THREE.Color(c) : new THREE.Color(c[0]).multiplyScalar(c[1]);
  return k;
};

class Fab {
  private parts: THREE.BufferGeometry[] = [];
  private base = new THREE.Matrix4();
  constructor(private readonly uv = false) {}
  ajoute(g: THREE.BufferGeometry, m: THREE.Matrix4, c: Teinte) {
    const h = g.clone();
    for (const n of Object.keys(h.attributes)) {
      if (n !== "position" && n !== "normal" && !(this.uv && n === "uv")) {
        h.deleteAttribute(n);
      }
    }
    if (!h.index) {
      const n = h.attributes.position.count;
      h.setIndex(Array.from({ length: n }, (_, i) => i));
    }
    h.applyMatrix4(this.base.clone().multiply(m));
    const k = couleur(c);
    const n = h.attributes.position.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = k.r;
      a[i * 3 + 1] = k.g;
      a[i * 3 + 2] = k.b;
    }
    h.setAttribute("color", new THREE.BufferAttribute(a, 3));
    this.parts.push(h);
  }
  // pavé (arrondi si r > 0)
  b(t: V3, p: V3, c: Teinte, r = 0.02, rot: V3 = [0, 0, 0]) {
    const g = r > 0.004 ? boite(t[0], t[1], t[2], r) : new THREE.BoxGeometry(t[0], t[1], t[2]);
    this.ajoute(g, M(p, rot), c);
  }
  // cylindre (axe y)
  cyl(rh: number, rb: number, h: number, p: V3, c: Teinte, rot: V3 = [0, 0, 0], seg = 12) {
    this.ajoute(new THREE.CylinderGeometry(rh, rb, h, seg), M(p, rot), c);
  }
  // tube le long d'un chemin
  tube(pts: readonly V3[], r: number, c: Teinte, n = 48) {
    const courbe = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2])));
    this.ajoute(new THREE.TubeGeometry(courbe, n, r, 6, false), new THREE.Matrix4(), c);
  }
  tore(R: number, r: number, arc: number, p: V3, rot: V3, c: Teinte) {
    this.ajoute(new THREE.TorusGeometry(R, r, 6, 14, arc), M(p, rot), c);
  }
  plan(l: number, h: number, p: V3, rot: V3, c: Teinte = "#ffffff") {
    this.ajoute(new THREE.PlaneGeometry(l, h), M(p, rot), c);
  }
  // barre droite entre deux points (section carrée e)
  barre(a: V3, b: V3, e: number, c: Teinte) {
    const va = new THREE.Vector3(a[0], a[1], a[2]);
    const vb = new THREE.Vector3(b[0], b[1], b[2]);
    const d = vb.clone().sub(va);
    const L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const m = new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1));
    this.ajoute(new THREE.BoxGeometry(e, L, e), m, c);
  }
  // dessine dans un sous-repère
  dans(m: THREE.Matrix4, f: () => void) {
    const ancien = this.base;
    this.base = ancien.clone().multiply(m);
    f();
    this.base = ancien;
  }
  vide() {
    return this.parts.length === 0;
  }
  fin() {
    const g = this.parts.length ? mergeGeometries(this.parts, false) : new THREE.BufferGeometry();
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    if (!g) {
      throw new Error("fusion impossible");
    }
    g.computeBoundingSphere();
    return g;
  }
}

// Matériaux partagés
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 });
const MAT_LUM = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const matTex = new Map<string, THREE.Material>();
const matTexture = (t: THREE.Texture, lumineux = false) => {
  const k = `${t.uuid}|${lumineux}`;
  let m = matTex.get(k);
  if (!m) {
    m = lumineux
      ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })
      : new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 });
    matTex.set(k, m);
  }
  return m;
};

// ───────────── Textures (canvas) ─────────────
const rayures = () =>
  toile(
    "secu|rayures",
    256,
    64,
    (c) => {
      c.fillStyle = "#f2b51c";
      c.fillRect(0, 0, 256, 64);
      c.fillStyle = "#15151a";
      for (let x = -64; x < 320; x += 64) {
        c.beginPath();
        c.moveTo(x, 64);
        c.lineTo(x + 32, 64);
        c.lineTo(x + 96, 0);
        c.lineTo(x + 64, 0);
        c.closePath();
        c.fill();
      }
    },
    [3, 1],
  );

const triangle = (c: CanvasRenderingContext2D, x: number, y: number, s: number, fond: string, encre: string) => {
  c.fillStyle = encre;
  c.beginPath();
  c.moveTo(x, y - s * 0.6);
  c.lineTo(x + s * 0.62, y + s * 0.5);
  c.lineTo(x - s * 0.62, y + s * 0.5);
  c.closePath();
  c.fill();
  c.fillStyle = fond;
  c.beginPath();
  c.moveTo(x, y - s * 0.38);
  c.lineTo(x + s * 0.46, y + s * 0.4);
  c.lineTo(x - s * 0.46, y + s * 0.4);
  c.closePath();
  c.fill();
  c.fillStyle = encre;
  c.font = `${Math.round(s * 0.62)}px ${policeAnton}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText("!", x, y + s * 0.1);
};

const ajuste = (c: CanvasRenderingContext2D, texte: string, taille: number, largeur: number) => {
  let t = taille;
  c.font = `${t}px ${policeAnton}`;
  while (c.measureText(texte).width > largeur && t > 10) {
    t -= 2;
    c.font = `${t}px ${policeAnton}`;
  }
};

// Panneau jaune DANGER sur pied (comme les « PELIGRO » de l'original)
const texPanneau = () =>
  toile(`secu|panneau|${policeAnton}`, 512, 384, (c) => {
    c.fillStyle = "#ffd21f";
    c.fillRect(0, 0, 512, 384);
    c.strokeStyle = "#141414";
    c.lineWidth = 16;
    c.strokeRect(14, 14, 484, 356);
    c.lineWidth = 4;
    c.strokeRect(32, 32, 448, 320);
    triangle(c, 112, 124, 120, "#ffd21f", "#141414");
    c.fillStyle = "#d11a1a";
    c.textAlign = "left";
    c.textBaseline = "middle";
    ajuste(c, "DANGER", 118, 290);
    c.fillText("DANGER", 186, 132);
    c.fillStyle = "#141414";
    c.textAlign = "center";
    ajuste(c, "NE JAMAIS ÉTEINDRE", 54, 420);
    c.fillText("NE JAMAIS ÉTEINDRE", 256, 250);
    ajuste(c, "LES LUMIÈRES", 54, 420);
    c.fillText("LES LUMIÈRES", 256, 308);
  });

// Plaque jaune sur les barrières
const texPlaque = () =>
  toile(`secu|plaque|${policeAnton}`, 512, 160, (c) => {
    c.fillStyle = "#ffd21f";
    c.fillRect(0, 0, 512, 160);
    c.fillStyle = "#141414";
    for (let x = -40; x < 560; x += 40) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 20, 0);
      c.lineTo(x + 8, 18);
      c.lineTo(x - 12, 18);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(x, 142);
      c.lineTo(x + 20, 142);
      c.lineTo(x + 8, 160);
      c.lineTo(x - 12, 160);
      c.closePath();
      c.fill();
    }
    triangle(c, 58, 80, 70, "#ffd21f", "#141414");
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillStyle = "#c81414";
    ajuste(c, "DANGER", 54, 300);
    c.fillText("DANGER", 104, 58);
    c.fillStyle = "#141414";
    ajuste(c, "NE JAMAIS ÉTEINDRE", 40, 390);
    c.fillText("NE JAMAIS ÉTEINDRE", 104, 108);
  });

// Étiquette DANGER du générateur (fond noir, texte jaune, éclair)
const texGenerateur = (k: number) =>
  toile(`secu|gen|${k}|${policeAnton}`, 512, 256, (c) => {
    c.fillStyle = "#16161a";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#ffd21f";
    c.fillRect(10, 10, 492, 236);
    c.fillStyle = "#16161a";
    c.fillRect(22, 22, 468, 212);
    // éclair dans un triangle
    c.fillStyle = "#ffd21f";
    c.beginPath();
    c.moveTo(96, 40);
    c.lineTo(168, 176);
    c.lineTo(24, 176);
    c.closePath();
    c.fill();
    c.fillStyle = "#16161a";
    c.beginPath();
    c.moveTo(104, 78);
    c.lineTo(78, 128);
    c.lineTo(98, 128);
    c.lineTo(86, 164);
    c.lineTo(122, 112);
    c.lineTo(102, 112);
    c.lineTo(116, 78);
    c.closePath();
    c.fill();
    c.fillStyle = "#ffd21f";
    c.textAlign = "left";
    c.textBaseline = "middle";
    ajuste(c, "DANGER", 96, 300);
    c.fillText("DANGER", 190, 96);
    c.fillStyle = "#ffffff";
    ajuste(c, "HAUTE TENSION", 48, 300);
    c.fillText("HAUTE TENSION", 190, 168);
    c.fillStyle = "#ffd21f";
    c.textAlign = "center";
    ajuste(c, `GROUPE ${k + 1}`, 34, 200);
    c.fillText(`GROUPE ${k + 1}`, 96, 212);
  });

const texSecurite = () =>
  toile(`secu|enseigne|${policeAnton}`, 512, 96, (c) => {
    c.fillStyle = "#1c3c94";
    c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#ffffff";
    // petit bouclier
    c.beginPath();
    c.moveTo(40, 16);
    c.lineTo(76, 16);
    c.lineTo(76, 50);
    c.quadraticCurveTo(76, 72, 58, 82);
    c.quadraticCurveTo(40, 72, 40, 50);
    c.closePath();
    c.fill();
    c.fillStyle = "#1c3c94";
    c.fillRect(54, 26, 8, 40);
    c.fillRect(44, 40, 28, 8);
    c.fillStyle = "#ffffff";
    c.textAlign = "center";
    c.textBaseline = "middle";
    ajuste(c, "SÉCURITÉ", 72, 360);
    c.fillText("SÉCURITÉ", 282, 52);
  });

const texHalo = () =>
  toile("secu|halo", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,248,225,1)");
    g.addColorStop(0.25, "rgba(255,240,200,0.55)");
    g.addColorStop(0.6, "rgba(255,230,180,0.12)");
    g.addColorStop(1, "rgba(255,230,180,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

// ───────────── Couleurs ─────────────
const ACIER = "#a7afbb";
const ACIER_F = "#7e8693";
const NOIR = "#17181c";
const JAUNE = "#f2b51c";
const JAUNE_F = "#d99a12";
const BETON = "#a3a19b";
const GALVA = "#b7bec8";
const ROUGE_LUM: Teinte = ["#ff2a1a", 3];

// ───────────── Le pylône en treillis + générateur (géométrie commune aux 6 projecteurs) ─────────────
const S = 0.43; // demi-section du pylône (section ~0,86 m)
const HAUT_PYLONE = 5.47;
const PLATE = 5.5; // dessus de la plateforme ≈ 5,54
const G: V3 = [0.9, 0.45, 0.4]; // centre du générateur

const construitEquipement = () => {
  const f = new Fab();
  const lum = new Fab();
  // lests en béton aux quatre pieds + platines boulonnées
  for (const [x, z] of [
    [S, S],
    [-S, S],
    [S, -S],
    [-S, -S],
  ] as const) {
    f.b([0.36, 0.3, 0.36], [x, 0.15, z], BETON, 0.03);
    f.b([0.22, 0.03, 0.22], [x, 0.315, z], ACIER_F, 0.005);
    for (const [bx, bz] of [
      [-0.07, -0.07],
      [0.07, -0.07],
      [-0.07, 0.07],
      [0.07, 0.07],
    ] as const) {
      f.cyl(0.014, 0.014, 0.04, [x + bx, 0.34, z + bz], NOIR, [0, 0, 0], 6);
    }
  }
  // gros lest empilé à côté (avec anneaux de levage)
  f.b([0.9, 0.38, 0.62], [-1.05, 0.19, 0.0], BETON, 0.05);
  f.b([0.8, 0.34, 0.56], [-1.05, 0.55, 0.02], "#9a978f", 0.05);
  f.tore(0.06, 0.012, PI, [-1.05, 0.72, 0.02], [0, 0, 0], ACIER_F);
  f.b([0.92, 0.04, 0.04], [-1.05, 0.39, -0.31], "#e8c020", 0.005); // bande peinte
  // les 4 montants
  for (const [x, z] of [
    [S, S],
    [-S, S],
    [S, -S],
    [-S, -S],
  ] as const) {
    f.b([0.085, HAUT_PYLONE - 0.3, 0.085], [x, 0.3 + (HAUT_PYLONE - 0.3) / 2, z], ACIER, 0.012);
  }
  // ceintures horizontales et croisillons en X sur les 4 faces
  const niveaux = [0.42, 1.27, 2.12, 2.97, 3.82, 4.67, HAUT_PYLONE - 0.04];
  for (let face = 0; face < 4; face++) {
    const ry = (face * PI) / 2;
    f.dans(M([0, 0, 0], [0, ry, 0]), () => {
      for (const y of niveaux) {
        f.b([2 * S, 0.06, 0.05], [0, y, S], ACIER, 0);
      }
      for (let i = 0; i < niveaux.length - 1; i++) {
        const y0 = niveaux[i];
        const y1 = niveaux[i + 1];
        f.barre([-S + 0.03, y0, S], [S - 0.03, y1, S], 0.04, ACIER_F);
        f.barre([S - 0.03, y0, S], [-S + 0.03, y1, S], 0.04, ACIER_F);
      }
    });
  }
  // plateforme (caillebotis) et garde-corps
  f.b([1.9, 0.08, 1.9], [0, PLATE, 0], "#3c4048", 0.02);
  for (let i = -4; i <= 4; i++) {
    f.b([0.025, 0.012, 1.86], [i * 0.2, PLATE + 0.045, 0], "#596070", 0);
  }
  f.b([1.9, 0.12, 0.03], [0, PLATE + 0.1, 0.94], JAUNE, 0); // plinthes jaunes
  f.b([1.9, 0.12, 0.03], [0, PLATE + 0.1, -0.94], JAUNE, 0);
  f.b([0.03, 0.12, 1.9], [0.94, PLATE + 0.1, 0], JAUNE, 0);
  f.b([0.03, 0.12, 1.9], [-0.94, PLATE + 0.1, 0], JAUNE, 0);
  for (const x of [-0.93, 0, 0.93]) {
    for (const z of [-0.93, 0, 0.93]) {
      if (x === 0 && z === 0) {
        continue;
      }
      f.b([0.045, 0.56, 0.045], [x, PLATE + 0.32, z], ACIER, 0);
    }
  }
  for (const y of [PLATE + 0.32, PLATE + 0.58]) {
    f.b([1.9, 0.04, 0.04], [0, y, 0.93], ACIER, 0);
    f.b([1.9, 0.04, 0.04], [0, y, -0.93], ACIER, 0);
    f.b([0.04, 0.04, 1.9], [0.93, y, 0], ACIER, 0);
    f.b([0.04, 0.04, 1.9], [-0.93, y, 0], ACIER, 0);
  }
  // consoles sous la plateforme
  for (const [x, z] of [
    [S, S],
    [-S, S],
    [S, -S],
    [-S, -S],
  ] as const) {
    f.barre([x, HAUT_PYLONE - 0.5, z], [x * 2.1, PLATE - 0.04, z * 2.1], 0.05, ACIER_F);
  }
  // feu d'obstacle rouge sur un poteau du coin arrière
  f.b([0.05, 0.4, 0.05], [-0.93, PLATE + 0.75, -0.93], ACIER, 0);
  f.cyl(0.07, 0.07, 0.04, [-0.93, PLATE + 0.97, -0.93], NOIR, [0, 0, 0], 10);
  lum.ajoute(new THREE.SphereGeometry(0.07, 10, 8), M([-0.93, PLATE + 1.03, -0.93]), ROUGE_LUM);
  // échelle à crinoline sur la face arrière (-z)
  const zE = -S - 0.2;
  for (const x of [-0.2, 0.2]) {
    f.b([0.045, PLATE - 0.05, 0.045], [x, (PLATE - 0.05) / 2, zE], ACIER, 0);
  }
  for (let y = 0.35; y < PLATE - 0.1; y += 0.3) {
    f.cyl(0.016, 0.016, 0.4, [0, y, zE], ACIER_F, [0, 0, PI / 2], 6);
  }
  for (let y = 0.6; y < PLATE; y += 1.3) {
    f.barre([-0.2, y, zE], [-0.2, y, -S], 0.03, ACIER_F); // pattes de fixation
    f.barre([0.2, y, zE], [0.2, y, -S], 0.03, ACIER_F);
  }
  for (let y = 2.3; y < PLATE; y += 0.7) {
    f.tore(0.36, 0.018, PI, [0, y, zE], [PI / 2, 0, PI], ACIER_F);
  }
  for (const a of [0.35, PI / 2, PI - 0.35]) {
    const x = Math.cos(a) * 0.36;
    const z = zE - Math.sin(a) * 0.36;
    f.b([0.03, PLATE - 2.3, 0.03], [x, 2.3 + (PLATE - 2.3) / 2, z], ACIER_F, 0);
  }
  // boîtier électrique sur un montant (côté générateur) + panneau éclair
  f.b([0.3, 0.42, 0.16], [S + 0.12, 1.55, -0.05], "#c9ccd2", 0.03);
  f.b([0.26, 0.04, 0.12], [S + 0.12, 1.78, -0.05], ACIER_F, 0.01);
  f.b([0.02, 0.12, 0.12], [S + 0.28, 1.6, -0.05], JAUNE, 0.005);
  f.b([0.03, 0.03, 0.03], [S + 0.29, 1.45, 0.05], NOIR, 0);
  // ───── le groupe électrogène (long axe z), centré en G ─────
  f.dans(M(G), () => {
    // châssis sur patins
    for (const x of [-0.27, 0.27]) {
      f.b([0.09, 0.09, 1.42], [x, -0.405, 0], NOIR, 0.015);
    }
    f.b([0.7, 0.05, 0.08], [0, -0.38, 0.66], NOIR, 0);
    f.b([0.7, 0.05, 0.08], [0, -0.38, -0.66], NOIR, 0);
    // timon d'attelage côté -z
    f.b([0.08, 0.06, 0.32], [0, -0.33, -0.82], NOIR, 0.01);
    f.tore(0.05, 0.015, 2 * PI, [0, -0.32, -0.98], [PI / 2, 0, 0], ACIER_F);
    // caisson jaune
    f.b([0.66, 0.6, 1.24], [0, 0.02, 0], JAUNE, 0.06);
    // bandes noires verticales (identité du générateur)
    for (const z of [-0.46, 0.46]) {
      f.b([0.68, 0.62, 0.16], [0, 0.02, z], NOIR, 0.04);
    }
    // toit et ouïes
    f.b([0.7, 0.07, 1.3], [0, 0.355, 0], JAUNE_F, 0.03);
    for (let i = 0; i < 6; i++) {
      f.b([0.44, 0.025, 0.04], [0, 0.4, -0.2 + i * 0.08], NOIR, 0);
    }
    f.tore(0.06, 0.014, PI, [0, 0.39, 0.3], [0, PI / 2, 0], ACIER_F); // anneau de levage
    // bouchon de carburant
    f.cyl(0.05, 0.05, 0.05, [0.18, 0.41, 0.48], "#c02020", [0, 0, 0], 10);
    // échappement (pot + tuyau + clapet)
    f.cyl(0.075, 0.075, 0.34, [-0.2, 0.47, 0.42], "#6a6e76", [PI / 2, 0, 0], 14); // silencieux couché
    f.cyl(0.08, 0.08, 0.02, [-0.2, 0.47, 0.25], "#45484f", [PI / 2, 0, 0], 14);
    f.cyl(0.08, 0.08, 0.02, [-0.2, 0.47, 0.59], "#45484f", [PI / 2, 0, 0], 14);
    f.cyl(0.03, 0.03, 0.26, [-0.2, 0.62, 0.55], "#7a7e86", [0, 0, 0], 10);
    f.cyl(0.032, 0.032, 0.012, [-0.2, 0.755, 0.55], "#2b2d33", [0.6, 0, 0], 10); // clapet
    f.cyl(0.033, 0.03, 0.03, [-0.2, 0.735, 0.55], "#0c0c0e", [0, 0, 0], 10); // suie
    // grilles d'aération (côté +x, entre les bandes) : cadre + lamelles
    f.b([0.02, 0.36, 0.6], [0.335, -0.02, 0], NOIR, 0.01);
    for (let i = 0; i < 7; i++) {
      f.b([0.04, 0.022, 0.54], [0.345, -0.16 + i * 0.047, 0], "#55585f", 0, [0, 0, 0.5]);
    }
    // grille côté -x
    f.b([0.02, 0.36, 0.6], [-0.335, -0.02, 0], NOIR, 0.01);
    for (let i = 0; i < 7; i++) {
      f.b([0.04, 0.022, 0.54], [-0.345, -0.16 + i * 0.047, 0], "#55585f", 0, [0, 0, -0.5]);
    }
    // tampons d'angle en caoutchouc
    for (const [x, z] of [
      [0.33, 0.62],
      [-0.33, 0.62],
      [0.33, -0.62],
      [-0.33, -0.62],
    ] as const) {
      f.b([0.08, 0.66, 0.08], [x, 0.02, z], "#222428", 0.03);
    }
    // tableau de commande (face -z) : renfoncement, cadrans, arrêt d'urgence, interrupteurs, prise
    f.b([0.5, 0.36, 0.03], [0, 0.06, -0.625], "#2a2c33", 0.01);
    f.b([0.46, 0.04, 0.08], [0, 0.26, -0.65], NOIR, 0.01); // auvent
    for (const x of [-0.13, 0.0]) {
      f.cyl(0.055, 0.055, 0.025, [x, 0.13, -0.645], "#101014", [PI / 2, 0, 0], 14);
      f.cyl(0.045, 0.045, 0.01, [x, 0.13, -0.66], "#f1f1ea", [PI / 2, 0, 0], 14);
      f.b([0.006, 0.04, 0.004], [x + 0.008, 0.14, -0.667], "#d01818", 0, [0, 0, -0.7 + x * 4]);
    }
    f.cyl(0.04, 0.04, 0.02, [0.15, 0.13, -0.645], JAUNE, [PI / 2, 0, 0], 12);
    f.cyl(0.03, 0.034, 0.04, [0.15, 0.13, -0.665], "#d21a1a", [PI / 2, 0, 0], 12); // arrêt d'urgence
    for (let i = 0; i < 3; i++) {
      f.b([0.03, 0.05, 0.02], [-0.15 + i * 0.07, -0.03, -0.645], "#cfd2d8", 0.005);
      f.b([0.01, 0.03, 0.03], [-0.15 + i * 0.07, -0.01, -0.665], NOIR, 0, [0.5, 0, 0]);
    }
    f.cyl(0.04, 0.04, 0.05, [0.17, -0.06, -0.65], "#e8701a", [PI / 2, 0, 0], 10); // prise du câble
    f.b([0.06, 0.05, 0.01], [0.04, -0.05, -0.643], "#f1f1ea", 0); // petite étiquette
  });
  // câble : de la prise du générateur au pied du pylône, puis le long du montant jusqu'à la tête
  const pz = G[2] - 0.7;
  f.tube(
    [
      [G[0] + 0.17, G[1] - 0.06, pz],
      [G[0] + 0.2, 0.1, pz - 0.12],
      [G[0] + 0.12, 0.035, pz - 0.38],
      [0.75, 0.035, -0.85],
      [0.56, 0.035, -0.62],
      [S + 0.07, 0.4, -S - 0.07],
      [S + 0.07, 2.5, -S - 0.07],
      [S + 0.07, 5.0, -S - 0.07],
      [0.3, PLATE + 0.1, -0.35],
      [0.1, PLATE + 0.25, -0.55],
    ],
    0.035,
    "#121214",
    80,
  );
  // colliers du câble sur le montant
  for (let y = 1.0; y < 5; y += 0.8) {
    f.b([0.12, 0.03, 0.12], [S + 0.04, y, -S - 0.04], ACIER_F, 0);
  }
  return { corps: f.fin(), lum: lum.fin() };
};

let EQUIP: { corps: THREE.BufferGeometry; lum: THREE.BufferGeometry } | null = null;
const equipement = () => {
  if (!EQUIP) {
    EQUIP = construitEquipement();
  }
  return EQUIP;
};

// Bande de rayures du socle du générateur (texture répétée)
const GEO_SOCLE = new THREE.BoxGeometry(0.7, 0.1, 1.34);
const GEO_PLAN = new THREE.PlaneGeometry(1, 1);
const GEO_VOYANT = new THREE.BoxGeometry(0.045, 0.045, 0.03);
const VOYANT_ON = new THREE.MeshBasicMaterial({ color: new THREE.Color("#3aff6a").multiplyScalar(2.6), toneMapped: false });
const VOYANT_OFF = new THREE.MeshBasicMaterial({ color: "#3a0c0c", toneMapped: false });
const ALARME = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff3020").multiplyScalar(2.2), toneMapped: false });

export const EquipementProjecteur: React.FC<{ readonly k: number; readonly on?: number }> = ({ k, on = 1 }) => {
  const g = equipement();
  const allume = on > 0.05;
  return (
    <group>
      <mesh geometry={g.corps} material={MAT} castShadow receiveShadow />
      <mesh geometry={g.lum} material={MAT_LUM} />
      {/* socle à rayures de danger jaunes et noires */}
      <mesh geometry={GEO_SOCLE} material={matTexture(rayures())} position={[G[0], G[1] - 0.33, G[2]]} receiveShadow />
      {/* étiquette DANGER HAUTE TENSION sur le flanc +x, et sur la face -z au-dessus du tableau */}
      <mesh geometry={GEO_PLAN} material={matTexture(texGenerateur(k))} position={[G[0] + 0.336, G[1] + 0.22, G[2]]} rotation={[0, PI / 2, 0]} scale={[0.56, 0.16, 1]} />
      <mesh geometry={GEO_PLAN} material={matTexture(texGenerateur(k))} position={[G[0] - 0.336, G[1] + 0.22, G[2]]} rotation={[0, -PI / 2, 0]} scale={[0.56, 0.16, 1]} />
      {/* voyant de marche */}
      <mesh geometry={GEO_VOYANT} material={allume ? VOYANT_ON : VOYANT_OFF} position={[G[0] - 0.19, G[1] + 0.2, G[2] - 0.645]} />
      <mesh geometry={GEO_VOYANT} material={allume ? VOYANT_OFF : ALARME} position={[G[0] - 0.13, G[1] + 0.2, G[2] - 0.645]} />
      <mesh geometry={GEO_PLAN} material={matTexture(texGenerateur(k))} position={[G[0] - 0.02, G[1] + 0.465, G[2] - 0.535]} rotation={[-PI / 2, 0, PI]} scale={[0.4, 0.115, 1]} />
    </group>
  );
};

// ───────────── La tête de projecteur ─────────────
const construitTete = (casse: boolean) => {
  const f = new Fab();
  const C = "#565c67";
  const C2 = "#3b3f48";
  // déformation du boîtier quand il est cassé (cisaillement léger)
  const forme = casse ? new THREE.Matrix4().makeShear(0, 0, 0.06, 0, -0.05, 0) : new THREE.Matrix4();
  f.dans(forme, () => {
    f.b([1.5, 1.1, 0.62], [0, 0, -0.1], C, 0.07);
    f.b([1.36, 0.96, 0.18], [0, 0, -0.5], C2, 0.05); // capot arrière
    // cadre avant
    f.b([1.56, 0.1, 0.1], [0, 0.53, 0.26], C2, 0.03);
    f.b([1.56, 0.1, 0.1], [0, -0.53, 0.26], C2, 0.03);
    f.b([0.1, 1.16, 0.1], [-0.73, 0, 0.26], C2, 0.03);
    f.b([0.1, 1.16, 0.1], [0.73, 0, 0.26], C2, 0.03);
    f.b([0.035, 0.98, 0.08], [-0.225, 0, 0.26], C2, 0);
    f.b([0.035, 0.98, 0.08], [0.225, 0, 0.26], C2, 0);
    f.b([1.38, 0.035, 0.08], [0, 0, 0.26], C2, 0);
    // réflecteurs (alvéoles claires) des 6 cellules
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const x = (i - 1) * 0.45;
        const y = (j - 0.5) * 0.48;
        f.b([0.41, 0.43, 0.04], [x, y, 0.23], "#aeb3bb", 0.01);
      }
    }
    // ailettes de refroidissement à l'arrière
    for (let i = 0; i < 11; i++) {
      f.b([0.03, 0.9, 0.2], [-0.6 + i * 0.12, 0, -0.66], "#5d636e", 0);
    }
    f.b([1.3, 0.05, 0.22], [0, 0.42, -0.66], "#3a3e47", 0);
    f.b([1.3, 0.05, 0.22], [0, -0.42, -0.66], "#3a3e47", 0);
    // presse-étoupe et câble sortant
    f.cyl(0.05, 0.05, 0.12, [0.35, -0.6, -0.45], NOIR, [0, 0, 0], 8);
    // poignée sur le dessus
    f.b([0.04, 0.12, 0.04], [-0.3, 0.6, -0.2], ACIER, 0);
    f.b([0.04, 0.12, 0.04], [0.3, 0.6, -0.2], ACIER, 0);
    f.b([0.64, 0.04, 0.04], [0, 0.66, -0.2], ACIER, 0);
    // petite plaque sur le flanc
    f.b([0.02, 0.18, 0.3], [0.76, 0.2, -0.1], "#c9ccd2", 0.005);
    // casquette (visière) et volets latéraux
    if (casse) {
      f.b([1.62, 0.035, 0.34], [0.05, 0.6, 0.44], C2, 0, [-0.55, 0.12, 0.18]);
      f.b([0.035, 1.0, 0.24], [-0.82, -0.05, 0.4], C2, 0, [0.2, -0.9, 0.15]);
    } else {
      f.b([1.62, 0.035, 0.34], [0, 0.6, 0.43], C2, 0, [-0.22, 0, 0]);
      f.b([0.035, 1.0, 0.24], [-0.8, 0, 0.4], C2, 0, [0, -0.3, 0]);
      f.b([0.035, 1.0, 0.24], [0.8, 0, 0.4], C2, 0, [0, 0.3, 0]);
    }
    if (casse) {
      // vitre noire brisée : éclats, fissures claires, trous, suie
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 2; j++) {
          const x = (i - 1) * 0.45;
          const y = (j - 0.5) * 0.48;
          const trou = (i === 2 && j === 1) || (i === 0 && j === 0);
          if (trou) {
            f.b([0.38, 0.4, 0.02], [x, y, 0.255], "#050506", 0);
            // morceaux de verre restés accrochés
            f.b([0.16, 0.08, 0.015], [x - 0.11, y + 0.15, 0.28], "#15181d", 0, [0, 0, 0.5]);
            f.b([0.1, 0.18, 0.015], [x + 0.13, y - 0.1, 0.28], "#15181d", 0, [0, 0, -0.3]);
          } else {
            f.b([0.38, 0.4, 0.02], [x, y, 0.27], "#0e1014", 0.006, [hasard(i * 3 + j) * 0.12 - 0.06, hasard(i + j * 7) * 0.12 - 0.06, 0]);
            // impact : fissures en étoile + morceaux d'anneau
            const ix = x + (hasard(i * 5 + j) - 0.5) * 0.14;
            const iy = y + (hasard(i * 7 + j * 3) - 0.5) * 0.14;
            for (let n = 0; n < 8; n++) {
              const a = (n / 8) * 2 * PI + hasard(i * 11 + j * 5 + n) * 0.6;
              const l = 0.07 + hasard(i * 13 + j * 3 + n) * 0.15;
              const ex = Math.min(0.18, Math.max(-0.18, Math.cos(a) * l));
              const ey = Math.min(0.19, Math.max(-0.19, Math.sin(a) * l));
              f.barre([ix, iy, 0.284], [ix + ex, iy + ey, 0.284], 0.007, "#b9c0ca");
            }
            for (let n = 0; n < 6; n++) {
              const a0 = (n / 6) * 2 * PI + hasard(i + j * 9 + n) * 0.5;
              const rr = 0.055 + (n % 2) * 0.04;
              f.barre(
                [ix + Math.cos(a0) * rr, iy + Math.sin(a0) * rr, 0.285],
                [ix + Math.cos(a0 + 0.7) * rr, iy + Math.sin(a0 + 0.7) * rr, 0.285],
                0.006,
                "#9da4ae",
              );
            }
          }
        }
      }
      f.b([0.5, 0.3, 0.01], [0.32, 0.38, 0.32], "#060606", 0, [0, 0, 0.3]); // suie
      f.b([0.35, 0.22, 0.01], [-0.5, -0.3, 0.32], "#060606", 0, [0, 0, -0.4]);
    }
  });
  // étrier (fourche) : ne se déforme pas
  for (const s of [-1, 1]) {
    f.b([0.08, 0.72, 0.14], [s * 0.85, -0.28, -0.1], "#3d414a", 0.02);
    f.cyl(0.11, 0.11, 0.06, [s * 0.8, 0, -0.1], "#3d414a", [0, 0, PI / 2], 14);
    f.cyl(0.05, 0.05, 0.08, [s * 0.86, 0, -0.1], "#e0b020", [0, 0, PI / 2], 10); // bouton de serrage
  }
  f.b([1.78, 0.1, 0.16], [0, -0.6, -0.1], "#3d414a", 0.02);
  f.cyl(0.24, 0.26, 0.08, [0, -0.62, -0.1], "#3d414a", [0, 0, 0], 16);
  return f.fin();
};

const construitCellules = () => {
  const f = new Fab();
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      f.b([0.36, 0.38, 0.02], [(i - 1) * 0.45, (j - 0.5) * 0.48, 0.275], "#ffffff", 0.03);
    }
  }
  return f.fin();
};

const TETES = new Map<string, THREE.BufferGeometry>();
const geoTete = (casse: boolean) => {
  const k = casse ? "casse" : "ok";
  let g = TETES.get(k);
  if (!g) {
    g = construitTete(casse);
    TETES.set(k, g);
  }
  return g;
};
let CELLULES: THREE.BufferGeometry | null = null;
const MAT_CELLULE_ETEINTE = new THREE.MeshStandardMaterial({ color: "#5a5e66", roughness: 0.25, metalness: 0.1 });

export const TeteProjecteur: React.FC<{ readonly on?: number; readonly casse?: boolean }> = ({ on = 1, casse = false }) => {
  if (!CELLULES) {
    CELLULES = construitCellules();
  }
  const cellules = CELLULES;
  const allume = !casse && on > 0.05;
  const matCellule = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const matHalo = useMemo(() => new THREE.MeshBasicMaterial({ map: texHalo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), []);
  const k = Math.min(1, Math.max(0, on));
  matCellule.color.setRGB(1, 0.96, 0.86).multiplyScalar(0.6 + 2.6 * k);
  matHalo.opacity = 0.75 * k;
  return (
    <group>
      <mesh geometry={geoTete(casse)} material={MAT} castShadow receiveShadow />
      {casse ? null : <mesh geometry={cellules} material={allume ? matCellule : MAT_CELLULE_ETEINTE} />}
      {allume ? <mesh geometry={GEO_PLAN} material={matHalo} position={[0, 0, 0.36]} scale={[2.8, 2.3, 1]} renderOrder={6} /> : null}
    </group>
  );
};

// ───────────── Barrière Vauban (repère local : longueur selon x, +z vers le Géant) ─────────────
const barriere = (f: Fab) => {
  for (const x of [-0.79, 0.79]) {
    f.cyl(0.024, 0.024, 1.08, [x, 0.6, 0], GALVA, [0, 0, 0], 6);
    f.b([0.05, 0.03, 0.62], [x, 0.03, 0], "#8a919c", 0); // pied plat
    f.b([0.04, 0.12, 0.04], [x, 0.09, 0], "#8a919c", 0);
  }
  f.cyl(0.022, 0.022, 1.58, [0, 1.12, 0], GALVA, [0, 0, PI / 2], 6);
  f.cyl(0.02, 0.02, 1.58, [0, 0.2, 0], GALVA, [0, 0, PI / 2], 6);
  for (let i = 0; i < 13; i++) {
    f.cyl(0.009, 0.009, 0.92, [-0.66 + i * 0.11, 0.66, 0], "#9aa2ad", [0, 0, 0], 4);
  }
  // crochets d'accroche
  f.b([0.08, 0.025, 0.025], [0.84, 0.95, 0], "#8a919c", 0);
  f.b([0.08, 0.025, 0.025], [0.84, 0.32, 0], "#8a919c", 0);
};

const N_BARRIERES = 18;
const R_BARRIERES = 4.55;
const PLAQUES = [0, 2, 5, 7, 10, 13, 16];
const COUCHEES = [
  [-1.9, 5.6, 0.5],
  [2.3, 5.9, -0.4],
  [0.2, 3.6, 1.2],
] as const;

const angleBarriere = (k: number) => (k / N_BARRIERES) * 2 * PI;
const repereBarriere = (a: number) => M([Math.sin(a) * R_BARRIERES, 0, Math.cos(a) * R_BARRIERES], [0, a + PI, 0]);
const repereCouchee = (x: number, z: number, ry: number) => M([x, 0.06, z], [0, ry, 0]).multiply(M([0, 0, 0], [PI / 2 - 0.08, 0, 0]));

// ───────────── Panneaux DANGER sur pied ─────────────
// (x, z) ; le panneau regarde vers l'extérieur de la place (vers les caméras du sud pour les deux premiers)
const PANNEAUX: readonly (readonly [number, number])[] = [
  [3.85, 6.7],
  [-3.7, 7.7],
  [12.2, -2.6],
  [2.2, -12.6],
  [-12.7, -1.6],
  [-9.3, -9.0],
];
const angleVersExterieur = (x: number, z: number) => Math.atan2(x, z);

// ───────────── Cônes ─────────────
const CONES: readonly (readonly [number, number])[] = [
  [1.7, 5.2],
  [-1.55, 5.25],
  [2.35, 5.0],
  ...[1.28, 1.95, 2.65, 3.35, 4.05, 4.75, 5.42].map((a) => [Math.sin(a) * 5.35, Math.cos(a) * 5.35] as const),
  [-7.6, 10.7],
  [-7.2, 11.5],
  [-11.4, 12.2],
];
const CONES_RENVERSES = [
  [3.55, 5.0, -0.9],
  [-0.35, 7.6, 0.4],
  [0.75, 5.35, 2.1],
] as const;
const cone = (f: Fab, p: V3, rot: V3 = [0, 0, 0]) => {
  f.dans(M(p, rot), () => {
    f.b([0.42, 0.05, 0.42], [0, 0.025, 0], "#1b1b1f", 0.02);
    f.cyl(0.035, 0.16, 0.62, [0, 0.36, 0], "#ff5a12", [0, 0, 0], 14);
    f.cyl(0.091, 0.115, 0.1, [0, 0.36, 0], "#f2f2f2", [0, 0, 0], 14);
    f.cyl(0.058, 0.074, 0.07, [0, 0.54, 0], "#f2f2f2", [0, 0, 0], 14);
  });
};

// ───────────── Sacs de sable ─────────────
const sac = (f: Fab, p: V3, ry: number, g: number) => {
  const c = ["#b59a6a", "#a88d5e", "#bfa576", "#9c8458"][g % 4];
  f.b([0.56, 0.17, 0.32], p, c, 0.075, [0, ry, (hasard(g) - 0.5) * 0.06]);
  f.b([0.03, 0.12, 0.3], [p[0] + Math.cos(ry) * 0.25, p[1] + 0.02, p[2] - Math.sin(ry) * 0.25], "#8f774c", 0.01, [0, ry, 0]); // ligature
};

// ───────────── Le poste de sécurité ─────────────
const POSTE: V3 = [-9, 0, 13];
const POSTE_RY = Math.atan2(-POSTE[0], -POSTE[2]); // la façade (+z local) regarde le Géant
const BLANC = "#eef0f4";
const BLEU = "#1f3c8c";
const BLEU_F = "#172c66";
const FENETRE: Teinte = ["#ffe2a8", 1.35];

const poste = (f: Fab, lum: Fab) => {
  f.dans(M(POSTE, [0, POSTE_RY, 0]), () => {
    lum.dans(M(POSTE, [0, POSTE_RY, 0]), () => {
      // socle
      f.b([3.4, 0.22, 3.4], [0, 0.11, 0], "#7d7f86", 0.03);
      // murs blancs
      f.b([3.0, 2.6, 3.0], [0, 1.52, 0], BLANC, 0.05);
      // soubassement gris-bleu
      f.b([3.04, 0.32, 3.04], [0, 0.38, 0], "#c5cad4", 0.02);
      // toit : épaisse corniche bleue débordante
      f.b([3.5, 0.36, 3.5], [0, 2.98, 0], BLEU, 0.06);
      f.b([3.56, 0.06, 3.56], [0, 2.78, 0], BLEU_F, 0.02);
      // dessus du toit : membrane grise, trappe, ventilation
      f.b([3.1, 0.04, 3.1], [0, 3.17, 0], "#5d616b", 0.01);
      f.b([0.6, 0.12, 0.6], [1.0, 3.22, 1.0], "#8d929b", 0.02);
      f.cyl(0.12, 0.12, 0.3, [1.05, 3.3, -1.0], "#b0b5be", [0, 0, 0], 10);
      f.cyl(0.16, 0.16, 0.05, [1.05, 3.47, -1.0], "#8d929b", [0, 0, 0], 10);
      // petit étage vitré
      f.b([2.0, 0.95, 2.0], [-0.2, 3.63, -0.2], BLANC, 0.05);
      f.b([2.3, 0.22, 2.3], [-0.2, 4.2, -0.2], BLEU, 0.05);
      // fenêtres de l'étage (4 côtés visibles : avant et côtés)
      for (const x of [-0.75, -0.2, 0.35]) {
        lum.plan(0.42, 0.42, [x, 3.66, 0.811], [0, 0, 0], FENETRE);
        f.b([0.5, 0.05, 0.05], [x, 3.42, 0.82], BLEU, 0);
      }
      for (const z of [-0.75, -0.2, 0.35]) {
        lum.plan(0.42, 0.42, [0.811, 3.66, z], [0, PI / 2, 0], FENETRE);
        lum.plan(0.42, 0.42, [-1.211, 3.66, z], [0, -PI / 2, 0], FENETRE);
      }
      // façade avant : grande baie à gauche, porte bleue à droite
      lum.plan(1.3, 0.95, [-0.65, 1.75, 1.511], [0, 0, 0], FENETRE);
      f.b([1.44, 0.08, 0.08], [-0.65, 2.26, 1.52], BLEU, 0.01);
      f.b([1.5, 0.1, 0.18], [-0.65, 1.23, 1.55], BLEU, 0.01); // appui
      f.b([0.07, 1.0, 0.06], [-1.33, 1.75, 1.52], BLEU, 0);
      f.b([0.07, 1.0, 0.06], [0.03, 1.75, 1.52], BLEU, 0);
      f.b([0.05, 0.95, 0.04], [-0.65, 1.75, 1.52], BLEU, 0);
      for (let i = 0; i < 4; i++) {
        f.b([0.6, 0.03, 0.02], [-0.98, 2.15 - i * 0.07, 1.525], "#d6d2c2", 0); // store à moitié baissé
        f.b([0.6, 0.03, 0.02], [-0.32, 2.15 - i * 0.07, 1.525], "#d6d2c2", 0);
      }
      // porte
      f.b([0.95, 2.05, 0.08], [0.85, 1.24, 1.52], BLEU, 0.03);
      f.b([1.05, 0.08, 0.1], [0.85, 2.3, 1.53], BLEU_F, 0.01);
      lum.plan(0.42, 0.42, [0.85, 1.75, 1.565], [0, 0, 0], FENETRE);
      f.b([0.05, 0.05, 0.12], [0.5, 1.2, 1.6], "#d8dbe0", 0.01); // poignée
      f.b([0.12, 0.05, 0.05], [0.53, 1.2, 1.64], "#d8dbe0", 0.01);
      f.b([0.6, 0.5, 0.02], [0.85, 0.85, 1.565], BLEU_F, 0.01); // panneau bas de porte
      // marche
      f.b([1.2, 0.16, 0.55], [0.85, 0.08, 1.95], "#8b8d94", 0.02);
      // lampe au-dessus de la porte
      f.b([0.3, 0.1, 0.22], [0.85, 2.48, 1.64], "#2a2c33", 0.02);
      lum.plan(0.24, 0.16, [0.85, 2.425, 1.66], [PI / 2, 0, 0], ["#fff0cc", 3]);
      // fenêtres latérales
      lum.plan(1.5, 0.8, [1.511, 1.8, -0.1], [0, PI / 2, 0], FENETRE);
      lum.plan(1.5, 0.8, [-1.511, 1.8, -0.1], [0, -PI / 2, 0], FENETRE);
      for (const s of [-1, 1]) {
        f.b([0.08, 0.08, 1.62], [s * 1.52, 2.24, -0.1], BLEU, 0);
        f.b([0.16, 0.08, 1.66], [s * 1.54, 1.37, -0.1], BLEU, 0);
        f.b([0.05, 0.8, 0.05], [s * 1.52, 1.8, -0.1], BLEU, 0);
      }
      // climatiseur sur le flanc droit
      f.b([0.32, 0.55, 0.75], [1.68, 0.72, 0.9], "#d5d8de", 0.03);
      f.cyl(0.2, 0.2, 0.02, [1.845, 0.72, 0.9], "#3b3e45", [0, 0, PI / 2], 16);
      for (let i = -2; i <= 2; i++) {
        f.b([0.02, 0.02, 0.4], [1.855, 0.72 + i * 0.07, 0.9], "#9ca0a8", 0);
      }
      // coffret électrique et gaine sur le flanc gauche
      f.b([0.12, 0.6, 0.45], [-1.57, 1.0, 0.9], "#c9ccd2", 0.02);
      f.b([0.05, 2.0, 0.05], [-1.54, 1.5, 1.2], "#9aa0aa", 0);
      // descente d'eau bleue (coin avant)
      f.cyl(0.04, 0.04, 2.6, [1.47, 1.5, 1.47], BLEU_F, [0, 0, 0], 8);
      // caméra de surveillance au coin
      f.b([0.05, 0.05, 0.3], [-1.5, 2.6, 1.6], "#3a3c42", 0);
      f.b([0.14, 0.14, 0.3], [-1.5, 2.55, 1.78], "#eef0f4", 0.03, [0.3, 0.4, 0]);
      lum.plan(0.04, 0.04, [-1.44, 2.5, 1.935], [0.3, 0.4, 0], ROUGE_LUM);
      // antenne sur le toit + feu rouge
      f.b([0.06, 2.0, 0.06], [-1.0, 5.3, -1.0], "#9aa0aa", 0);
      for (const y of [4.8, 5.4, 6.0]) {
        f.b([0.5 - (y - 4.8) * 0.25, 0.03, 0.03], [-1.0, y, -1.0], "#9aa0aa", 0, [0, 0.6, 0]);
      }
      lum.ajoute(new THREE.SphereGeometry(0.07, 10, 8), M([-1.0, 6.35, -1.0]), ROUGE_LUM);
      // gyrophare bleu sur le toit
      f.b([0.3, 0.1, 0.3], [0.45, 4.36, 0.45], "#2a2c33", 0.02);
      lum.ajoute(new THREE.CylinderGeometry(0.11, 0.12, 0.18, 12), M([0.45, 4.5, 0.45]), ["#3a7aff", 2.2]);
      // muret de sacs de sable devant le poste (côté gauche de la porte)
      let g = 0;
      for (let rang = 0; rang < 3; rang++) {
        for (let i = 0; i < 4 - rang; i++) {
          sac(f, [-1.25 + i * 0.55 + rang * 0.27, 0.3 + rang * 0.16, 2.05], 0, g++);
        }
      }
    });
  });
  // l'enseigne est un plan texturé à part
};

// point du repère du poste (local → monde)
const dansPoste = (x: number, y: number, z: number): [number, number, number] => [
  POSTE[0] + Math.cos(POSTE_RY) * x + Math.sin(POSTE_RY) * z,
  y,
  POSTE[2] - Math.sin(POSTE_RY) * x + Math.cos(POSTE_RY) * z,
];

// ───────────── SecuritePlace ─────────────
export const SecuritePlace: React.FC<{ readonly securite?: boolean; readonly brise?: boolean; readonly extinction?: number }> = ({ securite = true, brise = false }) => {
  // géométrie qui dépend de `brise` : barrières, plaques et cônes
  const variable = useMemo(() => {
    const f = new Fab();
    const plaques = new Fab(true);
    for (let k = 0; k < N_BARRIERES; k++) {
      const a = angleBarriere(k);
      if (brise && Math.cos(a) >= 0.72) {
        continue;
      }
      f.dans(repereBarriere(a), () => {
        barriere(f);
        if (PLAQUES.includes(k)) {
          // plaque côté extérieur (-z local) et côté Géant (+z local)
          plaques.dans(repereBarriere(a), () => {
            plaques.plan(1.0, 0.31, [0, 0.72, -0.035], [0, PI, 0]);
            plaques.plan(1.0, 0.31, [0, 0.72, 0.035], [0, 0, 0]);
          });
          f.b([1.02, 0.33, 0.02], [0, 0.72, 0], "#d8b418", 0);
        }
      });
    }
    if (brise) {
      COUCHEES.forEach(([x, z, ry], i) => {
        f.dans(repereCouchee(x, z, ry), () => {
          barriere(f);
          if (i < 2) {
            plaques.dans(repereCouchee(x, z, ry), () => {
              plaques.plan(1.0, 0.31, [0, 0.72, -0.035], [0, PI, 0]);
              plaques.plan(1.0, 0.31, [0, 0.72, 0.035], [0, 0, 0]);
            });
            f.b([1.02, 0.33, 0.02], [0, 0.72, 0], "#d8b418", 0);
          }
        });
      });
    }
    CONES.forEach(([x, z], i) => {
      const sud = z > 4.5 && Math.abs(x) < 3;
      if (brise && sud) {
        // cônes renversés par le passage du Géant (posés à côté des barrières couchées)
        const [cx, cz, ry] = CONES_RENVERSES[i % CONES_RENVERSES.length];
        f.dans(M([cx, 0.21, cz], [0, ry, 0]), () => cone(f, [0, 0, -0.3], [PI / 2, 0, 0]));
      } else {
        cone(f, [x, 0, z], [0, hasard(i) * 2, 0]);
      }
    });
    return { corps: f.fin(), plaques: plaques.fin() };
  }, [brise]);
  // géométrie fixe : panneaux sur pied, sacs de sable, poste de sécurité
  const fixe = useMemo(() => {
    const f = new Fab();
    const lum = new Fab();
    const panneaux = new Fab(true);
    PANNEAUX.forEach(([x, z], i) => {
      const ry = angleVersExterieur(x, z);
      const m = M([x, 0, z], [0, ry, 0]);
      f.dans(m, () => {
        // deux pieds avec platines, cadre, dos gris
        for (const s of [-1, 1]) {
          f.b([0.06, 1.35, 0.06], [s * 0.42, 0.68, -0.13], "#8a919c", 0.01);
          f.b([0.12, 0.05, 0.7], [s * 0.42, 0.03, -0.13], "#5a5f68", 0.01);
          sac(f, [s * 0.42, 0.1, -0.4], PI / 2, i * 2 + (s > 0 ? 1 : 0));
        }
        f.b([1.12, 0.84, 0.04], [0, 1.2, -0.08], "#9aa1ab", 0.01);
        f.b([1.0, 0.05, 0.05], [0, 0.6, -0.13], "#8a919c", 0);
      });
      panneaux.dans(m, () => panneaux.plan(1.08, 0.8, [0, 1.2, -0.055], [0, 0, 0]));
    });
    // sacs de sable au pied de certains pylônes (côté extérieur), hors couloir sud
    [1, 2, 4].forEach((k) => {
      const a = [0.35, 1.4, 2.45, 3.5, 4.55, 5.6][k];
      const r = 9.9;
      for (let i = 0; i < 5; i++) {
        const da = (i - 2) * 0.07;
        sac(f, [Math.sin(a + da) * r, 0.09 + (i % 2) * 0.0, Math.cos(a + da) * r], -(a + da), k * 10 + i);
      }
      for (let i = 0; i < 3; i++) {
        const da = (i - 1) * 0.07;
        sac(f, [Math.sin(a + da) * r, 0.25, Math.cos(a + da) * r], -(a + da) + 0.1, k * 10 + i + 5);
      }
    });
    poste(f, lum);
    return { corps: f.fin(), lum: lum.fin(), panneaux: panneaux.fin() };
  }, []);
  if (!securite) {
    return null;
  }
  return (
    <group>
      <mesh geometry={variable.corps} material={MAT} castShadow receiveShadow />
      <mesh geometry={variable.plaques} material={matTexture(texPlaque())} receiveShadow />
      <mesh geometry={fixe.corps} material={MAT} castShadow receiveShadow />
      <mesh geometry={fixe.lum} material={MAT_LUM} />
      <mesh geometry={fixe.panneaux} material={matTexture(texPanneau())} receiveShadow />
      {/* enseigne lumineuse SÉCURITÉ */}
      <mesh geometry={GEO_PLAN} material={matTexture(texSecurite(), true)} position={dansPoste(-0.65, 2.52, 1.535)} rotation={[0, POSTE_RY, 0]} scale={[1.4, 0.26, 1]} />
      {/* lumière du poste (fenêtres et lampe de porte) : ne s'éteint jamais */}
      <pointLight position={dansPoste(0.3, 2.3, 2.6)} intensity={9} distance={7} decay={1.8} color="#ffdca6" />
    </group>
  );
};
