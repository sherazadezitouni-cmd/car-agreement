import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { toile } from "./dessins";
import { Bloc, boite } from "./Perso";
import { policeAnton } from "../troupe/Kit";
import type { V3 } from "./poses";

// « Map » détaillée de la rue du sous-sol (nouveau rendu, 3 déc 2026, objectif : « encore plus de saveur ») :
// la STRUCTURE du lieu. Trottoir à bordure, caniveau avec un filet d'eau, flaques, plaques d'égout, marquage usé,
// mur de briques/béton, piliers numérotés et poutres, gros tuyaux à colliers et vannes, câbles, gaine de ventilation,
// appliques chaudes, panneau « SORTIE », petits tags mignons, vapeur qui sort d'une grille.
// Monté par RueSousSol seulement si useRenduPhase() > 0 (les anciens épisodes restent identiques).
// x0 = x de la 1re maison, L = longueur de la rue, de…a = maisons dessinées (on ne dessine que près d'elles).
//
// Repères (cf. RueSousSol) : maisons de 2,5 m tous les 2,9 m, façade vers +z (z ≈ 0,05), mur du fond z = -0,45,
// plafond y = 4,85. Zone de jeu (z 1…6, y < 2,5) et couloir des caméras (z 2,6…7,2, y 0,3…4,3) laissés libres :
// au sol on ne pose que des choses plates, tout ce qui pend du plafond reste au-dessus de y 4,4.

const PAS = 2.9;
const PLAFOND = 4.85;
const MUR = -0.45;
const BORDURE = 1.03; // z du milieu de la bordure du trottoir

const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────────── Matières propres (cache module) ─────────────

const mats = new Map<string, THREE.Material>();
const mat = <M extends THREE.Material>(cle: string, fab: () => M): M => {
  let m = mats.get(cle) as M | undefined;
  if (!m) {
    m = fab();
    mats.set(cle, m);
  }
  return m;
};
// Matière texturée « décalque » (polygonOffset : pas de scintillement, et le Detailleur ne la prend pas pour le sol).
const matDecal = (cle: string, tex: THREE.Texture, o: { rugosite?: number; transparent?: boolean; metal?: number; couleur?: string } = {}) =>
  mat(`decal|${cle}`, () => new THREE.MeshStandardMaterial({ map: tex, roughness: o.rugosite ?? 0.85, metalness: o.metal ?? 0, transparent: o.transparent ?? false, color: o.couleur ?? "#ffffff", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: !o.transparent }));
const matLueur = (cle: string, couleur: string, force: number) => mat(`lueur|${cle}`, () => new THREE.MeshStandardMaterial({ color: couleur, emissive: couleur, emissiveIntensity: force, roughness: 0.4 }));
const matMetal = (couleur: string, rugosite = 0.45, metal = 0.6) => mat(`metal|${couleur}|${rugosite}|${metal}`, () => new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: metal }));
const matSimple = (couleur: string, rugosite = 0.82) => mat(`simple|${couleur}|${rugosite}`, () => new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite }));

// Géométries partagées
const geos = new Map<string, THREE.BufferGeometry>();
const geo = <G extends THREE.BufferGeometry>(cle: string, fab: () => G): G => {
  let g = geos.get(cle) as G | undefined;
  if (!g) {
    g = fab();
    geos.set(cle, g);
  }
  return g;
};
const plan = (l: number, h: number) => geo(`plan|${l}|${h}`, () => new THREE.PlaneGeometry(l, h));
const cyl = (r: number, h: number, n = 18) => geo(`cyl|${r}|${h}|${n}`, () => new THREE.CylinderGeometry(r, r, h, n));
const tore = (r: number, e: number) => geo(`tore|${r}|${e}`, () => new THREE.TorusGeometry(r, e, 8, 24));
const boule = (r: number) => geo(`boule|${r}`, () => new THREE.SphereGeometry(r, 14, 10));

// ───────────── Textures dessinées ─────────────

// Mur : 5,8 m × 4,85 m (1024 × 856). Soubassement béton, briques à teintes variées, enduit écaillé, humidité, suie.
const texMur = () =>
  toile(
    "rs|mur",
    1024,
    856,
    (g) => {
      const W = 1024;
      const H = 856;
      const pm = H / 4.85;
      g.fillStyle = "#3a3236";
      g.fillRect(0, 0, W, H);
      // briques
      const hb = 15;
      const lb = 44;
      const joint = 3;
      for (let r = 0; r * (hb + joint) < H; r++) {
        const y = r * (hb + joint);
        const dec = r % 2 ? lb / 2 : 0;
        for (let c = -1; c * (lb + joint) < W + lb; c++) {
          const x = c * (lb + joint) + dec;
          const h = hasard(r * 131 + c * 7);
          const teinte = 6 + h * 16;
          const sat = 26 + hasard(r * 17 + c * 3) * 18;
          const lum = 27 + hasard(r * 3 + c * 29) * 13;
          g.fillStyle = h > 0.97 ? "#241c1e" : `hsl(${teinte}, ${sat}%, ${lum}%)`;
          g.fillRect(x, y, lb, hb);
          // arête claire en haut (relief)
          g.fillStyle = "rgba(255,220,200,0.08)";
          g.fillRect(x, y, lb, 2);
          g.fillStyle = "rgba(0,0,0,0.18)";
          g.fillRect(x, y + hb - 2, lb, 2);
        }
      }
      // plaques d'enduit écaillé (on voit les briques autour)
      const plaques: [number, number, number, number][] = [
        [90, 250, 150, 110],
        [560, 120, 190, 110],
        [720, 470, 120, 90],
      ];
      plaques.forEach(([px, py, pl, ph], i) => {
        g.fillStyle = i % 2 ? "#5e5659" : "#665d5b";
        g.beginPath();
        const n = 14;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          const rr = 0.8 + hasard(i * 50 + k) * 0.35;
          const x = px + pl / 2 + Math.cos(a) * (pl / 2) * rr;
          const y = py + ph / 2 + Math.sin(a) * (ph / 2) * rr;
          if (k === 0) {
            g.moveTo(x, y);
          } else {
            g.lineTo(x, y);
          }
        }
        g.closePath();
        g.fill();
        g.strokeStyle = "rgba(0,0,0,0.25)";
        g.lineWidth = 3;
        g.stroke();
        // fissure
        g.strokeStyle = "rgba(30,25,28,0.55)";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(px + pl * 0.3, py + ph * 0.2);
        g.lineTo(px + pl * 0.42, py + ph * 0.45);
        g.lineTo(px + pl * 0.38, py + ph * 0.62);
        g.lineTo(px + pl * 0.5, py + ph * 0.8);
        g.stroke();
      });
      // soubassement béton (0 → 0,6 m)
      const hs = 0.6 * pm;
      g.fillStyle = "#5c5d63";
      g.fillRect(0, H - hs, W, hs);
      for (let k = 0; k < 400; k++) {
        g.fillStyle = `rgba(${hasard(k) > 0.5 ? "255,255,255" : "0,0,0"},${0.04 + hasard(k + 9) * 0.06})`;
        g.fillRect(hasard(k * 3) * W, H - hs + hasard(k * 5) * hs, 2 + hasard(k * 7) * 6, 2 + hasard(k * 11) * 4);
      }
      g.fillStyle = "#4a4b51";
      g.fillRect(0, H - hs, W, 6);
      for (let x = 0; x < W; x += 128) {
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.fillRect(x, H - hs, 2, hs);
      }
      // humidité qui remonte (taches sombres) et coulures
      for (let k = 0; k < 7; k++) {
        const cx = hasard(k * 13) * W;
        const gr = g.createRadialGradient(cx, H, 10, cx, H, 120 + hasard(k) * 110);
        gr.addColorStop(0, "rgba(10,20,25,0.45)");
        gr.addColorStop(1, "rgba(10,20,25,0)");
        g.fillStyle = gr;
        g.fillRect(cx - 240, H - 240, 480, 240);
      }
      for (let k = 0; k < 9; k++) {
        const x = hasard(k * 37 + 2) * W;
        const l = 40 + hasard(k * 41) * 160;
        const gr = g.createLinearGradient(0, 0, 0, l);
        gr.addColorStop(0, "rgba(15,15,20,0.45)");
        gr.addColorStop(1, "rgba(15,15,20,0)");
        g.fillStyle = gr;
        g.fillRect(x, 0, 5 + hasard(k) * 8, l);
      }
      // suie sous le plafond
      const gs = g.createLinearGradient(0, 0, 0, 120);
      gs.addColorStop(0, "rgba(8,8,12,0.6)");
      gs.addColorStop(1, "rgba(8,8,12,0)");
      g.fillStyle = gs;
      g.fillRect(0, 0, W, 120);
    },
    undefined,
  );

// Plafond : dalles de béton 1,45 m, joints, auréoles d'eau.
const texPlafond = () =>
  toile("rs|plafond", 512, 512, (g) => {
    g.fillStyle = "#3d424b";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        g.fillStyle = `hsl(220, 8%, ${33 + hasard(i * 3 + j) * 6}%)`;
        g.fillRect(i * 256 + 4, j * 256 + 4, 248, 248);
      }
    }
    for (let k = 0; k < 600; k++) {
      g.fillStyle = `rgba(${hasard(k) > 0.5 ? "255,255,255" : "0,0,0"},${0.05 + hasard(k + 3) * 0.06})`;
      g.fillRect(hasard(k * 7) * 512, hasard(k * 13) * 512, 2 + hasard(k) * 4, 2 + hasard(k * 2) * 4);
    }
    [
      [140, 330, 70],
      [380, 120, 55],
    ].forEach(([x, y, r]) => {
      g.strokeStyle = "rgba(120,100,70,0.35)";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.stroke();
      const gr = g.createRadialGradient(x, y, 5, x, y, r);
      gr.addColorStop(0, "rgba(90,80,60,0.25)");
      gr.addColorStop(1, "rgba(90,80,60,0.05)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    });
  });

// Trottoir : 5,8 m × 1 m (1024 × 176), dalles de 0,725 × 0,5 m, fissures, chewing-gums, herbes dans les joints.
const texTrottoir = () =>
  toile("rs|trottoir", 1024, 176, (g) => {
    g.fillStyle = "#4b4a4c";
    g.fillRect(0, 0, 1024, 176);
    const lw = 128;
    const lh = 88;
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 2; j++) {
        const h = hasard(i * 5 + j * 17);
        g.fillStyle = `hsl(${30 + h * 15}, ${5 + h * 5}%, ${44 + hasard(i + j * 9) * 10}%)`;
        g.fillRect(i * lw + 3, j * lh + 3, lw - 6, lh - 6);
        g.fillStyle = "rgba(255,255,255,0.08)";
        g.fillRect(i * lw + 3, j * lh + 3, lw - 6, 3);
      }
    }
    for (let k = 0; k < 700; k++) {
      g.fillStyle = `rgba(${hasard(k) > 0.5 ? "255,255,255" : "0,0,0"},${0.05 + hasard(k + 3) * 0.07})`;
      g.fillRect(hasard(k * 7) * 1024, hasard(k * 13) * 176, 1 + hasard(k) * 3, 1 + hasard(k * 2) * 3);
    }
    // fissures
    g.strokeStyle = "rgba(25,22,24,0.7)";
    g.lineWidth = 2;
    [
      [150, 20, 6],
      [520, 100, 5],
      [840, 30, 7],
    ].forEach(([x, y, n]) => {
      g.beginPath();
      g.moveTo(x, y);
      let xx = x;
      let yy = y;
      for (let k = 0; k < n; k++) {
        xx += 8 + hasard(x + k) * 10;
        yy += (hasard(y + k) - 0.4) * 16;
        g.lineTo(xx, yy);
      }
      g.stroke();
    });
    // chewing-gums
    for (let k = 0; k < 14; k++) {
      g.fillStyle = `rgba(40,36,40,${0.35 + hasard(k) * 0.3})`;
      g.beginPath();
      g.ellipse(hasard(k * 19) * 1024, 10 + hasard(k * 23) * 156, 4 + hasard(k) * 3, 3 + hasard(k * 2) * 2, 0, 0, Math.PI * 2);
      g.fill();
    }
    // herbes dans les joints
    for (let k = 0; k < 10; k++) {
      const x = Math.round(hasard(k * 31) * 8) * lw;
      const y = 10 + hasard(k * 37) * 150;
      g.fillStyle = k % 3 ? "#5f9a3f" : "#7cb84a";
      for (let b = 0; b < 4; b++) {
        g.fillRect(x - 3 + b * 2, y - b * 3, 2, 8 + b * 2);
      }
    }
    // tache d'huile
    const gr = g.createRadialGradient(700, 120, 5, 700, 120, 40);
    gr.addColorStop(0, "rgba(20,18,22,0.45)");
    gr.addColorStop(1, "rgba(20,18,22,0)");
    g.fillStyle = gr;
    g.fillRect(650, 70, 100, 100);
  });

// Marquage au sol usé (tirets jaunes) : 8 m × 0,14 m, 4 tirets tous différents.
// Usure en stries dans le sens de la rue (les roues), écailles sur les bords, un tiret presque effacé.
const texMarquage = () =>
  toile("rs|marquage2", 2048, 40, (g) => {
    g.clearRect(0, 0, 2048, 40);
    const usure = [0.25, 0.4, 0.88, 0.3]; // le 3e tiret est presque effacé
    for (let d = 0; d < 4; d++) {
      const x0 = d * 512 + 60;
      const l = 300;
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#f2c94c";
      g.fillRect(x0, 5, l, 30);
      // salissure plus sombre au milieu (passage des roues)
      g.fillStyle = "rgba(90,70,30,0.18)";
      g.fillRect(x0, 14, l, 12);
      g.globalCompositeOperation = "destination-out";
      // stries longues dans le sens de la rue
      for (let k = 0; k < 70; k++) {
        const s = hasard(d * 300 + k);
        g.fillStyle = `rgba(0,0,0,${(0.25 + s * 0.6) * (0.5 + usure[d])})`;
        const y = 5 + hasard(d * 300 + k * 7) * 30;
        const xs = x0 - 20 + hasard(d * 300 + k * 3) * (l + 40);
        g.fillRect(xs, y, 30 + hasard(d * 300 + k * 5) * 160, 0.8 + hasard(k * 11 + d) * 1.8);
      }
      // écailles sur les bords (morceaux arrachés)
      for (let k = 0; k < 26; k++) {
        const haut = k % 2 === 0;
        const cx = x0 + hasard(d * 90 + k) * l;
        const w = 6 + hasard(d * 90 + k * 3) * 22;
        const p = 3 + hasard(d * 90 + k * 5) * 9 * (0.6 + usure[d]);
        g.fillStyle = "rgba(0,0,0,1)";
        g.beginPath();
        const yb = haut ? 5 : 35;
        const s = haut ? 1 : -1;
        g.moveTo(cx - w / 2, yb - s * 2);
        g.lineTo(cx - w / 3, yb + s * p * 0.7);
        g.lineTo(cx, yb + s * p);
        g.lineTo(cx + w / 4, yb + s * p * 0.5);
        g.lineTo(cx + w / 2, yb - s * 2);
        g.closePath();
        g.fill();
      }
      // bouts de tiret mangés
      g.fillRect(x0 - 2, 0, 4 + hasard(d) * 14, 40);
      g.fillRect(x0 + l - 6 - hasard(d + 5) * 18, 0, 30, 40);
      // usure générale (le tiret presque effacé n'en garde que des lambeaux)
      g.fillStyle = `rgba(0,0,0,${usure[d] * 0.75})`;
      g.fillRect(x0 - 4, 0, l + 8, 40);
    }
    g.globalCompositeOperation = "source-over";
  });

// Plaque d'égout.
const texEgout = () =>
  toile("rs|egout", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#2a2a2e";
    g.beginPath();
    g.arc(128, 128, 126, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#4a4a50";
    g.lineWidth = 10;
    g.beginPath();
    g.arc(128, 128, 112, 0, Math.PI * 2);
    g.stroke();
    g.save();
    g.beginPath();
    g.arc(128, 128, 100, 0, Math.PI * 2);
    g.clip();
    g.strokeStyle = "#3c3c42";
    g.lineWidth = 7;
    for (let k = -8; k <= 8; k++) {
      g.beginPath();
      g.moveTo(0, 128 + k * 16);
      g.lineTo(256, 128 + k * 16 + 40);
      g.stroke();
    }
    g.restore();
    g.fillStyle = "#56565c";
    g.font = `34px ${policeAnton}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ÉGOUTS", 128, 128);
    // rouille
    for (let k = 0; k < 30; k++) {
      g.fillStyle = `rgba(110,70,40,${0.12 + hasard(k) * 0.14})`;
      g.beginPath();
      g.arc(128 + (hasard(k * 3) - 0.5) * 220, 128 + (hasard(k * 5) - 0.5) * 220, 3 + hasard(k) * 10, 0, Math.PI * 2);
      g.fill();
    }
  });

// Grille de ventilation au sol (d'où sort la vapeur).
const texGrille = () =>
  toile("rs|grille", 256, 128, (g) => {
    g.fillStyle = "#2c2c30";
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#0e0e12";
    for (let k = 0; k < 11; k++) {
      g.fillRect(14 + k * 21.5, 14, 12, 100);
    }
    g.strokeStyle = "#4a4a50";
    g.lineWidth = 8;
    g.strokeRect(4, 4, 248, 120);
  });

// Bandes jaunes et noires (bas des piliers).
const texDanger = () =>
  toile(
    "rs|danger",
    128,
    128,
    (g) => {
      g.fillStyle = "#f2c230";
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = "#1c1a1e";
      for (let k = -4; k < 6; k++) {
        g.beginPath();
        g.moveTo(k * 32, 0);
        g.lineTo(k * 32 + 16, 0);
        g.lineTo(k * 32 + 16 + 128, 128);
        g.lineTo(k * 32 + 128, 128);
        g.closePath();
        g.fill();
      }
      for (let k = 0; k < 120; k++) {
        g.fillStyle = `rgba(90,80,70,${0.2 + hasard(k) * 0.4})`;
        g.fillRect(hasard(k * 7) * 128, hasard(k * 9) * 128, 2 + hasard(k) * 6, 2 + hasard(k * 3) * 4);
      }
    },
    [1, 1],
  );

// Plaque de numéro de pilier.
const texNumero = (n: number) =>
  toile(`rs|num|${n}|${policeAnton}`, 128, 160, (g) => {
    g.fillStyle = "#ece6d6";
    g.beginPath();
    g.roundRect(4, 4, 120, 152, 14);
    g.fill();
    g.strokeStyle = "#1c1a1e";
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = "#1c1a1e";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `34px ${policeAnton}`;
    g.fillText("PILIER", 64, 34);
    g.font = `86px ${policeAnton}`;
    g.fillText(String(n), 64, 104);
    for (let k = 0; k < 40; k++) {
      g.fillStyle = `rgba(120,90,60,${0.1 + hasard(k + n) * 0.2})`;
      g.fillRect(hasard(k * 7 + n) * 128, hasard(k * 9 + n) * 160, 2 + hasard(k) * 5, 2 + hasard(k * 3) * 5);
    }
  });

// Panneau « SORTIE » (vert lumineux, petit bonhomme qui court).
const texSortie = () =>
  toile(`rs|sortie|${policeAnton}`, 512, 160, (g) => {
    g.fillStyle = "#16a352";
    g.beginPath();
    g.roundRect(0, 0, 512, 160, 18);
    g.fill();
    g.fillStyle = "#eafff0";
    g.beginPath();
    g.roundRect(10, 10, 140, 140, 12);
    g.fill();
    // bonhomme qui court
    g.strokeStyle = "#16a352";
    g.fillStyle = "#16a352";
    g.lineCap = "round";
    g.lineWidth = 14;
    g.beginPath();
    g.arc(92, 40, 12, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(84, 60);
    g.lineTo(70, 98);
    g.moveTo(70, 98);
    g.lineTo(46, 112);
    g.moveTo(70, 98);
    g.lineTo(92, 120);
    g.lineTo(84, 140);
    g.moveTo(80, 66);
    g.lineTo(54, 78);
    g.moveTo(82, 66);
    g.lineTo(104, 86);
    g.lineTo(124, 80);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.font = `92px ${policeAnton}`;
    g.fillText("SORTIE", 176, 84);
    g.font = `60px ${policeAnton}`;
    g.fillText("→", 446, 84);
  });

// Tags mignons à la bombe (fond transparent).
const bombe = (g: CanvasRenderingContext2D, couleur: string) => {
  g.shadowColor = couleur;
  g.shadowBlur = 6;
  g.strokeStyle = couleur;
  g.fillStyle = couleur;
  g.lineCap = "round";
  g.lineJoin = "round";
};
const coulures = (g: CanvasRenderingContext2D, couleur: string, pts: readonly [number, number, number][]) => {
  g.shadowBlur = 0;
  g.fillStyle = couleur;
  pts.forEach(([x, y, l]) => {
    g.fillRect(x - 2, y, 4, l);
    g.beginPath();
    g.arc(x, y + l, 3.5, 0, Math.PI * 2);
    g.fill();
  });
};
const texTagTour = () =>
  toile(`rs|tag|tour|${policeAnton}`, 160, 512, (g) => {
    g.clearRect(0, 0, 160, 512);
    bombe(g, "#ff5fa2");
    // flèche vers le haut
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(80, 150);
    g.lineTo(80, 30);
    g.moveTo(40, 72);
    g.lineTo(80, 28);
    g.lineTo(120, 72);
    g.stroke();
    // « LA TOUR » écrit de bas en haut, en grand
    g.save();
    g.translate(84, 340);
    g.rotate(-Math.PI / 2);
    g.font = `112px ${policeAnton}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 6;
    g.strokeStyle = "#ffffff";
    g.shadowBlur = 0;
    g.strokeText("LA TOUR", 0, 0);
    g.fillText("LA TOUR", 0, 0);
    g.restore();
    bombe(g, "#ff5fa2");
    coulures(g, "#ff5fa2", [
      [64, 214, 18],
      [96, 400, 26],
      [70, 486, 12],
    ]);
  });
const texTagCoeur = () =>
  toile(`rs|tag|coeur|${policeAnton}`, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    bombe(g, "#ff4d5e");
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(128, 210);
    g.bezierCurveTo(30, 150, 20, 60, 80, 50);
    g.bezierCurveTo(110, 45, 125, 70, 128, 90);
    g.bezierCurveTo(131, 70, 146, 45, 176, 50);
    g.bezierCurveTo(236, 60, 226, 150, 128, 210);
    g.stroke();
    g.fillStyle = "#ffe066";
    g.shadowColor = "#ffe066";
    g.font = `52px ${policeAnton}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("N + M", 128, 128);
    coulures(g, "#ff4d5e", [
      [70, 160, 22],
      [180, 170, 30],
    ]);
  });
const texTagSourire = () =>
  toile("rs|tag|sourire", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    bombe(g, "#7fe0c0");
    g.lineWidth = 12;
    g.beginPath();
    g.arc(128, 128, 90, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(95, 105, 12, 0, Math.PI * 2);
    g.arc(161, 105, 12, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(128, 135, 50, 0.2, Math.PI - 0.2);
    g.stroke();
    coulures(g, "#7fe0c0", [
      [60, 190, 30],
      [150, 216, 20],
    ]);
  });
const texTagEtoiles = () =>
  toile(`rs|tag|etoiles|${policeAnton}`, 512, 160, (g) => {
    g.clearRect(0, 0, 512, 160);
    bombe(g, "#ffd23f");
    g.font = `74px ${policeAnton}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ICI ON RÊVE ★", 256, 84);
    coulures(g, "#ffd23f", [
      [120, 112, 22],
      [330, 112, 34],
    ]);
  });

// Marelle à la craie (fond transparent), 1 × 2,4 m.
const texMarelle = () =>
  toile(`rs|marelle|${policeAnton}`, 200, 480, (g) => {
    g.clearRect(0, 0, 200, 480);
    g.strokeStyle = "rgba(245,245,240,0.8)";
    g.fillStyle = "rgba(245,245,240,0.8)";
    g.lineWidth = 5;
    g.font = `40px ${policeAnton}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const cases: [number, number, number, string][] = [
      [60, 400, 80, "1"],
      [60, 320, 80, "2"],
      [20, 240, 80, "3"],
      [100, 240, 80, "4"],
      [60, 160, 80, "5"],
      [20, 80, 80, "6"],
      [100, 80, 80, "7"],
    ];
    cases.forEach(([x, y, c, t]) => {
      g.strokeRect(x, y, c, c);
      g.fillText(t, x + c / 2, y + c / 2 + 2);
    });
    g.beginPath();
    g.arc(100, 80, 70, Math.PI, 0);
    g.stroke();
    g.font = `30px ${policeAnton}`;
    g.fillText("CIEL", 100, 40);
  });

// Filet d'eau du caniveau (traînées claires qui défilent).
const texEau = () =>
  toile(
    "rs|eau",
    256,
    32,
    (g) => {
      g.fillStyle = "rgba(120,170,220,0.55)";
      g.fillRect(0, 0, 256, 32);
      for (let k = 0; k < 24; k++) {
        g.fillStyle = `rgba(230,245,255,${0.3 + hasard(k) * 0.5})`;
        g.fillRect(hasard(k * 7) * 256, 4 + hasard(k * 3) * 24, 20 + hasard(k * 5) * 50, 2);
      }
    },
    [1, 1],
  );

// Sol de la rue : pavés de 0,36 × 0,24 m sur une tuile de 5,8 × 2,9 m (2048 × 1024, se répète sans couture).
// Teinte qui varie d'un pavé à l'autre, joints sombres, pavés fendus, rapiéçage au bitume, trou de pavé,
// taches d'huile, trace de pneu de vélo (qui a roulé dans l'huile), confettis, tickets et papiers plats.
const SOL_W = 2048;
const SOL_H = 1024;
const SOL_C = 16;
const SOL_R = 12;
const partout = (x: number, y: number, r: number, f: (x: number, y: number) => void) => {
  // dessine aussi les copies qui débordent de l'autre côté de la tuile (pas de couture)
  for (const dx of [-SOL_W, 0, SOL_W]) {
    for (const dy of [-SOL_H, 0, SOL_H]) {
      if (x + dx + r > 0 && x + dx - r < SOL_W && y + dy + r > 0 && y + dy - r < SOL_H) {
        f(x + dx, y + dy);
      }
    }
  }
};
const paveDe = (i: number, j: number) => {
  const pw = SOL_W / SOL_C;
  const ph = SOL_H / SOL_R;
  return { x: i * pw + (j % 2) * (pw / 2), y: j * ph, pw, ph };
};
const texSol = () =>
  toile(
    "rs|sol",
    SOL_W,
    SOL_H,
    (g) => {
      g.fillStyle = "#1e1c1f";
      g.fillRect(0, 0, SOL_W, SOL_H);
      // pavés
      for (let j = 0; j < SOL_R; j++) {
        for (let i = -1; i < SOL_C; i++) {
          const { x, y, pw, ph } = paveDe(i, j);
          const ii = (i + SOL_C) % SOL_C;
          const h = hasard(ii * 31 + j * 7);
          const rare = hasard(ii * 13 + j * 53);
          const teinte = rare > 0.9 ? 12 : rare > 0.82 ? 40 : 24 + h * 16;
          const sat = rare > 0.82 ? 16 + h * 6 : 5 + h * 7;
          const lum = 33 + hasard(ii * 5 + j * 19) * 13;
          const ins = 5 + hasard(ii + j * 3) * 2;
          g.fillStyle = `hsl(${teinte}, ${sat}%, ${lum}%)`;
          g.beginPath();
          g.roundRect(x + ins, y + ins, pw - ins * 2, ph - ins * 2, 12);
          g.fill();
          // bombé : haut clair, bas sombre
          const gr = g.createLinearGradient(0, y, 0, y + ph);
          gr.addColorStop(0, "rgba(255,240,225,0.12)");
          gr.addColorStop(0.5, "rgba(255,255,255,0)");
          gr.addColorStop(1, "rgba(0,0,0,0.2)");
          g.fillStyle = gr;
          g.fill();
          // grain
          for (let k = 0; k < 26; k++) {
            g.fillStyle = `rgba(${hasard(k + ii * 3) > 0.5 ? "255,250,240" : "0,0,0"},${0.05 + hasard(k * 3 + j) * 0.08})`;
            g.fillRect(x + ins + hasard(k * 7 + ii + j * 17) * (pw - ins * 2 - 4), y + ins + hasard(k * 11 + j + ii * 5) * (ph - ins * 2 - 4), 2 + hasard(k) * 4, 2 + hasard(k * 2) * 3);
          }
          // pavé fendu
          if (hasard(ii * 71 + j * 29) > 0.95) {
            g.strokeStyle = "rgba(20,18,20,0.85)";
            g.lineWidth = 2.5;
            g.beginPath();
            let xx = x + ins + pw * 0.15;
            let yy = y + ins + hasard(ii + j) * (ph * 0.5);
            g.moveTo(xx, yy);
            for (let k = 0; k < 6; k++) {
              xx += pw * 0.12;
              yy += (hasard(ii * 9 + j + k) - 0.45) * 18;
              g.lineTo(xx, Math.min(y + ph - ins, Math.max(y + ins, yy)));
            }
            g.stroke();
          }
        }
      }
      // mousse et terre dans les joints
      for (let k = 0; k < 90; k++) {
        const { x, y, pw } = paveDe(Math.floor(hasard(k * 17) * SOL_C), Math.floor(hasard(k * 23) * SOL_R));
        const sur = hasard(k * 5) > 0.5;
        g.fillStyle = k % 4 ? "rgba(70,110,50,0.55)" : "rgba(60,48,36,0.6)";
        g.fillRect(sur ? x + hasard(k) * pw : x - 3, y - 3 + (sur ? 0 : hasard(k * 3) * 60), sur ? 14 + hasard(k * 9) * 30 : 6, sur ? 6 : 14 + hasard(k * 9) * 30);
      }
      // rapiéçage au bitume (3 × 2 pavés remplacés)
      const rap = (x: number, y: number, w: number, h: number, s: number) =>
        partout(x + w / 2, y + h / 2, Math.max(w, h), (cx, cy) => {
          g.fillStyle = "#2f2e31";
          g.beginPath();
          const n = 18;
          for (let k = 0; k <= n; k++) {
            const t = k / n;
            const bord = (hasard(s * 50 + (k % n)) - 0.5) * 10;
            const px = t < 0.25 ? -w / 2 + t * 4 * w : t < 0.5 ? w / 2 : t < 0.75 ? w / 2 - (t - 0.5) * 4 * w : -w / 2;
            const py = t < 0.25 ? -h / 2 : t < 0.5 ? -h / 2 + (t - 0.25) * 4 * h : t < 0.75 ? h / 2 : h / 2 - (t - 0.75) * 4 * h;
            if (k === 0) {
              g.moveTo(cx + px + bord, cy + py + bord);
            } else {
              g.lineTo(cx + px + bord, cy + py + bord);
            }
          }
          g.closePath();
          g.fill();
          g.strokeStyle = "rgba(15,14,16,0.8)";
          g.lineWidth = 4;
          g.stroke();
          for (let k = 0; k < 260; k++) {
            g.fillStyle = `rgba(${hasard(k + s) > 0.55 ? "200,195,190" : "0,0,0"},${0.08 + hasard(k * 3 + s) * 0.14})`;
            g.fillRect(cx - w / 2 + hasard(k * 7 + s) * w, cy - h / 2 + hasard(k * 13 + s) * h, 2 + hasard(k) * 3, 2 + hasard(k * 2) * 3);
          }
        });
      rap(1350, 420, 300, 150, 1);
      rap(260, 820, 210, 120, 2);
      // trou de pavé : terre et un caillou
      partout(1712, 128, 80, (cx, cy) => {
        g.fillStyle = "#3a2e26";
        g.beginPath();
        g.roundRect(cx - 54, cy - 32, 108, 64, 10);
        g.fill();
        g.fillStyle = "#5b4a3c";
        g.beginPath();
        g.ellipse(cx + 12, cy + 4, 14, 9, 0.4, 0, Math.PI * 2);
        g.fill();
      });
      // taches d'huile avec reflet irisé
      const huile = (x: number, y: number, r: number) =>
        partout(x, y, r * 1.4, (cx, cy) => {
          g.save();
          g.translate(cx, cy);
          g.scale(1.5, 1);
          const gr = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
          gr.addColorStop(0, "rgba(14,12,16,0.62)");
          gr.addColorStop(0.65, "rgba(22,20,26,0.4)");
          gr.addColorStop(0.82, "rgba(90,60,130,0.18)");
          gr.addColorStop(0.9, "rgba(50,120,110,0.14)");
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(0, 0, r, 0, Math.PI * 2);
          g.fill();
          g.restore();
        });
      huile(560, 300, 70);
      huile(1880, 760, 54);
      huile(1050, 900, 40);
      // trace de pneu de vélo : sort de la tache d'huile, s'estompe en ondulant (périodique → sans couture)
      for (let x = 0; x < SOL_W; x += 3) {
        const a = (2 * Math.PI * (x - 560)) / SOL_W;
        const y = 300 + Math.sin(a) * 120 + Math.sin(a * 3) * 30;
        const force = 0.06 + 0.3 * Math.pow((1 + Math.cos(a)) / 2, 2);
        g.fillStyle = `rgba(16,14,18,${force})`;
        g.fillRect(x, y - 3, 3, 6);
        if (x % 12 === 0) {
          g.fillStyle = `rgba(16,14,18,${force * 0.8})`;
          g.fillRect(x, y - 6, 2, 12);
        }
      }
      // confettis (une fête la veille)
      const cols = ["#ff4d5e", "#ffd23f", "#4fd6ff", "#7cff6b", "#ff8fd8", "#ffffff"];
      for (let k = 0; k < 150; k++) {
        const r = Math.pow(hasard(k * 3), 0.7) * 260;
        const a = hasard(k * 7) * Math.PI * 2;
        const cx = 820 + Math.cos(a) * r * 1.6;
        const cy = 640 + Math.sin(a) * r * 0.9;
        partout(cx, cy, 10, (px, py) => {
          g.save();
          g.translate(px, py);
          g.rotate(hasard(k * 11) * Math.PI);
          g.fillStyle = cols[k % cols.length];
          g.globalAlpha = 0.65 + hasard(k) * 0.3;
          if (k % 5 === 0) {
            g.beginPath();
            g.arc(0, 0, 4, 0, Math.PI * 2);
            g.fill();
          } else {
            g.fillRect(-6, -3, 12, 6);
          }
          g.restore();
        });
      }
      // tickets et papiers plats, un peu salis
      const papier = (x: number, y: number, w: number, h: number, a: number, fond: string, lignes: number) =>
        partout(x, y, Math.max(w, h), (px, py) => {
          g.save();
          g.translate(px, py);
          g.rotate(a);
          g.fillStyle = "rgba(0,0,0,0.25)";
          g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
          g.fillStyle = fond;
          g.fillRect(-w / 2, -h / 2, w, h);
          g.fillStyle = "rgba(60,60,70,0.55)";
          for (let k = 0; k < lignes; k++) {
            g.fillRect(-w / 2 + 6, -h / 2 + 10 + k * 9, (w - 12) * (0.5 + hasard(k + x) * 0.5), 3);
          }
          g.fillStyle = "rgba(80,70,60,0.2)";
          g.fillRect(-w / 2, h / 6, w, h / 3);
          g.restore();
        });
      papier(1560, 220, 34, 70, 0.5, "#f1ede2", 6);
      papier(330, 560, 60, 40, -0.3, "#fff2a8", 3);
      papier(1960, 470, 42, 30, 1.2, "#cfe6ff", 2);
      papier(1180, 120, 26, 56, -0.9, "#f6f0e6", 5);
      // capsule et papier de bonbon
      partout(700, 980, 12, (px, py) => {
        g.fillStyle = "#c8343f";
        g.beginPath();
        g.arc(px, py, 9, 0, Math.PI * 2);
        g.fill();
      });
      partout(1450, 690, 20, (px, py) => {
        g.fillStyle = "#ff8fd8";
        g.beginPath();
        g.moveTo(px - 16, py - 7);
        g.lineTo(px - 8, py);
        g.lineTo(px - 16, py + 7);
        g.lineTo(px + 16, py - 7);
        g.lineTo(px + 8, py);
        g.lineTo(px + 16, py + 7);
        g.closePath();
        g.fill();
      });
    },
    [1, 1],
  );
// Relief des pavés (bump) : pavés bombés, joints creux.
const texSolRelief = () =>
  toile(
    "rs|solRelief",
    1024,
    512,
    (g) => {
      g.fillStyle = "#000";
      g.fillRect(0, 0, 1024, 512);
      const pw = 1024 / SOL_C;
      const ph = 512 / SOL_R;
      for (let j = 0; j < SOL_R; j++) {
        for (let i = -1; i < SOL_C; i++) {
          const x = i * pw + (j % 2) * (pw / 2);
          const y = j * ph;
          const gr = g.createRadialGradient(x + pw / 2, y + ph / 2, 2, x + pw / 2, y + ph / 2, pw * 0.55);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.75, "#b0b0b0");
          gr.addColorStop(1, "#606060");
          g.fillStyle = gr;
          g.beginPath();
          g.roundRect(x + 3, y + 3, pw - 6, ph - 6, 6);
          g.fill();
        }
      }
    },
    [1, 1],
  );

// Commentaire froissé jeté par terre (comme les cartes papier des tableaux, mais en boule écrasée).
const texBoulette = (v: number) =>
  toile(`rs|boulette|${v}`, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const n = 15;
    const pts: [number, number][] = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + v;
      const r = 92 + (hasard(v * 30 + k) - 0.5) * 50;
      pts.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.85]);
    }
    // ombre portée douce
    g.fillStyle = "rgba(0,0,0,0.3)";
    g.beginPath();
    pts.forEach(([x, y], k) => (k ? g.lineTo(x + 6, y + 8) : g.moveTo(x + 6, y + 8)));
    g.closePath();
    g.fill();
    g.save();
    g.beginPath();
    pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = "#f3efe4";
    g.fill();
    g.clip();
    // papier ligné + marge rouge, comme les cartes
    g.save();
    g.translate(128, 128);
    g.rotate(-0.35 + v * 0.3);
    g.strokeStyle = "rgba(120,160,210,0.5)";
    g.lineWidth = 2;
    for (let k = -6; k <= 6; k++) {
      g.beginPath();
      g.moveTo(-140, k * 20);
      g.lineTo(140, k * 20 + (hasard(k + v) - 0.5) * 10);
      g.stroke();
    }
    g.strokeStyle = "rgba(220,70,80,0.6)";
    g.beginPath();
    g.moveTo(-70, -140);
    g.lineTo(-64, 140);
    g.stroke();
    g.fillStyle = v % 2 ? "#4fb0ff" : "#ff9a3a";
    g.beginPath();
    g.arc(-96, -34, 15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#555";
    g.font = "bold 18px Helvetica, Arial, sans-serif";
    g.fillText(v % 2 ? "@jeremy.du.93" : "@cl4ra_off", -54, -38);
    g.fillStyle = "#222";
    g.font = "bold 24px Helvetica, Arial, sans-serif";
    g.fillText(v % 2 ? "premier !!" : "c'est trop", -54, -6);
    g.fillText(v % 2 ? "" : "chère la tour", -54, 22);
    g.fillStyle = "#e8364f";
    g.font = "bold 22px Helvetica, Arial, sans-serif";
    g.fillText("♥ 0", 40, 56);
    g.restore();
    // plis : facettes plus ou moins éclairées
    for (let k = 0; k < n; k++) {
      const [x1, y1] = pts[k];
      const [x2, y2] = pts[(k + 1) % n];
      const mx = 128 + (hasard(v + k * 7) - 0.5) * 50;
      const my = 128 + (hasard(v + k * 11) - 0.5) * 50;
      const l = hasard(v * 9 + k);
      g.fillStyle = l > 0.5 ? `rgba(255,255,255,${(l - 0.5) * 0.45})` : `rgba(60,50,40,${(0.5 - l) * 0.55})`;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(x1, y1);
      g.lineTo(x2, y2);
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(90,80,70,0.35)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(x1, y1);
      g.stroke();
    }
    // salissure (trace de semelle)
    g.fillStyle = "rgba(70,60,50,0.22)";
    for (let k = 0; k < 6; k++) {
      g.fillRect(150 + k * 3, 60 + k * 22, 60, 9);
    }
    g.restore();
  });

// Petites affichettes punaisées sur les piliers.
const AFFICHES = [
  { titre: "CHERCHE COLOC", sous: "(SOUS-SOL)", fond: "#fff6c8", languettes: true },
  { titre: "PERDU :", sous: "MON ÉTAGE", fond: "#ffe0e6", languettes: false },
  { titre: "À DONNER", sous: "CANAPÉ (MOUILLÉ)", fond: "#e2f2ff", languettes: true },
  { titre: "COURS DE", sous: "PIANO 2 €", fond: "#f3efe4", languettes: true },
] as const;
const texAffiche = (v: number) =>
  toile(`rs|affiche|${v}|${policeAnton}`, 200, 260, (g) => {
    const a = AFFICHES[v % AFFICHES.length];
    g.clearRect(0, 0, 200, 260);
    const bas = a.languettes ? 200 : 250;
    g.fillStyle = a.fond;
    g.fillRect(6, 6, 188, bas - 6);
    g.fillStyle = "#1c1a1e";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `40px ${policeAnton}`;
    g.fillText(a.titre, 100, 50, 176);
    g.font = `${a.sous.length > 10 ? 26 : 38}px ${policeAnton}`;
    g.fillText(a.sous, 100, 98, 176);
    // petit dessin
    g.strokeStyle = "#1c1a1e";
    g.lineWidth = 4;
    if (v % 4 === 1) {
      // un immeuble avec un point d'interrogation
      g.strokeRect(78, 128, 44, 60);
      g.font = `44px ${policeAnton}`;
      g.fillStyle = "#e8364f";
      g.fillText("?", 100, 158);
    } else if (v % 4 === 0) {
      // deux bonshommes
      [80, 120].forEach((x) => {
        g.beginPath();
        g.arc(x, 140, 10, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.moveTo(x, 150);
        g.lineTo(x, 175);
        g.stroke();
      });
    } else {
      g.beginPath();
      g.moveTo(60, 170);
      g.lineTo(140, 170);
      g.lineTo(140, 150);
      g.lineTo(60, 150);
      g.closePath();
      g.stroke();
    }
    // languettes à arracher (une déjà arrachée)
    if (a.languettes) {
      for (let k = 0; k < 6; k++) {
        if (k === 2) {
          continue;
        }
        g.fillStyle = a.fond;
        g.fillRect(10 + k * 30.5, 202, 26, 52);
        g.save();
        g.translate(23 + k * 30.5, 228);
        g.rotate(-Math.PI / 2);
        g.fillStyle = "#555";
        g.font = "bold 12px Helvetica, Arial, sans-serif";
        g.fillText("06 ·· ··", 0, 0);
        g.restore();
      }
    }
    // coin corné + salissure
    g.fillStyle = "rgba(0,0,0,0.12)";
    g.beginPath();
    g.moveTo(194, bas - 30);
    g.lineTo(194, bas);
    g.lineTo(164, bas);
    g.closePath();
    g.fill();
    for (let k = 0; k < 14; k++) {
      g.fillStyle = `rgba(110,90,60,${0.06 + hasard(k + v * 7) * 0.12})`;
      g.fillRect(hasard(k * 3 + v) * 190, hasard(k * 5 + v) * bas, 6 + hasard(k) * 14, 4 + hasard(k * 2) * 10);
    }
  });

// Compteur électrique : cadran à chiffres + disque qui tourne (le disque est un objet à part).
const texCompteur = () =>
  toile(`rs|compteur|${policeAnton}`, 256, 320, (g) => {
    g.fillStyle = "#ecebe4";
    g.beginPath();
    g.roundRect(0, 0, 256, 320, 26);
    g.fill();
    g.fillStyle = "#1c1a1e";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `30px ${policeAnton}`;
    g.fillText("kWh", 128, 34);
    g.fillStyle = "#1c1a1e";
    g.beginPath();
    g.roundRect(34, 58, 188, 54, 8);
    g.fill();
    const chiffres = "004218";
    for (let k = 0; k < 6; k++) {
      g.fillStyle = k === 5 ? "#c8343f" : "#2b2a2e";
      g.fillRect(40 + k * 30.5, 64, 26, 42);
      g.fillStyle = "#f4f0e6";
      g.font = `36px ${policeAnton}`;
      g.fillText(chiffres[k], 53 + k * 30.5, 86);
    }
    // fenêtre du disque
    g.fillStyle = "#2a2d33";
    g.beginPath();
    g.roundRect(40, 140, 176, 40, 20);
    g.fill();
    g.fillStyle = "#1c1a1e";
    g.font = `22px ${policeAnton}`;
    g.fillText("ÇA TOURNE…", 128, 214);
    g.fillText("(C'EST LE MIEN ?)", 128, 246);
    for (let k = 0; k < 30; k++) {
      g.fillStyle = `rgba(110,90,60,${0.06 + hasard(k + 3) * 0.12})`;
      g.fillRect(hasard(k * 3) * 250, hasard(k * 5) * 310, 4 + hasard(k) * 10, 3 + hasard(k * 2) * 8);
    }
  });

// ───────────── Briques de construction ─────────────

type Inst = { readonly p: V3; readonly r?: V3; readonly s?: V3 };

// Beaucoup de copies d'un même objet en un seul appel de dessin.
const Lot: React.FC<{ readonly g: THREE.BufferGeometry; readonly m: THREE.Material; readonly items: readonly Inst[]; readonly ombre?: boolean }> = ({ g, m, items, ombre = false }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mi = ref.current;
    if (!mi) {
      return;
    }
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(it.p[0], it.p[1], it.p[2]);
      o.rotation.set(it.r?.[0] ?? 0, it.r?.[1] ?? 0, it.r?.[2] ?? 0);
      o.scale.set(it.s?.[0] ?? 1, it.s?.[1] ?? 1, it.s?.[2] ?? 1);
      o.updateMatrix();
      mi.setMatrixAt(i, o.matrix);
    });
    mi.instanceMatrix.needsUpdate = true;
    mi.computeBoundingSphere();
  }, [items]);
  if (!items.length) {
    return null;
  }
  return <instancedMesh key={items.length} ref={ref} args={[g, m, items.length]} castShadow={ombre} receiveShadow frustumCulled={false} />;
};

// Plan texturé posé (décalque).
const Decal: React.FC<{ readonly m: THREE.Material; readonly l: number; readonly h: number; readonly p: V3; readonly r?: V3 }> = ({ m, l, h, p, r = [0, 0, 0] }) => (
  <mesh geometry={plan(l, h)} material={m} position={p as [number, number, number]} rotation={r as [number, number, number]} receiveShadow />
);
const AU_SOL: V3 = [-Math.PI / 2, 0, 0];

// Flaque : eau mince, couleur proche du sol (un peu plus sombre et plus froide), contours irréguliers
// en plusieurs lobes, bord plus net que le centre. Semi-transparente, très lisse : c'est l'éclairage qui fait le reflet.
const texFlaque = (v: number) =>
  toile(`rs|flaque2|${v}`, 256, 160, (g) => {
    g.clearRect(0, 0, 256, 160);
    const lobes: [number, number, number, number][] = [
      [118, 82, 78, 40],
      [70 + v * 9, 70, 40, 26],
      [176 - v * 7, 96, 46, 24],
      [150, 60 + v * 4, 30, 18],
    ];
    const forme = (ech: number) => {
      lobes.forEach(([cx, cy, rx, ry], i) => {
        g.beginPath();
        const n = 22;
        for (let k = 0; k <= n; k++) {
          const a = (k / n) * Math.PI * 2;
          const r = ech * (1 + Math.sin(a * 3 + v + i) * 0.12 + (hasard(v * 40 + i * 9 + (k % n)) - 0.5) * 0.16);
          const x = cx + Math.cos(a) * rx * r;
          const y = cy + Math.sin(a) * ry * r;
          if (k === 0) {
            g.moveTo(x, y);
          } else {
            g.lineTo(x, y);
          }
        }
        g.closePath();
        g.fill();
      });
    };
    // auréole humide autour (le sol mouillé fonce)
    g.fillStyle = "rgba(30,34,44,0.45)";
    forme(1.14);
    // eau : bord plus foncé et froid, centre qui renvoie la lumière
    g.fillStyle = "rgba(44,52,68,0.95)";
    forme(1);
    g.fillStyle = "rgba(96,112,138,0.8)";
    forme(0.66);
    g.fillStyle = "rgba(176,192,216,0.6)";
    forme(0.4);
  });
const matFlaque = (v: number) =>
  mat(`flaque2|${v}`, () => {
    const t = texFlaque(v);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.02, metalness: 0.15, envMapIntensity: 2, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  });

// Tache douce (vapeur, halos).
const texDouce = () =>
  toile("rs|douce", 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
const matHalo = (couleur: string, force: number) => mat(`halo|${couleur}|${force}`, () => new THREE.MeshBasicMaterial({ map: texDouce(), color: couleur, transparent: true, opacity: force, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));

// Vapeur qui sort d'une grille au sol.
const Vapeur: React.FC<{ readonly p: V3 }> = ({ p }) => {
  const frame = useCurrentFrame();
  const m = useMemo(() => Array.from({ length: 8 }, () => new THREE.SpriteMaterial({ map: texDouce(), color: "#f2f6fb", transparent: true, depthWrite: false })), []);
  useLayoutEffect(() => () => m.forEach((x) => x.dispose()), [m]);
  return (
    <group position={p as [number, number, number]}>
      {m.map((mm, k) => {
        const t = (frame / 60 + k / m.length) % 1;
        mm.opacity = 0.85 * Math.sin(t * Math.PI) * (1 - t * 0.5);
        mm.rotation = k + t * 1.5;
        const e = 0.35 + t * 1.1;
        return <sprite key={k} material={mm} position={[Math.sin(k * 2.3 + t * 3) * 0.12 + t * 0.25, 0.15 + t * 1.9, Math.cos(k * 1.7) * 0.06]} scale={[e, e, 1]} />;
      })}
    </group>
  );
};

// Applique murale « cage » à ampoule chaude, posée sur la face avant d'un pilier.
const Applique: React.FC<{ readonly p: V3; readonly lumiere?: boolean }> = ({ p, lumiere }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.16, 0.22, 0.05]} c="#2b2a2e" p={[0, 0, 0.025]} rugosite={0.5} arrondi={0.02} ombre={false} />
    <Bloc t={[0.05, 0.05, 0.16]} c="#2b2a2e" p={[0, 0.04, 0.12]} rugosite={0.5} arrondi={0.015} ombre={false} />
    <mesh geometry={boule(0.075)} material={matLueur("ampoule", "#ffc978", 4)} position={[0, -0.02, 0.22]} />
    <mesh geometry={tore(0.09, 0.008)} material={matMetal("#2b2a2e", 0.5, 0.5)} position={[0, -0.02, 0.22]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={tore(0.09, 0.008)} material={matMetal("#2b2a2e", 0.5, 0.5)} position={[0, -0.02, 0.22]} />
    <mesh geometry={cyl(0.07, 0.03, 14)} material={matMetal("#2b2a2e", 0.5, 0.5)} position={[0, 0.07, 0.22]} />
    {lumiere ? <pointLight position={[0, -0.05, 0.45]} intensity={5} distance={4.5} decay={2} color="#ffb46a" /> : null}
  </group>
);

// Vanne à volant rouge.
const Vanne: React.FC<{ readonly p: V3; readonly r?: V3; readonly c?: string }> = ({ p, r = [0, 0, 0], c = "#d8343f" }) => (
  <group position={p as [number, number, number]} rotation={r as [number, number, number]}>
    <mesh geometry={cyl(0.04, 0.22)} material={matMetal("#8c8f96", 0.35, 0.8)} position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={tore(0.12, 0.022)} material={matSimple(c, 0.45)} position={[0, 0, 0.23]} />
    <Bloc t={[0.22, 0.03, 0.03]} c={c} p={[0, 0, 0.23]} arrondi={0.01} ombre={false} />
    <Bloc t={[0.03, 0.22, 0.03]} c={c} p={[0, 0, 0.23]} arrondi={0.01} ombre={false} />
  </group>
);

// Manomètre (cadran blanc).
// Manomètre (cadran blanc) vissé à l'avant d'un tuyau : tige vers +z, cadran face à la rue.
const Manometre: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <group position={p as [number, number, number]}>
    <mesh geometry={cyl(0.02, 0.12)} material={matMetal("#8c8f96", 0.35, 0.8)} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={cyl(0.08, 0.04, 20)} material={matMetal("#b8892e", 0.35, 0.7)} position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]} />
    <mesh geometry={geo("cadran", () => new THREE.CircleGeometry(0.066, 20))} material={mat("cadran", () => new THREE.MeshStandardMaterial({ color: "#f4f0e6", roughness: 0.3 }))} position={[0, 0, 0.161]} />
    <Bloc t={[0.012, 0.055, 0.006]} c="#d8343f" p={[0.012, 0.014, 0.166]} r={[0, 0, -0.7]} arrondi={0.002} ombre={false} />
  </group>
);

// Câble qui pend entre des points d'attache (tube le long d'une courbe).
const Cable: React.FC<{ readonly xs: readonly number[]; readonly y: number; readonly z: number; readonly creux: number; readonly c: string; readonly e?: number }> = ({ xs, y, z, creux, c, e = 0.022 }) => {
  const g = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < xs.length - 1; i++) {
      for (let s = 0; s < 6; s++) {
        const t = s / 6;
        pts.push(new THREE.Vector3(xs[i] + (xs[i + 1] - xs[i]) * t, y - Math.sin(t * Math.PI) * creux * (0.8 + hasard(i + z * 10) * 0.4), z + Math.sin(t * Math.PI) * 0.03));
      }
    }
    pts.push(new THREE.Vector3(xs[xs.length - 1], y, z));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, e, 6, false);
  }, [xs, y, z, creux, e]);
  useLayoutEffect(() => () => g.dispose(), [g]);
  return <mesh geometry={g} material={matSimple(c, 0.6)} />;
};

// Rat en blocs qui trottine dans le caniveau : sort d'un bout, s'arrête renifler, repart, disparaît.
// Cycle de 360 images ; à l'image 0 il est arrêté (pour les plans fixes), au point xArret.
const Rat: React.FC<{ readonly xDepart: number; readonly xArret: number; readonly xFin: number; readonly z: number }> = ({ xDepart, xArret, xFin, z }) => {
  const frame = useCurrentFrame();
  const t = (frame + 100) % 360;
  let x: number;
  let court = true;
  let dir = 1;
  if (t < 90) {
    x = xDepart + (xArret - xDepart) * (t / 90);
    dir = Math.sign(xArret - xDepart) || 1;
  } else if (t < 140) {
    x = xArret;
    court = false;
    dir = Math.sign(xArret - xDepart) || 1;
  } else if (t < 250) {
    x = xArret + (xFin - xArret) * ((t - 140) / 110);
    dir = Math.sign(xFin - xArret) || 1;
  } else {
    return null;
  }
  const pas = court ? Math.sin(frame * 1.6) : 0;
  const renifle = court ? 0 : Math.sin(frame * 0.9) * 0.5 + Math.sin(frame * 2.3) * 0.2;
  const gris = "#8f8288";
  const rose = "#f0a6b4";
  return (
    <group position={[x, 0.004 + Math.abs(pas) * 0.012, z]} rotation={[0, dir > 0 ? 0 : Math.PI, 0]} scale={1.35}>
      {/* corps */}
      <Bloc t={[0.2, 0.09, 0.1]} c={gris} p={[0, 0.07, 0]} r={[0, 0, pas * 0.05]} rugosite={0.9} arrondi={0.04} ombre={false} />
      {/* tête qui renifle */}
      <group position={[0.12, 0.08, 0]} rotation={[0, renifle * 0.25, -0.15 + renifle * 0.12]}>
        <Bloc t={[0.1, 0.07, 0.08]} c={gris} p={[0.03, 0, 0]} rugosite={0.9} arrondi={0.03} ombre={false} />
        <Bloc t={[0.03, 0.025, 0.03]} c={rose} p={[0.09, -0.008, 0]} arrondi={0.01} ombre={false} />
        {[-1, 1].map((s) => (
          <React.Fragment key={s}>
            <Bloc t={[0.02, 0.05, 0.045]} c={rose} p={[0.005, 0.045, s * 0.03]} arrondi={0.01} ombre={false} />
            <Bloc t={[0.012, 0.012, 0.012]} c="#141216" p={[0.06, 0.015, s * 0.03]} arrondi={0.005} ombre={false} />
          </React.Fragment>
        ))}
      </group>
      {/* pattes qui trottinent */}
      {[-0.06, 0.06].map((dx, i) =>
        [-1, 1].map((s) => <Bloc key={`${dx}${s}`} t={[0.03, 0.035, 0.025]} c={rose} p={[dx + pas * 0.02 * (i ? s : -s), 0.018, s * 0.035]} arrondi={0.01} ombre={false} />),
      )}
      {/* queue en 3 segments qui ondule */}
      {[0, 1, 2].map((k) => (
        <Bloc key={k} t={[0.07, 0.015, 0.015]} c={rose} p={[-0.13 - k * 0.06, 0.05 - k * 0.012, Math.sin(frame * 0.5 + k) * 0.015 * (k + 1)]} r={[0, Math.sin(frame * 0.5 + k) * 0.3, 0.15]} arrondi={0.006} ombre={false} />
      ))}
    </group>
  );
};

// Affichette punaisée (légèrement de travers), face à la rue.
const Affiche: React.FC<{ readonly v: number; readonly p: V3; readonly a?: number }> = ({ v, p, a = 0 }) => (
  <group position={p as [number, number, number]} rotation={[0, 0, a]}>
    <Decal m={matDecal(`affiche${v % AFFICHES.length}`, texAffiche(v), { transparent: true, rugosite: 0.9 })} l={0.24} h={0.312} p={[0, 0, 0]} />
    <mesh geometry={boule(0.012)} material={matSimple(v % 2 ? "#2d6fd1" : "#e8364f", 0.35)} position={[0, 0.13, 0.006]} />
  </group>
);

// Compteur électrique dans son boîtier à hublot, disque qui tourne.
const Compteur: React.FC<{ readonly p: V3 }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <group position={p as [number, number, number]}>
      <Bloc t={[0.28, 0.36, 0.1]} c="#5c6670" p={[0, 0, 0.05]} rugosite={0.6} arrondi={0.03} ombre={false} />
      <Decal m={matDecal("compteur", texCompteur(), { rugosite: 0.5 })} l={0.21} h={0.26} p={[0, 0, 0.102]} />
      {/* disque qui tourne : une encoche rouge passe dans la fenêtre */}
      <group position={[0, 0, 0.106]}>
        <mesh geometry={cyl(0.085, 0.006, 24)} material={matMetal("#c9ccd2", 0.3, 0.8)} scale={[1, 1, 0.12]} />
        <Bloc t={[0.012, 0.026, 0.003]} c="#d8343f" p={[Math.sin(frame * 0.25) * 0.075, 0, 0.012]} arrondi={0.002} ombre={false} />
      </group>
      {/* vitre bombée */}
      <mesh geometry={boite(0.24, 0.3, 0.02, 0.008)} material={mat("vitre", () => new THREE.MeshStandardMaterial({ color: "#cfe4f0", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false }))} position={[0, 0, 0.12]} />
      {/* fils qui entrent dans le pilier */}
      <mesh geometry={cyl(0.012, 0.1, 6)} material={matSimple("#1c1c22", 0.6)} position={[-0.08, 0.22, 0.03]} />
      <mesh geometry={cyl(0.012, 0.1, 6)} material={matSimple("#c0392b", 0.6)} position={[-0.05, 0.22, 0.03]} />
    </group>
  );
};

// Boîte aux lettres collective (6 cases) qui déborde de courrier et de prospectus.
const BoiteCollective: React.FC<{ readonly p: V3 }> = ({ p }) => {
  const cases = ["#2f8f5b", "#e0b030", "#2d6fd1", "#d8343f", "#8a6ad0", "#ff9a3a"];
  return (
    <group position={p as [number, number, number]}>
      <Bloc t={[0.42, 0.5, 0.16]} c="#4d5560" p={[0, 0, 0.08]} rugosite={0.5} arrondi={0.03} ombre={false} />
      {cases.map((c, k) => {
        const cx = (k % 2 ? 0.1 : -0.1);
        const cy = 0.15 - Math.floor(k / 2) * 0.15;
        return (
          <group key={k} position={[cx, cy, 0.165]}>
            <Bloc t={[0.17, 0.12, 0.012]} c={c} arrondi={0.01} rugosite={0.55} ombre={false} />
            <Bloc t={[0.11, 0.015, 0.01]} c="#1c1a1e" p={[0, 0.035, 0.007]} arrondi={0.004} ombre={false} />
            <Bloc t={[0.06, 0.025, 0.006]} c="#f4f0e6" p={[0, -0.02, 0.008]} arrondi={0.004} ombre={false} />
            {/* courrier qui dépasse de la fente */}
            {k % 3 !== 1 ? <Bloc t={[0.09, 0.05, 0.004]} c={k % 2 ? "#ffffff" : "#ffe9a8"} p={[0.005 * k, 0.055, 0.012]} r={[-0.5, 0, (k - 2.5) * 0.08]} arrondi={0.002} ombre={false} /> : null}
          </group>
        );
      })}
      {/* pile de prospectus posée sur le dessus, un qui pend */}
      <Bloc t={[0.3, 0.04, 0.12]} c="#f4f0e6" p={[-0.02, 0.27, 0.07]} r={[0, 0.12, 0.04]} arrondi={0.008} ombre={false} />
      <Bloc t={[0.24, 0.03, 0.1]} c="#ff8fd8" p={[0.03, 0.3, 0.08]} r={[0, -0.2, -0.05]} arrondi={0.008} ombre={false} />
      <Bloc t={[0.14, 0.2, 0.004]} c="#fff2a8" p={[0.2, 0.18, 0.15]} r={[0.2, 0.3, -0.35]} arrondi={0.002} ombre={false} />
    </group>
  );
};

// ───────────── La structure ─────────────

export const RueStructure: React.FC<{ readonly x0: number; readonly L: number; readonly de: number; readonly a: number }> = ({ x0, L, de, a }) => {
  const frame = useCurrentFrame();
  const nb = Math.max(1, Math.round((L - 4) / PAS));
  const k0 = Math.max(0, Math.min(de, nb - 1));
  const k1 = Math.max(k0, Math.min(a, nb - 1));
  // aux vrais bouts de la rue, les éléments continus (mur, plafond, trottoir…) vont jusqu'au bout du sol
  const xa = k0 === 0 ? x0 - 6 : x0 + k0 * PAS - 4;
  const xb = k1 === nb - 1 ? x0 + L + 2 : x0 + k1 * PAS + 4;
  const W = xb - xa;
  const cx = (xa + xb) / 2;
  const kMil = (k0 + k1) / 2;

  // Piliers dans les interstices entre maisons (x = maison + 1,45).
  const piliers = useMemo(() => {
    const r: { x: number; k: number }[] = [];
    for (let k = k0 - 1; k <= k1; k++) {
      const x = x0 + k * PAS + PAS / 2;
      if (x > xa - 0.01 && x < xb + 0.01) {
        r.push({ x, k });
      }
    }
    return r;
  }, [x0, k0, k1, xa, xb]);
  const xsPoutres = useMemo(() => [xa, ...piliers.map((p) => p.x), xb], [xa, xb, piliers]);
  // les 3 piliers les plus proches du milieu portent une vraie lumière
  const allumes = useMemo(() => new Set([...piliers].sort((u, v) => Math.abs(u.k + 0.5 - kMil) - Math.abs(v.k + 0.5 - kMil)).slice(0, 3).map((p) => p.k)), [piliers, kMil]);
  // piliers sans tuyau de descente les plus proches du milieu : compteur électrique, boîte aux lettres collective
  const [kCompteur, kBoite] = useMemo(() => {
    const libres = piliers.filter((p) => (p.k + 3) % 3 !== 0).sort((u, v) => Math.abs(u.k + 0.5 - kMil) - Math.abs(v.k + 0.5 - kMil));
    return [libres[0]?.k ?? -99, libres[1]?.k ?? -99];
  }, [piliers, kMil]);

  // Copies instanciées
  const lots = useMemo(() => {
    const bordures: Inst[] = [];
    for (let x = xa + 0.5, i = 0; x < xb; x += 1.0, i++) {
      bordures.push({ p: [x, 0.055 + (hasard(i) - 0.5) * 0.012, BORDURE + (hasard(i * 3) - 0.5) * 0.015], r: [0, (hasard(i * 7) - 0.5) * 0.02, (hasard(i * 5) - 0.5) * 0.015] });
    }
    const colliers: Inst[] = []; // colliers des tuyaux existants (y 4,6 z 0,5 ; y 4,5 z 2,4)
    const tiges: Inst[] = []; // tiges de suspension
    for (let x = xa + 0.6; x < xb; x += PAS / 2) {
      colliers.push({ p: [x, 4.6, 0.5] });
      tiges.push({ p: [x, 4.79, 0.5], s: [1, 0.12 / 0.3, 1] });
      colliers.push({ p: [x + 0.4, 4.5, 2.4], s: [1, 0.78, 0.78] });
      tiges.push({ p: [x + 0.4, 4.725, 2.4], s: [1, 0.25 / 0.3, 1] });
    }
    const brides: Inst[] = []; // brides du gros tuyau mural
    for (let x = xa + 0.3; x < xb; x += 1.2) {
      brides.push({ p: [x, 4.68, 0.12] });
    }
    const gaine: Inst[] = []; // joints de la gaine de ventilation
    for (let x = xa + 0.4; x < xb; x += 1.2) {
      gaine.push({ p: [x, 4.62, 0.92] });
    }
    return { bordures, colliers, tiges, brides, gaine };
  }, [xa, xb]);

  // Textures (cache par clé) et réglage des répétitions sur des clones locaux
  const tMur = useMemo(() => {
    const t = texMur().clone();
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(W / 5.8, 1);
    t.offset.set((xa % 5.8) / 5.8, 0);
    t.needsUpdate = true;
    return t;
  }, [W, xa]);
  const tPlafond = useMemo(() => {
    const t = texPlafond().clone();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(W / 2.9, 8 / 2.9);
    t.needsUpdate = true;
    return t;
  }, [W]);
  const tTrottoir = useMemo(() => {
    const t = texTrottoir().clone();
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(W / 5.8, 1);
    t.needsUpdate = true;
    return t;
  }, [W]);
  const tMarquage = useMemo(() => {
    const t = texMarquage().clone();
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(W / 8, 1);
    t.needsUpdate = true;
    return t;
  }, [W]);
  // sol pavé de la rue (z 1,42 → 7,6) : tuile de 5,8 × 2,9 m
  const SOL_Z0 = 1.42;
  const SOL_Z1 = 7.6;
  const tSol = useMemo(() => {
    const t = texSol().clone();
    t.repeat.set(W / 5.8, (SOL_Z1 - SOL_Z0) / 2.9);
    t.offset.set((xa % 5.8) / 5.8, 0);
    t.needsUpdate = true;
    return t;
  }, [W, xa]);
  const tSolRelief = useMemo(() => {
    const t = texSolRelief().clone();
    t.colorSpace = THREE.NoColorSpace;
    t.repeat.copy(tSol.repeat);
    t.offset.copy(tSol.offset);
    t.needsUpdate = true;
    return t;
  }, [tSol]);
  const tEau = useMemo(() => {
    const t = texEau().clone();
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(W / 1.5, 1);
    t.needsUpdate = true;
    return t;
  }, [W]);
  tEau.offset.x = -frame * 0.02;

  const mMur = useMemo(() => new THREE.MeshStandardMaterial({ map: tMur, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), [tMur]);
  const mPlafond = useMemo(() => new THREE.MeshStandardMaterial({ map: tPlafond, emissiveMap: tPlafond, emissive: "#8a93a8", emissiveIntensity: 0.22, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), [tPlafond]);
  const mTrottoir = useMemo(() => new THREE.MeshStandardMaterial({ map: tTrottoir, roughness: 0.78, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), [tTrottoir]);
  const mMarquage = useMemo(() => new THREE.MeshStandardMaterial({ map: tMarquage, roughness: 0.6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), [tMarquage]);
  const mSol = useMemo(() => new THREE.MeshStandardMaterial({ map: tSol, bumpMap: tSolRelief, bumpScale: 2.5, roughness: 0.62, envMapIntensity: 0.55, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), [tSol, tSolRelief]);
  const mEau = useMemo(() => new THREE.MeshStandardMaterial({ map: tEau, roughness: 0.05, metalness: 0.5, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), [tEau]);
  useLayoutEffect(
    () => () => {
      [tMur, tPlafond, tTrottoir, tMarquage, tEau, tSol, tSolRelief].forEach((t) => t.dispose());
      [mMur, mPlafond, mTrottoir, mMarquage, mEau, mSol].forEach((m) => m.dispose());
    },
    [tMur, tPlafond, tTrottoir, tMarquage, tEau, tSol, tSolRelief, mMur, mPlafond, mTrottoir, mMarquage, mEau, mSol],
  );

  const xMaison = (k: number) => x0 + k * PAS;
  const maisons = useMemo(() => Array.from({ length: k1 - k0 + 1 }, (_, i) => k0 + i), [k0, k1]);
  
  // gouttes du tuyau de descente
  const chute = (decal: number) => {
    const t = ((frame + decal) % 34) / 34;
    return 0.12 - t * t * 0.12;
  };

  return (
    <group>
      {/* ── Mur du fond : briques, enduit, soubassement ── */}
      <mesh geometry={plan(W, PLAFOND)} material={mMur} position={[cx, PLAFOND / 2, MUR + 0.004]} receiveShadow />
      {/* chaînage béton en haut du mur + gros tuyau mural à brides */}
      <Bloc t={[W, 0.22, 0.12]} c="#55585f" p={[cx, PLAFOND - 0.11, MUR + 0.06]} arrondi={0.03} ombre={false} />
      <mesh geometry={cyl(0.1, W, 20)} material={matMetal("#5d7a8c", 0.4, 0.55)} position={[cx, 4.68, 0.12]} rotation={[0, 0, Math.PI / 2]} />
      <Lot g={cyl(0.12, 0.07, 20)} m={matMetal("#3f5463", 0.45, 0.6)} items={lots.brides.map((b) => ({ ...b, r: [0, 0, Math.PI / 2] as V3 }))} />

      {/* ── Plafond : dalles de béton tachées ── */}
      <mesh geometry={plan(W, 8)} material={mPlafond} position={[cx, PLAFOND - 0.005, 3.5]} rotation={[Math.PI / 2, 0, 0]} />

      {/* ── Piliers numérotés + poutres en acier ── */}
      {piliers.map(({ x, k }, i) => {
        const descente = (k + 3) % 3 === 0;
        const boiteDeriv = i % 2 === 0 && !descente && k !== kCompteur;
        const petitTag = (k + 7) % 3 === 0 ? null : (k + 7) % 3 === 1 ? texTagCoeur : texTagSourire;
        return (
          <group key={k}>
            <Bloc t={[0.34, PLAFOND, 0.42]} c="#767b84" p={[x, PLAFOND / 2, -0.24]} arrondi={0.04} ombre={false} />
            {/* socle et chapiteau */}
            <Bloc t={[0.4, 0.5, 0.48]} c="#686c74" p={[x, 0.25, -0.22]} arrondi={0.04} ombre={false} />
            <Bloc t={[0.42, 0.18, 0.5]} c="#686c74" p={[x, PLAFOND - 0.29, -0.22]} arrondi={0.04} ombre={false} />
            <Decal m={matDecal("danger", texDanger())} l={0.36} h={0.42} p={[x, 0.25, 0.022]} />
            {/* éraflures et écaillures */}
            <Bloc t={[0.12, 0.05, 0.01]} c="#9aa0a8" p={[x - 0.06, 1.3 + hasard(k) * 0.6, -0.025]} arrondi={0.004} ombre={false} />
            {!descente ? <Decal m={matDecal(`num${k}`, texNumero(k + 12))} l={0.22} h={0.275} p={[x, 2.15, -0.026]} /> : null}
            {petitTag && !descente ? <Decal m={matDecal(`tag${(k + 7) % 3}`, petitTag(), { transparent: true })} l={0.32} h={0.32} p={[x, 1.2, -0.025]} /> : null}
            {/* en haut du pilier, entre deux tableaux : « ↑ LA TOUR » à la bombe */}
            {i % 2 === 1 && !descente ? <Decal m={matDecal("tagTour", texTagTour(), { transparent: true })} l={0.27} h={0.86} p={[x, 3.92, -0.025]} /> : null}
            <Applique p={[x, 2.72, -0.03]} lumiere={allumes.has(k)} />
            {/* affichettes punaisées et compteur électrique, au-dessus de l'applique (visibles par-dessus les toits),
                boîte aux lettres collective en bas */}
            {!descente && !boiteDeriv && k !== kCompteur ? <Affiche v={(k + 9) % 4} p={[x + (hasard(k * 5) - 0.5) * 0.03, 3.11, -0.02]} a={(hasard(k * 9) - 0.5) * 0.14} /> : null}
            {k === kCompteur ? <Compteur p={[x, 3.08, -0.03]} /> : null}
            {k === kBoite ? <BoiteCollective p={[x, 0.74, -0.03]} /> : null}
            {/* poutre en I sous le plafond (de mur à mur) */}
            <Bloc t={[0.16, 0.2, 8]} c="#6b3b30" p={[x, PLAFOND - 0.1, 3.55]} rugosite={0.55} arrondi={0.02} ombre={false} />
            <Bloc t={[0.36, 0.05, 8]} c="#5a3128" p={[x, PLAFOND - 0.2, 3.55]} rugosite={0.55} arrondi={0.015} ombre={false} />
            {/* boîte de dérivation (au-dessus de l'applique) + gaine qui monte vers les câbles ;
                une affichette punaisée dans la fente visible entre deux tableaux */}
            {boiteDeriv ? (
              <>
                <Bloc t={[0.24, 0.3, 0.1]} c="#9aa3ad" p={[x, 3.12, -0.0]} rugosite={0.5} arrondi={0.02} ombre={false} />
                <Bloc t={[0.06, 0.06, 0.01]} c="#f2c230" p={[x, 3.17, 0.055]} arrondi={0.01} ombre={false} />
                <mesh geometry={cyl(0.022, 1.38, 8)} material={matSimple("#3a3a40", 0.6)} position={[x + 0.135, 3.96, -0.01]} />
                <Affiche v={(k + 8) % 4} p={[x - 0.025, 3.98, -0.02]} a={(hasard(k * 9) - 0.5) * 0.12} />
              </>
            ) : null}
            {/* tuyau de descente : coule dans le caniveau */}
            {descente ? (
              <>
                <mesh geometry={cyl(0.07, 4.44, 14)} material={matMetal("#5d7a8c", 0.4, 0.55)} position={[x, 2.41, 0.06]} />
                {[0.9, 2.3, 3.7].map((y) => (
                  <mesh key={y} geometry={cyl(0.09, 0.06, 14)} material={matMetal("#3f5463", 0.45, 0.6)} position={[x, y, 0.06]} />
                ))}
                {/* coude au pied du pilier, puis le tuyau court sur le trottoir jusqu'au caniveau */}
                <mesh geometry={boule(0.07)} material={matMetal("#5d7a8c", 0.4, 0.55)} position={[x, 0.19, 0.06]} />
                <mesh geometry={cyl(0.07, 1.12, 14)} material={matMetal("#5d7a8c", 0.4, 0.55)} position={[x, 0.19, 0.62]} rotation={[Math.PI / 2, 0, 0]} />
                <mesh geometry={cyl(0.085, 0.05, 14)} material={matMetal("#3f5463", 0.45, 0.6)} position={[x, 0.19, 1.16]} rotation={[Math.PI / 2, 0, 0]} />
                <Bloc t={[0.2, 0.12, 0.08]} c="#3f4248" p={[x, 0.1, 0.55]} arrondi={0.02} ombre={false} />
                <mesh geometry={boule(0.032)} material={mat("goutte", () => new THREE.MeshStandardMaterial({ color: "#cfe9ff", roughness: 0.05, metalness: 0.3, emissive: "#4f8fc0", emissiveIntensity: 0.6 }))} position={[x, chute(k * 7), 1.22]} scale={[1, 1.35, 1]} />
                <Vanne p={[x, 1.6, 0.13]} />
                <Manometre p={[x, 3.15, 0.1]} />
              </>
            ) : null}
          </group>
        );
      })}

      {/* ── Tuyaux du plafond : colliers + tiges, vannes près du milieu ── */}
      <Lot g={boite(0.08, 0.32, 0.32, 0.03)} m={matSimple("#24262b", 0.85)} items={lots.colliers} />
      <Lot g={boite(0.03, 0.3, 0.03, 0.01)} m={matSimple("#24262b", 0.85)} items={lots.tiges} />
      {/* calorifuge mat (gris anthracite, bandes de scotch alu) autour du tuyau gris du milieu : il ne brille plus */}
      <Bloc t={[W, 0.2, 0.2]} c="#474c54" p={[cx, 4.5, 2.4]} rugosite={0.95} arrondi={0.08} ombre={false} />
      <Lot g={boite(0.09, 0.215, 0.215, 0.08)} m={matSimple("#7a7f86", 0.6)} items={lots.colliers.filter((c) => c.p[2] > 2).map((c) => ({ p: [c.p[0] + 0.7, 4.5, 2.4] as V3 }))} />
      <Vanne p={[xMaison(Math.round(kMil)) - 0.4, 4.6, 0.62]} r={[0, 0, 0]} c="#e0b030" />
      <Vanne p={[xMaison(Math.round(kMil)) + 0.9, 4.5, 2.49]} r={[0, 0, 0]} />

      {/* ── Gaine de ventilation (mate et sombre, collée côté mur pour laisser respirer la guirlande), grilles ── */}
      <Bloc t={[W, 0.16, 0.36]} c="#4e555d" p={[cx, 4.56, 0.92]} rugosite={0.88} arrondi={0.03} ombre={false} />
      <Lot g={boite(0.05, 0.19, 0.4, 0.02)} m={matSimple("#5d646c", 0.8)} items={lots.gaine} />
      {maisons.map((k) => (
        <group key={k}>
          <Bloc t={[0.42, 0.1, 0.02]} c="#2e3238" p={[xMaison(k) + 0.6, 4.56, 1.1]} arrondi={0.01} rugosite={0.8} ombre={false} />
          {[-0.15, -0.05, 0.05, 0.15].map((dx) => (
            <Bloc key={dx} t={[0.02, 0.1, 0.022]} c="#666d75" p={[xMaison(k) + 0.6 + dx, 4.56, 1.11]} arrondi={0.005} rugosite={0.8} ombre={false} />
          ))}
        </group>
      ))}

      {/* ── Réglettes néon sous les poutres, au-dessus de la rue (une grésille) ── */}
      {maisons.map((k) => {
        const x = xMaison(k) + 0.3;
        const grille = k === Math.round(kMil) + 1;
        const allume = !grille || (frame % 47 > 6 && frame % 13 !== 3);
        return (
          <group key={k} position={[x, 4.66, 4.9]}>
            {allume ? <mesh geometry={plan(3.2, 1.8)} material={matHalo("#dfeaff", 0.32)} position={[0, PLAFOND - 4.66 - 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} /> : null}
            <Bloc t={[1.3, 0.07, 0.16]} c="#d8dce0" p={[0, 0.05, 0]} rugosite={0.5} arrondi={0.02} ombre={false} />
            <mesh geometry={cyl(0.035, 1.2, 10)} material={allume ? matLueur("neon", "#e8f4ff", 3.2) : matSimple("#8a9098", 0.4)} position={[0, -0.01, 0]} rotation={[0, 0, Math.PI / 2]} />
            {[-0.5, 0.5].map((dx) => (
              <Bloc key={dx} t={[0.012, 0.12, 0.012]} c="#3e4148" p={[dx, 0.14, 0]} arrondi={0.004} ombre={false} />
            ))}
          </group>
        );
      })}

      {/* ── Faisceaux de câbles qui pendent entre les poutres ── */}
      <Cable xs={xsPoutres} y={4.73} z={1.2} creux={0.1} c="#1c1c22" e={0.026} />
      <Cable xs={xsPoutres} y={4.74} z={1.26} creux={0.07} c="#7a2a24" e={0.018} />
      <Cable xs={xsPoutres} y={4.75} z={1.16} creux={0.12} c="#8a7230" e={0.016} />
      <Cable xs={xsPoutres} y={4.7} z={2.95} creux={0.1} c="#2a2a30" e={0.022} />

      {/* ── Panneau « SORTIE » lumineux, vissé au mur du bout de rue (gauche), loin des tableaux ── */}
      <group position={[xMaison(k0) - 2.1, 3.1, MUR]}>
        <Bloc t={[0.76, 0.26, 0.08]} c="#e8ece8" p={[0, 0, 0.04]} rugosite={0.5} arrondi={0.02} ombre={false} />
        <mesh geometry={plan(0.72, 0.225)} material={mat("sortie", () => new THREE.MeshBasicMaterial({ map: texSortie(), toneMapped: false }))} position={[0, 0, 0.082]} />
        <mesh geometry={plan(1.6, 0.9)} material={matHalo("#3dff8a", 0.18)} position={[0, -0.05, 0.006]} />
      </group>

      {/* ── Trottoir à dalles + bordure + marches devant les portes ── */}
      <Bloc t={[W, 0.07, 1.0]} c="#6f6c6a" p={[cx, 0.035, 0.46]} arrondi={0.02} ombre={false} />
      <mesh geometry={plan(W, 0.96)} material={mTrottoir} position={[cx, 0.0705, 0.46]} rotation={AU_SOL} receiveShadow />
      <Lot g={boite(0.97, 0.11, 0.15, 0.035)} m={matSimple("#9b9a98", 0.8)} items={lots.bordures} />

      {/* ── Caniveau mouillé + filet d'eau qui coule ── */}
      <mesh geometry={plan(W, 0.32)} material={mat("caniveau", () => new THREE.MeshStandardMaterial({ color: "#23272f", roughness: 0.18, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))} position={[cx, 0.003, 1.26]} rotation={AU_SOL} receiveShadow />
      <mesh geometry={plan(W, 0.09)} material={mEau} position={[cx, 0.006, 1.2]} rotation={AU_SOL} />

      {/* ── Sol pavé de la rue (plat, y 0,002) ── */}
      <mesh geometry={plan(W, SOL_Z1 - SOL_Z0)} material={mSol} position={[cx, 0.002, (SOL_Z0 + SOL_Z1) / 2]} rotation={AU_SOL} receiveShadow />

      {/* ── Grilles, plaques d'égout, flaques, marquage, marelle ── */}
      {maisons.map((k) => {
        const x = xMaison(k);
        const h = hasard(k + 3);
        return (
          <group key={k}>
            {k % 2 === 0 ? <Decal m={matDecal("grille", texGrille(), { metal: 0.4, rugosite: 0.5 })} l={0.5} h={0.25} p={[x - 0.9, 0.008, 1.27]} r={AU_SOL} /> : null}
            {/* plaque d'égout : texte lisible depuis les caméras de rue (côté z positif) */}
            {k % 2 === 1 ? <Decal m={matDecal("egout", texEgout(), { transparent: true, metal: 0.4, rugosite: 0.45 })} l={0.78} h={0.78} p={[x + 0.4, 0.007, 3.3 + h * 0.6]} r={[-Math.PI / 2, 0, (h - 0.5) * 0.4]} /> : null}
            {/* petites flaques le long du caniveau (pas au milieu de la rue) */}
            <Decal m={matFlaque(k % 3)} l={0.6 + h * 0.35} h={(0.6 + h * 0.35) * 0.55} p={[x + (h - 0.5) * 2.2, 0.01, 1.56 + hasard(k * 7) * 0.12]} r={[-Math.PI / 2, 0, (h - 0.5) * 0.3]} />
            {k % 2 === 0 ? <Decal m={matFlaque((k + 1) % 3)} l={0.42} h={0.22} p={[x + 1.15 + h * 0.3, 0.011, 1.5]} r={AU_SOL} /> : null}
          </group>
        );
      })}
      <mesh geometry={plan(W, 0.14)} material={mMarquage} position={[cx, 0.006, 4.6]} rotation={AU_SOL} />
      <Decal m={matDecal("marelle", texMarelle(), { transparent: true, rugosite: 0.9 })} l={0.8} h={1.92} p={[xMaison(k0) + 0.2, 0.007, 2.6]} r={[-Math.PI / 2, 0, Math.PI / 2 + 0.08]} />

      {/* ── Commentaires froissés jetés par terre (plats), dont un tout près du milieu ── */}
      {maisons
        .filter((k) => k === Math.floor(kMil) || k % 3 === 0)
        .map((k) => (
          <Decal key={k} m={matDecal(`boulette${k % 2}`, texBoulette(k % 2), { transparent: true, rugosite: 0.9 })} l={0.44} h={0.44} p={[xMaison(k) - 0.25 + hasard(k * 3) * 0.2, 0.012, 3.15 + hasard(k * 13) * 0.4]} r={[-Math.PI / 2, 0, hasard(k) * 2 - 1]} />
        ))}

      {/* ── Le rat du caniveau ── */}
      <Rat xDepart={xMaison(k0) - 2} xArret={xMaison(Math.floor(kMil)) - 1.15} xFin={xMaison(k1) + 2.5} z={1.27} />

      {/* ── Vapeur qui sort d'une grille (loin du milieu) ── */}
      {maisons
        .filter((k) => k % 4 === 1)
        .map((k) => (
          <group key={k}>
            <Decal m={matDecal("grille", texGrille(), { metal: 0.4, rugosite: 0.5 })} l={0.6} h={0.3} p={[xMaison(k) - 0.7, 0.009, 1.62]} r={AU_SOL} />
            <Vapeur p={[xMaison(k) - 0.7, 0, 1.62]} />
          </group>
        ))}

      {/* ── Bout de rue : armoire électrique qui ronronne (voyant qui clignote) ── */}
      <group position={[xMaison(k1) + 2.15, 0, MUR]}>
        <Bloc t={[0.8, 1.5, 0.35]} c="#8a949e" p={[0, 0.82, 0.175]} rugosite={0.45} arrondi={0.04} />
        <Bloc t={[0.36, 1.36, 0.02]} c="#7c8690" p={[-0.19, 0.82, 0.355]} rugosite={0.45} arrondi={0.01} ombre={false} />
        <Bloc t={[0.36, 1.36, 0.02]} c="#7c8690" p={[0.19, 0.82, 0.355]} rugosite={0.45} arrondi={0.01} ombre={false} />
        <Bloc t={[0.03, 0.14, 0.04]} c="#2a2a30" p={[-0.03, 0.85, 0.37]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.03, 0.14, 0.04]} c="#2a2a30" p={[0.03, 0.85, 0.37]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.18, 0.16, 0.01]} c="#f2c230" p={[-0.19, 1.25, 0.368]} r={[0, 0, Math.PI / 4]} arrondi={0.01} ombre={false} />
        <mesh geometry={boule(0.03)} material={frame % 40 < 20 ? matLueur("voyant", "#3ddc6a", 3) : matSimple("#1f5a30", 0.4)} position={[0.3, 1.45, 0.36]} />
        <mesh geometry={cyl(0.05, PLAFOND - 1.57, 10)} material={matSimple("#3a3a40", 0.6)} position={[-0.25, (PLAFOND + 1.57) / 2, 0.12]} />
        <mesh geometry={cyl(0.035, PLAFOND - 1.57, 10)} material={matSimple("#3a3a40", 0.6)} position={[-0.1, (PLAFOND + 1.57) / 2, 0.08]} />
      </group>

      {/* ── Grands tags sur les bouts de mur nus (avant la 1re maison, après la dernière) ── */}
      <Decal m={matDecal("tagEtoiles", texTagEtoiles(), { transparent: true })} l={1.5} h={0.47} p={[xMaison(k1) + 3.4, 2.35, MUR + 0.01]} />
      <Decal m={matDecal("tagCoeurMur", texTagCoeur(), { transparent: true })} l={0.7} h={0.7} p={[xMaison(k0) - 2.6, 1.6, MUR + 0.01]} />
    </group>
  );
};
