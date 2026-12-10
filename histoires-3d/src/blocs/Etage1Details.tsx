import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { toile } from "./dessins";
import { Bloc, matiere } from "./Perso";
import { Panneau } from "./Lieux";
import { policeAnton } from "../troupe/Kit";
import type { V3 } from "./poses";

// Détails du couloir de l'étage 1 (nouveau rendu, épisode 5+). Monté par Etage1 seulement si useRenduPhase() > 0.
// Rappel du lieu : couloir x ±2,2, z -14…4, plafond y 3,4-3,5, fenêtre au fond z -12, porte 101 (Noé) x -2,08 z -2,5,
// porte 102 x -2,08 z -6, portes 103/105 côté x +2,08 z -3,5 et -8, ascenseur (Cabine) vers z 3,6.
// Tout ici est « habillage » : papier peint qui se décolle, lambris, dalles de plafond, chambranles, judas,
// interrupteurs, radiateurs en fonte, extincteur, tableau d'affichage, boîtes aux lettres, plante fanée,
// chaussures et parapluie devant la 101, rideaux et vue sur la ville. La voie centrale x -1,2…1,2 reste libre.

const PI = Math.PI;
const ZA = -11.86; // mur du fond (face intérieure)
const ZB = 1.83; // palier de l'ascenseur (face côté couloir)
const LONG = ZB - ZA;
const MUR = 2.1; // face intérieure des murs latéraux
const POL = () => policeAnton;

// Les portes du couloir : côté (-1 gauche, +1 droite) et position z.
const PORTES: readonly { readonly s: -1 | 1; readonly z: number }[] = [
  { s: -1, z: -2.5 },
  { s: -1, z: -6.0 },
  { s: 1, z: -3.5 },
  { s: 1, z: -8.0 },
];

// Hasard déterministe.
const h = (k: number) => {
  const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

// ---------------------------------------------------------------- Matières à texture (en cache par texture)

const matsTex = new Map<string, THREE.Material>();
const matTex = (t: THREE.Texture, o: { rug?: number; transp?: boolean; dec?: number; metal?: number; basique?: boolean } = {}) => {
  const k = `${t.uuid}|${o.rug ?? 0.95}|${o.transp ?? false}|${o.dec ?? 0}|${o.metal ?? 0}|${o.basique ?? false}`;
  let m = matsTex.get(k);
  if (!m) {
    m = o.basique
      ? new THREE.MeshBasicMaterial({ map: t, transparent: o.transp ?? false, depthWrite: !(o.transp ?? false), toneMapped: false })
      : new THREE.MeshStandardMaterial({
          map: t,
          roughness: o.rug ?? 0.95,
          metalness: o.metal ?? 0,
          transparent: o.transp ?? false,
          depthWrite: !(o.transp ?? false),
          alphaTest: o.transp ? 0.02 : 0,
          polygonOffset: true,
          polygonOffsetFactor: o.dec ?? -1,
          polygonOffsetUnits: o.dec ?? -1,
        });
    matsTex.set(k, m);
  }
  return m;
};

// Plan posé à plat contre un mur latéral (s = -1 mur gauche, +1 mur droit), centré en (y, z).
const PlanMur: React.FC<{ readonly s: -1 | 1; readonly y: number; readonly z: number; readonly l: number; readonly hh: number; readonly mat: THREE.Material }> = ({ s, y, z, l, hh, mat }) => (
  <mesh position={[s * (MUR - 0.003), y, z]} rotation={[0, -s * (PI / 2), 0]} material={mat} receiveShadow>
    <planeGeometry args={[l, hh]} />
  </mesh>
);

// ---------------------------------------------------------------- Textures dessinées

// Motif commun du papier peint (rayures, médaillons, raccords, jaunissement).
const motifPapier = (g: CanvasRenderingContext2D, W: number, H: number, k: number) => {
    g.fillStyle = "#e4d1a0";
    g.fillRect(0, 0, W, H);
    // rayures verticales
    for (let x = 0; x < W; x += 34) {
      g.fillStyle = "rgba(170,130,70,0.10)";
      g.fillRect(x, 0, 14, H);
      g.fillStyle = "rgba(255,250,230,0.12)";
      g.fillRect(x + 16, 0, 3, H);
    }
    // motifs : petits médaillons (fleur stylisée) en quinconce
    for (let j = 0; j < Math.ceil(H / 68); j++) {
      for (let i = 0; i < Math.ceil(W / 34) + 1; i++) {
        const cx = i * 34 + (j % 2 ? 17 : 0) + 8;
        const cy = j * 68 + 30;
        g.fillStyle = "rgba(176,96,78,0.55)";
        g.beginPath();
        g.moveTo(cx, cy - 9);
        g.lineTo(cx + 6, cy);
        g.lineTo(cx, cy + 9);
        g.lineTo(cx - 6, cy);
        g.closePath();
        g.fill();
        g.fillStyle = "rgba(110,130,80,0.5)";
        g.beginPath();
        g.ellipse(cx - 7, cy + 11, 4, 2, -0.6, 0, PI * 2);
        g.ellipse(cx + 7, cy + 11, 4, 2, 0.6, 0, PI * 2);
        g.fill();
        g.fillStyle = "rgba(255,240,200,0.7)";
        g.fillRect(cx - 1, cy - 1, 2, 2);
      }
    }
    // raccords des lés (tous les 0,53 m), certains qui baillent
    for (let x = 40; x < W; x += 0.53 * k) {
      g.fillStyle = "rgba(90,66,36,0.35)";
      g.fillRect(x, 0, 2, H);
      if (h(x) > 0.6) {
        g.fillStyle = "rgba(60,40,20,0.4)";
        g.fillRect(x - 1, 0, 4, 40 + h(x + 1) * 80);
      }
    }
    // jaunissement en haut, crasse en bas
    let gr = g.createLinearGradient(0, 0, 0, 90);
    gr.addColorStop(0, "rgba(120,80,30,0.45)");
    gr.addColorStop(1, "rgba(120,80,30,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, 90);
    gr = g.createLinearGradient(0, H - 60, 0, H);
    gr.addColorStop(0, "rgba(70,50,30,0)");
    gr.addColorStop(1, "rgba(70,50,30,0.3)");
    g.fillStyle = gr;
    g.fillRect(0, H - 60, W, 60);
};

// Papier peint à motifs (y 1,0 → 3,4), vieilli : jaunissement, raccords, taches d'eau, lés qui se décollent.
const texPapier = (s: -1 | 1) =>
  toile(`e1papier|${s}`, 2560, 448, (g) => {
    const W = 2560;
    const H = 448;
    const k = W / LONG;
    const X = (z: number) => (s < 0 ? (ZB - z) * k : (z - ZA) * k);
    const Y = (y: number) => (3.4 - y) * k;
    motifPapier(g, W, H, k);
    // taches d'eau (auréoles) — côté droit : sous la fuite
    const aureole = (z: number, y: number, r: number) => {
      for (let n = 0; n < 4; n++) {
        g.strokeStyle = `rgba(120,80,30,${0.35 - n * 0.06})`;
        g.lineWidth = 4;
        g.fillStyle = `rgba(150,110,50,${0.12})`;
        g.beginPath();
        g.ellipse(X(z) + n * 3, Y(y) - n * 6, r * k * (1 - n * 0.2), r * k * 0.8 * (1 - n * 0.2), 0, 0, PI * 2);
        g.fill();
        g.stroke();
      }
    };
    if (s > 0) {
      aureole(-4.6, 3.3, 0.45);
      aureole(-10.6, 3.25, 0.3);
    } else {
      aureole(-9.8, 3.3, 0.35);
    }
    // traces de mains sales autour des interrupteurs
    for (const p of PORTES.filter((q) => q.s === s)) {
      const zs = p.z + 0.8;
      const rg = g.createRadialGradient(X(zs), Y(1.18), 2, X(zs), Y(1.18), 34);
      rg.addColorStop(0, "rgba(70,50,30,0.35)");
      rg.addColorStop(1, "rgba(70,50,30,0)");
      g.fillStyle = rg;
      g.fillRect(X(zs) - 40, Y(1.18) - 40, 80, 80);
    }
    // lés qui se décollent : le plâtre apparaît, bord déchiré
    const dechirure = (z: number, y0: number, y1: number, l: number) => {
      const x0 = X(z);
      const lx = l * k * (s < 0 ? -1 : 1);
      g.fillStyle = "#c9b9a2";
      g.beginPath();
      g.moveTo(x0, Y(y1));
      g.lineTo(x0 + lx, Y(y1));
      for (let t = 0; t <= 1.001; t += 0.1) {
        g.lineTo(x0 + lx * (0.6 + 0.4 * (1 - t)) + (h(t * 7 + z) - 0.5) * 16, Y(y1) + (Y(y0) - Y(y1)) * t);
      }
      g.lineTo(x0, Y(y0));
      g.closePath();
      g.fill();
      g.strokeStyle = "rgba(255,248,230,0.9)";
      g.lineWidth = 3;
      g.stroke();
      // fissures dans le plâtre
      g.strokeStyle = "rgba(110,90,70,0.6)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x0 + lx * 0.2, Y(y1) + 10);
      g.lineTo(x0 + lx * 0.35, Y((y0 + y1) / 2));
      g.lineTo(x0 + lx * 0.3, Y(y0) - 8);
      g.stroke();
    };
    if (s < 0) {
      dechirure(-8.35, 2.55, 3.4, 0.5);
      dechirure(-0.55, 1.0, 1.55, 0.42);
      dechirure(-10.7, 1.0, 1.4, 0.35);
    } else {
      dechirure(-10.0, 2.7, 3.4, 0.55);
      dechirure(0.6, 2.8, 3.4, 0.4);
      dechirure(-5.4, 1.0, 1.35, 0.3);
    }
    if (s < 0) {
      // un cadre qui a disparu (trace plus claire + clou)
      g.fillStyle = "rgba(255,246,215,0.55)";
      g.fillRect(X(-9.2) - 0.3 * k, Y(2.55), 0.6 * k, 0.5 * k);
      g.fillStyle = "#4a4040";
      g.beginPath();
      g.arc(X(-9.2), Y(2.62), 3, 0, PI * 2);
      g.fill();
      // les toises de Noé au crayon, à côté de la 101
      g.strokeStyle = "rgba(40,40,60,0.85)";
      g.fillStyle = "rgba(40,40,60,0.85)";
      g.lineWidth = 2.5;
      g.font = `20px ${POL()}`;
      const marques: [number, string][] = [
        [1.3, "NOÉ 4 ANS"],
        [1.55, "5 ANS"],
        [1.8, "6 ANS"],
        [2.25, "MAMIE (SUR UNE CHAISE)"],
      ];
      for (const [y, t] of marques) {
        g.beginPath();
        g.moveTo(X(-1.6), Y(y));
        g.lineTo(X(-1.4), Y(y));
        g.stroke();
        g.fillText(t, X(-1.38), Y(y) + 6);
      }
    }
  });

// Mur du fond : papier peint percé de la fenêtre (x ±1,07, y 1,58 → 2,82).
const texPapierFond = () =>
  toile("e1papierFond", 784, 448, (g) => {
    const W = 784;
    const H = 448;
    const k = W / (2 * MUR);
    motifPapier(g, W, H, k);
    const X = (x: number) => (x + MUR) * k;
    const Y = (y: number) => (3.4 - y) * k;
    // auréole dans le coin et trace sombre au-dessus du radiateur
    const rg = g.createRadialGradient(X(-1.9), Y(3.3), 4, X(-1.9), Y(3.3), 70);
    rg.addColorStop(0, "rgba(120,80,30,0.35)");
    rg.addColorStop(1, "rgba(120,80,30,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, Y(1.6), 0, Y(1.0));
    gr.addColorStop(0, "rgba(60,45,30,0)");
    gr.addColorStop(1, "rgba(60,45,30,0.25)");
    g.fillStyle = gr;
    g.fillRect(X(-0.8), Y(1.6), 1.6 * k, 0.6 * k);
    g.clearRect(X(-1.07), Y(2.82), 2.14 * k, 1.24 * k);
  });

// Lambris bas peint (y 0,3 → 1,0), rainuré, éraflé, avec des éclats de peinture.
const texLambris = (W = 2560) =>
  toile(`e1lambris|${W}`, W, 132, (g) => {
    const H = 132;
    g.fillStyle = "#6f8c79";
    g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 20) {
      g.fillStyle = "rgba(30,45,35,0.55)";
      g.fillRect(x, 0, 2, H);
      g.fillStyle = "rgba(220,240,220,0.18)";
      g.fillRect(x + 2, 0, 2, H);
      g.fillStyle = `rgba(255,255,255,${0.03 + h(x) * 0.05})`;
      g.fillRect(x + 4, 0, 16, H);
    }
    // éraflures horizontales (valises, aspirateur)
    for (let n = 0; n < 60; n++) {
      g.fillStyle = `rgba(40,40,30,${0.12 + h(n) * 0.2})`;
      g.fillRect(h(n + 3) * W, 60 + h(n + 5) * 60, 30 + h(n + 7) * 90, 2);
    }
    // éclats : le bois apparaît
    for (let n = 0; n < 40; n++) {
      g.fillStyle = "#b08452";
      g.beginPath();
      g.ellipse(h(n + 11) * W, h(n + 13) * H, 3 + h(n + 17) * 7, 2 + h(n + 19) * 4, h(n) * 3, 0, PI * 2);
      g.fill();
    }
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "rgba(0,0,0,0)");
    gr.addColorStop(1, "rgba(30,25,15,0.35)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });

// Faux plafond en dalles 60 × 60 : une dalle tachée sous la fuite, une autre jaunie, une dalle manquante.
const DALLE_MANQUANTE: [number, number] = [-1.8, -9.87];
const texPlafond = () =>
  toile("e1plafond", 512, 1664, (g) => {
    const W = 512;
    const H = 1664;
    const kx = W / (2 * MUR);
    const kz = H / LONG;
    const X = (x: number) => (x + MUR) * kx;
    const Z = (z: number) => (ZB - z) * kz;
    g.fillStyle = "#e9e2cf";
    g.fillRect(0, 0, W, H);
    for (let n = 0; n < 5000; n++) {
      g.fillStyle = `rgba(120,110,90,${0.15 + h(n) * 0.25})`;
      g.fillRect(h(n + 1) * W, h(n + 2) * H, 1.5, 1.5);
    }
    // jaunissement irrégulier
    for (let n = 0; n < 14; n++) {
      const rg = g.createRadialGradient(h(n + 30) * W, h(n + 31) * H, 4, h(n + 30) * W, h(n + 31) * H, 60);
      rg.addColorStop(0, "rgba(170,140,80,0.22)");
      rg.addColorStop(1, "rgba(170,140,80,0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, W, H);
    }
    // auréoles irrégulières (bord plus foncé, plusieurs « marées »)
    const tache = (x: number, z: number, r: number, a: number) => {
      for (let n = 0; n < 3; n++) {
        const rr = r * (1 - n * 0.28);
        g.beginPath();
        for (let t = 0; t <= 24; t++) {
          const ang = (t / 24) * PI * 2;
          const bosse = 1 + (h(t * 3.1 + n * 7 + x) - 0.5) * 0.45;
          const px = X(x) + Math.cos(ang) * rr * kx * bosse + n * 4;
          const pz = Z(z) + Math.sin(ang) * rr * kz * 0.85 * bosse + n * 5;
          if (t) {
            g.lineTo(px, pz);
          } else {
            g.moveTo(px, pz);
          }
        }
        g.closePath();
        g.fillStyle = `rgba(150,105,45,${a * 0.22})`;
        g.fill();
        g.strokeStyle = `rgba(105,68,28,${a * (0.55 - n * 0.12)})`;
        g.lineWidth = 2.5;
        g.stroke();
      }
    };
    tache(1.2, -4.2, 0.42, 1);
    tache(0.55, -10.8, 0.28, 0.6);
    tache(0.55, 0.6, 0.2, 0.45);
    // dalle manquante : le vide, la laine de verre, un tuyau
    const [mx, mz] = DALLE_MANQUANTE;
    g.fillStyle = "#15110e";
    g.fillRect(X(mx - 0.3), Z(mz + 0.3), 0.6 * kx, 0.6 * kz);
    g.fillStyle = "rgba(230,150,150,0.55)";
    for (let n = 0; n < 9; n++) {
      g.beginPath();
      g.ellipse(X(mx - 0.25 + h(n + 50) * 0.5), Z(mz + 0.25 - h(n + 51) * 0.5), 8 + h(n) * 8, 5 + h(n + 1) * 5, 0, 0, PI * 2);
      g.fill();
    }
    g.fillStyle = "#5a5a60";
    g.fillRect(X(mx - 0.3), Z(mz + 0.05), 0.6 * kx, 7);
    // ossature en T (métal)
    g.fillStyle = "#c9c4b6";
    for (let x = -MUR; x <= MUR + 0.01; x += 0.6) {
      g.fillRect(X(x) - 3, 0, 6, H);
    }
    for (let z = ZB; z >= ZA - 0.01; z -= 0.6) {
      g.fillRect(0, Z(z) - 3, W, 6);
    }
    g.fillStyle = "rgba(80,70,60,0.35)";
    for (let x = -MUR; x <= MUR + 0.01; x += 0.6) {
      g.fillRect(X(x) + 3, 0, 1.5, H);
    }
    for (let z = ZB; z >= ZA - 0.01; z -= 0.6) {
      g.fillRect(0, Z(z) + 3, W, 1.5);
    }
  });

// Moquette d'origine recouverte (nouveau rendu) : losanges bordeaux et ocre délavés, fibres, bords sombres le long des murs,
// chemin d'usure central bien visible (clair, sans motif), petites taches irrégulières (café, auréoles), miettes contre les murs.
const MQ_Z0 = -12.0;
const MQ_Z1 = 2.0;
const MQ_W = 4.4;
const texMoquette = () =>
  toile("e1moquette3", 512, Math.round((512 * (MQ_Z1 - MQ_Z0)) / MQ_W), (g) => {
    const W = 512;
    const k = W / MQ_W;
    const H = Math.round((MQ_Z1 - MQ_Z0) * k);
    const X = (x: number) => (x + MQ_W / 2) * k;
    const Z = (z: number) => (z - MQ_Z0) * k; // ligne 0 = fond du couloir
    // fond bordeaux passé
    g.fillStyle = "#6a3934";
    g.fillRect(0, 0, W, H);
    // champ de losanges (entre les deux bordures)
    const bord = 0.3 * k;
    const a = 0.5 * k;
    const b = 0.68 * k;
    g.save();
    g.beginPath();
    g.rect(bord, 0, W - 2 * bord, H);
    g.clip();
    for (let j = -1; j < H / (b / 2) + 2; j++) {
      for (let i = -1; i < W / a + 2; i++) {
        const cx = i * a + (j % 2 ? a / 2 : 0);
        const cy = (j * b) / 2;
        g.beginPath();
        g.moveTo(cx, cy - b / 2);
        g.lineTo(cx + a / 2, cy);
        g.lineTo(cx, cy + b / 2);
        g.lineTo(cx - a / 2, cy);
        g.closePath();
        g.fillStyle = (i + j) % 2 ? "#6f3d37" : "#623631";
        g.fill();
        g.strokeStyle = "rgba(164,128,76,0.38)";
        g.lineWidth = 2;
        g.stroke();
        // petit losange ocre au centre
        g.beginPath();
        g.moveTo(cx, cy - b / 7);
        g.lineTo(cx + a / 7, cy);
        g.lineTo(cx, cy + b / 7);
        g.lineTo(cx - a / 7, cy);
        g.closePath();
        g.fillStyle = "rgba(160,124,74,0.38)";
        g.fill();
      }
    }
    g.restore();
    // bordures : bande ocre à chevrons, puis liseré sombre contre le mur
    [0, W - bord].forEach((x0) => {
      g.fillStyle = "#57302c";
      g.fillRect(x0, 0, bord, H);
      g.fillStyle = "rgba(150,116,66,0.75)";
      g.fillRect(x0 + bord * 0.35, 0, bord * 0.45, H);
      g.strokeStyle = "rgba(92,50,40,0.8)";
      g.lineWidth = 2;
      g.beginPath();
      for (let y = 0; y < H; y += 12) {
        g.moveTo(x0 + bord * 0.4, y);
        g.lineTo(x0 + bord * 0.575, y + 6);
        g.lineTo(x0 + bord * 0.75, y);
      }
      g.stroke();
    });
    // décoloration générale (soleil, lavages)
    g.fillStyle = "rgba(150,120,96,0.2)";
    g.fillRect(0, 0, W, H);
    // marbrures douces
    for (let n = 0; n < 70; n++) {
      const r = (0.2 + h(n + 300) * 0.5) * k;
      const gr = g.createRadialGradient(h(n + 301) * W, h(n + 302) * H, 0, h(n + 301) * W, h(n + 302) * H, r);
      const c = n % 2 ? "150,120,95" : "40,22,18";
      gr.addColorStop(0, `rgba(${c},0.12)`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }
    // chemin d'usure : clair, le motif a presque disparu
    g.lineCap = "round";
    g.lineJoin = "round";
    const trace = (pts: [number, number][], l: number, c: string, flou: number) => {
      g.filter = `blur(${flou}px)`;
      g.strokeStyle = c;
      g.lineWidth = l * k;
      g.beginPath();
      pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
      g.stroke();
      g.filter = "none";
    };
    const central: [number, number][] = [
      [0.1, 2.2],
      [0.05, -1.5],
      [-0.12, -6],
      [0.05, -11.6],
    ];
    const vers101: [number, number][] = [
      [0.05, 0.4],
      [-0.6, -1.5],
      [-1.55, -2.5],
    ];
    const vers103: [number, number][] = [
      [0.05, -2.2],
      [0.9, -3.2],
      [1.6, -3.5],
    ];
    trace(central, 1.05, "rgba(150,122,96,0.75)", 10);
    trace(vers101, 0.7, "rgba(150,122,96,0.7)", 9);
    trace(vers103, 0.5, "rgba(150,122,96,0.5)", 8);
    trace(central, 0.6, "rgba(176,150,120,0.7)", 8);
    trace(vers101, 0.38, "rgba(176,150,120,0.6)", 7);
    // bords sombres le long des murs (poussière)
    [
      [0, 1],
      [W, -1],
    ].forEach(([x0, s]) => {
      const gr = g.createLinearGradient(x0, 0, x0 + s * 0.4 * k, 0);
      gr.addColorStop(0, "rgba(28,16,10,0.55)");
      gr.addColorStop(1, "rgba(28,16,10,0)");
      g.fillStyle = gr;
      g.fillRect(Math.min(x0, x0 + s * 0.4 * k), 0, 0.4 * k, H);
    });
    const grF = g.createLinearGradient(0, 0, 0, 0.4 * k);
    grF.addColorStop(0, "rgba(28,16,10,0.5)");
    grF.addColorStop(1, "rgba(28,16,10,0)");
    g.fillStyle = grF;
    g.fillRect(0, 0, W, 0.4 * k);
    // taches irrégulières, petites, peu saturées
    const tache = (x: number, z: number, r: number, n: number, cafe: boolean) => {
      g.filter = "blur(1.5px)";
      g.fillStyle = cafe ? "rgba(62,40,24,0.32)" : "rgba(190,170,140,0.16)";
      g.beginPath();
      for (let t = 0; t <= 20; t++) {
        const ang = (t / 20) * Math.PI * 2;
        const rr = r * k * (0.72 + h(n * 31 + (t % 20)) * 0.5);
        const px = X(x) + Math.cos(ang) * rr;
        const py = Z(z) + Math.sin(ang) * rr * 0.85;
        if (t) {
          g.lineTo(px, py);
        } else {
          g.moveTo(px, py);
        }
      }
      g.closePath();
      g.fill();
      g.filter = "none";
      g.strokeStyle = cafe ? "rgba(48,28,16,0.38)" : "rgba(205,185,150,0.3)";
      g.lineWidth = 1.6;
      g.stroke();
      if (cafe) {
        // éclaboussures
        for (let e = 0; e < 3; e++) {
          g.fillStyle = "rgba(62,40,24,0.3)";
          g.beginPath();
          g.arc(X(x) + (h(n + e * 7) - 0.5) * r * k * 3.2, Z(z) + (h(n + e * 9) - 0.5) * r * k * 3.2, 1.5 + h(n + e) * 2.5, 0, Math.PI * 2);
          g.fill();
        }
      }
    };
    tache(-0.9, -0.6, 0.13, 1, true);
    tache(0.75, -1.9, 0.09, 2, true);
    tache(-0.35, -4.9, 0.16, 3, true);
    tache(1.35, -4.45, 0.42, 4, false); // sous la fuite (le seau a débordé)
    tache(1.2, -4.05, 0.3, 5, false);
    tache(-1.5, -7.6, 0.12, 6, true);
    tache(0.6, -8.7, 0.1, 7, true);
    tache(-0.2, -10.4, 0.18, 8, false);
    tache(1.55, -0.2, 0.1, 9, true);
    // une auréole de tasse, nette
    g.strokeStyle = "rgba(60,36,20,0.35)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X(-1.25), Z(-5.3), 0.045 * k, 0.3, Math.PI * 1.8);
    g.stroke();
    // miettes et confettis contre les murs (hors voie centrale)
    for (let n = 0; n < 160; n++) {
      const cote = n % 2 ? 1 : -1;
      const x = cote * (1.45 + h(n + 500) * 0.7);
      const z = MQ_Z0 + 0.2 + h(n + 501) * (MQ_Z1 - MQ_Z0 - 0.4);
      g.fillStyle = ["rgba(200,160,100,0.7)", "rgba(240,228,200,0.6)", "rgba(80,52,30,0.6)", "rgba(220,90,90,0.45)"][n % 4];
      g.fillRect(X(x), Z(z), 2 + h(n + 502) * 2.5, 2 + h(n + 503) * 2);
    }
    // fibres : bruit fin
    const img = g.getImageData(0, 0, W, H);
    const d = img.data;
    let s = 1234567;
    for (let p = 0; p < d.length; p += 4) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const v = ((s >> 8) % 23) - 11;
      d[p] = Math.max(0, Math.min(255, d[p] + v));
      d[p + 1] = Math.max(0, Math.min(255, d[p + 1] + v * 0.85));
      d[p + 2] = Math.max(0, Math.min(255, d[p + 2] + v * 0.7));
    }
    g.putImageData(img, 0, 0);
  });

// Rayures et traces de chaussures sur la plinthe en bois (plan transparent, découpé aux portes).
const texPlinthe = (s: -1 | 1) =>
  toile(`e1plinthe|${s}`, 2048, 48, (g) => {
    const W = 2048;
    const H = 48;
    const k = W / LONG;
    const X = (z: number) => (s < 0 ? (ZB - z) * k : (z - ZA) * k);
    g.clearRect(0, 0, W, H);
    // veinage du bois
    for (let n = 0; n < 9; n++) {
      g.strokeStyle = `rgba(40,24,12,${0.18 + h(n + 600) * 0.15})`;
      g.lineWidth = 1;
      g.beginPath();
      const y0 = 6 + n * 4.5;
      g.moveTo(0, y0);
      for (let x = 0; x <= W; x += 32) {
        g.lineTo(x, y0 + Math.sin(x / 90 + n) * 1.4);
      }
      g.stroke();
    }
    // arête claire du haut
    g.fillStyle = "rgba(210,170,120,0.45)";
    g.fillRect(0, 0, W, 3);
    // éraflures claires (aspirateur, valises)
    for (let n = 0; n < 120; n++) {
      const x = h(n + 700) * W;
      const y = 8 + h(n + 701) * (H - 14);
      g.strokeStyle = `rgba(220,186,140,${0.35 + h(n + 702) * 0.35})`;
      g.lineWidth = 1 + h(n + 703) * 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 8 + h(n + 704) * 30, y + (h(n + 705) - 0.5) * 6);
      g.stroke();
    }
    // traces noires de semelles
    for (let n = 0; n < 40; n++) {
      g.fillStyle = "rgba(20,12,8,0.35)";
      g.beginPath();
      g.ellipse(h(n + 800) * W, H - 10 - h(n + 801) * 14, 6 + h(n + 802) * 10, 2 + h(n + 803) * 2, (h(n + 804) - 0.5) * 0.4, 0, Math.PI * 2);
      g.fill();
    }
    // portes : rien
    PORTES.filter((p) => p.s === s).forEach((p) => {
      const a = X(p.z - 0.66);
      const b = X(p.z + 0.66);
      g.clearRect(Math.min(a, b), 0, Math.abs(b - a), H);
    });
  });

// Parapluie bleu marine à pois blancs.
const texPois = () =>
  toile(
    "e1pois",
    128,
    128,
    (g) => {
      g.fillStyle = "#1e2c5a";
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = "#f4f0e8";
      [
        [24, 24],
        [88, 24],
        [56, 72],
        [120, 72],
        [-8, 72],
        [24, 120],
        [88, 120],
      ].forEach(([x, y]) => {
        g.beginPath();
        g.arc(x, y, 9, 0, Math.PI * 2);
        g.fill();
      });
    },
    [3, 2],
  );

// Liège du tableau d'affichage.
const texLiege = () =>
  toile("e1liege", 256, 176, (g) => {
    g.fillStyle = "#b98a56";
    g.fillRect(0, 0, 256, 176);
    for (let n = 0; n < 2600; n++) {
      g.fillStyle = h(n) > 0.5 ? "rgba(120,80,40,0.45)" : "rgba(230,190,140,0.4)";
      g.fillRect(h(n + 1) * 256, h(n + 2) * 176, 1.5 + h(n + 3) * 2, 1.5);
    }
    // vieux trous de punaises et un coin de papier arraché
    for (let n = 0; n < 30; n++) {
      g.fillStyle = "rgba(50,30,15,0.7)";
      g.fillRect(h(n + 90) * 256, h(n + 91) * 176, 2, 2);
    }
    g.fillStyle = "#efe8d6";
    g.beginPath();
    g.moveTo(220, 150);
    g.lineTo(240, 146);
    g.lineTo(236, 166);
    g.closePath();
    g.fill();
  });

// Petite affiche en papier (texte manuscrit en capitales, punaisée).
type Affiche = { readonly cle: string; readonly texte: string; readonly fond: string; readonly encre: string; readonly l: number; readonly hh: number; readonly u: number; readonly v: number; readonly a: number; readonly pin: string; readonly extra?: "chat" | "languettes" | "signature" };
const texAffiche = (af: Affiche) =>
  toile(`e1aff|${af.cle}|${POL()}`, 256, Math.round((256 * af.hh) / af.l), (g) => {
    const W = 256;
    const H = Math.round((256 * af.hh) / af.l);
    g.fillStyle = af.fond;
    g.fillRect(0, 0, W, H);
    // grain du papier, pli
    for (let n = 0; n < 400; n++) {
      g.fillStyle = "rgba(0,0,0,0.04)";
      g.fillRect(h(n + af.l) * W, h(n + af.hh) * H, 2, 2);
    }
    g.fillStyle = "rgba(0,0,0,0.06)";
    g.fillRect(0, H * 0.5, W, 2);
    let haut = H;
    if (af.extra === "chat") {
      // portrait du chat : tête ronde, oreilles, moustaches
      const cx = W / 2;
      const cy = H * 0.62;
      g.fillStyle = "#f0a040";
      g.beginPath();
      g.arc(cx, cy, 46, 0, PI * 2);
      g.moveTo(cx - 40, cy - 22);
      g.lineTo(cx - 34, cy - 64);
      g.lineTo(cx - 10, cy - 42);
      g.moveTo(cx + 40, cy - 22);
      g.lineTo(cx + 34, cy - 64);
      g.lineTo(cx + 10, cy - 42);
      g.fill();
      g.fillStyle = "#1a1420";
      g.beginPath();
      g.arc(cx - 16, cy - 6, 6, 0, PI * 2);
      g.arc(cx + 16, cy - 6, 6, 0, PI * 2);
      g.fill();
      g.strokeStyle = "#1a1420";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx - 8, cy + 16);
      g.quadraticCurveTo(cx, cy + 24, cx + 8, cy + 16);
      for (const sy of [-1, 1]) {
        g.moveTo(cx + sy * 20, cy + 12);
        g.lineTo(cx + sy * 62, cy + 6);
        g.moveTo(cx + sy * 20, cy + 18);
        g.lineTo(cx + sy * 60, cy + 24);
      }
      g.stroke();
      haut = H * 0.34;
    }
    if (af.extra === "languettes") {
      // languettes à arracher en bas, deux déjà prises
      const n = 7;
      const hl = H * 0.3;
      for (let i = 0; i < n; i++) {
        const x = (i * W) / n;
        if (i === 2 || i === 5) {
          g.clearRect(x, H - hl, W / n, hl);
          continue;
        }
        g.strokeStyle = "rgba(0,0,0,0.35)";
        g.lineWidth = 2;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(x, H - hl);
        g.lineTo(x, H);
        g.stroke();
        g.setLineDash([]);
        g.save();
        g.translate(x + W / n / 2 + 5, H - 6);
        g.rotate(-PI / 2);
        g.fillStyle = af.encre;
        g.font = `17px ${POL()}`;
        g.fillText("06 PIANO", 0, 0);
        g.restore();
      }
      g.fillStyle = "rgba(0,0,0,0.3)";
      g.fillRect(0, H - hl, W, 2);
      haut = H * 0.68;
    }
    g.fillStyle = af.encre;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lignes = af.texte.split("\n");
    let t = Math.floor((haut * 0.74) / lignes.length);
    g.font = `${t}px ${POL()}`;
    while (lignes.some((x) => g.measureText(x).width > W - 34) && t > 12) {
      t -= 2;
      g.font = `${t}px ${POL()}`;
    }
    lignes.forEach((x, i) => g.fillText(x, W / 2, haut / 2 + (i - (lignes.length - 1) / 2) * t * 1.08));
    if (af.extra === "signature") {
      g.font = `italic 22px Georgia, serif`;
      g.textAlign = "right";
      g.fillText("— la direction", W - 14, H - 16);
    }
  });

const AFFICHES: Affiche[] = [
  { cle: "saut", texte: "ASCENSEUR :\nNE PAS\nSAUTER", fond: "#f7f4ea", encre: "#b3202f", l: 0.36, hh: 0.3, u: -0.38, v: 0.17, a: 0.05, pin: "#e62e2e" },
  { cle: "chat", texte: "CHAT TROUVÉ :\nSOLEIL ?", fond: "#ffe066", encre: "#1a1420", l: 0.32, hh: 0.4, u: 0.03, v: 0.12, a: -0.04, pin: "#2d6fd1", extra: "chat" },
  { cle: "loyer", texte: "LOYER +12 %\nMERCI DE\nVOTRE ARGENT", fond: "#ffc4d6", encre: "#1a1420", l: 0.33, hh: 0.27, u: 0.41, v: 0.18, a: 0.07, pin: "#ffd23f", extra: "signature" },
  { cle: "piano", texte: "COURS DE\nPIANO\n(SANS PIANO)", fond: "#e8f4ff", encre: "#1a3a7a", l: 0.3, hh: 0.36, u: -0.36, v: -0.2, a: -0.06, pin: "#2fbf86", extra: "languettes" },
  { cle: "chaussette", texte: "VENDS\n1 CHAUSSETTE\n(LA GAUCHE)", fond: "#d8f5c8", encre: "#1a1420", l: 0.3, hh: 0.22, u: 0.06, v: -0.23, a: 0.05, pin: "#c86aff" },
  { cle: "fete", texte: "FÊTE DE\nL'IMMEUBLE\nAPPORTEZ\nVOTRE CHAISE", fond: "#ffffff", encre: "#2d6fd1", l: 0.27, hh: 0.3, u: 0.42, v: -0.17, a: -0.08, pin: "#e62e2e" },
];

// Façade des boîtes aux lettres (2 × 3), étiquettes, fentes et autocollant.
const texBoites = () =>
  toile(`e1boites|${POL()}`, 480, 300, (g) => {
    g.fillStyle = "#8a96a6";
    g.fillRect(0, 0, 480, 300);
    const noms = ["101 NOÉ & MAMIE", "102", "103 M. ROGER", "104 ???", "105 COLOC", "GARDIEN (PARTI)"];
    for (let i = 0; i < 6; i++) {
      const x = (i % 3) * 160 + 8;
      const y = Math.floor(i / 3) * 150 + 8;
      g.fillStyle = "#a8b2c0";
      g.fillRect(x, y, 144, 134);
      g.strokeStyle = "#5a6474";
      g.lineWidth = 4;
      g.strokeRect(x, y, 144, 134);
      g.fillStyle = "#1a1c22";
      g.fillRect(x + 20, y + 22, 104, 12);
      g.fillStyle = "#f4f0e8";
      g.fillRect(x + 22, y + 52, 100, 30);
      g.fillStyle = "#1a1420";
      g.font = `18px ${POL()}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(noms[i], x + 72, y + 68);
      g.fillStyle = "#3a3f48";
      g.beginPath();
      g.arc(x + 120, y + 108, 7, 0, PI * 2);
      g.fill();
      // rayures et bosses
      g.strokeStyle = "rgba(255,255,255,0.35)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x + 10 + h(i) * 60, y + 95);
      g.lineTo(x + 50 + h(i + 1) * 60, y + 100 + h(i) * 20);
      g.stroke();
    }
    // autocollant « STOP PUB (SAUF BILLETS) »
    g.save();
    g.translate(240, 238);
    g.rotate(-0.12);
    g.fillStyle = "#e62e2e";
    g.fillRect(-58, -16, 116, 32);
    g.fillStyle = "#ffffff";
    g.font = `15px ${POL()}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("STOP PUB (SAUF BILLETS)", 0, 1);
    g.restore();
  });

// Le portrait du propriétaire, avec une moustache ajoutée au feutre par un locataire.
const texPortrait = () =>
  toile(`e1portrait|${POL()}`, 256, 320, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 320);
    gr.addColorStop(0, "#2f5a46");
    gr.addColorStop(1, "#173326");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 320);
    // costume
    g.fillStyle = "#2a2440";
    g.fillRect(48, 196, 160, 124);
    g.fillStyle = "#f4f0e8";
    g.beginPath();
    g.moveTo(108, 196);
    g.lineTo(148, 196);
    g.lineTo(128, 260);
    g.closePath();
    g.fill();
    g.fillStyle = "#b3202f";
    g.fillRect(122, 200, 12, 58);
    // tête carrée
    g.fillStyle = "#f1c6a8";
    g.fillRect(70, 62, 116, 128);
    g.fillStyle = "#3a2a20";
    g.fillRect(66, 52, 124, 24);
    // sourcils froncés, yeux
    g.strokeStyle = "#1a1420";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(88, 98);
    g.lineTo(116, 108);
    g.moveTo(168, 98);
    g.lineTo(140, 108);
    g.stroke();
    g.fillStyle = "#1a1420";
    g.beginPath();
    g.arc(104, 122, 7, 0, PI * 2);
    g.arc(152, 122, 7, 0, PI * 2);
    g.fill();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(108, 168);
    g.lineTo(148, 168);
    g.stroke();
    // la moustache au feutre
    g.strokeStyle = "#1b3fb0";
    g.lineWidth = 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(128, 152);
    g.bezierCurveTo(112, 142, 96, 150, 90, 160);
    g.bezierCurveTo(88, 150, 94, 140, 100, 138);
    g.moveTo(128, 152);
    g.bezierCurveTo(144, 142, 160, 150, 166, 160);
    g.bezierCurveTo(168, 150, 162, 140, 156, 138);
    g.stroke();
    // cartouche
    g.fillStyle = "#e8c25a";
    g.fillRect(40, 280, 176, 32);
    g.fillStyle = "#1a1420";
    g.font = `20px ${POL()}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("NOTRE BIENFAITEUR", 128, 297);
  });

// Pancarte en cœur sur la 101.
const texCoeur = () =>
  toile(`e1coeur|${POL()}`, 256, 224, (g) => {
    g.clearRect(0, 0, 256, 224);
    const coeur = () => {
      g.beginPath();
      g.moveTo(128, 212);
      g.bezierCurveTo(30, 150, 0, 90, 20, 50);
      g.bezierCurveTo(44, 4, 110, 10, 128, 60);
      g.bezierCurveTo(146, 10, 212, 4, 236, 50);
      g.bezierCurveTo(256, 90, 226, 150, 128, 212);
      g.closePath();
    };
    coeur();
    g.fillStyle = "#e2453c";
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = "#a02028";
    g.stroke();
    g.fillStyle = "#fff6e8";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `40px ${POL()}`;
    g.fillText("ICI, ON EST", 128, 92);
    g.fillText("RICHES", 128, 132);
    g.font = `28px ${POL()}`;
    g.fillText("DE CŒUR", 128, 166);
  });

// La ville vue de la fenêtre : les immeubles d'en face, boutiques au rez-de-chaussée (deux calques : façades / fenêtres).
const BOUTIQUES = ["BOULANGERIE", "LAVERIE", "FLEURS", "CAFÉ", "CORDONNIER", "PRESSING", "ÉPICERIE", "COIFFEUR"];
const texVille = (fenetres: boolean) =>
  toile(`e1ville|${fenetres}|${POL()}`, 1024, 384, (g) => {
    g.clearRect(0, 0, 1024, 384);
    const m = 384 / 8.25; // px par mètre
    let x = 0;
    let n = 0;
    while (x < 1024) {
      const l = 70 + h(n) * 70;
      const ht = (4.2 + h(n + 1) * 3.8) * m;
      const y = 384 - ht;
      const rdc = 1.4 * m;
      if (!fenetres) {
        g.fillStyle = ["#d9b99a", "#c79f86", "#e2cba6", "#b8968a", "#cdb39a", "#a9b0a0"][n % 6];
        g.fillRect(x, y, l, ht);
        g.fillStyle = "rgba(0,0,0,0.12)";
        g.fillRect(x + l - 4, y, 4, ht);
        g.fillStyle = "#7a5a48";
        g.fillRect(x - 2, y, l + 4, 6); // corniche
        if (h(n + 2) > 0.55) {
          g.fillStyle = "#8a4a3a";
          g.fillRect(x + l * 0.2, y - 16, 12, 16); // cheminée
        }
        // fenêtres à volets (éteintes)
        for (let fy = y + 18; fy < 384 - rdc - 30; fy += 40) {
          for (let fx = x + 12; fx < x + l - 22; fx += 26) {
            g.fillStyle = "#3a3a48";
            g.fillRect(fx, fy, 12, 22);
            g.fillStyle = ["#4f7f6a", "#5a7aa0", "#9a5a4a"][n % 3];
            g.fillRect(fx - 5, fy, 4, 22);
            g.fillRect(fx + 13, fy, 4, 22);
          }
        }
        // boutique : vitrine, store rayé, enseigne
        g.fillStyle = "#2a2a34";
        g.fillRect(x + 6, 384 - rdc + 18, l - 12, rdc - 18);
        const c = ["#e62e2e", "#2d6fd1", "#2fbf86", "#ff9a3a"][n % 4];
        for (let k = 0; k < l - 8; k += 10) {
          g.fillStyle = (k / 10) % 2 ? "#f4f0e8" : c;
          g.fillRect(x + 4 + k, 384 - rdc + 6, 10, 12);
        }
        g.fillStyle = "#1a1420";
        g.fillRect(x + 6, 384 - rdc - 14, l - 12, 18);
        g.fillStyle = "#ffd23f";
        g.font = `13px ${POL()}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(BOUTIQUES[n % BOUTIQUES.length], x + l / 2, 384 - rdc - 5);
      } else {
        for (let fy = y + 18; fy < 384 - rdc - 30; fy += 40) {
          for (let fx = x + 12; fx < x + l - 22; fx += 26) {
            if (h(fx * 0.37 + fy * 0.11) > 0.5) {
              g.fillStyle = h(fx + fy) > 0.25 ? "#ffcf78" : "#a8d8ff";
              g.fillRect(fx + 1, fy + 1, 10, 20);
            }
          }
        }
        g.fillStyle = "#ffe0a0";
        g.fillRect(x + 10, 384 - rdc + 22, l - 20, rdc - 26);
      }
      x += l + 3;
      n++;
    }
  });

// Faux reflet poussiéreux de la vitre.
const texVitre = () =>
  toile("e1vitre", 256, 160, (g) => {
    g.clearRect(0, 0, 256, 160);
    const gr = g.createLinearGradient(0, 0, 256, 160);
    gr.addColorStop(0, "rgba(255,255,255,0.0)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.16)");
    gr.addColorStop(0.42, "rgba(255,255,255,0.03)");
    gr.addColorStop(0.6, "rgba(255,255,255,0.12)");
    gr.addColorStop(1, "rgba(255,255,255,0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 160);
    // poussière dans les coins
    for (const [cx, cy] of [
      [0, 160],
      [256, 160],
    ]) {
      const rg = g.createRadialGradient(cx, cy, 4, cx, cy, 70);
      rg.addColorStop(0, "rgba(200,180,140,0.45)");
      rg.addColorStop(1, "rgba(200,180,140,0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 160);
    }
  });

// ---------------------------------------------------------------- Objets

// Radiateur en fonte : éléments verticaux le long de x local, posé au sol, face +z local.
const Radiateur: React.FC<{ readonly p: V3; readonly r?: number; readonly n?: number; readonly c?: string }> = ({ p, r = 0, n = 9, c = "#d8d0bf" }) => {
  const l = n * 0.1;
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      {Array.from({ length: n }).map((_, k) => (
        <Bloc key={k} t={[0.075, 0.58, 0.15]} c={c} p={[-l / 2 + 0.05 + k * 0.1, 0.43, 0]} arrondi={0.03} rugosite={0.55} ombre={false} />
      ))}
      <Bloc t={[l + 0.02, 0.05, 0.08]} c={c} p={[0, 0.69, 0]} arrondi={0.02} rugosite={0.55} ombre={false} />
      <Bloc t={[l + 0.02, 0.05, 0.08]} c={c} p={[0, 0.17, 0]} arrondi={0.02} rugosite={0.55} ombre={false} />
      {[-1, 1].map((sx) => (
        <Bloc key={sx} t={[0.06, 0.14, 0.12]} c="#8a8478" p={[sx * (l / 2 - 0.08), 0.07, 0]} arrondi={0.02} ombre={false} />
      ))}
      {/* robinet et tuyau */}
      <Bloc t={[0.12, 0.04, 0.04]} c="#b8955a" p={[l / 2 + 0.06, 0.62, 0]} arrondi={0.015} rugosite={0.35} ombre={false} />
      <Bloc t={[0.08, 0.08, 0.08]} c="#9a2a28" p={[l / 2 + 0.12, 0.69, 0]} arrondi={0.03} ombre={false} />
      <Bloc t={[0.04, 0.6, 0.04]} c="#b8955a" p={[l / 2 + 0.12, 0.31, -0.03]} arrondi={0.015} rugosite={0.35} ombre={false} />
      {/* traces de rouille */}
      <Bloc t={[0.08, 0.1, 0.152]} c="#9a5a32" p={[-l / 2 + 0.25, 0.22, 0]} arrondi={0.02} ombre={false} />
    </group>
  );
};

// Chaussure (baskets ou chaussons), bout vers +x local.
const Chaussure: React.FC<{ readonly p: V3; readonly r: number; readonly c: string; readonly semelle: string; readonly pompon?: string; readonly couchee?: boolean }> = ({ p, r, c, semelle, pompon, couchee }) => (
  <group position={p as [number, number, number]} rotation={couchee ? [1.45, r, 0] : [0, r, 0]}>
    <Bloc t={[0.42, 0.05, 0.17]} c={semelle} p={[0, 0.025, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.38, pompon ? 0.09 : 0.1, 0.16]} c={c} p={[-0.01, pompon ? 0.09 : 0.1, 0]} arrondi={0.045} ombre={false} />
    {pompon ? (
      <mesh position={[0.15, 0.15, 0]} material={matiere(pompon, 1)}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
    ) : (
      <>
        <Bloc t={[0.14, 0.06, 0.14]} c={c} p={[-0.12, 0.17, 0]} arrondi={0.025} ombre={false} />
        <Bloc t={[0.12, 0.01, 0.09]} c="#ffffff" p={[0.02, 0.162, 0]} arrondi={0.004} ombre={false} />
      </>
    )}
  </group>
);

export const Etage1Details: React.FC<{ readonly nuit: number; readonly sombre: number }> = ({ nuit, sombre }) => {
  const frame = useCurrentFrame();
  const lampe = 1 - sombre * 0.75;
  const led = frame % 45 < 4;
  const papierG = matTex(texPapier(-1));
  const papierD = matTex(texPapier(1));
  const lambris = matTex(texLambris(), { rug: 0.7 });
  const plafond = matTex(texPlafond());
  const moquette = matTex(texMoquette(), { rug: 1, dec: -1 });
  const ville = new THREE.Color("#d8ccc0").lerp(new THREE.Color("#3a3850"), nuit);
  // segments de la cimaise (on contourne les chambranles)
  const cimaise = (s: -1 | 1) => {
    const trous = PORTES.filter((p) => p.s === s)
      .map((p) => [p.z - 0.66, p.z + 0.66] as const)
      .sort((a, b) => b[1] - a[1]);
    const segs: [number, number][] = [];
    let haut = ZB;
    for (const [bas, ht] of trous) {
      segs.push([ht, haut]);
      haut = bas;
    }
    segs.push([ZA, haut]);
    return segs;
  };
  return (
    <>
      {/* ───── murs : papier peint, lambris, cimaise ───── */}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <PlanMur s={s} y={2.2} z={(ZA + ZB) / 2} l={LONG} hh={2.4} mat={s < 0 ? papierG : papierD} />
          <PlanMur s={s} y={0.65} z={(ZA + ZB) / 2} l={LONG} hh={0.7} mat={lambris} />
          {cimaise(s).map(([a, b]) => (
            <Bloc key={a} t={[0.05, 0.06, b - a]} c="#5e4029" p={[s * (MUR - 0.02), 1.0, (a + b) / 2]} arrondi={0.02} rugosite={0.6} ombre={false} />
          ))}
          {/* corniche en haut des murs */}
          <Bloc t={[0.08, 0.08, LONG]} c="#efe6cf" p={[s * (MUR - 0.035), 3.36, (ZA + ZB) / 2]} arrondi={0.03} ombre={false} />
        </group>
      ))}
      {/* goulotte électrique qui court le long du mur gauche et descend vers l'interrupteur de la 101 */}
      <Bloc t={[0.045, 0.045, LONG]} c="#f2eee4" p={[-MUR + 0.03, 3.22, (ZA + ZB) / 2]} arrondi={0.012} ombre={false} />
      <Bloc t={[0.045, 1.93, 0.045]} c="#f2eee4" p={[-MUR + 0.03, 2.255, -1.7]} arrondi={0.012} ombre={false} />
      {/* lés qui se décollent (rabats en relief, accrochés en haut de chaque déchirure) */}
      {(
        [
          [-1, -8.1, 3.38, 0.3, 0.42],
          [1, -9.7, 3.38, 0.32, 0.5],
          [1, 0.82, 3.38, 0.24, 0.36],
          [-1, -0.32, 1.55, 0.26, 0.3],
        ] as const
      ).map(([s, z, y, l, lg], k) => (
        <group key={k} position={[s * (MUR - 0.006), y, z]} rotation={[0, 0, -s * (0.32 + k * 0.07)]}>
          <Bloc t={[0.01, lg, l]} c="#f1e6c8" p={[0, -lg / 2, 0]} arrondi={0.004} ombre={false} />
          <Bloc t={[0.011, lg * 0.6, l * 0.98]} c="#cbbfa8" p={[s * 0.002, -lg * 0.62, 0]} arrondi={0.004} ombre={false} />
        </group>
      ))}
      {/* ───── plafond en dalles ───── */}
      <mesh position={[0, 3.397, (ZA + ZB) / 2]} rotation={[PI / 2, 0, 0]} material={plafond}>
        <planeGeometry args={[2 * MUR, LONG]} />
      </mesh>
      {/* fils qui pendent de la dalle manquante */}
      <group position={[DALLE_MANQUANTE[0] + 0.1, 3.39, DALLE_MANQUANTE[1]]}>
        <Bloc t={[0.025, 0.36, 0.025]} c="#2a2a30" p={[0, -0.17, 0]} r={[0, 0, 0.18]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.025, 0.25, 0.025]} c="#c03030" p={[0.12, -0.12, 0.08]} r={[0.3, 0, -0.25]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.05, 0.07, 0.05]} c="#e8e0c8" p={[0.06, -0.36, 0]} arrondi={0.015} ombre={false} />
      </group>
      {/* détecteur de fumée, LED qui clignote */}
      <group position={[0.6, 3.38, -2.0]}>
        <mesh material={matiere("#f4f0e8", 0.6)} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.11, 0.05, 20]} />
        </mesh>
        <mesh position={[0.04, -0.03, 0]} material={matiere(led ? "#ff3030" : "#5a1010", 0.3, led ? "#ff2020" : undefined)}>
          <sphereGeometry args={[0.015, 8, 6]} />
        </mesh>
      </group>
      {/* ───── moquette à losanges passés (recouvre l'ancienne), chemin d'usure, taches, miettes ───── */}
      <mesh position={[0, 0.003, (MQ_Z0 + MQ_Z1) / 2]} rotation={[-PI / 2, 0, 0]} material={moquette} receiveShadow>
        <planeGeometry args={[MQ_W, MQ_Z1 - MQ_Z0]} />
      </mesh>
      {/* plinthes en bois éraflées (contournent les portes) */}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          {cimaise(s).map(([a, b]) => (
            <group key={a}>
              <Bloc t={[0.05, 0.32, b - a]} c="#6a4a30" p={[s * 2.065, 0.16, (a + b) / 2]} arrondi={0.01} rugosite={0.65} ombre={false} />
              <Bloc t={[0.03, 0.035, b - a]} c="#5a3c24" p={[s * 2.035, 0.33, (a + b) / 2]} arrondi={0.012} rugosite={0.55} ombre={false} />
            </group>
          ))}
          <mesh position={[s * 2.038, 0.155, (ZA + ZB) / 2]} rotation={[0, -s * (PI / 2), 0]} material={matTex(texPlinthe(s), { transp: true, rug: 0.7, dec: -2 })}>
            <planeGeometry args={[LONG, 0.31]} />
          </mesh>
        </group>
      ))}
      <Bloc t={[2 * MUR, 0.32, 0.05]} c="#6a4a30" p={[0, 0.16, ZA + 0.02]} arrondi={0.01} rugosite={0.65} ombre={false} />
      <Bloc t={[2 * MUR, 0.035, 0.03]} c="#5a3c24" p={[0, 0.33, ZA + 0.045]} arrondi={0.012} rugosite={0.55} ombre={false} />
      {/* objets plats contre les murs : ticket, chaussette orpheline, demi-biscuit */}
      <group position={[1.72, 0.004, -1.55]} rotation={[0, 0.55, 0]}>
        <Bloc t={[0.075, 0.004, 0.15]} c="#f4f0e4" arrondi={0.001} ombre={false} />
        {[-0.04, -0.01, 0.02].map((z) => (
          <Bloc key={z} t={[0.05, 0.002, 0.008]} c="#9a948a" p={[0, 0.003, z]} arrondi={0.001} ombre={false} />
        ))}
        <Bloc t={[0.075, 0.002, 0.02]} c="#e0607a" p={[0, 0.003, 0.058]} arrondi={0.001} ombre={false} />
      </group>
      <group position={[1.8, 0.012, -5.35]} rotation={[0, -0.4, 0]}>
        <Bloc t={[0.1, 0.025, 0.24]} c="#7fb8d8" arrondi={0.01} ombre={false} />
        <Bloc t={[0.16, 0.025, 0.09]} c="#7fb8d8" p={[0.03, 0, 0.14]} arrondi={0.012} ombre={false} />
        {[-0.06, 0.0].map((z) => (
          <Bloc key={z} t={[0.104, 0.027, 0.025]} c="#e05a4a" p={[0, 0, z]} arrondi={0.006} ombre={false} />
        ))}
        <Bloc t={[0.104, 0.027, 0.04]} c="#f4f0e8" p={[0, 0, -0.11]} arrondi={0.008} ombre={false} />
      </group>
      <Bloc t={[0.07, 0.016, 0.05]} c="#c8964e" p={[-1.86, 0.008, -4.75]} r={[0, 0.7, 0]} arrondi={0.008} ombre={false} />
      {/* cadre du panneau « ÉTAGE 1 » (déplacé sur le mur droit, près du palier) */}
      <Bloc t={[0.03, 0.53, 1.38]} c="#2a2430" p={[MUR - 0.015, 2.55, 0.85]} arrondi={0.01} rugosite={0.5} ombre={false} />
      {[-0.6, 0.6].map((dz) => (
        <mesh key={dz} position={[MUR - 0.04, 2.73, 0.85 + dz]} rotation={[0, 0, PI / 2]} material={matiere("#b8955a", 0.35)}>
          <cylinderGeometry args={[0.018, 0.018, 0.012, 10]} />
        </mesh>
      ))}
      {/* ───── portes : chambranles, moulures, judas, poignées, interrupteurs ───── */}
      {PORTES.map(({ s, z }, k) => (
        <group key={k}>
          {[-1, 1].map((c) => (
            <Bloc key={c} t={[0.07, 2.49, 0.1]} c="#e9dcc0" p={[s * (MUR - 0.035), 1.245, z + c * 0.6]} arrondi={0.02} rugosite={0.7} ombre={false} />
          ))}
          <Bloc t={[0.07, 0.09, 1.3]} c="#e9dcc0" p={[s * (MUR - 0.035), 2.445, z]} arrondi={0.02} rugosite={0.7} ombre={false} />
          {[0.68, 1.78].map((y) => (
            <Bloc key={y} t={[0.016, 0.86, 0.74]} c="#8c6a46" p={[s * 2.032, y, z]} arrondi={0.006} ombre={false} />
          ))}
          <mesh position={[s * 2.02, 2.27, z]} rotation={[0, 0, PI / 2]} material={matiere("#d8b25a", 0.3)}>
            <cylinderGeometry args={[0.026, 0.03, 0.04, 14]} />
          </mesh>
          {k > 0 ? (
            <group position={[s * 2.0, 1.15, z + 0.4]}>
              <Bloc t={[0.04, 0.05, 0.16]} c="#d8b25a" p={[-s * 0.02, 0, -0.04]} arrondi={0.02} rugosite={0.3} ombre={false} />
              <Bloc t={[0.012, 0.18, 0.06]} c="#c9a24a" p={[s * 0.02, -0.04, 0]} arrondi={0.005} rugosite={0.3} ombre={false} />
            </group>
          ) : (
            <Bloc t={[0.012, 0.18, 0.06]} c="#c9a24a" p={[s * 2.026, 1.12, z + 0.4]} arrondi={0.005} rugosite={0.3} ombre={false} />
          )}
          {/* interrupteur */}
          <Bloc t={[0.02, 0.13, 0.09]} c="#f4eedd" p={[s * (MUR - 0.01), 1.18, z + 0.8]} arrondi={0.01} ombre={false} />
          <Bloc t={[0.02, 0.04, 0.03]} c="#d8d0bc" p={[s * (MUR - 0.025), 1.19, z + 0.8]} r={[0, 0, s * 0.3]} arrondi={0.008} ombre={false} />
        </group>
      ))}
      {/* pancarte en cœur sur la 101 */}
      <mesh position={[-2.012, 1.8, -2.5]} rotation={[0, PI / 2, 0]} material={matTex(texCoeur(), { transp: true, rug: 0.8 })}>
        <planeGeometry args={[0.46, 0.4]} />
      </mesh>
      <Bloc t={[0.01, 0.2, 0.01]} c="#3a2a1a" p={[-2.016, 2.06, -2.56]} r={[0.6, 0, 0]} arrondi={0.003} ombre={false} />
      <Bloc t={[0.01, 0.2, 0.01]} c="#3a2a1a" p={[-2.016, 2.06, -2.44]} r={[-0.6, 0, 0]} arrondi={0.003} ombre={false} />
      {/* ───── devant la 101 : baskets de Noé, chaussons de Mamie, parapluie qui goutte ───── */}
      <Chaussure p={[-1.66, 0.03, -2.95]} r={0.12} c="#e62e2e" semelle="#f4f0e8" />
      <Chaussure p={[-1.5, 0.085, -2.68]} r={-0.5} c="#e62e2e" semelle="#f4f0e8" couchee />
      <Chaussure p={[-1.74, 0.03, -2.2]} r={0.25} c="#ff9ac4" semelle="#c87a9a" pompon="#fff0f6" />
      <Chaussure p={[-1.7, 0.03, -2.03]} r={-0.15} c="#ff9ac4" semelle="#c87a9a" pompon="#fff0f6" />
      {/* porte-parapluie en fer contre le chambranle, parapluie bleu marine à pois qui goutte dans une flaque */}
      <group position={[-1.94, 0, -3.3]}>
        <mesh position={[0, 0.22, 0]} material={matiere("#3a3e46", 0.45)}>
          <cylinderGeometry args={[0.1, 0.085, 0.44, 16, 1, true]} />
        </mesh>
        <mesh position={[0, 0.44, 0]} rotation={[PI / 2, 0, 0]} material={matiere("#2a2d33", 0.4)}>
          <torusGeometry args={[0.1, 0.012, 8, 20]} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[PI / 2, 0, 0]} material={matiere("#2a2d33", 0.4)}>
          <torusGeometry args={[0.088, 0.01, 8, 20]} />
        </mesh>
        <mesh position={[0, 0.01, 0]} material={matiere("#2a2d33", 0.5)}>
          <cylinderGeometry args={[0.09, 0.09, 0.02, 16]} />
        </mesh>
        <group rotation={[0.05, 0, 0.07]}>
          <mesh position={[0, 0.5, 0]} rotation={[PI, 0, 0]} material={matTex(texPois(), { rug: 0.6, dec: 0 })}>
            <coneGeometry args={[0.07, 0.62, 12]} />
          </mesh>
          <Bloc t={[0.025, 0.9, 0.025]} c="#2a1e14" p={[0, 0.5, 0]} arrondi={0.01} ombre={false} />
          <mesh position={[0.045, 0.96, 0]} rotation={[0, 0, PI]} material={matiere("#6a4428", 0.5)}>
            <torusGeometry args={[0.045, 0.015, 8, 14, PI]} />
          </mesh>
          <Bloc t={[0.06, 0.025, 0.06]} c="#f4f0e8" p={[0, 0.66, 0]} arrondi={0.01} ombre={false} />
        </group>
      </group>
      <mesh position={[-1.74, 0.006, -3.28]} rotation={[-PI / 2, 0, 0]} material={matiere("#3e4a58", 0.15)}>
        <circleGeometry args={[0.15, 18]} />
      </mesh>
      {/* ───── tableau d'affichage (entre la 101 et la 102) ───── */}
      <group position={[-MUR + 0.015, 1.95, -4.25]} rotation={[0, PI / 2, 0]}>
        <Bloc t={[1.3, 0.9, 0.03]} c="#9a6a3a" p={[0, 0, 0]} arrondi={0.01} ombre={false} />
        <mesh position={[0, 0, 0.018]} material={matTex(texLiege(), { rug: 1 })}>
          <planeGeometry args={[1.24, 0.84]} />
        </mesh>
        {[
          [0, 0.44, 1.36, 0.06],
          [0, -0.44, 1.36, 0.06],
        ].map(([x, y, l, hh], k) => (
          <Bloc key={k} t={[l, hh, 0.05]} c="#6a4426" p={[x, y, 0.02]} arrondi={0.015} rugosite={0.6} ombre={false} />
        ))}
        {[-0.65, 0.65].map((x) => (
          <Bloc key={x} t={[0.06, 0.94, 0.05]} c="#6a4426" p={[x, 0, 0.02]} arrondi={0.015} rugosite={0.6} ombre={false} />
        ))}
        {AFFICHES.map((af, k) => (
          <group key={af.cle} position={[af.u, af.v, 0.024 + k * 0.002]} rotation={[0, 0, af.a]}>
            <mesh material={matTex(texAffiche(af), { rug: 0.92, transp: af.extra === "languettes" })}>
              <planeGeometry args={[af.l, af.hh]} />
            </mesh>
            <mesh position={[0, af.hh / 2 - 0.035, 0.012]} material={matiere(af.pin, 0.35)}>
              <sphereGeometry args={[0.02, 10, 8]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* radiateur sous le tableau */}
      <Radiateur p={[-MUR + 0.12, 0, -4.25]} r={PI / 2} n={10} />
      {/* ───── applique murale (lumière chaude) au-dessus du tableau ───── */}
      {(
        [
          [-1, -4.25],
          [1, -10.5],
        ] as const
      ).map(([s, z]) => (
        <group key={z} position={[s * (MUR - 0.02), 2.72, z]}>
          <Bloc t={[0.04, 0.14, 0.1]} c="#b8955a" p={[0, 0, 0]} arrondi={0.015} rugosite={0.35} ombre={false} />
          <Bloc t={[0.14, 0.03, 0.03]} c="#b8955a" p={[-s * 0.08, 0.02, 0]} arrondi={0.01} ombre={false} />
          <mesh position={[-s * 0.16, 0.06, 0]} material={matiere("#ffe2b0", 0.6, lampe > 0.5 ? "#ffb050" : undefined)}>
            <cylinderGeometry args={[0.07, 0.11, 0.16, 14, 1, true]} />
          </mesh>
          <mesh position={[-s * 0.16, 0.03, 0]} material={matiere("#fff2c8", 0.3, "#ffc060")}>
            <sphereGeometry args={[0.04, 10, 8]} />
          </mesh>
          <pointLight position={[-s * 0.3, -0.05, 0]} intensity={2.6 * lampe} distance={3.6} decay={1.6} color="#ffad55" />
        </group>
      ))}
      {/* ───── extincteur (décoratif, d'après l'étiquette) ───── */}
      <group position={[-MUR + 0.11, 0, -7.15]}>
        <Bloc t={[0.03, 0.1, 0.16]} c="#3a3a40" p={[-0.08, 1.02, 0]} arrondi={0.01} ombre={false} />
        <mesh position={[0, 0.72, 0]} material={matiere("#d42a2a", 0.35)}>
          <cylinderGeometry args={[0.09, 0.09, 0.52, 18]} />
        </mesh>
        <mesh position={[0, 0.99, 0]} material={matiere("#d42a2a", 0.35)}>
          <sphereGeometry args={[0.09, 14, 8, 0, PI * 2, 0, PI / 2]} />
        </mesh>
        <Bloc t={[0.06, 0.08, 0.06]} c="#2a2a30" p={[0, 1.1, 0]} arrondi={0.02} ombre={false} />
        <Bloc t={[0.04, 0.025, 0.18]} c="#2a2a30" p={[0, 1.15, 0.05]} r={[0.2, 0, 0]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.03, 0.4, 0.03]} c="#1a1a1e" p={[0.02, 0.92, 0.1]} r={[0.25, 0, 0]} arrondi={0.012} ombre={false} />
        <mesh position={[0.091, 0.72, 0]} rotation={[0, PI / 2, 0]}>
          <planeGeometry args={[0.13, 0.2]} />
          <meshStandardMaterial map={texAffiche({ cle: "ext", texte: "EAU\n(PEUT-\nÊTRE)", fond: "#f4f0e8", encre: "#b3202f", l: 0.13, hh: 0.2, u: 0, v: 0, a: 0, pin: "" })} roughness={0.8} />
        </mesh>
      </group>
      <Panneau p={[-MUR + 0.008, 1.42, -7.15]} r={[0, PI / 2, 0]} texte={"EXTINCTEUR\nDÉCORATIF"} fond="#d42a2a" encre="#ffffff" l={0.36} h={0.2} />
      {/* dalle tombée, appuyée contre le mur */}
      <group position={[-1.8, 0, -9.55]} rotation={[0, 0, 0.52]}>
        <Bloc t={[0.025, 0.6, 0.6]} c="#e6dfcc" p={[0, 0.3, 0]} arrondi={0.006} ombre={false} />
        <Bloc t={[0.027, 0.18, 0.2]} c="#b8955a" p={[0, 0.42, 0.12]} arrondi={0.006} ombre={false} />
      </group>
      {/* ───── côté droit : boîtes aux lettres près de l'ascenseur ───── */}
      <group position={[MUR - 0.08, 1.45, -0.75]}>
        <Bloc t={[0.16, 0.64, 1.0]} c="#6f7a8a" arrondi={0.02} rugosite={0.45} />
        <mesh position={[-0.082, 0, 0]} rotation={[0, -PI / 2, 0]} material={matTex(texBoites(), { rug: 0.5 })}>
          <planeGeometry args={[0.96, 0.6]} />
        </mesh>
        {/* prospectus qui débordent de la 105 et lettre de la 101 */}
        <Bloc t={[0.12, 0.012, 0.16]} c="#ffd23f" p={[-0.12, -0.1, 0.0]} r={[0, 0.2, -0.35]} arrondi={0.003} ombre={false} />
        <Bloc t={[0.14, 0.012, 0.17]} c="#7fd0ff" p={[-0.13, -0.09, 0.05]} r={[0, -0.25, -0.2]} arrondi={0.003} ombre={false} />
        <Bloc t={[0.1, 0.012, 0.15]} c="#f4f0e8" p={[-0.11, 0.2, -0.32]} r={[0, 0.1, -0.3]} arrondi={0.003} ombre={false} />
      </group>
      {/* le portrait du propriétaire, de travers */}
      <group position={[MUR - 0.03, 2.0, -5.15]} rotation={[0, -PI / 2, 0.06]}>
        <Bloc t={[0.7, 0.86, 0.05]} c="#d8a830" arrondi={0.02} rugosite={0.3} ombre={false} />
        <mesh position={[0, 0, 0.028]} material={matTex(texPortrait(), { rug: 0.6 })}>
          <planeGeometry args={[0.58, 0.725]} />
        </mesh>
        {[
          [-0.35, 0.43],
          [0.35, 0.43],
          [-0.35, -0.43],
          [0.35, -0.43],
        ].map(([x, y], k) => (
          <mesh key={k} position={[x, y, 0.03]} material={matiere("#f0c860", 0.3)}>
            <sphereGeometry args={[0.04, 10, 8]} />
          </mesh>
        ))}
      </group>
      {/* ───── fond du couloir : radiateur sous la fenêtre, rebord, rideaux, plante fanée ───── */}
      <mesh position={[0, 2.2, ZA + 0.003]} material={matTex(texPapierFond(), { transp: true })}>
        <planeGeometry args={[2 * MUR, 2.4]} />
      </mesh>
      <mesh position={[0, 0.65, ZA + 0.003]} material={matTex(texLambris(784), { rug: 0.7 })}>
        <planeGeometry args={[2 * MUR, 0.7]} />
      </mesh>
      <Bloc t={[2 * MUR, 0.06, 0.05]} c="#5e4029" p={[0, 1.0, ZA + 0.02]} arrondi={0.02} rugosite={0.6} ombre={false} />
      <Bloc t={[2 * MUR, 0.08, 0.08]} c="#efe6cf" p={[0, 3.36, ZA + 0.035]} arrondi={0.03} ombre={false} />
      <Radiateur p={[-0.2, 0, ZA + 0.11]} n={11} c="#cfc6b2" />
      <Bloc t={[2.3, 0.06, 0.2]} c="#efe6cf" p={[0, 1.6, ZA + 0.06]} arrondi={0.02} ombre={false} />
      <group position={[0.75, 1.63, ZA + 0.08]}>
        <mesh position={[0, 0.06, 0]} material={matiere("#c86a3a", 0.8)}>
          <cylinderGeometry args={[0.06, 0.045, 0.12, 12]} />
        </mesh>
        <Bloc t={[0.06, 0.16, 0.06]} c="#5a8a4a" p={[0, 0.2, 0]} arrondi={0.03} ombre={false} />
      </group>
      <Bloc t={[2.7, 0.035, 0.035]} c="#b8955a" p={[0, 2.95, ZA + 0.09]} arrondi={0.015} rugosite={0.35} ombre={false} />
      {[-1, 1].map((sx) =>
        [0, 1, 2].map((k) => (
          <Bloc key={`${sx}${k}`} t={[0.13, 1.38, 0.07]} c={k % 2 ? "#c9605a" : "#d9776a"} p={[sx * (1.06 + k * 0.1), 2.24, ZA + 0.1 + (k % 2) * 0.03]} r={[0, 0, sx * 0.03 * k]} arrondi={0.04} ombre={false} />
        )),
      )}
      {/* la vitre (reflet poussiéreux) */}
      <mesh position={[0, 2.2, -12.0]} material={matTex(texVitre(), { transp: true, basique: true })}>
        <planeGeometry args={[2.0, 1.12]} />
      </mesh>
      {/* plante fanée dans le coin */}
      <group position={[1.7, 0, ZA + 0.35]}>
        <mesh position={[0, 0.19, 0]} material={matiere("#b8643a", 0.85)}>
          <cylinderGeometry args={[0.2, 0.15, 0.38, 16]} />
        </mesh>
        <mesh position={[0, 0.37, 0]} rotation={[-PI / 2, 0, 0]} material={matiere("#3a2a1e", 1)}>
          <circleGeometry args={[0.18, 16]} />
        </mesh>
        <Bloc t={[0.04, 0.55, 0.04]} c="#6a6a30" p={[0, 0.62, 0]} r={[0, 0, 0.12]} arrondi={0.015} ombre={false} />
        {Array.from({ length: 7 }).map((_, k) => {
          const a = (k / 7) * PI * 2;
          return (
            <group key={k} position={[Math.cos(a) * 0.05 - 0.03, 0.82 - k * 0.04, Math.sin(a) * 0.05]} rotation={[0, -a, 0]}>
              <Bloc t={[0.34, 0.025, 0.11]} c={["#8a9a40", "#a8943a", "#7a8a38", "#b89a48", "#9aa048", "#a07a38", "#8c9640"][k]} p={[0.17, -0.07, 0]} r={[0, 0, -0.55 - h(k) * 0.4]} arrondi={0.01} ombre={false} />
            </group>
          );
        })}
        <Bloc t={[0.16, 0.012, 0.08]} c="#9a7038" p={[-0.32, 0.006, 0.18]} r={[0, 0.6, 0]} arrondi={0.004} ombre={false} />
        <Bloc t={[0.14, 0.012, 0.07]} c="#a8843a" p={[-0.18, 0.006, 0.34]} r={[0, -0.4, 0]} arrondi={0.004} ombre={false} />
        <Bloc t={[0.012, 0.32, 0.012]} c="#8a6a40" p={[0.1, 0.5, 0.08]} arrondi={0.004} ombre={false} />
        <Panneau p={[0.1, 0.68, 0.09]} r={[0, 0.3, 0]} texte={"ARROSEZ-\nMOI SVP"} fond="#f4f0e8" encre="#1a1420" l={0.2} h={0.13} />
      </group>
      {/* ───── la ville au-delà de la rue (vue par la fenêtre) ───── */}
      <group position={[0, 1.66 + 4.125, -18.05]}>
        <mesh>
          <planeGeometry args={[22, 8.25]} />
          <meshBasicMaterial map={texVille(false)} color={ville} transparent alphaTest={0.5} fog={false} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[22, 8.25]} />
          <meshBasicMaterial map={texVille(true)} transparent opacity={0.15 + nuit * 0.85} depthWrite={false} toneMapped={false} fog={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
    </>
  );
};
