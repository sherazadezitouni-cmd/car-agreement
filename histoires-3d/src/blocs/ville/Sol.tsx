import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toile } from "../dessins";
import { panneau } from "../Lieux";
import { boite } from "../Perso";
import { AVENUES, PI, R_CHAUSSEE, R_PLACE, R_TROTTOIR_IN, angleNorm, hasard } from "./plan";

// Le sol de la ville du Géant (module « Sol », version ultra détaillée du 8 déc 2026).
//   · la place dallée (r 0 → 19,5) : grandes dalles de 1,5 m, couronnes décoratives, médaillons, frise de pavés,
//     caniveau à grille, bordure de granit surélevée ;
//   · trottoir intérieur (petits pavés), chaussée en anneau (asphalte, pointillés, lignes de rive, 4 passages piétons),
//     trottoir extérieur et trottoirs des 4 avenues (jusqu'à r 130), sol sombre sous les immeubles ;
//   · bouches d'égout, grilles d'avaloir, plaques techniques ;
//   · le socle du Géant (dessus à y = 0,35), la plaque « LUMIÈRE OBLIGATOIRE », le cercle de danger jaune et noir ;
//   · les câbles noirs qui serpentent des générateurs vers les boîtiers de raccordement, puis vers le bord de la place ;
//   · mouille (0 → 1) : sol plus sombre et brillant, flaques qui reflètent les fenêtres (reflet peint, sans lampe).
// Rien ne s'allume ici : seule l'intensité des reflets de fenêtres baisse avec l'extinction.

// Repris de Place.tsx (pas d'import : Place importe ce module).
const PROJ_R = 8.5;
const PROJ_A = [0.35, 1.4, 2.45, 3.5, 4.55, 5.6] as const;

// Hauteurs des dessus.
const Y_TROTTOIR = 0.135;
const Y_BORDURE = 0.125;
const Y_BORDURE_PLACE = 0.15;
const DEMI_CHAUSSEE_AV = 3.5; // l'avenue : chaussée 7 m au centre
const BORD_AV = 6.2; // fin du trottoir d'avenue (sous les façades à 6)
const R_AVENUE_FIN = 130;

// Couloir où Noé court (aucun câble).
const dansCouloir = (x: number, z: number, marge = 0.15) => x > -1 - marge && x < 2.5 + marge && z > 9 - marge && z < 12.5 + marge;

// Générateur pseudo-aléatoire déterministe pour les dessins.
const alea = (graine: number) => {
  let s = Math.floor(hasard(graine) * 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const marquer = <T extends THREE.Material>(m: T): T => {
  m.userData.rendu = true; // le Detailleur de Rendu.tsx ne touche pas à ces matières
  return m;
};

const relief = (t: THREE.Texture) => {
  t.colorSpace = THREE.NoColorSpace;
  return t;
};

// ───────────── Textures (canvas, en cache) ─────────────

// La place entière sur une seule toile : canvas (px, py) = monde (x, z).
const dessinePlace = (c: CanvasRenderingContext2D, N: number, rel: boolean) => {
  const s = N / (2 * R_PLACE);
  const P = (m: number) => (m + R_PLACE) * s;
  const r = alea(rel ? 7 : 7);
  const gris = (k: number) => {
    const v = Math.round(190 + (k - 0.5) * 50);
    return `rgb(${v},${v},${v})`;
  };
  // fond
  c.fillStyle = rel ? "#bebebe" : "#8f8b86";
  c.fillRect(0, 0, N, N);
  // ── grandes dalles de 1,5 m
  const T = 1.5;
  const g0 = -0.75 - 13 * T;
  for (let i = 0; i < 27; i++) {
    for (let j = 0; j < 27; j++) {
      const x0 = g0 + i * T;
      const z0 = g0 + j * T;
      const k = hasard(i * 31.7 + j * 7.3 + 1);
      const k2 = hasard(i * 3.1 + j * 17.9 + 5);
      if (rel) {
        c.fillStyle = gris(k);
      } else {
        const l = 57 + (k - 0.5) * 8 + (k2 > 0.86 ? -5 : 0);
        const h = 32 + (k2 - 0.5) * 16;
        c.fillStyle = `hsl(${h.toFixed(0)},${(6 + k2 * 6).toFixed(0)}%,${l.toFixed(1)}%)`;
      }
      c.fillRect(P(x0), P(z0), T * s, T * s);
      // mouchetures (granit)
      const nb = rel ? 70 : 110;
      for (let q = 0; q < nb; q++) {
        const px = P(x0) + r() * T * s;
        const py = P(z0) + r() * T * s;
        const t = 1 + r() * (rel ? 3 : 2.6);
        const clair = r() > 0.5;
        c.fillStyle = clair ? `rgba(255,255,255,${rel ? 0.25 : 0.1})` : `rgba(0,0,0,${rel ? 0.3 : 0.13})`;
        c.fillRect(px, py, t, t);
      }
      // taches et usure
      if (!rel && k2 < 0.22) {
        const gx = P(x0 + r() * T);
        const gz = P(z0 + r() * T);
        const gr = c.createRadialGradient(gx, gz, 0, gx, gz, s * (0.3 + r() * 0.6));
        gr.addColorStop(0, "rgba(20,22,30,0.22)");
        gr.addColorStop(1, "rgba(20,22,30,0)");
        c.fillStyle = gr;
        c.fillRect(P(x0), P(z0), T * s, T * s);
      }
      // fissure
      if (k > 0.93) {
        c.strokeStyle = rel ? "rgba(0,0,0,0.6)" : "rgba(30,32,40,0.55)";
        c.lineWidth = Math.max(1, s * 0.012);
        c.beginPath();
        let fx = P(x0 + r() * T);
        let fz = P(z0);
        c.moveTo(fx, fz);
        for (let q = 0; q < 6; q++) {
          fx += (r() - 0.5) * s * 0.4;
          fz += (T * s) / 6;
          c.lineTo(fx, fz);
        }
        c.stroke();
      }
      // arêtes biseautées : liseré clair en haut à gauche, sombre en bas à droite
      const e = Math.max(2, s * 0.035);
      c.fillStyle = rel ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.07)";
      c.fillRect(P(x0), P(z0), T * s, e);
      c.fillRect(P(x0), P(z0), e, T * s);
      c.fillStyle = rel ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.12)";
      c.fillRect(P(x0), P(z0 + T) - e, T * s, e);
      c.fillRect(P(x0 + T) - e, P(z0), e, T * s);
    }
  }
  // joints de la grille
  c.strokeStyle = rel ? "#141414" : "#46444a";
  c.lineWidth = s * 0.055;
  c.beginPath();
  for (let i = 0; i <= 27; i++) {
    const v = P(g0 + i * T);
    c.moveTo(v, 0);
    c.lineTo(v, N);
    c.moveTo(0, v);
    c.lineTo(N, v);
  }
  c.stroke();

  const cx = P(0);
  // zone interdite (sous les barrières) : dalles plus sombres
  c.save();
  c.beginPath();
  c.arc(cx, cx, 5.0 * s, 0, 2 * PI);
  c.fillStyle = rel ? "rgba(0,0,0,0)" : "rgba(25,22,30,0.3)";
  c.fill();
  c.restore();

  // Couronne de pierres : rangs (r0 → r1) découpés en n pierres, couleur par pierre.
  const couronne = (r0: number, r1: number, rangs: number, longueur: number, couleur: (k: number, rang: number) => string, joint = 0.045) => {
    for (let rg = 0; rg < rangs; rg++) {
      const ra = r0 + ((r1 - r0) * rg) / rangs;
      const rb = r0 + ((r1 - r0) * (rg + 1)) / rangs;
      const n = Math.max(8, Math.round((2 * PI * (ra + rb)) / 2 / longueur));
      const dec = rg % 2 ? 0.5 : 0;
      for (let k = 0; k < n; k++) {
        const a0 = ((k + dec) / n) * 2 * PI;
        const a1 = ((k + 1 + dec) / n) * 2 * PI;
        c.beginPath();
        c.arc(cx, cx, rb * s, a0, a1);
        c.arc(cx, cx, ra * s, a1, a0, true);
        c.closePath();
        c.fillStyle = rel ? gris(hasard(k * 3.3 + rg * 11 + r0)) : couleur(k, rg);
        c.fill();
        // mouchetures
        for (let q = 0; q < 14; q++) {
          const aa = a0 + r() * (a1 - a0);
          const rr = (ra + r() * (rb - ra)) * s;
          c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.12)";
          c.fillRect(cx + Math.cos(aa) * rr, cx + Math.sin(aa) * rr, 2, 2);
        }
        c.strokeStyle = rel ? "#141414" : "#403e44";
        c.lineWidth = s * joint;
        c.stroke();
      }
    }
  };
  const teinte = (base: [number, number, number], var_: number) => (k: number, rg: number) => {
    const v = (hasard(k * 7.77 + rg * 3.1 + base[2]) - 0.5) * var_;
    return `hsl(${base[0]},${base[1]}%,${(base[2] + v).toFixed(1)}%)`;
  };
  // pavés de granit sombres autour du cercle de danger
  couronne(5.35, 6.25, 2, 0.42, teinte([25, 5, 36], 6));
  // couronne de pierre claire (sous les projecteurs)
  couronne(7.6, 9.2, 1, 1.25, (k) => (k % 2 ? teinte([38, 24, 72], 4)(k, 0) : teinte([30, 18, 66], 4)(k, 0)));
  // liserés de pavés sombres de chaque côté
  couronne(7.35, 7.6, 1, 0.3, teinte([20, 5, 33], 5));
  couronne(9.2, 9.45, 1, 0.3, teinte([20, 5, 33], 5));
  // couronne alternée claire / sombre (en éventail)
  couronne(12.4, 13.7, 1, 0.9, (k) => (k % 2 ? teinte([36, 20, 70], 4)(k, 0) : teinte([15, 12, 44], 4)(k, 0)));
  // frise de petits pavés au bord de la place
  couronne(17.2, 19.4, 4, 0.5, teinte([28, 6, 42], 8));
  // incrustations de laiton
  const anneau = (rr: number, l: number) => {
    c.beginPath();
    c.arc(cx, cx, rr * s, 0, 2 * PI);
    c.strokeStyle = rel ? "#ffffff" : "#b49a5e";
    c.lineWidth = l * s;
    c.stroke();
  };
  anneau(11.0, 0.07);
  anneau(15.3, 0.07);
  anneau(17.05, 0.05);
  // médaillons (losanges) sur l'anneau de 15,3 m, aux diagonales
  for (let k = 0; k < 4; k++) {
    const a = PI / 4 + (k * PI) / 2;
    const x = Math.sin(a) * 15.3;
    const z = Math.cos(a) * 15.3;
    c.save();
    c.translate(P(x), P(z));
    c.rotate(PI / 4 - a);
    const carre = (m: number, coul: string) => {
      c.fillStyle = rel ? coul : coul;
      c.fillRect((-m / 2) * s, (-m / 2) * s, m * s, m * s);
      c.strokeStyle = rel ? "#141414" : "#403e44";
      c.lineWidth = s * 0.04;
      c.strokeRect((-m / 2) * s, (-m / 2) * s, m * s, m * s);
    };
    carre(1.7, rel ? "#d8d8d8" : "#c9bda6");
    carre(1.15, rel ? "#a0a0a0" : "#7a4a42");
    carre(0.6, rel ? "#e0e0e0" : "#c2ae78");
    c.restore();
  }
  // grandes taches d'usure et de pluie séchée
  if (!rel) {
    for (let q = 0; q < 60; q++) {
      const x = (r() - 0.5) * 36;
      const z = (r() - 0.5) * 36;
      const rr = (0.8 + r() * 2.5) * s;
      const gr = c.createRadialGradient(P(x), P(z), 0, P(x), P(z), rr);
      const clair = r() > 0.6;
      gr.addColorStop(0, clair ? "rgba(200,205,220,0.06)" : "rgba(10,12,20,0.09)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gr;
      c.fillRect(P(x) - rr, P(z) - rr, 2 * rr, 2 * rr);
    }
  }
};

const texPlace = () => toile("sol|place|4096", 4096, 4096, (c) => dessinePlace(c, 4096, false));
const texPlaceRelief = () => relief(toile("sol|place-relief|2048", 2048, 2048, (c) => dessinePlace(c, 2048, true)));

// Petits pavés des trottoirs (2 m × 2 m par répétition, coordonnées monde en mètres).
const dessinePaves = (c: CanvasRenderingContext2D, N: number, rel: boolean) => {
  const s = N / 2;
  c.fillStyle = rel ? "#151515" : "#5a5650";
  c.fillRect(0, 0, N, N);
  const r = alea(rel ? 3 : 3);
  const L = 0.4;
  const H = 0.2;
  for (let j = 0; j < 10; j++) {
    const dec = j % 2 ? L / 2 : 0;
    for (let i = -1; i < 6; i++) {
      const x = i * L + dec;
      const k = hasard(i * 13.1 + j * 7.7 + 2);
      if (rel) {
        const v = Math.round(185 + (k - 0.5) * 60);
        c.fillStyle = `rgb(${v},${v},${v})`;
      } else {
        const rose = hasard(i * 5.1 + j * 3.9) > 0.78;
        c.fillStyle = rose ? `hsl(10,${12 + k * 5}%,${58 + (k - 0.5) * 8}%)` : `hsl(${32 + k * 12},${9 + k * 5}%,${66 + (k - 0.5) * 9}%)`;
      }
      const j0 = s * 0.012;
      c.fillRect(x * s + j0, j * H * s + j0, L * s - 2 * j0, H * s - 2 * j0);
      // biseau
      c.fillStyle = rel ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.08)";
      c.fillRect(x * s + j0, j * H * s + j0, L * s - 2 * j0, s * 0.012);
      c.fillStyle = rel ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.12)";
      c.fillRect(x * s + j0, (j + 1) * H * s - j0 - s * 0.014, L * s - 2 * j0, s * 0.014);
      for (let q = 0; q < 18; q++) {
        c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.12)";
        c.fillRect(x * s + r() * L * s, j * H * s + r() * H * s, 2, 2);
      }
    }
  }
};
const texPaves = () => toile("sol|paves", 1024, 1024, (c) => dessinePaves(c, 1024, false), [0.5, 0.5]);
const texPavesRelief = () => relief(toile("sol|paves-relief", 512, 512, (c) => dessinePaves(c, 512, true), [0.5, 0.5]));

// Asphalte (8 m × 8 m par répétition).
const dessineAsphalte = (c: CanvasRenderingContext2D, N: number, rel: boolean) => {
  const s = N / 8;
  c.fillStyle = rel ? "#808080" : "#4e4d53";
  c.fillRect(0, 0, N, N);
  const r = alea(11);
  // rapiéçages
  for (let q = 0; q < 5; q++) {
    const x = r() * N;
    const y = r() * N;
    const l = (0.8 + r() * 2.2) * s;
    const h = (0.6 + r() * 1.4) * s;
    c.fillStyle = rel ? "rgba(90,90,90,0.5)" : r() > 0.5 ? "rgba(25,27,34,0.35)" : "rgba(120,125,135,0.14)";
    c.fillRect(x, y, l, h);
    c.strokeStyle = rel ? "rgba(40,40,40,0.6)" : "rgba(20,22,28,0.4)";
    c.lineWidth = 2;
    c.strokeRect(x, y, l, h);
  }
  // gravillons
  for (let q = 0; q < (rel ? 26000 : 60000); q++) {
    const t = r() < 0.9 ? 1 + r() * 1.5 : 2.5 + r() * 2;
    const v = r();
    c.fillStyle = v > 0.55 ? `rgba(200,205,215,${rel ? 0.5 : 0.11 + r() * 0.08})` : `rgba(0,0,0,${rel ? 0.5 : 0.14 + r() * 0.1})`;
    c.fillRect(r() * N, r() * N, t, t);
  }
  // fissures colmatées
  c.strokeStyle = rel ? "rgba(30,30,30,0.8)" : "rgba(18,19,24,0.6)";
  for (let q = 0; q < 7; q++) {
    c.lineWidth = 2 + r() * 3;
    c.beginPath();
    let x = r() * N;
    let y = r() * N;
    c.moveTo(x, y);
    const dx = (r() - 0.5) * 2;
    const dy = (r() - 0.5) * 2;
    for (let k = 0; k < 10; k++) {
      x += (dx + (r() - 0.5) * 1.4) * s * 0.25;
      y += (dy + (r() - 0.5) * 1.4) * s * 0.25;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  // traces d'huile (traînées sombres au milieu des voies)
  if (!rel) {
    for (let q = 0; q < 10; q++) {
      const x = r() * N;
      const y = r() * N;
      const rr = (0.3 + r() * 0.7) * s;
      const gr = c.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, "rgba(10,10,16,0.2)");
      gr.addColorStop(1, "rgba(10,10,16,0)");
      c.fillStyle = gr;
      c.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
    }
  }
};
const texAsphalte = () => toile("sol|asphalte", 1024, 1024, (c) => dessineAsphalte(c, 1024, false), [1 / 8, 1 / 8]);
const texAsphalteRelief = () => relief(toile("sol|asphalte-relief", 512, 512, (c) => dessineAsphalte(c, 512, true), [1 / 8, 1 / 8]));

// Peinture routière un peu usée.
const texPeinture = () =>
  toile("sol|peinture", 128, 256, (c) => {
    c.fillStyle = "#ecedf0";
    c.fillRect(0, 0, 128, 256);
    const r = alea(5);
    for (let q = 0; q < 900; q++) {
      c.fillStyle = `rgba(80,84,96,${0.15 + r() * 0.35})`;
      const t = 1 + r() * 4;
      c.fillRect(r() * 128, r() * 256, t, t);
    }
  });

// Bouche d'égout (fonte, motif en grille et anneaux).
const texEgout = () =>
  toile("sol|egout", 256, 256, (c) => {
    c.fillStyle = "#1d1f24";
    c.fillRect(0, 0, 256, 256);
    c.beginPath();
    c.arc(128, 128, 124, 0, 2 * PI);
    c.fillStyle = "#3d4049";
    c.fill();
    c.beginPath();
    c.arc(128, 128, 110, 0, 2 * PI);
    c.fillStyle = "#2b2e35";
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = "#4a4e58";
    for (let i = 0; i < 16; i++) {
      for (let j = 0; j < 16; j++) {
        if ((i + j) % 2 === 0) {
          c.fillRect(i * 16 + 3, j * 16 + 3, 10, 10);
        }
      }
    }
    c.restore();
    c.strokeStyle = "#555a64";
    c.lineWidth = 6;
    c.beginPath();
    c.arc(128, 128, 60, 0, 2 * PI);
    c.stroke();
    c.fillStyle = "#2b2e35";
    c.fillRect(70, 112, 116, 32);
    c.fillStyle = "#9aa0aa";
    c.font = "bold 24px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("ÉGOUTS", 128, 129);
  });

// Grille d'avaloir (barreaux).
const texGrille = () =>
  toile("sol|grille", 256, 128, (c) => {
    c.fillStyle = "#3a3d45";
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = "#08090c";
    for (let i = 0; i < 11; i++) {
      c.fillRect(16 + i * 21, 16, 11, 96);
    }
  });

// Tôle larmée des regards et plaques techniques.
const texTole = () =>
  toile("sol|tole", 256, 256, (c) => {
    c.fillStyle = "#7c7e84";
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "#2a2c32";
    c.lineWidth = 10;
    c.strokeRect(5, 5, 246, 246);
    c.fillStyle = "#a2a5ac";
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 12; j++) {
        c.save();
        c.translate(22 + i * 19, 22 + j * 19);
        c.rotate((i + j) % 2 ? PI / 4 : -PI / 4);
        c.fillRect(-6, -1.5, 12, 3);
        c.restore();
      }
    }
    c.fillStyle = "#24262b";
    c.fillRect(110, 20, 36, 10);
  });

// Dalle podotactile (plots en relief, blanc cassé).
const texPodo = () =>
  toile(
    "sol|podo",
    128,
    128,
    (c) => {
      c.fillStyle = "#d9d4c4";
      c.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.arc(16 + i * 32, 16 + j * 32, 9, 0, 2 * PI);
          c.fillStyle = "#f4f0e2";
          c.fill();
          c.beginPath();
          c.arc(18 + i * 32, 18 + j * 32, 9, 0, PI);
          c.fillStyle = "rgba(0,0,0,0.18)";
          c.fill();
        }
      }
      c.strokeStyle = "#9a958a";
      c.lineWidth = 3;
      c.strokeRect(0, 0, 128, 128);
    },
    [1, 1],
  );

// Rayures de danger (jaune et noir, en diagonale).
const texDanger = () =>
  toile(
    "sol|danger",
    256,
    128,
    (c) => {
      c.fillStyle = "#f2c12e";
      c.fillRect(0, 0, 256, 128);
      c.fillStyle = "#121216";
      for (let k = -1; k < 3; k++) {
        c.beginPath();
        c.moveTo(k * 128, 128);
        c.lineTo(k * 128 + 64, 128);
        c.lineTo(k * 128 + 128 + 64, 0);
        c.lineTo(k * 128 + 128, 0);
        c.closePath();
        c.fill();
      }
      const r = alea(9);
      for (let q = 0; q < 500; q++) {
        c.fillStyle = `rgba(60,60,70,${0.1 + r() * 0.3})`;
        c.fillRect(r() * 256, r() * 128, 2, 2);
      }
      c.fillStyle = "rgba(0,0,0,0.35)";
      c.fillRect(0, 0, 256, 6);
      c.fillRect(0, 122, 256, 6);
    },
    [1, 1],
  );

// Caniveau à grille, déroulé le long d'un anneau.
const texCaniveau = () =>
  toile(
    "sol|caniveau",
    256,
    64,
    (c) => {
      c.fillStyle = "#5d616a";
      c.fillRect(0, 0, 256, 64);
      c.fillStyle = "#0c0d10";
      for (let i = 0; i < 8; i++) {
        c.fillRect(8 + i * 32, 14, 18, 36);
      }
      c.fillStyle = "#2a2d33";
      c.fillRect(0, 0, 256, 6);
      c.fillRect(0, 58, 256, 6);
      c.fillRect(0, 0, 3, 64);
    },
    [1, 1],
  );

// Pierres taillées des flancs du socle.
const texSocle = () =>
  toile("sol|socle", 1024, 64, (c) => {
    c.fillStyle = "#4f535d";
    c.fillRect(0, 0, 1024, 64);
    const r = alea(21);
    let x = 0;
    while (x < 1024) {
      const l = 90 + r() * 80;
      c.fillStyle = `hsl(225,8%,${30 + r() * 7}%)`;
      c.fillRect(x + 2, 2, l - 4, 60);
      for (let q = 0; q < 60; q++) {
        c.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.15)";
        c.fillRect(x + r() * l, r() * 64, 2, 2);
      }
      x += l;
    }
  });

// Reflet peint de la ville (fenêtres chaudes au-dessus de l'horizon) : l'eau des flaques le reflète.
const texReflet = () => {
  const t = toile("sol|reflet-ville-2", 2048, 1024, (c) => {
    // ciel de nuit bleu (vu dans les flaques d'en haut), ville sur l'horizon (vue en reflet rasant)
    const g = c.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, "#2a3266");
    g.addColorStop(0.3, "#222a5c");
    g.addColorStop(0.47, "#323a70");
    g.addColorStop(0.5, "#3a4178");
    g.addColorStop(0.5, "#24262f");
    g.addColorStop(1, "#1a1b22");
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1024);
    const r = alea(31);
    // lune et quelques nuages clairs
    const lune = c.createRadialGradient(1500, 180, 0, 1500, 180, 90);
    lune.addColorStop(0, "rgba(230,236,255,0.9)");
    lune.addColorStop(0.2, "rgba(200,210,255,0.35)");
    lune.addColorStop(1, "rgba(120,140,220,0)");
    c.fillStyle = lune;
    c.fillRect(1400, 80, 200, 200);
    const couleurs = ["#ffd27a", "#ffe3a0", "#ffc46a", "#fff1cc", "#ffb8d8", "#d8c4ff", "#cfe4ff"];
    for (const [plan, hmax, teinteL] of [
      [0, 150, 22],
      [1, 260, 28],
    ] as const) {
      let x = 0;
      while (x < 2048) {
        const l = 22 + r() * 46;
        const h = 30 + r() * hmax;
        c.fillStyle = `hsl(${235 + r() * 80},${20 + r() * 18}%,${teinteL + r() * 12}%)`;
        c.fillRect(x, 512 - h, l, h);
        for (let fy = 512 - h + 5; fy < 504; fy += 8) {
          for (let fx = x + 3; fx < x + l - 3; fx += 6) {
            if (r() < (plan ? 0.45 : 0.35)) {
              c.fillStyle = couleurs[Math.floor(r() * couleurs.length)];
              c.fillRect(fx, fy, 3, 4);
            }
          }
        }
        x += l + (plan ? 1 : 30 + r() * 60);
      }
    }
  });
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
};

// ───────────── Géométries ─────────────

// Polyligne d'un quartier de trottoir (entre l'avenue +z et l'avenue +x), en coordonnées monde (x, z).
const contourQuartier = (rIn: number, lat: number, rOut: number, bord: number, fin: number): [number, number][] => {
  const pts: [number, number][] = [];
  const arc = (r: number, a0: number, a1: number, n: number) => {
    for (let k = 0; k <= n; k++) {
      const a = a0 + ((a1 - a0) * k) / n;
      pts.push([Math.sin(a) * r, Math.cos(a) * r]);
    }
  };
  const aA = Math.asin(lat / rIn); // point (lat, …) sur le cercle intérieur
  const aD = Math.asin(bord / rOut);
  pts.push([lat, fin]);
  pts.push([bord, fin]);
  arc(rOut, aD, PI / 2 - aD, 40);
  pts.push([fin, bord]);
  pts.push([fin, lat]);
  arc(rIn, PI / 2 - aA, aA, 40);
  return pts;
};

// Extrusion vers le haut d'une polyligne (monde x, z), dessus à yHaut, bas enterré.
const extrudeSol = (contours: [number, number][][], yHaut: number, epaisseur: number, biseau: number) => {
  const geos = contours.map((pts) => {
    const forme = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const g = new THREE.ExtrudeGeometry(forme, { depth: epaisseur - 2 * biseau, bevelEnabled: biseau > 0, bevelThickness: biseau, bevelSize: biseau, bevelSegments: 2, curveSegments: 8 });
    g.rotateX(-PI / 2);
    g.translate(0, yHaut - epaisseur + biseau, 0);
    return g;
  });
  const m = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!m) {
    throw new Error("fusion impossible (sol)");
  }
  return m;
};

// Anneau extrudé (r0 → r1).
const contourAnneau = (r: number, n: number) => Array.from({ length: n }, (_, k) => [Math.sin((k / n) * 2 * PI) * r, Math.cos((k / n) * 2 * PI) * r] as [number, number]);
const extrudeAnneau = (r0: number, r1: number, yHaut: number, epaisseur: number, biseau: number) => {
  const forme = new THREE.Shape(contourAnneau(r1, 256).map(([x, z]) => new THREE.Vector2(x, -z)));
  forme.holes.push(new THREE.Path(contourAnneau(r0, 256).reverse().map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ExtrudeGeometry(forme, { depth: epaisseur - 2 * biseau, bevelEnabled: biseau > 0, bevelThickness: biseau, bevelSize: biseau, bevelSegments: 2, curveSegments: 8 });
  g.rotateX(-PI / 2);
  g.translate(0, yHaut - epaisseur + biseau, 0);
  return g;
};

// UV = coordonnées monde (x, z) en mètres (les textures se répètent via repeat).
const uvMonde = (g: THREE.BufferGeometry) => {
  const p = g.getAttribute("position");
  const uv = new Float32Array(p.count * 2);
  for (let k = 0; k < p.count; k++) {
    uv[k * 2] = p.getX(k);
    uv[k * 2 + 1] = -p.getZ(k);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};

// Bande plate le long d'un cercle (u déroulé en mètres / periode, v de 0 à 1 en travers).
const bandeAnneau = (r0: number, r1: number, y: number, periode: number, n = 256) => {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const rm = (r0 + r1) / 2;
  const tours = Math.round((2 * PI * rm) / periode);
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * 2 * PI;
    pos.push(Math.sin(a) * r0, y, Math.cos(a) * r0, Math.sin(a) * r1, y, Math.cos(a) * r1);
    uv.push((k / n) * tours, 0, (k / n) * tours, 1);
    if (k < n) {
      const b = k * 2;
      idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

// Repère d'une avenue : point à la distance s du centre et au décalage latéral l.
const surAvenue = (v: number, s: number, l: number): [number, number] => [Math.sin(v) * s + Math.cos(v) * l, Math.cos(v) * s - Math.sin(v) * l];
const procheAvenue = (a: number, ecart: number) => AVENUES.some((v) => Math.abs(angleNorm(a - v)) < ecart);
// Les 4 passages piétons de l'anneau (à côté de chaque débouché d'avenue).
const PASSAGES_ANNEAU = AVENUES.map((v) => v - 0.45);
const prochePassage = (a: number, ecart: number) => PASSAGES_ANNEAU.some((p) => Math.abs(angleNorm(a - p)) < ecart);

type Marque = { x: number; z: number; phi: number; l: number; w: number };
const MARQUES: Marque[] = (() => {
  const m: Marque[] = [];
  const rc = (R_TROTTOIR_IN + R_CHAUSSEE) / 2;
  // pointillés centraux de l'anneau
  const nPt = Math.round((2 * PI * rc) / 3.2);
  for (let k = 0; k < nPt; k++) {
    const a = (k / nPt) * 2 * PI;
    if (procheAvenue(a, 0.21) || prochePassage(a, 0.1)) {
      continue;
    }
    m.push({ x: Math.sin(a) * rc, z: Math.cos(a) * rc, phi: a + PI / 2, l: 1.6, w: 0.13 });
  }
  // lignes de rive (continues, en segments)
  for (const [r, coupe] of [
    [R_TROTTOIR_IN + 0.45, 0],
    [R_CHAUSSEE - 0.35, 0.165],
  ] as const) {
    const n = Math.round((2 * PI * r) / 1.0);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * PI;
      if ((coupe && procheAvenue(a, coupe)) || prochePassage(a, 0.075)) {
        continue;
      }
      m.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, phi: a + PI / 2, l: (2 * PI * r) / n + 0.02, w: 0.12 });
    }
  }
  // passages piétons de l'anneau : bandes tangentielles, empilées en travers de la chaussée
  PASSAGES_ANNEAU.forEach((a) => {
    for (let i = 0; i < 4; i++) {
      const r = R_TROTTOIR_IN + 0.75 + i * 1.0;
      m.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, phi: a + PI / 2, l: 2.8, w: 0.5 });
    }
  });
  AVENUES.forEach((v) => {
    // passage piéton à l'entrée de l'avenue
    for (let i = 0; i < 7; i++) {
      const [x, z] = surAvenue(v, 28.9, -3 + i);
      m.push({ x, z, phi: v, l: 3.0, w: 0.5 });
    }
    // ligne d'arrêt (voie entrante : à droite du conducteur qui va vers la place)
    {
      const [x, z] = surAvenue(v, 31.0, 1.7);
      m.push({ x, z, phi: v + PI / 2, l: 3.3, w: 0.35 });
    }
    // pointillés centraux et lignes de rive
    for (let s = 32.5; s < R_AVENUE_FIN - 2; s += 6) {
      const [x, z] = surAvenue(v, s, 0);
      m.push({ x, z, phi: v, l: 3, w: 0.13 });
    }
    for (const l of [-3.1, 3.1]) {
      for (let s = 32; s < R_AVENUE_FIN; s += 4) {
        const [x, z] = surAvenue(v, s, l);
        m.push({ x, z, phi: v, l: 4.02, w: 0.12 });
      }
    }
    // flèches de direction (tige + pointe en deux traits)
    for (const s of [40, 70]) {
      const [x, z] = surAvenue(v, s, 1.7);
      m.push({ x, z, phi: v, l: 2.4, w: 0.18 });
      for (const d of [-1, 1]) {
        const [x2, z2] = surAvenue(v, s - 1.05, 1.7 + d * 0.28);
        m.push({ x: x2, z: z2, phi: v + PI - d * 0.55, l: 0.8, w: 0.16 });
      }
    }
  });
  return m;
})();

// Bouches d'égout (x, z), grilles d'avaloir (x, z, angle), plaques (x, z, y, angle).
const EGOUTS: [number, number][] = (() => {
  const e: [number, number][] = [];
  const rc = (R_TROTTOIR_IN + R_CHAUSSEE) / 2 - 1.1;
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 2 * PI + 0.2;
    if (!procheAvenue(a, 0.2) && !prochePassage(a, 0.12)) {
      e.push([Math.sin(a) * rc, Math.cos(a) * rc]);
    }
  }
  AVENUES.forEach((v, i) => {
    for (let s = 36 + i * 3; s < 125; s += 17) {
      e.push(surAvenue(v, s, 1.7));
    }
  });
  // sur la place, hors du couloir sud
  [1.05, 2.6, 3.9, 5.3].forEach((a) => e.push([Math.sin(a) * 16.2, Math.cos(a) * 16.2]));
  return e;
})();
const GRILLES: [number, number, number][] = (() => {
  const g: [number, number, number][] = [];
  for (const [r, n, d] of [
    [R_TROTTOIR_IN + 0.2, 22, 0.1],
    [R_CHAUSSEE - 0.2, 26, 0.3],
  ] as const) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * PI + d;
      if (procheAvenue(a, 0.2) || prochePassage(a, 0.1)) {
        continue;
      }
      g.push([Math.sin(a) * r, Math.cos(a) * r, a + PI / 2]);
    }
  }
  AVENUES.forEach((v) => {
    for (const l of [-3.3, 3.3]) {
      for (let s = 34; s < 128; s += 11) {
        const [x, z] = surAvenue(v, s, l);
        g.push([x, z, v]);
      }
    }
  });
  return g;
})();
const PLAQUES: [number, number, number, number][] = (() => {
  const p: [number, number, number, number][] = [];
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 2 * PI + 0.13;
    const r = (R_PLACE + R_TROTTOIR_IN) / 2 + 0.15;
    p.push([Math.sin(a) * r, Math.cos(a) * r, Y_TROTTOIR, a]);
  }
  AVENUES.forEach((v) => {
    for (const l of [-4.8, 4.8]) {
      for (let s = 30 + (l > 0 ? 4 : 0); s < 125; s += 13) {
        const [x, z] = surAvenue(v, s, l);
        p.push([x, z, Y_TROTTOIR, v]);
      }
    }
  });
  return p;
})();

// Bandes podotactiles au bord des passages piétons (x, z, y, angle, longueur).
const PODO: [number, number, number, number, number][] = (() => {
  const t: [number, number, number, number, number][] = [];
  PASSAGES_ANNEAU.forEach((a) => {
    for (const r of [R_TROTTOIR_IN - 0.55, R_CHAUSSEE + 0.55]) {
      t.push([Math.sin(a) * r, Math.cos(a) * r, Y_TROTTOIR, a + PI / 2, 2.8]);
    }
  });
  AVENUES.forEach((v) => {
    for (const l of [-4.0, 4.0]) {
      const [x, z] = surAvenue(v, 28.9, l);
      t.push([x, z, Y_TROTTOIR, v, 3.0]);
    }
  });
  return t;
})();

// Débris au sol (feuilles mortes, papiers, mégots) : (x, z, y, angle, taille, couleur).
const DEBRIS: [number, number, number, number, number, string][] = (() => {
  const d: [number, number, number, number, number, string][] = [];
  const r = alea(77);
  const feuilles = ["#7a4a22", "#8f5a24", "#a8742c", "#5e3a1c", "#6b5a2a"];
  const papiers = ["#b4b0a6", "#a9a290", "#9aa4ac"];
  const pose = (x: number, z: number, y: number) => {
    if (dansCouloir(x, z, 0.3)) {
      return;
    }
    const papier = r() < 0.12;
    d.push([x, z, y, r() * 2 * PI, papier ? 0.16 + r() * 0.14 : 0.09 + r() * 0.08, papier ? papiers[Math.floor(r() * 3)] : feuilles[Math.floor(r() * 5)]]);
  };
  // le long des bordures (le vent les y pousse)
  for (let q = 0; q < 260; q++) {
    const a = r() * 2 * PI;
    const ou = r();
    const rr = ou < 0.4 ? R_PLACE - 0.35 - r() * 0.6 : ou < 0.7 ? R_TROTTOIR_IN + 0.08 + r() * 0.35 : R_CHAUSSEE - 0.08 - r() * 0.4;
    if (ou >= 0.7 && procheAvenue(a, 0.17)) {
      continue;
    }
    pose(Math.sin(a) * rr, Math.cos(a) * rr, 0.006);
  }
  // éparpillés sur la place
  for (let q = 0; q < 140; q++) {
    const a = r() * 2 * PI;
    const rr = 6.5 + r() * 12;
    pose(Math.sin(a) * rr, Math.cos(a) * rr, 0.006);
  }
  // le long des avenues
  AVENUES.forEach((v) => {
    for (let q = 0; q < 50; q++) {
      const [x, z] = surAvenue(v, 30 + r() * 90, (r() < 0.5 ? -1 : 1) * (3.2 + r() * 0.25));
      pose(x, z, 0.006);
    }
  });
  return d;
})();

// ───────────── Câbles ─────────────

// Point du repère local du mât du projecteur k (même repère que Place.tsx : rotation a + PI).
const repereMat = (k: number, lx: number, lz: number): [number, number] => {
  const a = PROJ_A[k];
  const th = a + PI;
  const px = Math.sin(a) * PROJ_R;
  const pz = Math.cos(a) * PROJ_R;
  return [px + lx * Math.cos(th) + lz * Math.sin(th), pz - lx * Math.sin(th) + lz * Math.cos(th)];
};
// Boîtiers de raccordement (un par générateur) et regards au bord de la place.
const BOITIERS: { p: [number, number]; a: number }[] = PROJ_A.map((a, k) => {
  const ab = k === 0 ? 0.68 : k === 5 ? a - 0.32 : a - 0.2;
  const rb = k === 0 ? 13 : 12.4;
  return { p: [Math.sin(ab) * rb, Math.cos(ab) * rb], a: ab };
});
const REGARDS: { p: [number, number]; a: number }[] = BOITIERS.map(({ a }, k) => {
  const ar = k === 0 ? 0.76 : a - 0.06;
  return { p: [Math.sin(ar) * 18.6, Math.cos(ar) * 18.6], a: ar };
});

// Trajet ondulé au sol entre des points de passage (x, z).
const trajet = (pts: [number, number][], graine: number, ondule = 0.18, pas = 0.6): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[i + 1];
    const d = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(2, Math.ceil(d / pas));
    const nx = -(z1 - z0) / d;
    const nz = (x1 - x0) / d;
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      const env = Math.sin(PI * t);
      const o = ondule * env * (Math.sin(t * d * 0.9 + graine * 2.1) * 0.7 + (hasard(graine * 31 + i * 7 + k) - 0.5) * 0.8);
      let x = x0 + (x1 - x0) * t + nx * o;
      const z = z0 + (z1 - z0) * t + nz * o;
      if (dansCouloir(x, z)) {
        x = x < 0.75 ? -1.2 : 2.7;
      }
      out.push([x, z]);
    }
  }
  return out;
};

const tube = (pts2: [number, number][], r: number, debut?: THREE.Vector3[], fin?: THREE.Vector3[]) => {
  const pts = [...(debut ?? []), ...pts2.map(([x, z]) => new THREE.Vector3(x, r + 0.005, z)), ...(fin ?? [])];
  const courbe = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  const long = courbe.getLength();
  return new THREE.TubeGeometry(courbe, Math.max(8, Math.round(long * 7)), r, 7, false);
};

const geoCables = () => {
  const geos: THREE.BufferGeometry[] = [];
  PROJ_A.forEach((_, k) => {
    const b = BOITIERS[k].p;
    const rg = REGARDS[k].p;
    const rc = 0.065;
    // sortie du générateur (presse-étoupe sur le flanc +x local, entre la grille et la bande noire), qui descend au sol
    const L = (lx: number, lz: number) => repereMat(k, lx, lz);
    const v3 = (lx: number, y: number, lz: number) => {
      const [x, z] = L(lx, lz);
      return new THREE.Vector3(x, y, z);
    };
    const debut = [v3(1.27, 0.16, 0.8), v3(1.5, 0.09, 0.84)];
    let via: [number, number][];
    if (k === 0) {
      // le générateur 0 est juste au nord du couloir de Noé : on contourne le pylône par l'intérieur, puis vers l'est
      via = trajet([L(1.75, 0.95), L(1.6, 1.45), L(0.0, 1.55), L(-1.0, 1.05), [5.0, 8.0], [6.4, 9.3], b], k, 0.1);
    } else {
      via = trajet([L(1.85, 0.8), L(2.05, -0.9), b], k);
    }
    geos.push(tube(via, rc, debut));
    // faisceau de 3 câbles du boîtier au regard
    for (let f = 0; f < 3; f++) {
      const dl = (f - 1) * 0.22;
      const dx = b[0] - rg[0];
      const dz = b[1] - rg[1];
      const d = Math.hypot(dx, dz);
      const nx = -dz / d;
      const nz = dx / d;
      const pts = trajet(
        [
          [b[0] + nx * dl * 0.6, b[1] + nz * dl * 0.6],
          [(b[0] + rg[0]) / 2 + nx * dl * 1.5, (b[1] + rg[1]) / 2 + nz * dl * 1.5],
          [rg[0] + (dx / d) * 0.75 + nx * dl, rg[1] + (dz / d) * 0.75 + nz * dl],
        ],
        k * 10 + f,
        0.14 + f * 0.06,
      );
      // le câble plonge sous la tôle du regard
      geos.push(tube(pts, 0.04 + f * 0.008, undefined, [new THREE.Vector3(rg[0] + (dx / d) * 0.3 + nx * dl * 0.6, 0.012, rg[1] + (dz / d) * 0.3 + nz * dl * 0.6)]));
    }
  });
  // câbles entre boîtiers voisins (pas au sud : le couloir de Noé)
  for (let k = 0; k < 5; k++) {
    const a0 = BOITIERS[k].a;
    const a1 = BOITIERS[k + 1].a;
    const pts: [number, number][] = [BOITIERS[k].p];
    for (let i = 1; i < 6; i++) {
      const a = a0 + ((a1 - a0) * i) / 6;
      pts.push([Math.sin(a) * 13.6, Math.cos(a) * 13.6]);
    }
    pts.push(BOITIERS[k + 1].p);
    geos.push(tube(trajet(pts, 50 + k, 0.22, 0.7), 0.05));
  }
  // rouleaux de câble posés au sol près de certains boîtiers
  [1, 3, 4].forEach((k) => {
    const { p, a } = BOITIERS[k];
    const cx = p[0] + Math.sin(a) * 1.1 + Math.cos(a) * 0.4;
    const cz = p[1] + Math.cos(a) * 1.1 - Math.sin(a) * 0.4;
    const spire: THREE.Vector3[] = [];
    for (let t = 0; t <= 3.2 * 2 * PI; t += 0.25) {
      const rr = 0.42 - t * 0.008;
      spire.push(new THREE.Vector3(cx + Math.sin(t) * rr, 0.045 + (t / (2 * PI)) * 0.075, cz + Math.cos(t) * rr));
    }
    spire.push(new THREE.Vector3(cx + 0.7, 0.05, cz + 0.4), new THREE.Vector3(p[0], 0.05, p[1]));
    const courbe = new THREE.CatmullRomCurve3(spire, false, "centripetal");
    geos.push(new THREE.TubeGeometry(courbe, 160, 0.04, 7, false));
  });
  const m = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!m) {
    throw new Error("fusion des câbles impossible");
  }
  return m;
};

// Flaques : formes irrégulières, sur la place et la chaussée.
const geoFlaques = () => {
  const geos: THREE.BufferGeometry[] = [];
  const r = alea(41);
  const ajoute = (x: number, z: number, taille: number, rot: number, allonge: number) => {
    const n = 22;
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * PI;
      const rr = taille * (1 + 0.22 * Math.sin(a * 3 + x) + 0.12 * Math.sin(a * 5 + z) + (hasard(x * 3 + z * 7 + k) - 0.5) * 0.15);
      pts.push(new THREE.Vector2(Math.cos(a) * rr * allonge, Math.sin(a) * rr));
    }
    const g = new THREE.ShapeGeometry(new THREE.Shape(pts));
    g.rotateX(-PI / 2);
    g.rotateY(rot);
    g.translate(x, 0, z);
    geos.push(g);
  };
  // place
  for (let q = 0; q < 26; q++) {
    const a = r() * 2 * PI;
    const rr = 5.8 + r() * 12.4;
    ajoute(Math.sin(a) * rr, Math.cos(a) * rr, 0.3 + r() * 0.75, r() * PI, 1 + r() * 1.2);
  }
  // chaussée de l'anneau
  for (let q = 0; q < 22; q++) {
    const a = r() * 2 * PI;
    const rr = R_TROTTOIR_IN + 0.9 + r() * 2.6;
    ajoute(Math.sin(a) * rr, Math.cos(a) * rr, 0.35 + r() * 0.8, a + PI / 2, 1.5 + r() * 1.5);
  }
  // avenues
  AVENUES.forEach((v) => {
    for (let q = 0; q < 9; q++) {
      const s = 30 + r() * 80;
      const [x, z] = surAvenue(v, s, (r() - 0.5) * 5);
      ajoute(x, z, 0.4 + r() * 0.9, v, 1.5 + r() * 2);
    }
  });
  const m = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  return m;
};

// ───────────── Le module ─────────────

export const SolVille: React.FC<{ readonly mouille?: number; readonly extinction?: number; readonly plaque?: boolean }> = ({ mouille = 0, extinction = 0, plaque = true }) => {
  const res = useMemo(() => {
    const reflet = texReflet();
    const std = (o: THREE.MeshStandardMaterialParameters) => marquer(new THREE.MeshStandardMaterial({ envMap: reflet, ...o }));

    // matières
    const mPlace = std({ map: texPlace(), bumpMap: texPlaceRelief(), bumpScale: 2.2, roughness: 0.86 });
    const mPaves = std({ map: texPaves(), bumpMap: texPavesRelief(), bumpScale: 2, roughness: 0.88 });
    const mAsphalte = std({ map: texAsphalte(), bumpMap: texAsphalteRelief(), bumpScale: 1.4, roughness: 0.9 });
    const mGranit = std({ color: "#a19d9b", roughness: 0.72 });
    const mGranitClair = std({ color: "#b2aca6", roughness: 0.7 });
    const mFond = std({ color: "#23252e", roughness: 0.95 });
    const mPeinture = std({ map: texPeinture(), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mEgout = std({ map: texEgout(), roughness: 0.55, metalness: 0.35 });
    const mGrille = std({ map: texGrille(), roughness: 0.6, metalness: 0.3 });
    const mTole = std({ map: texTole(), roughness: 0.5, metalness: 0.4 });
    const mDanger = std({ map: texDanger(), roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mCaniveau = std({ map: texCaniveau(), roughness: 0.6, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mCable = std({ color: "#121318", roughness: 0.5 });
    const mFlaque = std({ color: "#555c72", roughness: 0.07, metalness: 0.2, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const mSocleFlanc = std({ map: texSocle(), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mSocle = std({ color: "#4c5059", roughness: 0.78 });
    const mSocleMarche = std({ color: "#6a6e78", roughness: 0.8 });
    const mSocleCorniche = std({ color: "#73767f", roughness: 0.7 });
    const mBronze = std({ color: "#7d6330", roughness: 0.35, metalness: 0.7 });
    const mBoitier = std({ color: "#8a9099", roughness: 0.5, metalness: 0.25 });
    const mBoitierJaune = std({ color: "#e3b428", roughness: 0.55 });
    const mBoitierNoir = std({ color: "#17181d", roughness: 0.6 });
    const mBoitierCouvercle = std({ color: "#6d717b", roughness: 0.5, metalness: 0.3 });

    // géométries
    const gPlace = new THREE.CircleGeometry(R_PLACE - 0.05, 160);
    gPlace.rotateX(-PI / 2);
    const gBordurePlace = extrudeAnneau(R_PLACE - 0.2, R_PLACE + 0.12, Y_BORDURE_PLACE, 0.3, 0.025);
    const gTrottoirIn = uvMonde(extrudeAnneau(R_PLACE + 0.1, R_TROTTOIR_IN - 0.16, Y_TROTTOIR, 0.3, 0.02));
    const gBordureIn = extrudeAnneau(R_TROTTOIR_IN - 0.2, R_TROTTOIR_IN, Y_BORDURE, 0.3, 0.025);
    const quartiers = (rIn: number, lat: number, rOut: number, bord: number) =>
      [0, 1, 2, 3].map((q) => {
        const pts = contourQuartier(rIn, lat, rOut, bord, R_AVENUE_FIN + 4);
        const c = Math.cos((q * PI) / 2);
        const s = Math.sin((q * PI) / 2);
        // rotation d'un quart de tour (dans le sens des angles de plan.ts)
        return pts.map(([x, z]) => [x * c + z * s, -x * s + z * c] as [number, number]);
      });
    const gBordureOut = extrudeSol(quartiers(R_CHAUSSEE, DEMI_CHAUSSEE_AV, 29.5, BORD_AV), Y_BORDURE, 0.3, 0.025);
    const gTrottoirOut = uvMonde(extrudeSol(quartiers(R_CHAUSSEE + 0.2, DEMI_CHAUSSEE_AV + 0.2, 29.5, BORD_AV), Y_TROTTOIR, 0.3, 0.02));
    // asphalte : l'anneau + les 4 avenues (même matière, UV monde : les recouvrements ne se voient pas)
    const anneauRoute = new THREE.RingGeometry(R_TROTTOIR_IN - 0.25, R_CHAUSSEE + 0.3, 256, 1);
    anneauRoute.rotateX(-PI / 2);
    const routes: THREE.BufferGeometry[] = [anneauRoute];
    AVENUES.forEach((v) => {
      const g = new THREE.PlaneGeometry(2 * DEMI_CHAUSSEE_AV + 0.5, R_AVENUE_FIN - 22, 1, 1);
      g.rotateX(-PI / 2);
      g.translate(0, 0, (R_AVENUE_FIN + 22) / 2);
      g.rotateY(v);
      routes.push(g);
    });
    const gAsphalte = uvMonde(mergeGeometries(routes, false) ?? anneauRoute);
    const gFond = new THREE.CircleGeometry(420, 64);
    gFond.rotateX(-PI / 2);

    // marquages au sol
    const plan = new THREE.PlaneGeometry(1, 1);
    plan.rotateX(-PI / 2);
    const iMarques = new THREE.InstancedMesh(plan, mPeinture, MARQUES.length);
    const o = new THREE.Object3D();
    MARQUES.forEach((m, k) => {
      o.position.set(m.x, 0.004, m.z);
      o.rotation.set(0, m.phi, 0);
      o.scale.set(m.w, 1, m.l);
      o.updateMatrix();
      iMarques.setMatrixAt(k, o.matrix);
    });
    iMarques.receiveShadow = true;

    const gEgout = new THREE.CylinderGeometry(0.34, 0.36, 0.05, 28);
    const iEgouts = new THREE.InstancedMesh(gEgout, mEgout, EGOUTS.length);
    EGOUTS.forEach(([x, z], k) => {
      o.position.set(x, 0.002, z);
      o.rotation.set(0, hasard(k) * PI, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      iEgouts.setMatrixAt(k, o.matrix);
    });
    iEgouts.receiveShadow = true;
    const gGrille = boite(0.75, 0.05, 0.38, 0.01);
    const iGrilles = new THREE.InstancedMesh(gGrille, mGrille, GRILLES.length);
    GRILLES.forEach(([x, z, a], k) => {
      o.position.set(x, 0.0, z);
      o.rotation.set(0, a + PI / 2, 0);
      o.updateMatrix();
      iGrilles.setMatrixAt(k, o.matrix);
    });
    iGrilles.receiveShadow = true;
    const gPlaque = boite(0.55, 0.04, 0.55, 0.01);
    const iPlaques = new THREE.InstancedMesh(gPlaque, mTole, PLAQUES.length + REGARDS.length);
    PLAQUES.forEach(([x, z, y, a], k) => {
      o.position.set(x, y, z);
      o.rotation.set(0, a, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      iPlaques.setMatrixAt(k, o.matrix);
    });
    // regards techniques (plus grands) où les câbles plongent
    REGARDS.forEach(({ p, a }, k) => {
      o.position.set(p[0], 0.02, p[1]);
      o.rotation.set(0, a, 0);
      o.scale.set(1.7, 1.2, 1.7);
      o.updateMatrix();
      iPlaques.setMatrixAt(PLAQUES.length + k, o.matrix);
    });
    iPlaques.receiveShadow = true;

    const tPodo = texPodo();
    const mPodo = std({ map: tPodo, roughness: 0.7 });
    const iPodo = new THREE.InstancedMesh(boite(1, 0.03, 0.42, 0.008), mPodo, PODO.length);
    PODO.forEach(([x, z, y, a, l], k) => {
      o.position.set(x, y, z);
      o.rotation.set(0, a + PI / 2, 0);
      o.scale.set(l, 1, 1);
      o.updateMatrix();
      iPodo.setMatrixAt(k, o.matrix);
    });
    iPodo.receiveShadow = true;
    const mDebris = std({ roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const iDebris = new THREE.InstancedMesh(plan, mDebris, DEBRIS.length);
    const coul = new THREE.Color();
    DEBRIS.forEach(([x, z, y, a, t, cl], k) => {
      o.position.set(x, y, z);
      o.rotation.set(0, a, 0);
      o.scale.set(t, 1, t * (cl.startsWith("#b") || cl.startsWith("#a") || cl.startsWith("#9") ? 0.75 : 1.4));
      o.updateMatrix();
      iDebris.setMatrixAt(k, o.matrix);
      iDebris.setColorAt(k, coul.set(cl));
    });
    iDebris.receiveShadow = true;
    // caniveau de béton le long de la bordure intérieure de la chaussée
    const gCaniveauRoute = bandeAnneau(R_TROTTOIR_IN - 0.05, R_TROTTOIR_IN + 0.3, 0.003, 2.0);
    const mBeton = std({ color: "#77757a", roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const gDanger = bandeAnneau(5.0, 5.35, 0.006, 0.7);
    const gCaniveau = bandeAnneau(R_PLACE - 0.5, R_PLACE - 0.2, 0.006, 1.0);
    const gCables = geoCables();
    const gFlaques = geoFlaques();
    return {
      reflet,
      m: { mPlace, mPaves, mAsphalte, mGranit, mGranitClair, mFond, mPeinture, mEgout, mGrille, mTole, mDanger, mCaniveau, mCable, mFlaque, mSocleFlanc, mSocle, mSocleMarche, mSocleCorniche, mBronze, mBoitier, mBoitierJaune, mBoitierNoir, mBoitierCouvercle },
      g: { gPlace, gBordurePlace, gTrottoirIn, gBordureIn, gBordureOut, gTrottoirOut, gAsphalte, gFond, gDanger, gCaniveau, gCables, gFlaques },
      i: { iMarques, iEgouts, iGrilles, iPlaques, iPodo, iDebris },
      extra: { gCaniveauRoute, mBeton },
    };
  }, []);

  const { m, g, i } = res;
  // Mouillé : plus sombre, plus lisse, reflets de la ville (qui baissent quand elle s'éteint).
  useLayoutEffect(() => {
    const w = Math.max(0, Math.min(1, mouille));
    const villeAllumee = 1 - 0.75 * Math.max(0, Math.min(1, extinction));
    const ajuste = (mat: THREE.MeshStandardMaterial, secR: number, mouR: number, assombrit: number, reflet: number) => {
      mat.roughness = secR + (mouR - secR) * w;
      const k = 1 - assombrit * w;
      mat.color.setRGB(k, k, k * 1.02);
      mat.envMapIntensity = (0.35 + reflet * w) * villeAllumee;
    };
    ajuste(m.mPlace, 0.86, 0.32, 0.3, 1.1);
    ajuste(m.mPaves, 0.88, 0.38, 0.3, 0.9);
    ajuste(m.mAsphalte, 0.9, 0.3, 0.35, 1.1);
    ajuste(m.mPeinture, 0.6, 0.3, 0.15, 0.8);
    m.mGranit.roughness = 0.72 - 0.4 * w;
    m.mGranitClair.roughness = 0.7 - 0.4 * w;
    m.mCable.roughness = 0.5 - 0.3 * w;
    m.mFlaque.opacity = Math.min(0.66, w * 1.1);
    m.mFlaque.envMapIntensity = 1.6 * villeAllumee;
    m.mPlace.bumpScale = 2.2 * (1 - 0.4 * w);
  }, [m, mouille, extinction]);

  return (
    <group>
      {/* sol sombre sous les immeubles et au loin */}
      <mesh geometry={g.gFond} material={m.mFond} position={[0, -0.04, 0]} receiveShadow />
      {/* la place dallée */}
      <mesh geometry={g.gPlace} material={m.mPlace} receiveShadow />
      <mesh geometry={g.gCaniveau} material={m.mCaniveau} receiveShadow />
      <mesh geometry={g.gDanger} material={m.mDanger} receiveShadow />
      <mesh geometry={g.gBordurePlace} material={m.mGranitClair} receiveShadow castShadow />
      {/* trottoirs et bordures */}
      <mesh geometry={g.gTrottoirIn} material={m.mPaves} receiveShadow />
      <mesh geometry={g.gBordureIn} material={m.mGranit} receiveShadow />
      <mesh geometry={g.gBordureOut} material={m.mGranit} receiveShadow />
      <mesh geometry={g.gTrottoirOut} material={m.mPaves} receiveShadow />
      {/* chaussée et marquages */}
      <mesh geometry={g.gAsphalte} material={m.mAsphalte} receiveShadow />
      <primitive object={i.iMarques} />
      <primitive object={i.iEgouts} />
      <primitive object={i.iGrilles} />
      <primitive object={i.iPlaques} />
      <primitive object={i.iPodo} />
      <primitive object={i.iDebris} />
      <mesh geometry={res.extra.gCaniveauRoute} material={res.extra.mBeton} receiveShadow />
      {/* flaques */}
      {mouille > 0.01 && g.gFlaques ? <mesh geometry={g.gFlaques} material={m.mFlaque} position={[0, 0.003, 0]} renderOrder={1} /> : null}
      {/* câbles */}
      <mesh geometry={g.gCables} material={m.mCable} castShadow receiveShadow />
      <Boitiers m={m} />
      <Socle m={m} plaque={plaque} />
    </group>
  );
};

type Mats = {
  readonly mSocleFlanc: THREE.Material;
  readonly mSocle: THREE.Material;
  readonly mSocleMarche: THREE.Material;
  readonly mSocleCorniche: THREE.Material;
  readonly mBronze: THREE.Material;
  readonly mBoitier: THREE.Material;
  readonly mBoitierJaune: THREE.Material;
  readonly mBoitierNoir: THREE.Material;
  readonly mBoitierCouvercle: THREE.Material;
};

// Le socle du Géant : marche, bloc de pierres taillées, corniche (dessus à y = 0,35), plaque côté sud.
const Socle: React.FC<{ readonly m: Mats; readonly plaque: boolean }> = ({ m, plaque }) => {
  // plaque en haute définition (2048 px de large) : lisible depuis z ≈ 6-8
  const mPlaque = useMemo(() => marquer(new THREE.MeshStandardMaterial({ map: panneau("LUMIÈRE OBLIGATOIRE", "#14141a", "#ffd23a", 2048, 120), roughness: 0.45, metalness: 0.1 })), []);
  return (
    <group>
      <mesh geometry={boite(6.0, 0.1, 6.0, 0.035)} material={m.mSocleMarche} position={[0, 0.05, 0]} castShadow receiveShadow />
      <mesh geometry={boite(5.4, 0.22, 5.4, 0.03)} material={m.mSocle} position={[0, 0.2, 0]} castShadow receiveShadow />
      <mesh geometry={boite(5.5, 0.05, 5.5, 0.02)} material={m.mSocleCorniche} position={[0, 0.325, 0]} castShadow receiveShadow />
      {/* pierres taillées sur les 4 flancs du bloc */}
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} material={m.mSocleFlanc} position={[Math.sin((k * PI) / 2) * 2.701, 0.205, Math.cos((k * PI) / 2) * 2.701]} rotation={[0, (k * PI) / 2, 0]}>
          <planeGeometry args={[5.34, 0.19]} />
        </mesh>
      ))}
      {plaque ? (
        <group position={[0, 0.205, 2.7]}>
          <mesh geometry={boite(3.0, 0.2, 0.04, 0.01)} material={m.mBronze} position={[0, 0, 0.012]} />
          <mesh material={mPlaque} position={[0, 0, 0.0335]}>
            <planeGeometry args={[2.9, 0.17]} />
          </mesh>
          {[-1.47, 1.47].map((x) => (
            <mesh key={x} geometry={boite(0.025, 0.025, 0.02, 0.008)} material={m.mBronze} position={[x, 0, 0.04]} />
          ))}
        </group>
      ) : null}
    </group>
  );
};

// Boîtiers de raccordement jaunes (bandes noires, couvercle gris) où arrivent les câbles des générateurs.
const Boitiers: React.FC<{ readonly m: Mats }> = ({ m }) => (
  <>
    {BOITIERS.map(({ p, a }, k) => (
      <group key={k} position={[p[0], 0, p[1]]} rotation={[0, a + 0.3 * (hasard(k) - 0.5), 0]}>
        <mesh geometry={boite(0.75, 0.46, 0.5, 0.05)} material={m.mBoitier} position={[0, 0.23, 0]} castShadow receiveShadow />
        <mesh geometry={boite(0.77, 0.09, 0.52, 0.02)} material={m.mBoitierJaune} position={[0, 0.16, 0]} />
        <mesh geometry={boite(0.3, 0.2, 0.02, 0.01)} material={m.mBoitierJaune} position={[0, 0.33, 0.255]} />
        <mesh geometry={boite(0.8, 0.05, 0.55, 0.02)} material={m.mBoitierCouvercle} position={[0, 0.48, 0]} castShadow />
        <mesh geometry={boite(0.12, 0.1, 0.06, 0.02)} material={m.mBoitierNoir} position={[0.3, 0.3, 0.26]} />
        <mesh geometry={boite(0.12, 0.1, 0.06, 0.02)} material={m.mBoitierNoir} position={[-0.3, 0.3, 0.26]} />
      </group>
    ))}
  </>
);
