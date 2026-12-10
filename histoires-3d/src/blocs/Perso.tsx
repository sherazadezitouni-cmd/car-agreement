import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { interpolate, useCurrentFrame } from "remotion";
import { arriereTete, coteTete, ecranFront, type Expr, nuance, toile, torseAvant, visage } from "./dessins";
import { useRenduPhase } from "./Rendu";
import { POSES_BLOCS, type Pose, type V3 } from "./poses";
import type { Coiffure, DefPerso } from "./troupe";
import { NEON } from "../front/style";

// ---------------------------------------------------------------- Briques communes

const geos = new Map<string, THREE.BufferGeometry>();
export const boite = (l: number, h: number, p: number, r = 0.06) => {
  const k = `b|${l}|${h}|${p}|${r}`;
  let g = geos.get(k);
  if (!g) {
    const rr = Math.max(0.001, Math.min(r, l / 2 - 0.001, h / 2 - 0.001, p / 2 - 0.001));
    g = new RoundedBoxGeometry(l, h, p, 3, rr);
    geos.set(k, g);
  }
  return g;
};
const plan = (l: number, h: number) => {
  const k = `p|${l}|${h}`;
  let g = geos.get(k);
  if (!g) {
    g = new THREE.PlaneGeometry(l, h);
    geos.set(k, g);
  }
  return g;
};

const mats = new Map<string, THREE.Material>();
export const matiere = (couleur: string, rugosite = 0.82, emissif?: string) => {
  const k = `${couleur}|${rugosite}|${emissif ?? ""}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: 0, emissive: emissif ?? "#000000", emissiveIntensity: emissif ? 0.6 : 0 });
    mats.set(k, m);
  }
  return m;
};
const matTex = (t: THREE.Texture) => {
  const k = `t|${t.uuid}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.82, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 });
    mats.set(k, m);
  }
  return m;
};
const matEcran = (t: THREE.Texture) => {
  const k = `e|${t.uuid}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 });
    mats.set(k, m);
  }
  return m;
};

// Un pavé arrondi coloré, qui porte et reçoit les ombres.
export const Bloc: React.FC<{
  readonly t: V3;
  readonly c: string;
  readonly p?: V3;
  readonly r?: V3;
  readonly arrondi?: number;
  readonly rugosite?: number;
  readonly emissif?: string;
  readonly ombre?: boolean;
}> = ({ t, c, p = [0, 0, 0], r = [0, 0, 0], arrondi = 0.06, rugosite, emissif, ombre = true }) => (
  <mesh geometry={boite(t[0], t[1], t[2], arrondi)} material={matiere(c, rugosite, emissif)} position={p as [number, number, number]} rotation={r as [number, number, number]} castShadow={ombre} receiveShadow />
);

// Un décalque (texture plaquée sur une face).
const Decal: React.FC<{ readonly tex: THREE.Texture; readonly l: number; readonly h: number; readonly p: V3; readonly r?: V3; readonly miroir?: boolean }> = ({ tex, l, h, p, r = [0, 0, 0], miroir }) => (
  <mesh geometry={plan(l, h)} material={matTex(tex)} position={p as [number, number, number]} rotation={r as [number, number, number]} scale={miroir ? [-1, 1, 1] : [1, 1, 1]} receiveShadow />
);

// ---------------------------------------------------------------- Nouveau rendu (phase > 0) : tissus et détails
// Tout ce qui suit n'est monté que si useRenduPhase() > 0 ; l'ancien rendu (phase 0) reste identique.

// Pavé arrondi dont les UV suivent les mètres (une texture de tissu garde la même échelle sur chaque face).
const ECH_TISSU = 0.4; // une tuile de tissu couvre 40 cm
const boiteTissu = (l: number, h: number, p: number, r = 0.06) => {
  const k = `bt|${l}|${h}|${p}|${r}`;
  let g = geos.get(k);
  if (!g) {
    g = boite(l, h, p, r).clone();
    const pos = g.getAttribute("position");
    const nor = g.getAttribute("normal");
    const uv = g.getAttribute("uv");
    for (let i = 0; i < pos.count; i++) {
      const ax = Math.abs(nor.getX(i));
      const ay = Math.abs(nor.getY(i));
      const az = Math.abs(nor.getZ(i));
      const x = pos.getX(i) / ECH_TISSU;
      const y = pos.getY(i) / ECH_TISSU;
      const z = pos.getZ(i) / ECH_TISSU;
      if (ax >= ay && ax >= az) {
        uv.setXY(i, z, y);
      } else if (ay >= az) {
        uv.setXY(i, x, z);
      } else {
        uv.setXY(i, x, y);
      }
    }
    uv.needsUpdate = true;
    geos.set(k, g);
  }
  return g;
};

// Petit générateur pseudo-aléatoire déterministe (mêmes motifs à chaque image).
const alea = (graine: number) => {
  let s = graine >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

type Motif = "tricot" | "laine" | "denim" | "rayure" | "velours" | "coton";
const PX_TISSU = 128;
const dessineTissu = (c: CanvasRenderingContext2D, motif: Motif, couleur: string) => {
  const S = PX_TISSU;
  const r = alea(couleur.length * 97 + motif.length * 13 + parseInt(couleur.slice(1), 16));
  c.fillStyle = couleur;
  c.fillRect(0, 0, S, S);
  const clair = nuance(couleur, 0.14);
  const sombre = nuance(couleur, -0.16);
  if (motif === "tricot" || motif === "laine") {
    // Colonnes de mailles en V.
    const m = motif === "tricot" ? 8 : 16;
    c.lineWidth = motif === "tricot" ? 1.6 : 2.6;
    c.lineCap = "round";
    for (let y = 0; y < S; y += m) {
      for (let x = 0; x < S; x += m) {
        c.globalAlpha = 0.5;
        c.strokeStyle = clair;
        c.beginPath();
        c.moveTo(x + m * 0.12, y + m * 0.1);
        c.lineTo(x + m * 0.5, y + m * 0.9);
        c.stroke();
        c.strokeStyle = sombre;
        c.beginPath();
        c.moveTo(x + m * 0.88, y + m * 0.1);
        c.lineTo(x + m * 0.5, y + m * 0.9);
        c.stroke();
      }
    }
  } else if (motif === "denim") {
    // Sergé en diagonale, flammes claires et petits points.
    c.lineWidth = 1;
    c.strokeStyle = clair;
    c.globalAlpha = 0.28;
    for (let i = -S; i < S * 2; i += 4) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + S, S);
      c.stroke();
    }
    c.globalAlpha = 0.12;
    for (let k = 0; k < 18; k++) {
      c.fillStyle = nuance(couleur, 0.3);
      c.fillRect(r() * S, r() * S, 1.5, 6 + r() * 14);
    }
    c.globalAlpha = 0.35;
    for (let k = 0; k < 260; k++) {
      c.fillStyle = r() < 0.5 ? nuance(couleur, 0.35) : sombre;
      c.fillRect(Math.floor(r() * S), Math.floor(r() * S), 1, 1);
    }
  } else if (motif === "rayure") {
    // Fines rayures tennis (costume de riche).
    c.globalAlpha = 0.22;
    c.fillStyle = nuance(couleur, 0.45);
    for (let x = 0; x < S; x += 16) {
      c.fillRect(x, 0, 1.2, S);
    }
    c.globalAlpha = 0.14;
    for (let k = 0; k < 160; k++) {
      c.fillStyle = r() < 0.5 ? clair : sombre;
      c.fillRect(Math.floor(r() * S), Math.floor(r() * S), 1, 1);
    }
  } else if (motif === "velours") {
    // Velours côtelé : côtes verticales.
    for (let x = 0; x < S; x += 8) {
      c.globalAlpha = 0.45;
      c.fillStyle = clair;
      c.fillRect(x + 1, 0, 4, S);
      c.globalAlpha = 0.55;
      c.fillStyle = sombre;
      c.fillRect(x + 6, 0, 1.5, S);
    }
  } else {
    // Coton piqué : grain discret.
    c.globalAlpha = 0.18;
    for (let y = 0; y < S; y += 4) {
      for (let x = (y / 4) % 2 ? 2 : 0; x < S; x += 4) {
        c.fillStyle = clair;
        c.fillRect(x, y, 1.5, 1.5);
      }
    }
  }
  c.globalAlpha = 1;
};
const texTissu = (motif: Motif, couleur: string) => toile(`tissu|${motif}|${couleur}`, PX_TISSU, PX_TISSU, (c) => dessineTissu(c, motif, couleur), [1, 1]);
const matTissu = (motif: Motif, couleur: string, rugosite = 0.86) => {
  const k = `tissu|${motif}|${couleur}|${rugosite}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ map: texTissu(motif, couleur), roughness: rugosite, metalness: 0 });
    mats.set(k, m);
  }
  return m;
};
// Bord-côte (bas de pull, poignets, col) : côtes verticales serrées.
const matCotes = (couleur: string) => {
  const k = `cotes|${couleur}`;
  let m = mats.get(k);
  if (!m) {
    const t = toile(
      `cotes|${couleur}`,
      64,
      64,
      (c) => {
        c.fillStyle = couleur;
        c.fillRect(0, 0, 64, 64);
        for (let x = 0; x < 64; x += 8) {
          c.fillStyle = nuance(couleur, 0.16);
          c.fillRect(x + 1, 0, 3, 64);
          c.fillStyle = nuance(couleur, -0.22);
          c.fillRect(x + 5, 0, 2, 64);
        }
      },
      [1, 1],
    );
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0 });
    mats.set(k, m);
  }
  return m;
};

// Écossais bordeaux des charentaises (carreaux d'environ 10 cm).
const matEcossais = (couleur: string) => {
  const k = `ecossais|${couleur}`;
  let m = mats.get(k);
  if (!m) {
    const t = toile(
      `ecossais|${couleur}`,
      128,
      128,
      (c) => {
        c.fillStyle = couleur;
        c.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 128; i += 32) {
          c.globalAlpha = 0.38;
          c.fillStyle = nuance(couleur, -0.45);
          c.fillRect(i + 4, 0, 10, 128);
          c.fillRect(0, i + 4, 128, 10);
          c.globalAlpha = 0.55;
          c.fillStyle = "#e9c46a";
          c.fillRect(i + 22, 0, 2, 128);
          c.fillRect(0, i + 22, 128, 2);
          c.globalAlpha = 0.3;
          c.fillStyle = "#2f5a3a";
          c.fillRect(i + 7, 0, 3, 128);
          c.fillRect(0, i + 7, 128, 3);
        }
        c.globalAlpha = 1;
      },
      [1, 1],
    );
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0 });
    mats.set(k, m);
  }
  return m;
};

// Mélange de deux couleurs hexadécimales (k = part de la seconde).
const melange = (a: string, b: string, k: number) => {
  const na = parseInt(a.slice(1), 16);
  const nb = parseInt(b.slice(1), 16);
  const f = (s: number) => Math.round(((na >> s) & 255) * (1 - k) + ((nb >> s) & 255) * k);
  return `#${((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, "0")}`;
};

// Pavé de tissu (UV en mètres) avec une matière donnée.
const Piece: React.FC<{ readonly t: V3; readonly m: THREE.Material; readonly p?: V3; readonly r?: V3; readonly arrondi?: number; readonly ombre?: boolean }> = ({ t, m, p = [0, 0, 0], r = [0, 0, 0], arrondi = 0.06, ombre = true }) => (
  <mesh geometry={boiteTissu(t[0], t[1], t[2], arrondi)} material={m} position={p as [number, number, number]} rotation={r as [number, number, number]} castShadow={ombre} receiveShadow />
);

// Bande inclinée entre deux points (revers, coutures, aiguilles…), dans le plan x-y.
const Bande: React.FC<{ readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly z: number; readonly l: number; readonly e: number; readonly c: string; readonly rugosite?: number; readonly arrondi?: number }> = ({ a, b, z, l, e, c, rugosite, arrondi = 0.015 }) => {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const long = Math.hypot(dx, dy);
  return <Bloc t={[l, long, e]} c={c} p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} r={[0, 0, Math.atan2(-dx, dy)]} rugosite={rugosite} arrondi={arrondi} ombre={false} />;
};

const estBleu = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return b > r + 30 && b > g;
};
const motifHaut = (d: DefPerso): Motif => (d.torse === "costume" ? "rayure" : d.torse === "gilet-long" ? "laine" : d.torse === "polo" ? "coton" : "tricot");
const motifPantalon = (d: DefPerso): Motif => (d.torse === "costume" ? "rayure" : estBleu(d.pantalon) ? "denim" : "velours");
const estBasket = (d: DefPerso) => Boolean(d.semelle) || nuance(d.chaussure, 0) === "#f4f4f2" || d.torse === "sweat" || d.torse === "gilet-court";

// Face avant du torse avec le grain du tissu sur la couleur principale (le dessin d'origine reste net).
const torseRiche = (d: DefPerso) =>
  toile(`torse+|${d.id}|${d.haut}`, 256, 256, (c) => {
    const src = torseAvant(d).image as HTMLCanvasElement;
    c.drawImage(src, 0, 0, 256, 256);
    const motif = texTissu(motifHaut(d), d.haut).image as HTMLCanvasElement;
    const tmp = document.createElement("canvas");
    tmp.width = 256;
    tmp.height = 256;
    const t = tmp.getContext("2d");
    if (!t) {
      return;
    }
    const pat = t.createPattern(motif, "repeat");
    if (!pat) {
      return;
    }
    // même échelle que les manches : 256 px couvrent (largeur - 0,1) m × 0,9 m
    pat.setTransform(new DOMMatrix().scale(((256 / (d.largeurTorse - 0.1)) * ECH_TISSU) / PX_TISSU, ((256 / 0.9) * ECH_TISSU) / PX_TISSU));
    t.fillStyle = pat;
    t.fillRect(0, 0, 256, 256);
    const a = c.getImageData(0, 0, 256, 256);
    const b = t.getImageData(0, 0, 256, 256).data;
    const n = parseInt(d.haut.slice(1), 16);
    const R = (n >> 16) & 255;
    const G = (n >> 8) & 255;
    const B = n & 255;
    for (let i = 0; i < a.data.length; i += 4) {
      if (Math.abs(a.data[i] - R) + Math.abs(a.data[i + 1] - G) + Math.abs(a.data[i + 2] - B) < 10) {
        a.data[i] = b[i];
        a.data[i + 1] = b[i + 1];
        a.data[i + 2] = b[i + 2];
      }
    }
    c.putImageData(a, 0, 0);
  });

// Détails 3D du torse (dans le groupe qui respire).
const DetailsTorse: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const tw = d.largeurTorse;
  // repère du dessin du torse (256 px) → mètres sur la face avant
  const U = (u: number) => (u / 256 - 0.5) * (tw - 0.1);
  const V = (v: number) => 0.5 + (0.5 - v / 256) * 0.9;
  const zF = 0.262;
  const h = d.haut;
  if (d.torse === "sweat") {
    const cotes = matCotes(nuance(h, -0.12));
    const badge = d.chaussure !== h && !estBleu(d.chaussure) ? d.chaussure : "#f4f4f2";
    return (
      <>
        {/* bas de pull côtelé */}
        <Piece t={[tw + 0.04, 0.15, 0.56]} m={cotes} p={[0, 0.075, 0]} arrondi={0.05} />
        {/* col rond côtelé autour du cou */}
        <Piece t={[0.52, 0.08, 0.08]} m={cotes} p={[0, 1.02, 0.2]} arrondi={0.035} ombre={false} />
        <Piece t={[0.52, 0.08, 0.08]} m={cotes} p={[0, 1.02, -0.2]} arrondi={0.035} ombre={false} />
        <Piece t={[0.08, 0.08, 0.36]} m={cotes} p={[0.22, 1.02, 0]} arrondi={0.035} ombre={false} />
        <Piece t={[0.08, 0.08, 0.36]} m={cotes} p={[-0.22, 1.02, 0]} arrondi={0.035} ombre={false} />
        {/* poche kangourou */}
        <Piece t={[tw * 0.6, 0.3, 0.035]} m={matTissu("tricot", nuance(h, -0.04))} p={[0, 0.33, zF + 0.012]} arrondi={0.03} ombre={false} />
        <Bande a={[-tw * 0.3 + 0.02, 0.48]} b={[-tw * 0.3 + 0.1, 0.2]} z={zF + 0.03} l={0.035} e={0.012} c={nuance(h, -0.3)} />
        <Bande a={[tw * 0.3 - 0.02, 0.48]} b={[tw * 0.3 - 0.1, 0.2]} z={zF + 0.03} l={0.035} e={0.012} c={nuance(h, -0.3)} />
        <Bloc t={[tw * 0.6 - 0.04, 0.012, 0.01]} c={nuance(h, -0.22)} p={[0, 0.465, zF + 0.031]} arrondi={0.004} ombre={false} />
        {/* écusson brodé (une étoile) sur la poitrine */}
        <Bloc t={[0.17, 0.17, 0.025]} c={badge} p={[tw * 0.27, 0.74, zF + 0.012]} arrondi={0.06} ombre={false} />
        <Bloc t={[0.08, 0.08, 0.03]} c="#ffffff" p={[tw * 0.27, 0.74, zF + 0.016]} r={[0, 0, Math.PI / 4]} arrondi={0.012} ombre={false} />
        <Bloc t={[0.08, 0.08, 0.03]} c="#ffffff" p={[tw * 0.27, 0.74, zF + 0.016]} arrondi={0.012} ombre={false} />
        {/* capuche posée dans le dos (pas avec un sac à dos) */}
        {d.sacADos ? null : <Piece t={[tw * 0.72, 0.34, 0.2]} m={matTissu("tricot", nuance(h, -0.05))} p={[0, 0.8, -0.33]} r={[0.32, 0, 0]} arrondi={0.09} ombre={false} />}
        {d.sacADos ? null : <Bloc t={[tw * 0.56, 0.05, 0.12]} c={nuance(h, -0.35)} p={[0, 0.955, -0.29]} r={[0.32, 0, 0]} arrondi={0.02} ombre={false} />}
      </>
    );
  }
  if (d.torse === "costume") {
    const revers = nuance(h, -0.25);
    const fonce = nuance(h, -0.32);
    return (
      <>
        {/* revers crantés en relief */}
        <Bande a={[U(73), V(0)]} b={[U(119), V(176)]} z={zF + 0.016} l={0.1} e={0.03} c={revers} rugosite={0.45} />
        <Bande a={[U(183), V(0)]} b={[U(137), V(176)]} z={zF + 0.016} l={0.1} e={0.03} c={revers} rugosite={0.45} />
        <Bloc t={[0.11, 0.08, 0.03]} c={revers} p={[U(56), V(22), zF + 0.016]} r={[0, 0, -0.5]} rugosite={0.45} arrondi={0.015} ombre={false} />
        <Bloc t={[0.11, 0.08, 0.03]} c={revers} p={[U(200), V(22), zF + 0.016]} r={[0, 0, 0.5]} rugosite={0.45} arrondi={0.015} ombre={false} />
        {/* col de chemise */}
        <Bloc t={[0.13, 0.07, 0.025]} c="#fbfbf8" p={[U(102), V(10), zF + 0.022]} r={[0, 0, 0.55]} arrondi={0.012} ombre={false} />
        <Bloc t={[0.13, 0.07, 0.025]} c="#fbfbf8" p={[U(154), V(10), zF + 0.022]} r={[0, 0, -0.55]} arrondi={0.012} ombre={false} />
        {/* cravate : nœud, lame, pointe, pince dorée */}
        <Bloc t={[0.1, 0.085, 0.05]} c="#6e1628" p={[0, V(9), zF + 0.028]} arrondi={0.02} ombre={false} />
        <Bloc t={[0.115, 0.37, 0.024]} c="#8a1f35" p={[0, V(70), zF + 0.016]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.083, 0.083, 0.024]} c="#8a1f35" p={[0, V(122), zF + 0.016]} r={[0, 0, Math.PI / 4]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.17, 0.024, 0.036]} c="#f2c230" p={[0, V(74), zF + 0.03]} rugosite={0.25} arrondi={0.008} ombre={false} />
        {/* poche poitrine + pochette */}
        <Bloc t={[0.15, 0.03, 0.025]} c={fonce} p={[U(193), V(106), zF + 0.01]} arrondi={0.008} ombre={false} />
        <Bloc t={[0.06, 0.06, 0.02]} c="#ffffff" p={[U(186), V(98), zF + 0.008]} r={[0, 0, Math.PI / 4]} rugosite={0.4} arrondi={0.008} ombre={false} />
        <Bloc t={[0.06, 0.06, 0.02]} c="#ffffff" p={[U(201), V(96), zF + 0.008]} r={[0, 0, Math.PI / 4]} rugosite={0.4} arrondi={0.008} ombre={false} />
        {/* boutons */}
        <Bloc t={[0.08, 0.08, 0.03]} c="#16161e" p={[0, V(190), zF + 0.01]} rugosite={0.3} arrondi={0.03} ombre={false} />
        <Bloc t={[0.08, 0.08, 0.03]} c="#16161e" p={[0, V(228), zF + 0.01]} rugosite={0.3} arrondi={0.03} ombre={false} />
        {/* poches à rabat */}
        <Piece t={[0.28, 0.07, 0.035]} m={matTissu("rayure", nuance(h, -0.08))} p={[-tw * 0.3, 0.19, zF + 0.012]} arrondi={0.015} ombre={false} />
        <Piece t={[0.28, 0.07, 0.035]} m={matTissu("rayure", nuance(h, -0.08))} p={[tw * 0.3, 0.19, zF + 0.012]} arrondi={0.015} ombre={false} />
        {/* col de veste dans le dos */}
        <Bloc t={[0.6, 0.1, 0.1]} c={revers} p={[0, 1.0, -0.19]} rugosite={0.45} arrondi={0.04} ombre={false} />
      </>
    );
  }
  if (d.torse === "gilet-long") {
    const laine = nuance(h, -0.18);
    const xb = U(79);
    const torsade = nuance(h, 0.12);
    const bois = "#8a5a34";
    return (
      <>
        {/* bordures du gilet en relief, sur le haut et sur le bas long */}
        <Piece t={[0.075, 0.98, 0.03]} m={matCotes(laine)} p={[xb, 0.5, zF + 0.012]} arrondi={0.02} ombre={false} />
        <Piece t={[0.075, 0.98, 0.03]} m={matCotes(laine)} p={[-xb, 0.5, zF + 0.012]} arrondi={0.02} ombre={false} />
        {/* boutons en bois */}
        {[0.84, 0.64, 0.44, 0.24].map((y) => (
          <Bloc key={y} t={[0.075, 0.075, 0.03]} c={bois} p={[xb, y, zF + 0.03]} rugosite={0.5} arrondi={0.03} ombre={false} />
        ))}
        {/* torsades tricotées */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (tw / 2 - 0.21), 0, zF + 0.006]}>
            <Piece t={[0.1, 0.62, 0.016]} m={matCotes(nuance(h, -0.06))} p={[0, 0.45, 0]} arrondi={0.006} ombre={false} />
            {[0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.72].map((y) => (
              <Bloc key={y} t={[0.035, 0.1, 0.018]} c={torsade} p={[0, y, 0.006]} r={[0, 0, 0.75]} arrondi={0.012} ombre={false} />
            ))}
          </group>
        ))}
        {/* sautoir de perles (suit le dessin de la chaînette) */}
        {Array.from({ length: 11 }, (_, i) => {
          const t = i / 10;
          const u = (1 - t) * (1 - t) * 70 + 2 * t * (1 - t) * 128 + t * t * 186;
          const v = 2 * t * (1 - t) * 70;
          return <Bloc key={i} t={[0.045, 0.045, 0.04]} c="#fbf3e4" p={[U(u), V(v), zF + 0.016]} rugosite={0.22} arrondi={0.02} ombre={false} />;
        })}
        {/* broche fleur */}
        <group position={[tw / 2 - 0.2, 0.86, zF + 0.016]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = Math.PI / 2 + (i * 2 * Math.PI) / 5;
            return <Bloc key={i} t={[0.062, 0.042, 0.026]} c="#f6f2fa" p={[Math.cos(a) * 0.044, Math.sin(a) * 0.044, 0]} r={[0, 0, a]} rugosite={0.35} arrondi={0.012} ombre={false} />;
          })}
          <Bloc t={[0.042, 0.042, 0.036]} c="#f2c230" p={[0, 0, 0.008]} rugosite={0.25} arrondi={0.02} ombre={false} />
        </group>
        {/* col châle autour du cou */}
        <Piece t={[0.66, 0.11, 0.12]} m={matTissu("laine", h)} p={[0, 1.02, -0.19]} arrondi={0.05} ombre={false} />
        <Piece t={[0.11, 0.11, 0.36]} m={matTissu("laine", h)} p={[0.29, 1.02, -0.02]} arrondi={0.05} ombre={false} />
        <Piece t={[0.11, 0.11, 0.36]} m={matTissu("laine", h)} p={[-0.29, 1.02, -0.02]} arrondi={0.05} ombre={false} />
      </>
    );
  }
  if (d.torse === "gilet-court" || d.torse === "polo") {
    // ceinture et passants à la taille
    const yC = d.torse === "polo" ? 0.05 : V(240);
    return (
      <>
        <Bloc t={[tw + 0.02, 0.08, 0.545]} c="#5a3a22" p={[0, yC, 0]} rugosite={0.55} arrondi={0.03} />
        <Bloc t={[0.13, 0.09, 0.03]} c="#d6dbe2" p={[0, yC, zF + 0.022]} rugosite={0.25} arrondi={0.015} ombre={false} />
        <Bloc t={[0.07, 0.05, 0.035]} c="#5a3a22" p={[0, yC, zF + 0.026]} rugosite={0.55} arrondi={0.01} ombre={false} />
        {[-0.38, -0.2, 0.2, 0.38].map((x) => (
          <Bloc key={x} t={[0.04, 0.12, 0.03]} c={nuance(d.pantalon, -0.15)} p={[x * tw, yC, zF + 0.016]} arrondi={0.01} ombre={false} />
        ))}
      </>
    );
  }
  return null;
};

// Le bas du long gilet (poches plaquées, pelote de laine, bord-côte).
const DetailsBasGilet: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const tw = d.largeurTorse;
  const c = d.basGilet ?? d.haut;
  const z = 0.29;
  const xb = ((79 / 256) - 0.5) * (tw - 0.1);
  return (
    <>
      {/* tunique crème qui continue entre les pans ouverts */}
      {d.torse === "gilet-long" ? <Piece t={[-2 * xb - 0.04, 0.38, 0.02]} m={matTissu("coton", "#f3e7cf")} p={[0, -0.07, z + 0.004]} arrondi={0.008} ombre={false} /> : null}
      {d.torse === "gilet-long" ? <Piece t={[0.075, 0.44, 0.03]} m={matCotes(nuance(c, -0.18))} p={[xb, -0.1, z + 0.012]} arrondi={0.02} ombre={false} /> : null}
      {d.torse === "gilet-long" ? <Piece t={[0.075, 0.44, 0.03]} m={matCotes(nuance(c, -0.18))} p={[-xb, -0.1, z + 0.012]} arrondi={0.02} ombre={false} /> : null}
      {/* bord-côte du bas */}
      <Piece t={[tw + 0.09, 0.1, 0.6]} m={matCotes(nuance(c, -0.12))} p={[0, -0.29, 0]} arrondi={0.04} />
      {/* poches plaquées */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (tw / 2 - 0.2), -0.1, z + 0.012]}>
          <Piece t={[0.3, 0.24, 0.03]} m={matTissu("laine", nuance(c, -0.06))} arrondi={0.03} ombre={false} />
          <Piece t={[0.31, 0.05, 0.04]} m={matCotes(nuance(c, -0.2))} p={[0, 0.11, 0.004]} arrondi={0.015} ombre={false} />
        </group>
      ))}
      {/* pelote de laine et aiguilles à tricoter dans la poche gauche */}
      <group position={[tw / 2 - 0.2, 0.04, z + 0.01]}>
        <Bloc t={[0.17, 0.15, 0.13]} c="#ff8fb3" arrondi={0.065} rugosite={0.95} ombre={false} />
        <Bloc t={[0.17, 0.025, 0.135]} c="#e56d95" p={[0, 0.02, 0]} r={[0, 0, 0.5]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.17, 0.025, 0.135]} c="#e56d95" p={[0, -0.02, 0]} r={[0, 0, -0.4]} arrondi={0.01} ombre={false} />
        <Bande a={[-0.1, 0.22]} b={[0.02, -0.04]} z={-0.04} l={0.026} e={0.026} c="#d8b47a" rugosite={0.5} arrondi={0.01} />
        <Bande a={[0.1, 0.2]} b={[-0.01, -0.04]} z={-0.05} l={0.026} e={0.026} c="#d8b47a" rugosite={0.5} arrondi={0.01} />
        <Bloc t={[0.05, 0.05, 0.05]} c="#e0262e" p={[-0.1, 0.225, -0.04]} arrondi={0.02} ombre={false} />
        <Bloc t={[0.05, 0.05, 0.05]} c="#e0262e" p={[0.1, 0.205, -0.05]} arrondi={0.02} ombre={false} />
      </group>
    </>
  );
};

// Chaussure détaillée : semelle, bout renforcé, languette, lacets, talon (dans le groupe du bas de jambe).
const Chaussure: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const basket = estBasket(d);
  const chic = d.torse === "costume";
  const chausson = d.torse === "gilet-long" && !basket;
  if (chausson) {
    // charentaise : dessus écossais bordeaux, semelle fine en feutre, petit pompon
    const bx = "#7c1f2c";
    return (
      <>
        <Piece t={[0.44, 0.12, 0.6]} m={matEcossais(bx)} p={[0, -0.38, 0.07]} arrondi={0.05} />
        <Bloc t={[0.455, 0.035, 0.62]} c="#4a3226" p={[0, -0.44, 0.07]} arrondi={0.015} rugosite={0.95} />
        {/* col replié en feutre sombre autour de la cheville */}
        <Bloc t={[0.47, 0.035, 0.3]} c={nuance(bx, -0.3)} p={[0, -0.318, -0.08]} arrondi={0.016} rugosite={0.98} ombre={false} />
        {/* petit pompon */}
        <Bloc t={[0.075, 0.065, 0.065]} c="#c23246" p={[0, -0.31, 0.27]} arrondi={0.032} rugosite={0.98} ombre={false} />
      </>
    );
  }
  const c = d.chaussure;
  const semelle = d.semelle ?? (basket ? "#f4f4f2" : chic ? "#120e0c" : nuance(c, -0.4));
  const lacet = basket ? "#fbfbf8" : nuance(c, -0.45);
  return (
    <>
      <Bloc t={[0.46, 0.13, 0.62]} c={c} p={[0, -0.385, 0.07]} arrondi={0.05} rugosite={chic ? 0.22 : basket ? 0.55 : 0.7} />
      <Bloc t={[0.475, 0.055, 0.64]} c={semelle} p={[0, -0.435, 0.07]} arrondi={0.022} rugosite={0.7} />
      {/* bout renforcé */}
      <Bloc t={[0.47, basket ? 0.07 : 0.1, 0.15]} c={basket ? semelle : nuance(c, chic ? -0.25 : -0.12)} p={[0, basket ? -0.41 : -0.395, 0.32]} arrondi={0.045} rugosite={chic ? 0.2 : 0.6} ombre={false} />
      {/* languette et lacets */}
      <Bloc t={[0.2, 0.04, 0.15]} c={nuance(c, basket ? 0.12 : -0.08)} p={[0, -0.318, 0.27]} arrondi={0.018} ombre={false} />
      <Bloc t={[0.26, 0.026, 0.035]} c={lacet} p={[0, -0.3, 0.24]} arrondi={0.01} ombre={false} />
      <Bloc t={[0.24, 0.026, 0.035]} c={lacet} p={[0, -0.305, 0.31]} arrondi={0.01} ombre={false} />
      {basket ? <Bloc t={[0.12, 0.022, 0.06]} c={lacet} p={[0.07, -0.292, 0.27]} r={[0, 0.6, 0]} arrondi={0.01} ombre={false} /> : null}
      {/* talon / languette arrière */}
      <Bloc t={[0.22, 0.09, 0.03]} c={chic ? "#120e0c" : basket ? semelle : nuance(c, -0.2)} p={[0, -0.37, -0.245]} arrondi={0.012} ombre={false} />
      {/* bande latérale des baskets (sans marque) */}
      {basket ? <Bloc t={[0.478, 0.025, 0.26]} c={semelle === c ? "#ffffff" : semelle} p={[0, -0.37, 0.02]} arrondi={0.01} ombre={false} /> : null}
    </>
  );
};

// Ourlets, coutures, poches et pièces du pantalon.
const DetailsCuisse: React.FC<{ readonly d: DefPerso; readonly cote: 1 | -1 }> = ({ d, cote }) => {
  const motif = motifPantalon(d);
  const p = d.pantalon;
  if (motif === "denim") {
    return (
      <>
        {/* coutures surpiquées dorées sur le côté et poche avant */}
        <Bloc t={[0.012, 0.46, 0.04]} c="#d9a043" p={[cote * 0.222, -0.23, 0]} arrondi={0.004} ombre={false} />
        <Bande a={[cote * 0.21, 0.0]} b={[cote * 0.06, -0.08]} z={0.233} l={0.018} e={0.01} c="#d9a043" arrondi={0.004} />
        {/* poche arrière */}
        <Bloc t={[0.2, 0.17, 0.02]} c={nuance(p, -0.08)} p={[0, -0.12, -0.235]} arrondi={0.02} ombre={false} />
        <Bloc t={[0.2, 0.012, 0.022]} c="#d9a043" p={[0, -0.04, -0.236]} arrondi={0.004} ombre={false} />
      </>
    );
  }
  if (motif === "rayure") {
    return <Bloc t={[0.026, 0.46, 0.02]} c={nuance(p, 0.12)} p={[0, -0.23, 0.232]} arrondi={0.008} ombre={false} />;
  }
  return null;
};
const DetailsMollet: React.FC<{ readonly d: DefPerso; readonly cote: 1 | -1 }> = ({ d, cote }) => {
  const motif = motifPantalon(d);
  const p = d.pantalon;
  if (motif === "denim") {
    return (
      <>
        {d.revers ? null : <Piece t={[0.46, 0.085, 0.48]} m={matTissu("denim", nuance(p, 0.16))} p={[0, -0.295, 0]} arrondi={0.03} ombre={false} />}
        <Bloc t={[0.012, 0.3, 0.04]} c="#d9a043" p={[cote * 0.212, -0.12, 0]} arrondi={0.004} ombre={false} />
        {/* genou usé d'un côté, pièce rapiécée de l'autre */}
        {cote === 1 ? (
          <Piece t={[0.26, 0.17, 0.014]} m={matTissu("denim", nuance(p, 0.12))} p={[0, -0.02, 0.221]} arrondi={0.007} ombre={false} />
        ) : (
          <>
            <Piece t={[0.2, 0.17, 0.022]} m={matTissu("denim", nuance(p, -0.28))} p={[0.02, -0.03, 0.223]} r={[0, 0, 0.14]} arrondi={0.02} ombre={false} />
            {[-0.075, 0.075].map((x) => (
              <Bloc key={x} t={[0.012, 0.15, 0.026]} c="#f2c230" p={[0.02 + x, -0.03 + x * 0.14, 0.224]} r={[0, 0, 0.14]} arrondi={0.004} ombre={false} />
            ))}
          </>
        )}
      </>
    );
  }
  if (motif === "rayure") {
    return (
      <>
        <Bloc t={[0.026, 0.3, 0.02]} c={nuance(p, 0.12)} p={[0, -0.13, 0.222]} arrondi={0.008} ombre={false} />
        <Piece t={[0.45, 0.06, 0.465]} m={matTissu("rayure", nuance(p, -0.06))} p={[0, -0.305, 0]} arrondi={0.025} ombre={false} />
      </>
    );
  }
  return null;
};

// Poignets, pouce, montre, boutons de manchette (dans le groupe de l'avant-bras).
const DetailsAvantBras: React.FC<{ readonly d: DefPerso; readonly cote: 1 | -1; readonly k: number }> = ({ d, cote, k }) => {
  const platre = d.platre && cote === -1;
  const longue = d.avantBras === d.manche && !platre;
  const costume = d.torse === "costume";
  return (
    <>
      {/* pouce */}
      <Bloc t={[0.11 * k, 0.14, 0.1]} c={platre ? "#f4f4f2" : d.peau} p={[-cote * 0.085 * k, -0.375, 0.19 * k]} arrondi={0.045} ombre={false} />
      {/* poignet côtelé, ou manchette de chemise et bouton doré */}
      {longue && !costume ? <Piece t={[0.39 * k, 0.09, 0.43 * k]} m={matCotes(nuance(d.manche, -0.12))} p={[0, -0.285, 0]} arrondi={0.035} ombre={false} /> : null}
      {costume ? <Bloc t={[0.35 * k, 0.06, 0.39 * k]} c="#fbfbf8" p={[0, -0.325, 0]} arrondi={0.02} ombre={false} /> : null}
      {costume ? <Bloc t={[0.03, 0.045, 0.06]} c="#f2c230" p={[cote * 0.178 * k, -0.325, 0.04]} rugosite={0.25} arrondi={0.01} ombre={false} /> : null}
      {/* chevalière en or du riche */}
      {costume ? (
        <>
          {/* plis des doigts repliés sur l'avant du poing */}
          {[-0.395, -0.445].map((y) => (
            <Bloc key={y} t={[0.27 * k, 0.012, 0.012]} c={nuance(d.peau, -0.2)} p={[cote * 0.02 * k, y, 0.18 * k + 0.001]} arrondi={0.005} ombre={false} />
          ))}
        </>
      ) : null}
      {costume && d.montre && cote === -1 ? (
        <group position={[cote * 0.1 * k, -0.47, 0.18 * k]}>
          {/* anneau autour de l'annulaire et plateau gravé */}
          <Bloc t={[0.026, 0.05, 0.03]} c="#e0b32a" p={[0, 0, 0.004]} rugosite={0.2} arrondi={0.01} ombre={false} />
          <Bloc t={[0.05, 0.044, 0.022]} c="#f2c230" p={[0, 0, 0.018]} rugosite={0.18} arrondi={0.011} ombre={false} />
          <Bloc t={[0.024, 0.022, 0.01]} c="#7a1020" p={[0, 0, 0.03]} rugosite={0.15} arrondi={0.005} ombre={false} />
        </group>
      ) : null}
      {/* coudières en suédine sur le gilet de mamie */}
      {d.torse === "gilet-long" && longue ? <Bloc t={[0.22 * k, 0.17, 0.02]} c="#8a5a34" p={[0, -0.07, -0.205 * k]} arrondi={0.05} rugosite={0.95} ombre={false} /> : null}
      {/* montre : bracelet fin et cadran sur le dessus du poignet */}
      {d.montre && cote === 1 ? (
        <>
          <Bloc t={[0.372 * k, 0.04, 0.412 * k]} c="#c9971f" p={[0, -0.275, 0]} rugosite={0.25} arrondi={0.015} ombre={false} />
          {/* boîtier plaqué contre le poignet, cadran blanc et aiguilles */}
          <Bloc t={[0.02, 0.064, 0.064]} c="#f2c230" p={[cote * (0.186 * k + 0.008), -0.275, 0]} rugosite={0.2} arrondi={0.009} ombre={false} />
          <Bloc t={[0.008, 0.046, 0.046]} c="#fbf8f0" p={[cote * (0.186 * k + 0.016), -0.275, 0]} rugosite={0.15} arrondi={0.003} ombre={false} />
          <Bloc t={[0.004, 0.02, 0.005]} c="#1a1410" p={[cote * (0.186 * k + 0.021), -0.268, 0]} arrondi={0.001} ombre={false} />
          <Bloc t={[0.004, 0.005, 0.016]} c="#1a1410" p={[cote * (0.186 * k + 0.021), -0.275, 0.006]} arrondi={0.001} ombre={false} />
        </>
      ) : null}
    </>
  );
};

// Oreilles en relief (et boucles d'oreilles), dans le groupe de la tête : peau un peu rosée, creux rosé décalé.
const Oreilles: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const base = melange(d.peau, "#f2a39a", 0.14);
  const creux = melange(nuance(d.peau, -0.1), "#d9776f", 0.42);
  return (
    <>
      {[1, -1].map((s) => (
        <group key={s} position={[s * (H / 2 + 0.006), 0.5, -0.03]}>
          <Bloc t={[0.064, 0.17, 0.125]} c={base} arrondi={0.0315} rugosite={0.62} ombre={false} />
          <Bloc t={[0.03, 0.08, 0.05]} c={creux} p={[s * 0.019, -0.01, 0.016]} arrondi={0.0145} rugosite={0.7} ombre={false} />
          {d.bouclesOreilles ? <Bloc t={[0.05, 0.055, 0.05]} c="#f2c230" p={[s * 0.01, -0.105, 0.02]} rugosite={0.2} arrondi={0.024} ombre={false} /> : null}
        </group>
      ))}
    </>
  );
};

// Permanente de mamie : ~125 petites boucles presque cubiques (3 teintes), en instancedMesh.
type Boucle = { readonly p: V3; readonly r: V3; readonly s: number };
const HB = 1.15; // = H (tête), déclaré plus bas
const PB = 1.04; // = PT
const BOUCLES: readonly (readonly Boucle[])[] = (() => {
  const r = alea(4242);
  const t: Boucle[][] = [[], [], []];
  const ajoute = (x: number, y: number, z: number, s?: number) => {
    const j = (a: number) => (r() - 0.5) * a;
    const i = r() < 0.34 ? 0 : r() < 0.6 ? 1 : 2;
    t[i].push({ p: [x + j(0.025), y + j(0.03), z + j(0.025)], r: [j(0.5), j(0.6), j(0.5)], s: s ?? 0.9 + r() * 0.24 });
  };
  const xs = [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45];
  // dessus
  for (const z of [-0.44, -0.3, -0.16, -0.02, 0.12, 0.26, 0.4]) {
    for (const x of xs) {
      ajoute(x, HB + 0.12, z);
    }
  }
  // rangée du front, au-dessus de l'écran
  for (const x of xs) {
    ajoute(x, HB + 0.04, PB / 2 - 0.005, 0.92);
  }
  // côtés : plus bas vers l'arrière (suit la ligne des cheveux)
  const rangs: [number, number[]][] = [
    [HB + 0.02, [-0.45, -0.28, -0.11, 0.06, 0.23, 0.38]],
    [HB - 0.1, [-0.45, -0.28, -0.11, 0.06, 0.2]],
    [HB - 0.22, [-0.45, -0.3, -0.15, 0.0]],
    [HB - 0.34, [-0.45, -0.3, -0.15, 0.0]],
    [HB - 0.46, [-0.45, -0.3, -0.15]],
    [HB - 0.58, [-0.45, -0.3, -0.17]],
    [HB - 0.7, [-0.45, -0.3]],
    [HB - 0.82, [-0.45]],
  ];
  for (const sx of [1, -1]) {
    for (const [y, zs] of rangs) {
      for (const z of zs) {
        ajoute(sx * (HB / 2 + 0.025), y, z);
      }
    }
  }
  // haut de l'arrière de la tête (le chignon prend le relais en bas)
  for (const y of [HB + 0.02, HB - 0.1, HB - 0.22, HB - 0.34, HB - 0.46]) {
    for (const x of xs) {
      ajoute(x, y, -PB / 2 - 0.025);
    }
  }
  // coins bas de l'arrière, de part et d'autre du chignon
  for (const y of [HB - 0.58, HB - 0.7, HB - 0.82]) {
    for (const x of [-0.45, -0.31, 0.31, 0.45]) {
      ajoute(x, y, -PB / 2 - 0.025);
    }
  }
  return t;
})();
const MATRICES_BOUCLES = BOUCLES.map((liste) => {
  const o = new THREE.Object3D();
  return liste.map((b) => {
    o.position.set(b.p[0], b.p[1], b.p[2]);
    o.rotation.set(b.r[0], b.r[1], b.r[2]);
    o.scale.setScalar(b.s);
    o.updateMatrix();
    return o.matrix.clone();
  });
});
const BouclesTeinte: React.FC<{ readonly i: number; readonly c: string }> = ({ i, c }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats4 = MATRICES_BOUCLES[i];
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) {
      return;
    }
    mats4.forEach((x, k) => m.setMatrixAt(k, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [mats4]);
  return <instancedMesh ref={ref} args={[boite(0.13, 0.13, 0.13, 0.042), matiere(c, 0.78), mats4.length]} receiveShadow />;
};
const Permanente: React.FC<{ readonly c: string }> = ({ c }) => (
  <>
    <BouclesTeinte i={0} c={nuance(c, 0.16)} />
    <BouclesTeinte i={1} c={c} />
    <BouclesTeinte i={2} c={nuance(c, -0.16)} />
  </>
);

// Cheveux en mèches superposées selon la coiffure (au-dessus de l'écran du front, jamais sur le visage).
const CheveuxRiches: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const c = d.cheveux;
  const cl = nuance(c, 0.1);
  const fo = nuance(c, -0.14);
  switch (d.coiffure) {
    case "plat":
      return (
        <>
          {couvrant(d) ? <Bloc t={[1.09, 0.14, 1.0]} c={c} p={[0, H + 0.04, -0.04]} arrondi={0.05} /> : <Bloc t={[1.09, 0.36, 1.0]} c={c} p={[0, H + 0.14, -0.04]} arrondi={0.05} />}
          {/* épis sur le dessus (cachés sous un chapeau) */}
          {d.chapeau ? null : (
            <>
              <Bloc t={[0.4, 0.14, 0.36]} c={cl} p={[-0.24, H + 0.33, 0.06]} r={[0.08, 0.3, 0.14]} arrondi={0.06} ombre={false} />
              <Bloc t={[0.36, 0.15, 0.32]} c={c} p={[0.2, H + 0.335, -0.1]} r={[-0.1, -0.25, -0.12]} arrondi={0.06} ombre={false} />
              <Bloc t={[0.34, 0.12, 0.26]} c={fo} p={[0.02, H + 0.32, 0.24]} r={[0.18, 0.1, 0.05]} arrondi={0.05} ombre={false} />
              <Bloc t={[0.13, 0.24, 0.1]} c={c} p={[0.1, H + 0.43, -0.3]} r={[-0.45, 0, 0.35]} arrondi={0.045} ombre={false} />
            </>
          )}
          {/* frange en trois mèches */}
          <Bloc t={[0.32, 0.11, 0.13]} c={c} p={[-0.3, H + 0.02, 0.47]} r={[0.1, 0, 0.16]} arrondi={0.045} ombre={false} />
          <Bloc t={[0.3, 0.11, 0.13]} c={fo} p={[0.02, H + 0.015, 0.475]} r={[0.1, 0, -0.08]} arrondi={0.045} ombre={false} />
          <Bloc t={[0.3, 0.11, 0.13]} c={c} p={[0.32, H + 0.025, 0.47]} r={[0.1, 0, -0.2]} arrondi={0.045} ombre={false} />
          {/* pattes au-dessus des oreilles */}
          <Bloc t={[0.05, 0.17, 0.26]} c={c} p={[H / 2 + 0.01, H - 0.12, 0.12]} arrondi={0.02} ombre={false} />
          <Bloc t={[0.05, 0.17, 0.26]} c={c} p={[-H / 2 - 0.01, H - 0.12, 0.12]} arrondi={0.02} ombre={false} />
        </>
      );
    case "plaque":
      return (
        <>
          <Bloc t={[1.09, 0.15, 1.0]} c={c} p={[0, H + 0.04, -0.03]} arrondi={0.06} rugosite={0.38} />
          {/* raie à gauche, mèche gonflée et brillante à droite */}
          <Bloc t={[0.66, 0.1, 0.34]} c={c} p={[0.17, H + 0.085, 0.3]} r={[-0.14, 0, -0.05]} arrondi={0.05} rugosite={0.28} ombre={false} />
          <Bloc t={[0.5, 0.05, 0.12]} c={cl} p={[0.18, H + 0.14, 0.4]} r={[-0.14, 0, -0.05]} arrondi={0.02} rugosite={0.25} ombre={false} />
          <Bloc t={[0.028, 0.02, 0.86]} c={fo} p={[-0.2, H + 0.118, -0.02]} arrondi={0.008} ombre={false} />
          {[-0.05, 0.15, 0.33].map((x) => (
            <Bloc key={x} t={[0.022, 0.016, 0.5]} c={cl} p={[x, H + 0.118, -0.12]} arrondi={0.006} rugosite={0.3} ombre={false} />
          ))}
          {/* ligne de cheveux qui descend sur le haut du front, coupée par la raie (derrière le plan de l'écran : le chiffre reste devant) */}
          <Bloc t={[0.3, 0.1, 0.03]} c={c} p={[-0.38, H - 0.04, PT / 2 - 0.0105]} arrondi={0.014} rugosite={0.32} ombre={false} />
          <Bloc t={[0.7, 0.1, 0.03]} c={c} p={[0.18, H - 0.04, PT / 2 - 0.0105]} arrondi={0.014} rugosite={0.32} ombre={false} />
          <Bloc t={[0.3, 0.07, 0.07]} c={c} p={[-0.38, H + 0.03, PT / 2 + 0.0]} arrondi={0.03} rugosite={0.3} ombre={false} />
          <Bloc t={[0.7, 0.09, 0.08]} c={c} p={[0.18, H + 0.045, PT / 2 + 0.005]} r={[0, 0, -0.02]} arrondi={0.035} rugosite={0.26} ombre={false} />
          <Bloc t={[0.54, 0.025, 0.04]} c={cl} p={[0.2, H + 0.085, PT / 2 + 0.02]} r={[0, 0, -0.02]} arrondi={0.01} rugosite={0.22} ombre={false} />
          {/* petite mèche gominée qui rebique vers l'avant (cachée sous un chapeau) */}
          {couvrant(d) ? null : <Bloc t={[0.12, 0.08, 0.1]} c={c} p={[0.3, H + 0.1, PT / 2 + 0.03]} r={[0.6, 0, -0.15]} arrondi={0.035} rugosite={0.24} ombre={false} />}
          {couvrant(d) ? null : <Bloc t={[0.1, 0.06, 0.08]} c={cl} p={[0.31, H + 0.14, PT / 2 + 0.09]} r={[1.2, 0, -0.15]} arrondi={0.028} rugosite={0.22} ombre={false} />}
          {/* coins du front : la ligne de cheveux rejoint les pattes */}
          <Bloc t={[0.05, 0.34, 0.04]} c={c} p={[H / 2 - 0.025, H - 0.19, PT / 2 - 0.012]} arrondi={0.018} rugosite={0.38} ombre={false} />
          <Bloc t={[0.05, 0.34, 0.04]} c={c} p={[-H / 2 + 0.025, H - 0.19, PT / 2 - 0.012]} arrondi={0.018} rugosite={0.38} ombre={false} />
          {/* pattes le long du visage, devant les oreilles */}
          <Bloc t={[0.045, 0.36, 0.11]} c={c} p={[H / 2 + 0.01, H - 0.2, PT / 2 - 0.1]} arrondi={0.02} rugosite={0.38} ombre={false} />
          <Bloc t={[0.045, 0.36, 0.11]} c={c} p={[-H / 2 - 0.01, H - 0.2, PT / 2 - 0.1]} arrondi={0.02} rugosite={0.38} ombre={false} />
        </>
      );
    case "chignon":
      return (
        <>
          <Bloc t={[1.11, 0.16, 1.02]} c={fo} p={[0, H + 0.05, -0.02]} arrondi={0.07} />
          {/* permanente : petites boucles sur le dessus, les côtés et le haut de l'arrière */}
          <Permanente c={c} />
          {/* chignon bas en mèches enroulées, chouchou rouge et épingles */}
          <Bloc t={[0.56, 0.46, 0.36]} c={c} p={[0, H * 0.32, -PT / 2 - 0.15]} arrondi={0.14} />
          <Bloc t={[0.6, 0.13, 0.3]} c={cl} p={[0, H * 0.42, -PT / 2 - 0.2]} r={[0, 0, 0.28]} arrondi={0.06} ombre={false} />
          <Bloc t={[0.58, 0.13, 0.3]} c={fo} p={[0, H * 0.23, -PT / 2 - 0.2]} r={[0, 0, -0.25]} arrondi={0.06} ombre={false} />
          <Bloc t={[0.36, 0.3, 0.12]} c={cl} p={[0.02, H * 0.33, -PT / 2 - 0.31]} r={[0, 0, 0.5]} arrondi={0.06} ombre={false} />
          <Bloc t={[0.62, 0.08, 0.2]} c="#e0262e" p={[0, H * 0.5, -PT / 2 - 0.1]} arrondi={0.035} ombre={false} />
          <Bloc t={[0.46, 0.035, 0.035]} c="#6b3d1e" p={[0, H * 0.47, -PT / 2 - 0.34]} r={[0, 0, 0.35]} arrondi={0.012} rugosite={0.4} ombre={false} />
          <Bloc t={[0.46, 0.035, 0.035]} c="#6b3d1e" p={[0, H * 0.47, -PT / 2 - 0.34]} r={[0, 0, -0.35]} arrondi={0.012} rugosite={0.4} ombre={false} />
          <Bloc t={[0.05, 0.05, 0.05]} c="#f2c230" p={[0.22, H * 0.55, -PT / 2 - 0.34]} rugosite={0.2} arrondi={0.02} ombre={false} />
          <Bloc t={[0.05, 0.05, 0.05]} c="#f2c230" p={[-0.22, H * 0.55, -PT / 2 - 0.34]} rugosite={0.2} arrondi={0.02} ombre={false} />
        </>
      );
    case "queue":
      return (
        <>
          <Bloc t={[1.09, 0.14, 1.0]} c={c} p={[0, H + 0.04, -0.02]} arrondi={0.05} />
          <Bloc t={[0.3, 0.11, 0.13]} c={cl} p={[-0.28, H + 0.02, 0.47]} r={[0.1, 0, 0.18]} arrondi={0.045} ombre={false} />
          <Bloc t={[0.3, 0.11, 0.13]} c={c} p={[0.26, H + 0.02, 0.47]} r={[0.1, 0, -0.18]} arrondi={0.045} ombre={false} />
          <Bloc t={[0.36, 0.24, 0.36]} c={d.chouchou ?? CHOUCHOU} p={couvrant(d) ? [0, H - 0.1, -PT / 2 - 0.08] : [0, H + 0.1, -PT / 2 + 0.06]} arrondi={0.08} />
          <Bloc t={[0.3, 0.6, 0.28]} c={c} p={[0, H - 0.2, -PT / 2 - 0.15]} r={[0.1, 0, 0]} arrondi={0.12} />
          <Bloc t={[0.26, 0.55, 0.24]} c={cl} p={[0.03, H - 0.68, -PT / 2 - 0.2]} r={[0.16, 0, 0.06]} arrondi={0.11} ombre={false} />
        </>
      );
    default:
      return <CheveuxNeufs d={d} />;
  }
};

// ---------------------------------------------------------------- Personnage

export type ChiffreFront = { readonly texte: string; readonly couleur?: string; readonly des?: number; readonly eclat?: boolean };
export type Objet = "telephone" | "radio" | "fourchette" | "verre" | "champagne" | "billet" | "enveloppe" | "couteau" | null;

const MOTIF_PAROLE = [0, 1, 2, 1, 2, 2, 0, 1, 2, 1, 0, 2];

const H = 1.15; // tête
const PT = 1.04; // profondeur de la tête

const Bras: React.FC<{ readonly d: DefPerso; readonly cote: 1 | -1; readonly epaule: V3; readonly coude: V3; readonly objet?: Objet; readonly riche?: boolean }> = ({ d, cote, epaule, coude, objet, riche }) => {
  const k = d.largeurTorse > 1.1 ? 1.12 : 1;
  const platre = d.platre && cote === -1;
  return (
    <group position={[cote * (d.largeurTorse / 2 + 0.21 * k), 0.9, 0]} rotation={epaule as [number, number, number]}>
      {riche ? <Piece t={[0.38 * k, 0.52, 0.42 * k]} m={matTissu(motifHaut(d), d.manche)} p={[0, -0.2, 0]} /> : <Bloc t={[0.38 * k, 0.52, 0.42 * k]} c={d.manche} p={[0, -0.2, 0]} />}
      <group position={[0, -0.46, 0]} rotation={[coude[0], coude[1], coude[2], "YXZ"]}>
        {riche && !platre && d.avantBras === d.manche ? (
          <Piece t={[0.36 * k, 0.34, 0.4 * k]} m={matTissu(motifHaut(d), d.manche)} p={[0, -0.15, 0]} />
        ) : (
          <Bloc t={[0.36 * k, 0.34, 0.4 * k]} c={platre ? "#f4f4f2" : d.avantBras} p={[0, -0.15, 0]} />
        )}
        {riche ? <DetailsAvantBras d={d} cote={cote} k={k} /> : null}
        {d.montre && cote === 1 && !riche ? <Bloc t={[0.4 * k, 0.08, 0.44 * k]} c="#f2c230" p={[0, -0.29, 0]} rugosite={0.35} arrondi={0.03} /> : null}
        <Bloc t={[0.33 * k, 0.2, 0.36 * k]} c={d.platre && cote === -1 ? "#f4f4f2" : d.peau} p={[0, -0.41, 0]} />
        {objet === "telephone" && cote === -1 ? (
          <group position={[0, -0.5, 0.2]} rotation={[-1.2, 0, 0]}>
            <Bloc t={[0.3, 0.52, 0.06]} c="#1b1d24" arrondi={0.03} />
            <Bloc t={[0.26, 0.46, 0.01]} c="#7fe3ff" p={[0, 0, -0.035]} emissif="#7fe3ff" arrondi={0.004} ombre={false} />
          </group>
        ) : null}
        {objet === "radio" && cote === -1 ? (
          <group position={[0, -0.55, 0.16]} rotation={[-1.2, 0, 0]}>
            <Bloc t={[0.26, 0.5, 0.14]} c="#15161a" arrondi={0.03} />
            <Bloc t={[0.045, 0.32, 0.045]} c="#0c0c0e" p={[0.07, 0.4, 0]} arrondi={0.01} ombre={false} />
            <Bloc t={[0.07, 0.05, 0.02]} c="#ff3a2a" p={[-0.06, 0.18, -0.075]} emissif="#ff3a2a" arrondi={0.004} ombre={false} />
            {[0, 1, 2].map((r) => (
              <Bloc key={r} t={[0.18, 0.02, 0.01]} c="#34363e" p={[0, 0.02 - r * 0.05, -0.072]} arrondi={0.002} ombre={false} />
            ))}
          </group>
        ) : null}
        {objet === "fourchette" && cote === -1 ? (
          <group position={[0, -0.48, 0.12]} rotation={[-0.4, 0, 0]}>
            <Bloc t={[0.06, 0.6, 0.04]} c="#d6dbe2" p={[0, -0.1, 0]} rugosite={0.3} arrondi={0.015} />
            <Bloc t={[0.16, 0.14, 0.04]} c="#d6dbe2" p={[0, -0.44, 0]} rugosite={0.3} arrondi={0.015} />
          </group>
        ) : null}
        {objet === "billet" && cote === -1 ? (
          <group position={[0, -0.5, 0.16]} rotation={[-0.3, 0, 0.15]}>
            <Bloc t={[0.5, 0.03, 0.26]} c="#8fd19e" arrondi={0.01} />
            <Bloc t={[0.14, 0.035, 0.14]} c="#4f9a62" arrondi={0.01} />
          </group>
        ) : null}
        {objet === "enveloppe" && cote === -1 ? (
          <group position={[0, -0.52, 0.16]} rotation={[-0.3, 0, 0.1]}>
            <Bloc t={[0.5, 0.05, 0.34]} c="#fbfbf8" arrondi={0.015} />
            <Bloc t={[0.12, 0.055, 0.1]} c="#e2453c" p={[0, 0, 0.06]} arrondi={0.01} />
          </group>
        ) : null}
        {objet === "couteau" && cote === -1 ? (
          <group position={[0, -0.48, 0.1]} rotation={[-1.4, 0, 0]}>
            <Bloc t={[0.08, 0.22, 0.08]} c="#3a2a20" arrondi={0.02} />
            <Bloc t={[0.03, 0.42, 0.1]} c="#d6dbe2" p={[0, -0.3, 0]} arrondi={0.01} rugosite={0.25} />
          </group>
        ) : null}
        {objet === "verre" && cote === -1 ? <Bloc t={[0.24, 0.34, 0.24]} c="#bfe9ff" p={[0, -0.5, 0.18]} rugosite={0.15} arrondi={0.04} /> : null}
        {objet === "champagne" && cote === -1 ? (
          <group position={[0, -0.5, 0.16]}>
            <Bloc t={[0.14, 0.03, 0.14]} c="#e8f4ff" p={[0, -0.16, 0]} rugosite={0.1} arrondi={0.01} ombre={false} />
            <Bloc t={[0.035, 0.2, 0.035]} c="#e8f4ff" p={[0, -0.06, 0]} rugosite={0.1} arrondi={0.01} ombre={false} />
            <Bloc t={[0.13, 0.26, 0.13]} c="#ffdd77" p={[0, 0.17, 0]} emissif="#c99a20" rugosite={0.1} arrondi={0.03} ombre={false} />
          </group>
        ) : null}
      </group>
    </group>
  );
};

const Jambe: React.FC<{ readonly d: DefPerso; readonly cote: 1 | -1; readonly hanche: number; readonly genou: number; readonly riche?: boolean }> = ({ d, cote, hanche, genou, riche }) =>
  riche ? (
    <group position={[cote * 0.25, 0, 0]} rotation={[hanche, 0, 0]}>
      <Piece t={[0.44, 0.5, 0.46]} m={matTissu(motifPantalon(d), d.pantalon)} p={[0, -0.23, 0]} />
      <DetailsCuisse d={d} cote={cote} />
      <group position={[0, -0.45, 0]} rotation={[genou, 0, 0]}>
        <Piece t={[0.42, 0.36, 0.44]} m={matTissu(motifPantalon(d), d.pantalon)} p={[0, -0.16, 0]} />
        {d.revers ? <Bloc t={[0.46, 0.08, 0.48]} c={d.revers} p={[0, -0.3, 0]} arrondi={0.03} /> : null}
        <DetailsMollet d={d} cote={cote} />
        <Chaussure d={d} />
      </group>
    </group>
  ) : (
    <group position={[cote * 0.25, 0, 0]} rotation={[hanche, 0, 0]}>
      <Bloc t={[0.44, 0.5, 0.46]} c={d.pantalon} p={[0, -0.23, 0]} />
      <group position={[0, -0.45, 0]} rotation={[genou, 0, 0]}>
        <Bloc t={[0.42, 0.36, 0.44]} c={d.pantalon} p={[0, -0.16, 0]} />
        {d.revers ? <Bloc t={[0.46, 0.08, 0.48]} c={d.revers} p={[0, -0.3, 0]} arrondi={0.03} /> : null}
        <Bloc t={[0.46, 0.13, 0.62]} c={d.chaussure} p={[0, -0.385, 0.07]} arrondi={0.05} rugosite={0.6} />
        {d.semelle ? <Bloc t={[0.47, 0.045, 0.63]} c={d.semelle} p={[0, -0.44, 0.07]} arrondi={0.02} /> : null}
      </group>
    </group>
  );

const Cheveux: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  switch (d.coiffure) {
    case "plat":
      return (
        <>
          {couvrant(d) ? <Bloc t={[1.09, 0.14, 1.0]} c={d.cheveux} p={[0, H + 0.04, -0.04]} arrondi={0.05} /> : <Bloc t={[1.09, 0.36, 1.0]} c={d.cheveux} p={[0, H + 0.14, -0.04]} arrondi={0.05} />}
        </>
      );
    case "queue":
      return (
        <>
          <Bloc t={[1.09, 0.12, 1.0]} c={d.cheveux} p={[0, H + 0.03, -0.02]} arrondi={0.05} />
          <Bloc t={[0.36, 0.24, 0.36]} c={d.chouchou ?? CHOUCHOU} p={couvrant(d) ? [0, H - 0.1, -PT / 2 - 0.08] : [0, H + 0.1, -PT / 2 + 0.06]} arrondi={0.08} />
          <Bloc t={[0.3, 1.05, 0.28]} c={d.cheveux} p={[0, H - 0.45, -PT / 2 - 0.17]} r={[0.12, 0, 0]} arrondi={0.12} />
        </>
      );
    case "plaque":
      return <Bloc t={[1.09, 0.15, 1.0]} c={d.cheveux} p={[0, H + 0.04, -0.03]} arrondi={0.06} />;
    case "chignon":
      return (
        <>
          <Bloc t={[1.09, 0.12, 1.0]} c={d.cheveux} p={[0, H + 0.03, -0.02]} arrondi={0.05} />
          <Bloc t={[0.56, 0.46, 0.36]} c={d.cheveux} p={[0, H * 0.32, -PT / 2 - 0.15]} arrondi={0.14} />
          <Bloc t={[0.46, 0.12, 0.12]} c="#6b3d1e" p={[0, H * 0.47, -PT / 2 - 0.34]} arrondi={0.04} rugosite={0.4} />
        </>
      );
    default:
      return <CheveuxNeufs d={d} />;
  }
};

const Ecran: React.FC<{ readonly c: ChiffreFront; readonly police: string; readonly f: number }> = ({ c, police, f }) => {
  if (c.des !== undefined && f < c.des) {
    return null;
  }
  const couleur = c.couleur ?? NEON.rouge;
  const tex = ecranFront(c.texte, couleur, police);
  const pop = c.des === undefined ? 1 : interpolate(f - c.des, [0, 4, 9], [0.2, 1.25, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vibre = c.eclat ? 1 + Math.sin(f / 3) * 0.04 : 1;
  return (
    <group position={[0, H * 0.8, PT / 2 + 0.008]} scale={pop * vibre}>
      <mesh geometry={plan(0.84 * H, 0.84 * H * (220 / 640))} material={matEcran(tex)} />
      <pointLight color={couleur} intensity={0.25} distance={0.9} position={[0, 0.1, 0.3]} />
    </group>
  );
};

// Remplace les matières d'un perso (fantôme translucide ou statue dorée), sans toucher aux matières partagées.
const teintes = new Map<string, THREE.Material>();
const MAT_OR = new THREE.MeshStandardMaterial({ color: "#f5c518", roughness: 0.25, metalness: 0.7, emissive: "#a87a00", emissiveIntensity: 0.3 });
MAT_OR.userData = { teinte: true };
const useTeinte = (ref: React.RefObject<THREE.Group | null>, teinte: "fantome" | "or" | undefined, opacite: number) => {
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) {
      return;
    }
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) {
        return;
      }
      // La matière actuelle est-elle une teinte posée par nous ? Sinon c'est la vraie (elle a pu changer : texte du front, etc.).
      const cur = m.material as THREE.Material;
      const orig = cur.userData?.teinte === true ? ((m.userData.orig as THREE.Material | undefined) ?? cur) : cur;
      m.userData.orig = orig;
      if (!teinte) {
        m.material = orig;
        return;
      }
      if (teinte === "or") {
        const ecran = (orig as THREE.MeshBasicMaterial).type === "MeshBasicMaterial";
        m.material = ecran ? orig : MAT_OR;
        return;
      }
      if ((orig as THREE.MeshBasicMaterial).type === "MeshBasicMaterial") {
        m.material = orig; // l'écran du front reste bien lisible
        return;
      }
      const cle = `${orig.uuid}|${opacite}`;
      let t = teintes.get(cle);
      if (!t) {
        t = orig.clone();
        t.transparent = true;
        t.opacity = opacite;
        t.depthWrite = false;
        t.userData = { teinte: true };
        teintes.set(cle, t);
      }
      m.material = t;
      m.castShadow = false;
    });
  });
};

// ---------------------------------------------------------------- Coiffures, chapeaux et accessoires (9 déc 2026)
// Nouvelles coiffures (longs, afro, crete, couettes), chapeaux (casquette, bonnet, haut-de-forme, serre-tete, noeud),
// écharpe et sac à dos. Tout est dans le groupe de la tête (ou du buste) : ça suit les hochements, la marche, les poses.
// Règle : rien devant le visage, rien sous y = 1,09 sur l'avant de la tête (l'écran du front reste libre).

// Un chapeau « couvrant » cache le haut des cheveux (épis, crête, haut de l'afro).
const couvrant = (d: DefPerso) => d.chapeau === "casquette" || d.chapeau === "bonnet" || d.chapeau === "haut-de-forme";
const CHOUCHOU = "#8a4fd6";

// Hauteur du dessus des cheveux (au-dessus de H) et demi-largeur, pour poser serre-tête et nœud par-dessus.
const HAUT_CHEVEUX: Record<Coiffure, number> = { plat: 0.32, plaque: 0.13, chignon: 0.19, queue: 0.11, chauve: 0.01, longs: 0.13, afro: 0.46, crete: 0.07, couettes: 0.11 };
const LARGE_CHEVEUX: Record<Coiffure, number> = { plat: 0.56, plaque: 0.56, chignon: 0.67, queue: 0.56, chauve: 0.585, longs: 0.665, afro: 0.81, crete: 0.56, couettes: 0.57 };

// Petites boucles (afro) posées sur les faces visibles de 3 volumes, en 3 teintes (instancedMesh, comme la permanente).
type Frise = { readonly p: V3; readonly r: V3; readonly s: number; readonly haut: boolean };
const AFRO: readonly Frise[] = (() => {
  const r = alea(9191);
  const t: Frise[] = [];
  const j = (a: number) => (r() - 0.5) * a;
  const ajoute = (x: number, y: number, z: number, haut: boolean) => t.push({ p: [x + j(0.03), y + j(0.03), z + j(0.03)], r: [j(0.7), j(0.7), j(0.7)], s: 0.85 + r() * 0.3, haut });
  const pas = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => a + ((b - a) * k) / Math.max(1, n - 1));
  const HA = 1.15;
  // volume du dessus : x ±0,71 ; y HA-0,06 → HA+0,46 ; z -0,73 → 0,57
  for (const x of pas(-0.62, 0.62, 8)) for (const z of pas(-0.64, 0.48, 7)) ajoute(x, HA + 0.46, z, true);
  for (const x of pas(-0.62, 0.62, 8)) for (const y of pas(HA + 0.16, HA + 0.4, 3)) ajoute(x, y, 0.57, true);
  for (const s of [1, -1]) for (const z of pas(-0.64, 0.48, 7)) for (const y of pas(HA + 0.04, HA + 0.4, 3)) ajoute(s * 0.71, y, z, true);
  for (const x of pas(-0.62, 0.62, 8)) for (const y of pas(HA + 0.04, HA + 0.4, 3)) ajoute(x, y, -0.73, true);
  // volumes des côtés : x 0,56 → 0,80 ; y 0,36 → 1,16 ; z -0,71 → 0,35
  for (const s of [1, -1]) {
    for (const z of pas(-0.62, 0.26, 6)) for (const y of pas(0.44, 1.08, 5)) ajoute(s * 0.8, y, z, false);
    for (const x of [0.62, 0.75]) for (const y of pas(0.44, 1.08, 5)) ajoute(s * x, y, 0.35, false);
    for (const x of [0.62, 0.75]) for (const z of pas(-0.6, 0.24, 5)) ajoute(s * x, 0.36, z, false);
  }
  // volume de l'arrière : x ±0,7 ; y 0,33 → 1,18 ; z -0,75 → -0,45
  for (const x of pas(-0.62, 0.62, 8)) for (const y of pas(0.42, 1.1, 5)) ajoute(x, y, -0.75, false);
  for (const x of pas(-0.62, 0.62, 8)) for (const z of [-0.68, -0.52]) ajoute(x, 0.33, z, false);
  return t;
})();
const matricesAfro = (sous: boolean) => {
  const o = new THREE.Object3D();
  const t: THREE.Matrix4[][] = [[], [], []];
  AFRO.forEach((b, k) => {
    if (sous && b.haut) {
      return;
    }
    o.position.set(b.p[0], b.p[1], b.p[2]);
    o.rotation.set(b.r[0], b.r[1], b.r[2]);
    o.scale.setScalar(b.s);
    o.updateMatrix();
    t[k % 3].push(o.matrix.clone());
  });
  return t;
};
const MATRICES_AFRO = { tout: matricesAfro(false), sous: matricesAfro(true) };
const Frisures: React.FC<{ readonly m: readonly THREE.Matrix4[]; readonly c: string }> = ({ m, c }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) {
      return;
    }
    m.forEach((x, k) => im.setMatrixAt(k, x));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  }, [m]);
  return <instancedMesh key={m.length} ref={ref} args={[boite(0.17, 0.17, 0.17, 0.06), matiere(c, 0.8), m.length]} castShadow receiveShadow />;
};

// Les 4 nouvelles coiffures (mêmes pièces en rendu simple et en rendu riche).
const CheveuxNeufs: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const c = d.cheveux;
  const cl = nuance(c, 0.12);
  const fo = nuance(c, -0.16);
  const sous = couvrant(d);
  const elastique = d.chouchou ?? CHOUCHOU;
  switch (d.coiffure) {
    case "longs": {
      // longs détachés : raie au milieu, rideaux sur les côtés (ils cachent les oreilles), grand pan dans le dos
      const bas = d.sacADos ? 0.0 : -0.32; // plus courts avec un sac à dos (sinon ils passent dans le sac)
      return (
        <>
          <Bloc t={[1.13, 0.15, 1.06]} c={c} p={[0, H + 0.05, -0.02]} arrondi={0.06} />
          <Bloc t={[0.03, 0.02, 0.7]} c={fo} p={[0, H + 0.128, 0.1]} arrondi={0.008} ombre={false} />
          <Bloc t={[0.54, 0.12, 0.16]} c={cl} p={[-0.27, H + 0.05, 0.46]} r={[0.1, 0, 0.15]} arrondi={0.05} ombre={false} />
          <Bloc t={[0.54, 0.12, 0.16]} c={c} p={[0.27, H + 0.05, 0.46]} r={[0.1, 0, -0.15]} arrondi={0.05} ombre={false} />
          {/* rideaux sur les côtés : deux mèches par côté (elles cachent les oreilles) */}
          {[1, -1].map((s) => (
            <group key={s}>
              <Bloc t={[0.11, H + 0.14 - bas * 0.3, 0.42]} c={c} p={[s * (H / 2 + 0.05), (H + 0.14 + bas * 0.3) / 2, 0.06]} arrondi={0.05} />
              <Bloc t={[0.1, H + 0.1 - bas * 0.6, 0.44]} c={nuance(c, -0.07)} p={[s * (H / 2 + 0.045), (H + 0.1 + bas * 0.6) / 2, -0.32]} arrondi={0.05} />
              <Bloc t={[0.03, 0.7, 0.05]} c={cl} p={[s * (H / 2 + 0.108), 0.7, 0.12]} arrondi={0.012} ombre={false} />
            </group>
          ))}
          {/* le dos : 5 mèches de longueurs un peu différentes */}
          {[0, 1, 2, 3, 4].map((k) => {
            const lg = 1.2 - bas + [0.02, 0.09, 0.0, 0.07, 0.03][k];
            return <Bloc key={k} t={[0.3, lg, 0.13]} c={[c, nuance(c, 0.07), nuance(c, -0.06), c, nuance(c, 0.05)][k]} p={[-0.52 + k * 0.26, 1.2 - lg / 2, -PT / 2 - 0.06 - (k % 2) * 0.015]} arrondi={0.1} />;
          })}
        </>
      );
    }
    case "afro": {
      const m = sous ? MATRICES_AFRO.sous : MATRICES_AFRO.tout;
      return (
        <>
          {sous ? null : <Bloc t={[1.42, 0.52, 1.3]} c={c} p={[0, H + 0.2, -0.08]} arrondi={0.2} />}
          {[1, -1].map((s) => (
            <Bloc key={s} t={[0.24, 0.8, 1.06]} c={c} p={[s * 0.68, 0.76, -0.18]} arrondi={0.1} />
          ))}
          <Bloc t={[1.4, 0.85, 0.3]} c={c} p={[0, 0.755, -0.6]} arrondi={0.12} />
          <Frisures m={m[0]} c={cl} />
          <Frisures m={m[1]} c={c} />
          <Frisures m={m[2]} c={fo} />
        </>
      );
    }
    case "crete": {
      // côtés courts (rasés : dessinés sur la peau), crête au milieu qui monte vers l'avant et rebique
      // pointes en losange (pavé tourné de 45°) : de face on voit une pointe, de profil une rangée de dents
      const tailles = [0.26, 0.3, 0.34, 0.38, 0.42];
      return (
        <>
          <Bloc t={[1.1, 0.1, 1.02]} c={fo} p={[0, H + 0.02, -0.02]} arrondi={0.045} />
          {sous ? null : <Bloc t={[0.3, 0.14, 0.96]} c={c} p={[0, H + 0.1, -0.02]} arrondi={0.05} />}
          {sous
            ? null
            : tailles.map((t, k) => (
                <group key={k} position={[0, H + 0.1 + t * 0.5, -0.4 + k * 0.2]} rotation={[0.18 + k * 0.04, 0, 0]} scale={[0.72, 1, 1]}>
                  <Bloc t={[t, t, 0.2]} c={k % 2 ? cl : c} r={[0, 0, Math.PI / 4]} arrondi={0.05} />
                </group>
              ))}
          {sous ? null : <Bloc t={[0.05, 0.22, 0.04]} c={nuance(c, 0.25)} p={[0.07, H + 0.36, 0.53]} r={[0.25, 0, -0.4]} arrondi={0.015} ombre={false} />}
          {/* petite frange courte au-dessus du front */}
          <Bloc t={[0.9, 0.07, 0.1]} c={fo} p={[0, H + 0.02, PT / 2 + 0.0]} arrondi={0.03} ombre={false} />
        </>
      );
    }
    case "couettes": {
      return (
        <>
          <Bloc t={[1.11, 0.14, 1.02]} c={c} p={[0, H + 0.04, -0.02]} arrondi={0.055} />
          <Bloc t={[0.03, 0.02, 0.86]} c={fo} p={[0, H + 0.112, 0]} arrondi={0.008} ombre={false} />
          {/* frange */}
          <Bloc t={[0.36, 0.11, 0.13]} c={c} p={[-0.3, H + 0.02, 0.47]} r={[0.1, 0, 0.14]} arrondi={0.045} ombre={false} />
          <Bloc t={[0.32, 0.11, 0.13]} c={fo} p={[0.02, H + 0.015, 0.475]} r={[0.1, 0, -0.06]} arrondi={0.045} ombre={false} />
          <Bloc t={[0.34, 0.11, 0.13]} c={cl} p={[0.32, H + 0.025, 0.47]} r={[0.1, 0, -0.16]} arrondi={0.045} ombre={false} />
          {[1, -1].map((s) => (
            <group key={s}>
              {/* cheveux tirés sur le côté, élastique, puis la couette qui s'évase */}
              <Bloc t={[0.06, 0.36, 0.66]} c={c} p={[s * (H / 2 + 0.025), H - 0.16, -0.16]} arrondi={0.025} />
              <Bloc t={[0.16, 0.2, 0.2]} c={elastique} p={[s * (H / 2 + 0.09), H * 0.95, -0.26]} arrondi={0.06} />
              <group position={[s * (H / 2 + 0.15), H * 0.95, -0.26]} rotation={[0.15, 0, s * 0.42]}>
                <Bloc t={[0.3, 0.42, 0.3]} c={c} p={[0, -0.22, 0]} arrondi={0.12} />
                <Bloc t={[0.24, 0.42, 0.24]} c={cl} p={[0.0, -0.56, 0.0]} arrondi={0.1} />
                <Bloc t={[0.16, 0.2, 0.16]} c={fo} p={[0.0, -0.82, 0.0]} arrondi={0.07} ombre={false} />
              </group>
            </group>
          ))}
        </>
      );
    }
    default:
      return null;
  }
};

// Les chapeaux (dans le groupe de la tête, après les cheveux).
const Chapeau: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const type = d.chapeau;
  if (!type) {
    return null;
  }
  const hb = HAUT_CHEVEUX[d.coiffure];
  const hw = LARGE_CHEVEUX[d.coiffure];
  if (type === "casquette") {
    const c = d.couleurChapeau ?? "#e2453c";
    return (
      <>
        <Bloc t={[1.2, 0.34, 1.12]} c={c} p={[0, H + 0.15, -0.02]} arrondi={0.14} />
        {/* coutures des pans et bouton du dessus */}
        <Bloc t={[0.035, 0.02, 0.96]} c={nuance(c, -0.25)} p={[0, H + 0.322, -0.02]} arrondi={0.008} ombre={false} />
        <Bloc t={[0.13, 0.06, 0.13]} c={nuance(c, -0.1)} p={[0, H + 0.34, -0.02]} arrondi={0.03} ombre={false} />
        {/* panneau avant plus clair (sans marque) */}
        <Bloc t={[0.62, 0.22, 0.03]} c={nuance(c, 0.18)} p={[0, H + 0.15, 0.545]} arrondi={0.03} ombre={false} />
        {/* visière */}
        <Bloc t={[1.0, 0.06, 0.5]} c={nuance(c, -0.18)} p={[0, H + 0.03, 0.74]} r={[0.12, 0, 0]} arrondi={0.03} />
        <Bloc t={[0.96, 0.015, 0.44]} c={nuance(c, -0.4)} p={[0, H - 0.003, 0.74]} r={[0.12, 0, 0]} arrondi={0.006} ombre={false} />
      </>
    );
  }
  if (type === "bonnet") {
    const c = d.couleurChapeau ?? "#2d6fd1";
    return (
      <>
        <Piece t={[1.22, 0.42, 1.14]} m={matTissu("tricot", c)} p={[0, H + 0.17, -0.02]} arrondi={0.16} />
        <Bloc t={[1.23, 0.07, 1.15]} c={nuance(c, 0.45)} p={[0, H + 0.25, -0.02]} arrondi={0.03} ombre={false} />
        {/* revers côtelé */}
        <Piece t={[1.27, 0.16, 1.19]} m={matCotes(nuance(c, -0.1))} p={[0, H + 0.03, -0.02]} arrondi={0.05} />
        {/* pompon */}
        <Bloc t={[0.3, 0.28, 0.3]} c={nuance(c, 0.6)} p={[0, H + 0.46, -0.02]} arrondi={0.13} rugosite={0.98} />
      </>
    );
  }
  if (type === "haut-de-forme") {
    const c = d.couleurChapeau ?? "#1a1a1e";
    const ruban = d.chouchou ?? "#8a1f35";
    return (
      <>
        <Bloc t={[1.0, 0.14, 0.94]} c={c} p={[0, H + 0.06, -0.02]} arrondi={0.05} ombre={false} />
        <Bloc t={[1.5, 0.06, 1.4]} c={c} p={[0, H + 0.12, -0.02]} arrondi={0.03} rugosite={0.5} />
        <Bloc t={[0.96, 0.8, 0.9]} c={c} p={[0, H + 0.55, -0.02]} arrondi={0.05} rugosite={0.7} />
        <Bloc t={[0.98, 0.15, 0.92]} c={ruban} p={[0, H + 0.24, -0.02]} arrondi={0.03} rugosite={0.6} />
        <Bloc t={[0.98, 0.04, 0.92]} c={nuance(c, 0.18)} p={[0, H + 0.94, -0.02]} arrondi={0.02} ombre={false} />
      </>
    );
  }
  if (type === "serre-tete") {
    const c = d.couleurChapeau ?? "#ff6fa8";
    if (d.coiffure === "afro") {
      // bandeau en travers de la ligne des cheveux
      return <Bloc t={[1.44, 0.13, 0.08]} c={c} p={[0, H + 0.03, 0.6]} arrondi={0.035} rugosite={0.5} />;
    }
    const L = hb + 0.16;
    const crete = d.coiffure === "crete";
    return (
      <>
        {crete ? (
          [1, -1].map((s) => <Bloc key={s} t={[hw - 0.12, 0.07, 0.15]} c={c} p={[s * ((hw + 0.17) / 2), H + hb + 0.01, 0.12]} arrondi={0.025} rugosite={0.4} />)
        ) : (
          <Bloc t={[2 * hw + 0.07, 0.07, 0.15]} c={c} p={[0, H + hb + 0.01, 0.12]} arrondi={0.025} rugosite={0.4} />
        )}
        {[1, -1].map((s) => (
          <Bloc key={s} t={[0.07, L, 0.15]} c={c} p={[s * (hw + 0.035), H + hb + 0.045 - L / 2, 0.12]} arrondi={0.025} rugosite={0.4} />
        ))}
      </>
    );
  }
  // nœud : gros nœud posé sur le dessus, un peu sur le côté
  const c = d.couleurChapeau ?? "#ff6fa8";
  const x = d.coiffure === "crete" ? 0.42 : d.coiffure === "afro" ? 0.42 : 0.3;
  const y = d.coiffure === "afro" ? H + 0.5 : H + hb + 0.08;
  const z = d.coiffure === "afro" ? 0.36 : 0.16;
  const k = d.coiffure === "crete" ? 0.8 : 1;
  return (
    <group position={[x, y, z]} rotation={[0.25, 0, -0.35]} scale={k}>
      <Bloc t={[0.3, 0.24, 0.12]} c={c} p={[-0.18, 0, 0]} r={[0, 0, -0.3]} arrondi={0.06} rugosite={0.45} />
      <Bloc t={[0.3, 0.24, 0.12]} c={c} p={[0.18, 0, 0]} r={[0, 0, 0.3]} arrondi={0.06} rugosite={0.45} />
      <Bloc t={[0.13, 0.15, 0.15]} c={nuance(c, -0.18)} arrondi={0.04} rugosite={0.45} />
      <Bloc t={[0.1, 0.18, 0.06]} c={nuance(c, -0.08)} p={[-0.1, -0.15, -0.02]} r={[0, 0, 0.4]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.1, 0.18, 0.06]} c={nuance(c, -0.08)} p={[0.1, -0.15, -0.02]} r={[0, 0, -0.4]} arrondi={0.02} ombre={false} />
    </group>
  );
};

// Écharpe autour du cou, avec un pan qui tombe sur la poitrine (dans le groupe du buste).
const Echarpe: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const c = d.echarpe;
  if (!c) {
    return null;
  }
  const m = matTissu("laine", c);
  const fo = nuance(c, -0.2);
  return (
    <>
      <Piece t={[0.68, 0.2, 0.16]} m={m} p={[0, 0.97, 0.27]} arrondi={0.07} />
      <Piece t={[0.68, 0.2, 0.16]} m={m} p={[0, 0.97, -0.22]} arrondi={0.07} />
      {[1, -1].map((s) => (
        <Piece key={s} t={[0.16, 0.2, 0.6]} m={m} p={[s * 0.3, 0.97, 0.03]} arrondi={0.07} />
      ))}
      {/* le pan qui pend, rayé, avec des franges */}
      <group position={[-0.18, 0, 0.345]} rotation={[0, 0, 0.05]}>
        <Piece t={[0.2, 0.62, 0.07]} m={m} p={[0, 0.6, 0]} arrondi={0.03} />
        {[0.72, 0.5].map((y) => (
          <Bloc key={y} t={[0.205, 0.05, 0.075]} c={fo} p={[0, y, 0]} arrondi={0.012} ombre={false} />
        ))}
        {[-0.07, -0.023, 0.023, 0.07].map((x) => (
          <Bloc key={x} t={[0.032, 0.09, 0.05]} c={c} p={[x, 0.255, 0]} arrondi={0.01} ombre={false} />
        ))}
      </group>
    </>
  );
};

// Sac à dos : poche avant, poignée, bretelles qui passent sur les épaules (dans le groupe du buste).
const SacADos: React.FC<{ readonly d: DefPerso }> = ({ d }) => {
  const c = d.sacADos;
  if (!c) {
    return null;
  }
  const tw = d.largeurTorse;
  const fo = nuance(c, -0.22);
  const sangle = nuance(c, -0.4);
  return (
    <>
      <Bloc t={[tw * 0.72, 0.66, 0.26]} c={c} p={[0, 0.55, -0.4]} arrondi={0.08} />
      <Bloc t={[tw * 0.52, 0.28, 0.08]} c={fo} p={[0, 0.38, -0.55]} arrondi={0.04} />
      <Bloc t={[tw * 0.46, 0.025, 0.02]} c="#2c2f3a" p={[0, 0.5, -0.595]} arrondi={0.008} ombre={false} />
      <Bloc t={[tw * 0.6, 0.025, 0.02]} c="#2c2f3a" p={[0, 0.78, -0.535]} arrondi={0.008} ombre={false} />
      <Bloc t={[0.05, 0.08, 0.03]} c="#d6dbe2" p={[tw * 0.2, 0.5, -0.605]} arrondi={0.01} rugosite={0.3} ombre={false} />
      <Bloc t={[0.22, 0.06, 0.07]} c={sangle} p={[0, 0.9, -0.4]} arrondi={0.025} />
      {[1, -1].map((s) => (
        <group key={s} position={[s * (tw / 2 - 0.1), 0, 0]}>
          <Bloc t={[0.1, 0.05, 0.6]} c={sangle} p={[0, 1.015, -0.02]} arrondi={0.02} ombre={false} />
          <Bloc t={[0.1, 0.62, 0.035]} c={sangle} p={[0, 0.7, 0.28]} arrondi={0.015} ombre={false} />
          <Bloc t={[0.12, 0.05, 0.045]} c="#2c2f3a" p={[0, 0.55, 0.29]} arrondi={0.01} ombre={false} />
        </group>
      ))}
    </>
  );
};

export const Perso: React.FC<{
  readonly d: DefPerso;
  readonly p?: V3;
  readonly rotY?: number;
  readonly pose?: Pose;
  readonly expr?: Expr;
  readonly parle?: boolean;
  readonly marche?: boolean;
  readonly vitesseMarche?: number;
  readonly chiffre?: ChiffreFront;
  readonly police: string;
  readonly objet?: Objet;
  readonly regard?: readonly [number, number];
  readonly phase?: number;
  readonly saut?: number; // image d'un petit sursaut
  readonly tourne?: number; // rotation de la tête en plus de la pose (lacet)
  readonly larmes?: boolean; // traînées de larmes sur les joues
  readonly yeuxRouges?: boolean;
  readonly teinte?: "fantome" | "or"; // fantome : à moitié transparent (invisible) ; or : statue dorée
  readonly opacite?: number; // pour « fantome » (0,35 par défaut)
}> = ({ d, p = [0, 0, 0], rotY = 0, pose = POSES_BLOCS.repos, expr = "neutre", parle = false, marche = false, vitesseMarche = 1, chiffre, police, objet = null, regard = [0, 0], phase = 0, saut, tourne = 0, larmes = false, yeuxRouges = false, teinte, opacite = 0.35 }) => {
  const racine = useRef<THREE.Group>(null);
  useTeinte(racine, teinte, opacite);
  const frame = useCurrentFrame();
  const f = frame + phase;

  // Marche : balancier des jambes et des bras, petit rebond.
  const cyc = Math.sin(f * 0.36 * vitesseMarche);
  const mJ = marche ? cyc * 0.62 : 0;
  const mB = marche ? cyc * 0.5 : 0;
  const rebond = marche ? Math.abs(Math.cos(f * 0.36 * vitesseMarche)) * 0.07 : 0;
  // Parole : la tête dodeline, le buste accompagne.
  const hoche = parle ? Math.sin(f * 0.55) * 0.06 + Math.sin(f * 0.21) * 0.04 : 0;
  const balance = parle ? Math.sin(f * 0.17) * 0.05 : Math.sin(f / 30) * 0.015;
  const respire = Math.sin(f / 14) * 0.012;
  const sursaut = saut === undefined ? 0 : interpolate(frame - saut, [0, 4, 10], [0, 0.22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bouche = parle ? MOTIF_PAROLE[Math.floor(f / 2.6) % MOTIF_PAROLE.length] : 0;
  const cligne = (f + d.id.length * 17) % 97 < 4;
  const texV = visage(d, expr, bouche, cligne, regard, larmes, yeuxRouges);
  const texC = coteTete(d);
  const texD = arriereTete(d);
  const texT = torseAvant(d);
  const tw = d.largeurTorse;
  const riche = useRenduPhase() > 0;

  return (
    <group ref={racine} position={p as [number, number, number]} rotation={[0, rotY, 0]} scale={d.echelle}>
      <group position={[0, 0.9 + pose.dy + rebond + sursaut, 0]}>
        <Jambe d={d} cote={1} hanche={pose.hg + mJ} genou={pose.kg + Math.max(0, -cyc) * (marche ? 0.7 : 0)} riche={riche} />
        <Jambe d={d} cote={-1} hanche={pose.hd - mJ} genou={pose.kd + Math.max(0, cyc) * (marche ? 0.7 : 0)} riche={riche} />
        <group rotation={[pose.buste[0], pose.buste[1], pose.buste[2] + balance]}>
          <group scale={[1, 1 + respire, 1]}>
            {riche ? (
              <>
                <Piece t={[tw, 1.0, 0.52]} m={matTissu(motifHaut(d), d.haut)} p={[0, 0.5, 0]} />
                <Decal tex={torseRiche(d)} l={tw - 0.1} h={0.9} p={[0, 0.5, 0.262]} />
                {d.basGilet ? <Piece t={[tw + 0.06, 0.46, 0.58]} m={matTissu(d.basGilet === d.haut ? motifHaut(d) : "laine", d.basGilet)} p={[0, -0.1, 0]} /> : null}
                <DetailsTorse d={d} />
                {d.basGilet ? <DetailsBasGilet d={d} /> : null}
              </>
            ) : (
              <>
                <Bloc t={[tw, 1.0, 0.52]} c={d.haut} p={[0, 0.5, 0]} />
                <Decal tex={texT} l={tw - 0.1} h={0.9} p={[0, 0.5, 0.262]} />
                {d.basGilet ? <Bloc t={[tw + 0.06, 0.46, 0.58]} c={d.basGilet} p={[0, -0.1, 0]} /> : null}
              </>
            )}
          </group>
          <Bras d={d} cote={1} epaule={[pose.bg[0] - mB, pose.bg[1], pose.bg[2]]} coude={pose.cg} objet={objet} riche={riche} />
          <Bras d={d} cote={-1} epaule={[pose.bd[0] + mB, pose.bd[1], pose.bd[2]]} coude={pose.cd} objet={objet} riche={riche} />
          {d.echarpe ? <Echarpe d={d} /> : null}
          {d.sacADos ? <SacADos d={d} /> : null}
          <Bloc t={[0.36, 0.12, 0.32]} c={d.peau} p={[0, 1.04, 0]} arrondi={0.03} />
          <group position={[0, 1.08, 0]} rotation={[pose.tete[0] + hoche, pose.tete[1] + tourne, pose.tete[2]]}>
            <Bloc t={[H, H, PT]} c={d.peau} p={[0, H / 2, 0]} arrondi={0.07} />
            <Decal tex={texV} l={H - 0.12} h={H - 0.12} p={[0, H / 2, PT / 2 + 0.002]} />
            <Decal tex={texC} l={PT - 0.12} h={H - 0.12} p={[H / 2 + 0.002, H / 2, 0]} r={[0, Math.PI / 2, 0]} />
            <Decal tex={texC} l={PT - 0.12} h={H - 0.12} p={[-H / 2 - 0.002, H / 2, 0]} r={[0, -Math.PI / 2, 0]} miroir />
            <Decal tex={texD} l={H - 0.12} h={H - 0.12} p={[0, H / 2, -PT / 2 - 0.002]} r={[0, Math.PI, 0]} />
            {riche ? <CheveuxRiches d={d} /> : <Cheveux d={d} />}
            {d.chapeau ? <Chapeau d={d} /> : null}
            {riche ? <Oreilles d={d} /> : null}
            {chiffre ? <Ecran c={chiffre} police={police} f={frame} /> : null}
          </group>
        </group>
      </group>
    </group>
  );
};
