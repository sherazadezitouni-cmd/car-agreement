import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { nuance, toile } from "./dessins";
import { policeAnton } from "../troupe/Kit";
import { Bloc, matiere } from "./Perso";
import { RueStructure } from "./RueStructure";
import { useRenduPhase } from "./Rendu";
import type { V3 } from "./poses";

// La rue du sous-sol (« La Tour » ép. 2, 27 nov 2026), façon vidéo de référence @goopie.yt :
// une rangée de petites maisons colorées style Roblox. Au-dessus de chaque porte, une carte de
// commentaire (avatar, @pseudo, texte, cœur). Ceux qui commentent « emménagent » ici.

export type Commentaire = { readonly pseudo: string; readonly texte: string; readonly likes?: number; readonly couleur?: string };

const hasard = (n: number) => {
  const x = Math.sin(n * 41.3 + 7.7) * 43758.5453;
  return x - Math.floor(x);
};

// Texture d'une carte de commentaire (512 × 220).
const texCarte = (c: Commentaire) =>
  toile(`carte|${c.pseudo}|${c.texte}|${c.likes ?? 0}`, 512, 220, (g) => {
    g.clearRect(0, 0, 512, 220);
    const r = 34;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(r, 6);
    g.arcTo(506, 6, 506, 214, r);
    g.arcTo(506, 214, 6, 214, r);
    g.arcTo(6, 214, 6, 6, r);
    g.arcTo(6, 6, 506, 6, r);
    g.closePath();
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = "#1a1420";
    g.stroke();
    // avatar
    g.fillStyle = c.couleur ?? "#fe2c55";
    g.beginPath();
    g.arc(62, 70, 40, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.font = "bold 46px Helvetica, Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(c.pseudo.replace(/^@/, "").charAt(0).toUpperCase(), 62, 72);
    // pseudo
    g.textAlign = "left";
    g.fillStyle = "#6a6a72";
    g.font = "bold 30px Helvetica, Arial, sans-serif";
    let pseudo = c.pseudo;
    while (g.measureText(pseudo).width > 400 && pseudo.length > 4) {
      pseudo = pseudo.slice(0, -2) + "…";
    }
    g.fillText(pseudo, 118, 52);
    // texte (2 lignes max)
    g.fillStyle = "#161823";
    g.font = "bold 38px Helvetica, Arial, sans-serif";
    const mots = c.texte.split(" ");
    const lignes: string[] = [""];
    for (const m of mots) {
      const essai = (lignes[lignes.length - 1] + " " + m).trim();
      if (g.measureText(essai).width > 370 && lignes[lignes.length - 1]) {
        if (lignes.length === 2) {
          lignes[1] += "…";
          break;
        }
        lignes.push(m);
      } else {
        lignes[lignes.length - 1] = essai;
      }
    }
    lignes.forEach((l, k) => g.fillText(l, 118, 102 + k * 44));
    // cœur + likes
    g.fillStyle = "#fe2c55";
    g.font = "bold 34px Helvetica, Arial, sans-serif";
    g.textAlign = "right";
    g.fillText(`♥ ${c.likes ?? 0}`, 486, 186);
  });

// `genre` (nouveau rendu) : sorte de papier 0 cahier, 1 crème déchiré, 2 petits carreaux (sinon d'après le texte).
export const CarteCommentaire: React.FC<{ readonly c: Commentaire; readonly p: V3; readonly l?: number; readonly r?: V3; readonly genre?: number }> = ({ c, p, l = 2.2, r = [0, 0, 0], genre }) => {
  const frame = useCurrentFrame();
  const phase = useRenduPhase();
  if (phase > 0) {
    return <CartePapier c={c} p={p} l={l} r={r} frame={frame} genre={genre} />;
  }
  const flotte = Math.sin(frame / 18 + p[0]) * 0.05;
  return (
    <mesh position={[p[0], p[1] + flotte, p[2]]} rotation={r as [number, number, number]}>
      <planeGeometry args={[l, (l * 220) / 512]} />
      <meshBasicMaterial map={texCarte(c)} transparent toneMapped={false} />
    </mesh>
  );
};

const COULEURS = ["#ff8fb1", "#7fe0c0", "#ffd86b", "#8fc8ff", "#c9a6ff", "#ffb38a"];

// Une maison : façade colorée, porte, fenêtres, auvent, numéro, carte de commentaire.
// `habitant` (nouveau rendu) : le commentaire de la maison même quand sa carte est masquée, pour que
// les objets qui racontent l'habitant restent les mêmes d'un plan à l'autre.
export const Maison: React.FC<{ readonly p: V3; readonly n: number; readonly c?: Commentaire; readonly couleur?: string; readonly ouverte?: number; readonly lumiere?: boolean; readonly habitant?: Commentaire | null }> = ({ p, n, c, couleur, ouverte = 0, lumiere = true, habitant }) => {
  const col = couleur ?? COULEURS[n % COULEURS.length];
  const phase = useRenduPhase();
  if (phase > 0) {
    return <MaisonDetaillee p={p} n={n} c={c} col={col} ouverte={ouverte} lumiere={lumiere} habitant={habitant ?? c} />;
  }
  return (
    <group position={p as [number, number, number]}>
      <Bloc t={[2.5, 3.0, 0.5]} c={col} p={[0, 1.5, 0]} arrondi={0.06} />
      <Bloc t={[2.7, 0.22, 0.7]} c="#ffffff" p={[0, 3.05, 0.1]} arrondi={0.05} />
      {/* auvent rayé */}
      {[-1, -0.5, 0, 0.5, 1].map((x, k) => (
        <Bloc key={x} t={[0.5, 0.1, 0.6]} c={k % 2 ? "#ffffff" : "#ff4d5e"} p={[x, 2.45, 0.45]} r={[0.35, 0, 0]} arrondi={0.02} ombre={false} />
      ))}
      {/* porte */}
      <Bloc t={[0.95, 1.85, 0.08]} c="#6a4a3a" p={[-0.4 - ouverte * 0.3, 0.95, 0.27]} arrondi={0.03} />
      <Bloc t={[0.08, 0.08, 0.05]} c="#e8c25a" p={[-0.05, 0.95, 0.33]} arrondi={0.02} ombre={false} />
      <Bloc t={[1.15, 0.12, 0.12]} c="#ffffff" p={[-0.4, 1.92, 0.28]} arrondi={0.03} ombre={false} />
      {/* fenêtre éclairée */}
      <Bloc t={[0.75, 0.75, 0.08]} c="#ffffff" p={[0.72, 1.3, 0.26]} arrondi={0.03} />
      <Bloc t={[0.6, 0.6, 0.06]} c="#ffe6a0" p={[0.72, 1.3, 0.3]} emissif="#ffcf6a" arrondi={0.02} ombre={false} />
      <Bloc t={[0.06, 0.6, 0.07]} c="#ffffff" p={[0.72, 1.3, 0.33]} arrondi={0.01} ombre={false} />
      {/* jardinière */}
      <Bloc t={[0.8, 0.18, 0.22]} c="#8a5a32" p={[0.72, 0.88, 0.38]} arrondi={0.03} />
      {[0.5, 0.72, 0.94].map((x, k) => (
        <mesh key={x} position={[x, 1.02, 0.4]} material={matiere(["#ff4d5e", "#ffd23f", "#ff8fb1"][k], 0.8)}>
          <sphereGeometry args={[0.09, 10, 8]} />
        </mesh>
      ))}
      {/* numéro */}
      <mesh position={[-0.4, 2.15, 0.29]} material={matiere("#ffffff", 0.6)}>
        <circleGeometry args={[0.17, 20]} />
      </mesh>
      {c ? <CarteCommentaire c={c} p={[0, 3.95, 0.35]} l={2.3} /> : null}
      {lumiere ? <pointLight position={[0, 2.2, 1.4]} intensity={2.5} distance={4} color="#ffd8a0" /> : null}
    </group>
  );
};

// ═════════════════════════════════════════════════════════════════════════════════════════════
// Nouveau rendu (phase > 0, épisode 5+, 3 déc 2026) : cartes « format papier » et maisons détaillées.
// Rien de ce qui suit n'est utilisé en phase 0 (anciens épisodes inchangés).
// ═════════════════════════════════════════════════════════════════════════════════════════════

const hashTexte = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
// petit générateur pseudo-aléatoire déterministe (pour les dessins au canvas)
const graine = (g: number) => {
  let s = (g % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

// Géométries partagées (créées une fois), mises à l'échelle par mesh.
const G = {
  boule: new THREE.SphereGeometry(1, 16, 12),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
  pot: new THREE.CylinderGeometry(1, 0.72, 1, 16),
  cone: new THREE.ConeGeometry(1, 1, 14),
  roue: new THREE.TorusGeometry(1, 0.12, 8, 28),
  plan: new THREE.PlaneGeometry(1, 1),
  quille: new THREE.LatheGeometry(
    [[0, 0], [0.055, 0], [0.07, 0.05], [0.078, 0.12], [0.06, 0.2], [0.034, 0.26], [0.036, 0.3], [0.046, 0.34], [0.038, 0.385], [0, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)),
    16,
  ),
};

const mesTex = new Map<string, THREE.Material>();
// Matière texturée (cache par texture + options).
const matTex = (t: THREE.Texture, o: { readonly teinte?: string; readonly lumineux?: boolean; readonly transparent?: boolean; readonly rug?: number } = {}) => {
  const k = `${t.uuid}|${o.teinte ?? ""}|${o.lumineux ?? ""}|${o.transparent ?? ""}|${o.rug ?? ""}`;
  let m = mesTex.get(k);
  if (!m) {
    m = o.lumineux
      ? new THREE.MeshBasicMaterial({ map: t, color: o.teinte ?? "#ffffff", transparent: o.transparent, polygonOffset: true, polygonOffsetFactor: -2 })
      : new THREE.MeshStandardMaterial({ map: t, color: o.teinte ?? "#ffffff", roughness: o.rug ?? 0.88, metalness: 0, transparent: o.transparent, alphaTest: o.transparent ? 0.05 : 0, polygonOffset: true, polygonOffsetFactor: -2 });
    mesTex.set(k, m);
  }
  return m;
};

// Plan texturé (façade, intérieur de fenêtre, plaque, paillasson…).
const Plaque: React.FC<{ readonly tex: THREE.Texture; readonly l: number; readonly h: number; readonly p: V3; readonly r?: V3; readonly teinte?: string; readonly lumineux?: boolean; readonly transparent?: boolean }> = ({ tex, l, h, p, r = [0, 0, 0], teinte, lumineux, transparent }) => (
  <mesh geometry={G.plan} material={matTex(tex, { teinte, lumineux, transparent })} position={p as [number, number, number]} rotation={r as [number, number, number]} scale={[l, h, 1]} receiveShadow />
);

// Forme simple (boule, cylindre, cône…) d'une géométrie partagée.
const Forme: React.FC<{ readonly g: keyof typeof G; readonly c: string; readonly p: V3; readonly s: V3; readonly r?: V3; readonly rug?: number; readonly em?: string; readonly ombre?: boolean }> = ({ g, c, p, s, r = [0, 0, 0], rug, em, ombre = false }) => (
  <mesh geometry={G[g]} material={matiere(c, rug, em)} position={p as [number, number, number]} scale={s as [number, number, number]} rotation={r as [number, number, number]} castShadow={ombre} receiveShadow />
);

// Barre entre deux points du plan XY (cadre de vélo, montants…).
const Barre: React.FC<{ readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly z?: number; readonly e?: number; readonly c: string }> = ({ a, b, z = 0, e = 0.035, c }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.round(Math.hypot(dx, dy) * 100) / 100;
  return <Bloc t={[L, e, e]} c={c} p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} r={[0, 0, Math.atan2(dy, dx)]} arrondi={e / 2.2} rugosite={0.45} ombre={false} />;
};

// ───────────── Carte « format papier » ─────────────

const PW = 1024;
const PH = 440;

// Feuille de papier : cahier ligné arraché (0), papier crème déchiré en bas (1), petits carreaux (2).
// `genre` est choisi par la maison (index en cycle) ; sinon d'après le texte.
const texPapier = (c: Commentaire, genre: number) =>
  toile(`papier5|${genre}|${c.pseudo}|${c.texte}|${c.likes ?? 0}|${c.couleur ?? ""}`, PW, PH, (g) => {
    const h = hashTexte(c.pseudo + c.texte);
    const r = graine(h);
    const corne = genre === 2 || (genre === 1 && ((h >> 4) & 1) === 1); // coin replié en haut à droite
    const m = 18;
    g.clearRect(0, 0, PW, PH);
    // contour : bords droits légèrement irréguliers, bord arraché à grandes dents
    const pts: [number, number][] = [];
    const bord = (x0: number, y0: number, x1: number, y1: number, dechire: number, nx: number, ny: number) => {
      const pas = dechire > 0 ? 15 : 12;
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / pas));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const amp = dechire > 0 ? dechire * (k % 2 ? 0.55 + r() * 0.45 : r() * 0.3) + (r() < 0.12 ? dechire * 0.35 : 0) : r() * 2.2;
        pts.push([x0 + (x1 - x0) * t + nx * amp, y0 + (y1 - y0) * t + ny * amp]);
      }
    };
    const C = 64; // taille du coin replié
    bord(m, m, corne ? PW - m - C : PW - m, m, 0, 0, 1);
    if (corne) {
      bord(PW - m - C, m, PW - m, m + C, 0, 0, 0);
    }
    bord(PW - m, corne ? m + C : m, PW - m, PH - m, 0, -1, 0);
    bord(PW - m, PH - m, m, PH - m, genre === 1 ? 30 : 0, 0, -1);
    bord(m, PH - m, m, m, genre === 0 ? 22 : 0, 1, 0);
    const chemin = () => {
      g.beginPath();
      pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
    chemin();
    g.fillStyle = ["#f8f3e4", "#f0e2c2", "#f5f1e3"][genre];
    g.fill();
    g.save();
    chemin();
    g.clip();
    // léger dégradé (le bas un peu plus jauni)
    const dg = g.createLinearGradient(0, 0, 0, PH);
    dg.addColorStop(0, "rgba(255,255,255,0.25)");
    dg.addColorStop(1, "rgba(150,110,50,0.10)");
    g.fillStyle = dg;
    g.fillRect(0, 0, PW, PH);
    if (genre === 0) {
      // cahier : lignes bleues + marge rouge (l'avatar est dans la marge)
      g.strokeStyle = "rgba(70,120,215,0.42)";
      g.lineWidth = 2.5;
      for (let y = 66; y < PH; y += 34) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(PW, y);
        g.stroke();
      }
      g.strokeStyle = "rgba(225,60,90,0.75)";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(226, 0);
      g.lineTo(226, PH);
      g.stroke();
    } else if (genre === 2) {
      g.strokeStyle = "rgba(90,130,195,0.28)";
      g.lineWidth = 2;
      for (let x = 10; x < PW; x += 26) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, PH);
        g.stroke();
      }
      for (let y = 10; y < PH; y += 26) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(PW, y);
        g.stroke();
      }
    } else {
      // pli de la feuille pliée en deux + rond de café
      g.fillStyle = "rgba(0,0,0,0.07)";
      g.fillRect(0, PH / 2 - 2, PW, 3);
      g.fillStyle = "rgba(255,255,255,0.55)";
      g.fillRect(0, PH / 2 + 1, PW, 3);
      if ((h >> 6) & 1) {
        g.strokeStyle = "rgba(150,95,40,0.16)";
        g.lineWidth = 8;
        g.beginPath();
        g.ellipse(PW - 150, 70, 56, 50, 0.2, 0.3, Math.PI * 1.85);
        g.stroke();
      }
    }
    // fibres du papier
    for (let k = 0; k < 2600; k++) {
      g.fillStyle = `rgba(${110 + r() * 40},${90 + r() * 30},${60 + r() * 20},${r() * 0.07})`;
      g.fillRect(r() * PW, r() * PH, 1 + r() * 2, 1 + r() * 2);
    }
    // coin jauni (en bas à gauche, sous l'avatar, hors de la zone de texte)
    const jauni = g.createRadialGradient(m, PH - m, 10, m, PH - m, 250);
    jauni.addColorStop(0, "rgba(185,125,40,0.42)");
    jauni.addColorStop(0.55, "rgba(195,145,60,0.16)");
    jauni.addColorStop(1, "rgba(195,145,60,0)");
    g.fillStyle = jauni;
    g.fillRect(0, PH - 270, 270, 270);
    // pli diagonal léger dans ce coin : un côté un peu plus sombre, une arête claire
    const pa: [number, number] = [m, 262];
    const pb: [number, number] = [232, PH - m];
    g.fillStyle = "rgba(120,85,35,0.10)";
    g.beginPath();
    g.moveTo(pa[0] - 10, pa[1]);
    g.lineTo(pb[0], pb[1] + 10);
    g.lineTo(0, PH);
    g.closePath();
    g.fill();
    g.lineCap = "round";
    g.strokeStyle = "rgba(110,80,40,0.30)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(pa[0], pa[1]);
    g.lineTo(pb[0], pb[1]);
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.75)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(pa[0] + 4, pa[1] - 3);
    g.lineTo(pb[0] + 4, pb[1] - 3);
    g.stroke();
    // bords jaunis
    chemin();
    g.lineWidth = 40;
    g.strokeStyle = "rgba(170,120,45,0.18)";
    g.stroke();
    g.restore();
    chemin();
    g.lineWidth = 2.5;
    g.strokeStyle = "rgba(130,100,60,0.55)";
    g.stroke();
    if (genre === 0) {
      // trous de la spirale, percés (on voit le liège au travers)
      g.save();
      g.globalCompositeOperation = "destination-out";
      for (let y = 34; y < PH - 20; y += 40) {
        g.beginPath();
        g.ellipse(m + 30, y, 9, 12, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      g.strokeStyle = "rgba(120,95,60,0.45)";
      g.lineWidth = 2;
      for (let y = 34; y < PH - 20; y += 40) {
        g.beginPath();
        g.ellipse(m + 30, y, 10, 13, 0, Math.PI * 0.9, Math.PI * 2.1);
        g.stroke();
      }
    }
    if (corne) {
      // le coin replié (rabat) avec son ombre
      g.save();
      g.shadowColor = "rgba(0,0,0,0.32)";
      g.shadowBlur = 9;
      g.shadowOffsetX = -4;
      g.shadowOffsetY = 5;
      g.beginPath();
      g.moveTo(PW - m - C, m);
      g.lineTo(PW - m, m + C);
      g.lineTo(PW - m - C + 6, m + C - 4);
      g.closePath();
      g.fillStyle = "#e6d6b4";
      g.fill();
      g.restore();
    }
    // avatar : pastille autocollante
    g.save();
    g.shadowColor = "rgba(60,40,20,0.35)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 3;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(130, 140, 86, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.fillStyle = c.couleur ?? "#fe2c55";
    g.beginPath();
    g.arc(130, 140, 76, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.22)";
    g.beginPath();
    g.ellipse(110, 108, 40, 22, -0.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.font = "bold 92px Helvetica, Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(c.pseudo.replace(/^@/, "").charAt(0).toUpperCase(), 130, 146);
    // pseudo
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#4f5a82";
    g.font = "bold 58px Helvetica, Arial, sans-serif";
    let pseudo = c.pseudo;
    const maxP = corne ? 680 : 760;
    while (g.measureText(pseudo).width > maxP && pseudo.length > 4) {
      pseudo = pseudo.slice(0, -2) + "…";
    }
    g.fillText(pseudo, 248, 102);
    // texte (2 lignes max), encre bleu-noir de stylo
    g.fillStyle = "#1a2350";
    g.font = "bold 76px Helvetica, Arial, sans-serif";
    const mots = c.texte.split(" ");
    const lignes: string[] = [""];
    for (const mot of mots) {
      const essai = (lignes[lignes.length - 1] + " " + mot).trim();
      if (g.measureText(essai).width > 726 && lignes[lignes.length - 1]) {
        if (lignes.length === 2) {
          lignes[1] += "…";
          break;
        }
        lignes.push(mot);
      } else {
        lignes[lignes.length - 1] = essai;
      }
    }
    lignes.forEach((l, k) => g.fillText(l, 248, 204 + k * 88));
    // cœur + likes (plus haut sur la feuille déchirée en bas)
    g.fillStyle = "#e0304a";
    g.font = "bold 66px Helvetica, Arial, sans-serif";
    g.textAlign = "right";
    g.fillText(`♥ ${c.likes ?? 0}`, PW - 50, PH - (genre === 1 ? 72 : 52));
  });

// Ombre douce portée par la feuille (rectangle flou).
const texOmbre = () =>
  toile("ombrePapier4", 256, 128, (g) => {
    // masque d'opacité (blanc = ombre) : rectangle flou par l'ombre portée du canvas (dessiné hors champ)
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 256, 128);
    g.shadowColor = "#ffffff";
    g.shadowBlur = 10;
    g.shadowOffsetX = 1000;
    g.fillStyle = "#ffffff";
    g.fillRect(16 - 1000, 14, 224, 100);
  });
let matOmbreCache: THREE.Material | null = null;
const matOmbre = () => {
  if (!matOmbreCache) {
    matOmbreCache = new THREE.MeshBasicMaterial({ alphaMap: texOmbre(), color: "#1a0e04", transparent: true, opacity: 0.7, depthWrite: false });
  }
  return matOmbreCache;
};
let matScotchCache: THREE.Material | null = null;
const matScotch = () => {
  if (!matScotchCache) {
    matScotchCache = new THREE.MeshStandardMaterial({ color: "#f1e6bf", roughness: 0.45, metalness: 0, transparent: true, opacity: 0.72, depthWrite: false });
  }
  return matScotchCache;
};
const matsPapier = new Map<string, THREE.Material>();
const matPapier = (t: THREE.Texture) => {
  let m = matsPapier.get(t.uuid);
  if (!m) {
    // éclairée comme un vrai papier, mais un peu lumineuse pour rester toujours lisible
    m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.93, metalness: 0, color: "#f2efe8", emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.045, side: THREE.DoubleSide });
    matsPapier.set(t.uuid, m);
  }
  return m;
};
// Feuille légèrement bombée (les bords se décollent un peu).
const geosPapier = new Map<string, THREE.BufferGeometry>();
const geoPapier = (l: number, h: number) => {
  const k = `${l}|${h}`;
  let geo = geosPapier.get(k);
  if (!geo) {
    geo = new THREE.PlaneGeometry(l, h, 16, 6);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const xn = pos.getX(i) / (l / 2);
      const bas = 0.5 - pos.getY(i) / h; // 0 en haut, 1 en bas
      pos.setZ(i, 0.022 * xn * xn * (0.35 + 0.65 * bas) + 0.012 * bas * bas);
    }
    geo.computeVertexNormals();
    geosPapier.set(k, geo);
  }
  return geo;
};

const PUNAISES = ["#e8364f", "#2f7fe0", "#2fbf6f", "#ffc21a", "#ff7ac0"];

const CartePapier: React.FC<{ readonly c: Commentaire; readonly p: V3; readonly l: number; readonly r: V3; readonly frame: number; readonly genre?: number }> = ({ c, p, l, r, frame, genre: g }) => {
  const hh = (l * 220) / 512;
  const h = hashTexte(c.pseudo + c.texte);
  const genre = (((g ?? h) % 3) + 3) % 3;
  const scotch = genre === 0 || (genre === 2 && ((h >> 5) & 1) === 1);
  const incl = ((h >> 8) & 1 ? 1 : -1) * (0.018 + (((h >> 9) % 100) / 100) * 0.034); // ±1 à 3°
  const balance = scotch ? 0 : Math.sin(frame / 34 + p[0] * 1.7) * 0.007;
  const yPivot = hh / 2 - 0.07;
  return (
    <group position={p as [number, number, number]} rotation={r as [number, number, number]}>
      <group position={[0, yPivot, 0]} rotation={[0, 0, incl + balance]}>
        <group position={[0, -yPivot, 0]}>
          <mesh geometry={G.plan} material={matOmbre()} position={[0.045, -0.06, -0.018]} scale={[l * 1.143, hh * 1.28, 1]} />
          <mesh geometry={geoPapier(l, hh)} material={matPapier(texPapier(c, genre))} receiveShadow />
          {scotch ? (
            [-1, 1].map((s) => <mesh key={s} geometry={G.plan} material={matScotch()} position={[s * (l / 2 - 0.08), hh / 2 - 0.05, 0.03]} rotation={[0, 0, -s * 0.62]} scale={[0.4, 0.12, 1]} />)
          ) : (
            <group position={[0, yPivot, 0.03]}>
              <Forme g="cyl" c="#c8ccd2" p={[0, 0, 0.012]} s={[0.05, 0.024, 0.05]} r={[Math.PI / 2, 0, 0]} rug={0.3} />
              <Forme g="boule" c={PUNAISES[h % PUNAISES.length]} p={[0, 0, 0.05]} s={[0.052, 0.052, 0.04]} rug={0.25} />
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

// ───────────── Maisons détaillées ─────────────

type Style = "planches" | "briques" | "crepi" | "bardeaux";
const STYLES: Style[] = ["planches", "briques", "crepi", "bardeaux"];

// Façade entière dessinée (2,38 × 2,88 m → 476 × 576 px) : matière + usure (salissures, coulures, fissures).
const texFacade = (style: Style, col: string) =>
  toile(`facade|${style}|${col}`, 476, 576, (g) => {
    const r = graine(hashTexte(style + col));
    const W = 476;
    const H = 576;
    g.fillStyle = col;
    g.fillRect(0, 0, W, H);
    if (style === "planches") {
      for (let y = 0; y < H; y += 36) {
        g.fillStyle = nuance(col, (r() - 0.5) * 0.06);
        g.fillRect(0, y, W, 36);
        g.fillStyle = nuance(col, 0.22);
        g.fillRect(0, y, W, 4);
        g.fillStyle = nuance(col, -0.2);
        g.fillRect(0, y + 32, W, 4);
        // joints de planches
        g.fillStyle = nuance(col, -0.14);
        g.fillRect(((y * 7) % W) + r() * 60, y + 4, 3, 28);
      }
    } else if (style === "briques") {
      g.fillStyle = nuance(col, 0.1);
      g.fillRect(0, 0, W, H);
      for (let y = 0, k = 0; y < H; y += 22, k++) {
        for (let x = -((k % 2) * 24); x < W; x += 48) {
          g.fillStyle = nuance(col, (r() - 0.5) * 0.2);
          g.fillRect(x + 2, y + 2, 44, 18);
          g.fillStyle = "rgba(255,255,255,0.12)";
          g.fillRect(x + 2, y + 2, 44, 3);
        }
      }
    } else if (style === "bardeaux") {
      for (let y = H, k = 0; y > -30; y -= 26, k++) {
        for (let x = -((k % 2) * 17); x < W + 34; x += 34) {
          g.fillStyle = nuance(col, (r() - 0.5) * 0.12);
          g.beginPath();
          g.moveTo(x, y - 30);
          g.lineTo(x + 34, y - 30);
          g.lineTo(x + 34, y - 8);
          g.arc(x + 17, y - 8, 17, 0, Math.PI);
          g.closePath();
          g.fill();
          g.strokeStyle = nuance(col, -0.22);
          g.lineWidth = 2;
          g.beginPath();
          g.arc(x + 17, y - 8, 17, 0, Math.PI);
          g.stroke();
        }
      }
    } else {
      // crépi : grain + plaques plus claires + un coin de briques à nu
      for (let k = 0; k < 9000; k++) {
        g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.07)";
        g.fillRect(r() * W, r() * H, 2, 2);
      }
      g.fillStyle = nuance(col, 0.12);
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        g.ellipse(r() * W, r() * H, 30 + r() * 50, 20 + r() * 30, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
      g.save();
      g.beginPath();
      g.moveTo(W, 60);
      g.lineTo(W - 70, 70);
      g.lineTo(W - 90, 120);
      g.lineTo(W - 60, 150);
      g.lineTo(W, 140);
      g.closePath();
      g.clip();
      g.fillStyle = "#b9a48e";
      g.fillRect(W - 100, 50, 100, 110);
      for (let y = 50, k = 0; y < 160; y += 16, k++) {
        for (let x = W - 100 - (k % 2) * 16; x < W; x += 32) {
          g.fillStyle = `hsl(12, 45%, ${42 + r() * 10}%)`;
          g.fillRect(x + 2, y + 2, 28, 12);
        }
      }
      g.restore();
      // fissure
      g.strokeStyle = "rgba(60,40,30,0.35)";
      g.lineWidth = 2;
      g.beginPath();
      let fx = 40;
      let fy = 40;
      g.moveTo(fx, fy);
      for (let k = 0; k < 8; k++) {
        fx += 6 + r() * 10;
        fy += 8 + r() * 10;
        g.lineTo(fx, fy);
      }
      g.stroke();
    }
    // coulures sous la fenêtre et salissures en bas
    g.fillStyle = "rgba(40,30,30,0.10)";
    for (let k = 0; k < 4; k++) {
      g.fillRect(330 + k * 26 + r() * 8, 396, 5 + r() * 4, 40 + r() * 60);
    }
    const bas = g.createLinearGradient(0, H - 110, 0, H);
    bas.addColorStop(0, "rgba(40,30,30,0)");
    bas.addColorStop(1, "rgba(40,30,30,0.32)");
    g.fillStyle = bas;
    g.fillRect(0, H - 110, W, 110);
    // ombre portée de la corniche sur le haut de la façade
    const haut = g.createLinearGradient(0, 0, 0, 120);
    haut.addColorStop(0, "rgba(30,20,20,0.5)");
    haut.addColorStop(0.45, "rgba(30,20,20,0.2)");
    haut.addColorStop(1, "rgba(30,20,20,0)");
    g.fillStyle = haut;
    g.fillRect(0, 0, W, 120);
  });

// Intérieur chaud vu par la fenêtre (4 variantes : lampe, bibliothèque, plante, télé ; 4 = mur nu avec
// un cadre, derrière lequel passe l'ombre d'un habitant).
const texInterieur = (v: number) =>
  toile(`interieur|${v}`, 128, 160, (g) => {
    const dg = g.createLinearGradient(0, 0, 0, 160);
    dg.addColorStop(0, "#ffe6a8");
    dg.addColorStop(1, "#ffa552");
    g.fillStyle = dg;
    g.fillRect(0, 0, 128, 160);
    g.fillStyle = "rgba(255,255,255,0.14)";
    for (let x = 0; x < 128; x += 16) {
      g.fillRect(x, 0, 7, 160);
    }
    const ombre = "rgba(120,55,15,0.55)";
    g.fillStyle = ombre;
    if (v === 0) {
      g.fillRect(28, 60, 4, 100);
      g.fillStyle = "#fff8de";
      g.beginPath();
      g.moveTo(14, 60);
      g.lineTo(46, 60);
      g.lineTo(38, 36);
      g.lineTo(22, 36);
      g.closePath();
      g.fill();
      g.fillStyle = ombre;
      g.fillRect(70, 30, 40, 30);
      g.fillStyle = "#ffd890";
      g.fillRect(75, 35, 30, 20);
    } else if (v === 1) {
      g.fillRect(12, 20, 104, 140);
      const cols = ["#d8503f", "#3f7fd8", "#e8b23a", "#4fa86a", "#a06ad8"];
      for (let y = 28; y < 150; y += 34) {
        for (let x = 18, k = 0; x < 106; x += 9, k++) {
          g.fillStyle = cols[(k + y) % cols.length];
          g.fillRect(x, y + (k % 3), 7, 26 - (k % 3));
        }
      }
    } else if (v === 2) {
      g.beginPath();
      g.arc(90, 50, 22, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffeec0";
      g.beginPath();
      g.arc(90, 50, 16, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(60,110,40,0.7)";
      for (let k = 0; k < 9; k++) {
        g.beginPath();
        g.ellipse(30 + Math.sin(k) * 14, 20 + k * 11, 12, 6, k, 0, Math.PI * 2);
        g.fill();
      }
    } else if (v === 4) {
      g.fillStyle = "rgba(150,70,20,0.35)";
      g.fillRect(14, 14, 34, 26);
      g.fillStyle = "#ffeec8";
      g.fillRect(18, 18, 26, 18);
      g.fillStyle = "rgba(120,55,15,0.25)";
      g.fillRect(0, 128, 128, 32);
    } else {
      g.fillStyle = "rgba(120,200,255,0.75)";
      g.fillRect(30, 40, 68, 46);
      g.fillStyle = ombre;
      g.fillRect(0, 110, 128, 50);
      g.beginPath();
      g.ellipse(64, 112, 64, 18, 0, 0, Math.PI * 2);
      g.fill();
    }
  });

// Plaque de numéro émaillée bleue (style plaque de rue française).
const texNumero = (num: number) =>
  toile(`numero|${num}`, 128, 96, (g) => {
    g.fillStyle = "#1f4fa8";
    g.beginPath();
    g.roundRect(4, 4, 120, 88, 16);
    g.fill();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(12, 12, 104, 72, 10);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.font = `bold 58px Helvetica, Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(String(num), 64, 51);
  });

const MOTS_PAILLASSON = ["BIENVENUE", "SALUT !", "COUCOU", "ESSUIE TES PIEDS", "ENTREZ !"];
const texPaillasson = (k: number) =>
  toile(`paillasson|${k}`, 256, 128, (g) => {
    const r = graine(77 + k);
    g.fillStyle = "#9a6a3a";
    g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(255,220,160,0.18)" : "rgba(60,30,10,0.18)";
      g.fillRect(r() * 256, r() * 128, 2, 3);
    }
    g.strokeStyle = "#5a3a1e";
    g.lineWidth = 8;
    g.strokeRect(10, 10, 236, 108);
    g.fillStyle = "#3a2410";
    g.textAlign = "center";
    g.textBaseline = "middle";
    const mot = MOTS_PAILLASSON[k % MOTS_PAILLASSON.length];
    g.font = `${mot.length > 10 ? 30 : 44}px ${policeAnton}`;
    g.fillText(mot, 128, 66);
  });

const texLiege = () =>
  toile("liege2", 512, 224, (g) => {
    const r = graine(4242);
    g.fillStyle = "#c39560";
    g.fillRect(0, 0, 512, 224);
    for (let i = 0; i < 14000; i++) {
      const v = r();
      g.fillStyle = v > 0.6 ? "rgba(95,58,28,0.30)" : v > 0.25 ? "rgba(235,195,140,0.30)" : "rgba(150,100,50,0.35)";
      g.fillRect(r() * 512, r() * 224, 1 + r() * 2, 1 + r() * 2);
    }
    // traces d'anciennes punaises
    g.fillStyle = "rgba(60,35,15,0.55)";
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(14 + r() * 484, 10 + r() * 204, 2, 0, Math.PI * 2);
      g.fill();
    }
  });

const texPersienne = () =>
  toile("persienne", 64, 128, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 128; y += 10) {
      g.fillStyle = "rgba(0,0,0,0.28)";
      g.fillRect(4, y, 56, 3);
      g.fillStyle = "rgba(255,255,255,0.8)";
      g.fillRect(4, y + 3, 56, 2);
    }
    g.strokeStyle = "rgba(0,0,0,0.25)";
    g.lineWidth = 6;
    g.strokeRect(3, 3, 58, 122);
  });

const texRideau = () =>
  toile("rideau", 64, 256, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 64, 256);
    for (let x = 0; x < 64; x += 16) {
      const dg = g.createLinearGradient(x, 0, x + 16, 0);
      dg.addColorStop(0, "rgba(0,0,0,0.22)");
      dg.addColorStop(0.5, "rgba(255,255,255,0)");
      dg.addColorStop(1, "rgba(0,0,0,0.12)");
      g.fillStyle = dg;
      g.fillRect(x, 0, 16, 256);
    }
    g.fillStyle = "rgba(0,0,0,0.15)";
    g.fillRect(0, 150, 64, 10);
  });

const texBallon = () =>
  toile("ballonFoot", 128, 64, (g) => {
    g.fillStyle = "#f6f3ec";
    g.fillRect(0, 0, 128, 64);
    g.fillStyle = "#1c1c22";
    for (let k = 0; k < 10; k++) {
      const x = (k % 5) * 26 + (k < 5 ? 6 : 19);
      const y = k < 5 ? 18 : 46;
      g.beginPath();
      for (let a = 0; a < 5; a++) {
        const t = (a / 5) * Math.PI * 2;
        g.lineTo(x + Math.cos(t) * 7, y + Math.sin(t) * 7);
      }
      g.fill();
    }
  });

const texFilet = () =>
  toile("filet", 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.strokeStyle = "rgba(255,255,255,0.85)";
    g.lineWidth = 2;
    for (let k = 0; k <= 128; k += 16) {
      g.beginPath();
      g.moveTo(k, 0);
      g.lineTo(k, 128);
      g.moveTo(0, k);
      g.lineTo(128, k);
      g.stroke();
    }
  });

const PORTES = ["#2f5f8a", "#b8323f", "#2f7a5a", "#6a4a3a", "#e0a030", "#5a3f7a", "#1f6f78"];
const BOISERIES = ["#eae0cc", "#e2d6c0", "#e8e4dc"]; // crème cassé : jamais de blanc pur derrière les têtes
const AUVENTS = ["#ff4d5e", "#2fa36b", "#3b7fd9", "#ffb020", "#8a5ad8"];
const TISSUS = ["#ff8fa3", "#ffd86b", "#9fe0c9", "#c8b6ff", "#ff9e6b", "#f4f0e8"];
const FLEURS = ["#ff4d5e", "#ffd23f", "#ff8fd8", "#ffffff", "#ff9a3a", "#b07cff"];
const TOITS = ["#c8553d", "#4a5f7a", "#3f7a5a", "#8a4a6a"];

type Theme = "foot" | "chant" | "bowling" | "chat" | "facteur" | null;
const themeDe = (c?: Commentaire | null): Theme => {
  const t = (c?.texte ?? "").toLowerCase();
  if (/foot|ballon|goal/.test(t)) {
    return "foot";
  }
  if (/chant|musique|micro|rappeu|guitar/.test(t)) {
    return "chant";
  }
  if (/bowling|quille/.test(t)) {
    return "bowling";
  }
  if (/(^|[^a-zà-ÿ])(chat|chats|chaton|minou)([^a-zà-ÿ]|$)/.test(t)) {
    return "chat";
  }
  if (/facteur|courrier|lettre|colis|poste/.test(t)) {
    return "facteur";
  }
  return null;
};
type Objet = "velo" | "poubelles" | "chaise" | "pots" | "etendoir" | "guirlande";
const OBJETS: Objet[] = ["velo", "poubelles", "chaise", "pots", "etendoir", "guirlande"];

// ── Petits objets qui racontent l'habitant (coordonnées locales de la maison, façade en z = 0,25) ──

const Velo: React.FC<{ readonly p: V3; readonly c: string; readonly panier?: boolean }> = ({ p, c, panier }) => (
  <group position={p as [number, number, number]} rotation={[-0.09, 0, 0]}>
    {[-0.36, 0.36].map((x) => (
      <group key={x}>
        <Forme g="roue" c="#26262c" p={[x, 0.23, 0]} s={[0.21, 0.21, 0.21]} rug={0.7} ombre />
        <Forme g="boule" c="#b8bec8" p={[x, 0.23, 0]} s={[0.035, 0.035, 0.035]} rug={0.3} />
      </group>
    ))}
    <Barre a={[-0.36, 0.23]} b={[-0.06, 0.24]} c={c} />
    <Barre a={[-0.36, 0.23]} b={[-0.12, 0.52]} c={c} />
    <Barre a={[-0.06, 0.24]} b={[-0.14, 0.58]} c={c} />
    <Barre a={[-0.12, 0.52]} b={[0.26, 0.54]} c={c} />
    <Barre a={[-0.06, 0.24]} b={[0.26, 0.54]} c={c} />
    <Barre a={[0.36, 0.23]} b={[0.27, 0.66]} c={c} />
    <Bloc t={[0.2, 0.05, 0.11]} c="#2a2228" p={[-0.15, 0.61, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.04, 0.04, 0.38]} c="#3a3a40" p={[0.28, 0.67, 0]} arrondi={0.015} ombre={false} />
    {panier ? (
      <group position={[0.44, 0.6, 0]}>
        <Bloc t={[0.26, 0.17, 0.26]} c="#b8864a" arrondi={0.03} ombre={false} />
        {[-0.06, 0, 0.06].map((x, k) => (
          <Bloc key={x} t={[0.04, 0.14, 0.18]} c={["#ffffff", "#f4e6c0", "#dfe8ff"][k]} p={[x, 0.1 + k * 0.01, 0]} r={[0, 0, (k - 1) * 0.2]} arrondi={0.01} ombre={false} />
        ))}
      </group>
    ) : null}
  </group>
);

const Poubelle: React.FC<{ readonly p: V3; readonly c: string; readonly couvercle: string; readonly ouverte?: boolean }> = ({ p, c, couvercle, ouverte }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.34, 0.5, 0.34]} c={c} p={[0, 0.27, 0]} arrondi={0.05} />
    <Bloc t={[0.3, 0.04, 0.02]} c={nuance(c, -0.25)} p={[0, 0.38, 0.17]} arrondi={0.01} ombre={false} />
    <group position={[0, 0.53, -0.17]} rotation={[ouverte ? -0.5 : 0, 0, 0]}>
      <Bloc t={[0.38, 0.06, 0.38]} c={couvercle} p={[0, 0.02, 0.17]} arrondi={0.03} ombre={false} />
    </group>
    {ouverte ? <Forme g="boule" c="#24242a" p={[0.02, 0.56, 0.02]} s={[0.13, 0.1, 0.13]} rug={0.35} /> : null}
    {[-0.12, 0.12].map((x) => (
      <Forme key={x} g="cyl" c="#1e1e22" p={[x, 0.04, -0.15]} s={[0.04, 0.04, 0.04]} r={[0, 0, Math.PI / 2]} />
    ))}
  </group>
);

const Chaise: React.FC<{ readonly p: V3; readonly r: number; readonly c: string }> = ({ p, r, c }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]}>
    <Bloc t={[0.36, 0.05, 0.34]} c={c} p={[0, 0.42, 0]} arrondi={0.02} />
    {[-0.15, 0.15].flatMap((x) => [-0.14, 0.14].map((z) => <Bloc key={`${x}${z}`} t={[0.035, 0.42, 0.035]} c={nuance(c, -0.2)} p={[x, 0.21, z]} arrondi={0.012} ombre={false} />))}
    <Bloc t={[0.36, 0.36, 0.04]} c={c} p={[0, 0.66, -0.16]} r={[-0.12, 0, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.3, 0.06, 0.24]} c="#ff9fb0" p={[0, 0.47, 0.01]} arrondi={0.03} ombre={false} />
  </group>
);

const Pot: React.FC<{ readonly p: V3; readonly e: number; readonly plante: number }> = ({ p, e, plante }) => (
  <group position={p as [number, number, number]}>
    <Forme g="pot" c="#c8653d" p={[0, 0.12 * e, 0]} s={[0.12 * e, 0.24 * e, 0.12 * e]} rug={0.9} ombre />
    <Forme g="cyl" c="#b55a35" p={[0, 0.235 * e, 0]} s={[0.13 * e, 0.035 * e, 0.13 * e]} rug={0.9} />
    {plante === 0 ? (
      [0, 1, 2, 3].map((k) => <Forme key={k} g="boule" c={k % 2 ? "#3f9a4a" : "#56b85a"} p={[Math.cos(k * 1.7) * 0.07 * e, (0.34 + (k % 2) * 0.08) * e, Math.sin(k * 1.7) * 0.07 * e]} s={[0.1 * e, 0.09 * e, 0.1 * e]} />)
    ) : plante === 1 ? (
      <>
        <Forme g="cyl" c="#4f9a4f" p={[0, 0.4 * e, 0]} s={[0.06 * e, 0.3 * e, 0.06 * e]} />
        <Forme g="boule" c="#4f9a4f" p={[0, 0.55 * e, 0]} s={[0.06 * e, 0.06 * e, 0.06 * e]} />
        <Forme g="cyl" c="#4f9a4f" p={[0.08 * e, 0.42 * e, 0]} s={[0.035 * e, 0.12 * e, 0.035 * e]} />
        <Forme g="boule" c="#ff6fa1" p={[0, 0.62 * e, 0]} s={[0.035 * e, 0.035 * e, 0.035 * e]} em="#c03060" />
      </>
    ) : (
      [0, 1, 2, 3, 4].map((k) => <Forme key={k} g="cone" c="#3f8f4a" p={[Math.cos(k * 1.3) * 0.04 * e, 0.42 * e, Math.sin(k * 1.3) * 0.04 * e]} s={[0.045 * e, 0.36 * e, 0.025 * e]} r={[Math.sin(k * 1.3) * 0.35, k, Math.cos(k * 1.3) * -0.35]} />)
    )}
  </group>
);

const Etendoir: React.FC<{ readonly p: V3; readonly n: number }> = ({ p, n }) => {
  const linge = ["#ff6f7f", "#6fb8ff", "#ffe06b", "#ffffff", "#8fe0a0", "#c9a6ff"];
  return (
    <group position={p as [number, number, number]}>
      {[-0.38, 0.38].map((x) => (
        <group key={x}>
          <Bloc t={[0.03, 0.9, 0.03]} c="#d8dde4" p={[x, 0.42, 0.12]} r={[0.28, 0, 0]} arrondi={0.01} ombre={false} />
          <Bloc t={[0.03, 0.9, 0.03]} c="#d8dde4" p={[x, 0.42, -0.12]} r={[-0.28, 0, 0]} arrondi={0.01} ombre={false} />
        </group>
      ))}
      {[-0.1, 0.1].map((z) => (
        <Bloc key={z} t={[0.8, 0.02, 0.02]} c="#d8dde4" p={[0, 0.84, z]} arrondi={0.008} ombre={false} />
      ))}
      {/* t-shirt, chaussettes, serviette */}
      <group position={[-0.18, 0.62, 0.1]}>
        <Bloc t={[0.28, 0.32, 0.02]} c={linge[n % 6]} arrondi={0.01} />
        <Bloc t={[0.44, 0.1, 0.02]} c={linge[n % 6]} p={[0, 0.11, 0]} arrondi={0.01} ombre={false} />
      </group>
      {[0.1, 0.2].map((x, k) => (
        <Bloc key={x} t={[0.07, 0.22, 0.02]} c={linge[(n + 2 + k) % 6]} p={[x, 0.72, -0.1]} arrondi={0.02} ombre={false} />
      ))}
      <Bloc t={[0.22, 0.4, 0.02]} c={linge[(n + 4) % 6]} p={[0.25, 0.64, 0.1]} arrondi={0.01} />
    </group>
  );
};

const GuirlandeFacade: React.FC<{ readonly n: number }> = ({ n }) => {
  const frame = useCurrentFrame();
  const cols = ["#ffd86b", "#ff8fa3", "#7fe0ff", "#9fff8a"];
  return (
    <>
      {Array.from({ length: 13 }).map((_, k) => {
        const t = k / 12;
        const x = -1.12 + t * 2.24;
        const y = 2.83 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.12;
        const c = cols[(k + n) % cols.length];
        const on = (Math.floor(frame / 10) + k) % 4 !== 0;
        return <Forme key={k} g="boule" c={c} p={[x, y, 0.4]} s={[0.035, 0.045, 0.035]} rug={0.3} em={on ? c : undefined} />;
      })}
    </>
  );
};

const ObjetsTheme: React.FC<{ readonly theme: Theme; readonly n: number; readonly couleur: string }> = ({ theme, n, couleur }) => {
  if (theme === "foot") {
    return (
      <>
        {/* mini cage de foot + ballon + plots */}
        <group position={[0.72, 0, 0.62]}>
          {[-0.42, 0.42].map((x) => (
            <Forme key={x} g="cyl" c="#ffffff" p={[x, 0.3, 0.15]} s={[0.025, 0.6, 0.025]} rug={0.4} ombre />
          ))}
          <Forme g="cyl" c="#ffffff" p={[0, 0.6, 0.15]} s={[0.025, 0.86, 0.025]} r={[0, 0, Math.PI / 2]} rug={0.4} />
          <Plaque tex={texFilet()} l={0.84} h={0.6} p={[0, 0.3, -0.12]} transparent />
          <Plaque tex={texFilet()} l={0.84} h={0.4} p={[0, 0.6, 0.02]} r={[Math.PI / 2 - 0.25, 0, 0]} transparent />
        </group>
        <mesh geometry={G.boule} material={matTex(texBallon(), { rug: 0.5 })} position={[0.3, 0.12, 0.98]} scale={0.12} rotation={[0.4, n, 0.2]} castShadow />
        <Forme g="cone" c="#ff7a1a" p={[1.12, 0.09, 1.0]} s={[0.07, 0.18, 0.07]} rug={0.5} />
        <Forme g="cone" c="#ff7a1a" p={[0.05, 0.09, 1.02]} s={[0.07, 0.18, 0.07]} rug={0.5} />
      </>
    );
  }
  if (theme === "chant") {
    return (
      <>
        {/* micro sur pied + petite enceinte */}
        <group position={[0.42, 0, 0.78]}>
          <Forme g="cyl" c="#2a2a30" p={[0, 0.015, 0]} s={[0.13, 0.03, 0.13]} rug={0.4} />
          <Forme g="cyl" c="#3a3a42" p={[0, 0.62, 0]} s={[0.018, 1.22, 0.018]} rug={0.3} />
          <group position={[0, 1.22, 0]} rotation={[0.5, 0, 0]}>
            <Forme g="cyl" c="#2a2a30" p={[0, 0.06, 0]} s={[0.026, 0.14, 0.026]} rug={0.3} />
            <Forme g="boule" c="#c8ccd2" p={[0, 0.16, 0]} s={[0.05, 0.06, 0.05]} rug={0.35} />
          </group>
        </group>
        <group position={[0.95, 0, 0.6]} rotation={[0, -0.35, 0]}>
          <Bloc t={[0.42, 0.48, 0.3]} c="#26222c" p={[0, 0.24, 0]} arrondi={0.04} />
          <Forme g="cyl" c="#4a4452" p={[0, 0.2, 0.15]} s={[0.13, 0.02, 0.13]} r={[Math.PI / 2, 0, 0]} />
          <Forme g="cyl" c="#14121a" p={[0, 0.2, 0.162]} s={[0.07, 0.02, 0.07]} r={[Math.PI / 2, 0, 0]} />
          {[-0.12, 0, 0.12].map((x) => (
            <Forme key={x} g="boule" c="#e8c25a" p={[x, 0.41, 0.15]} s={[0.022, 0.022, 0.022]} rug={0.3} />
          ))}
          <Bloc t={[0.06, 0.03, 0.01]} c="#7cff6b" p={[0.15, 0.41, 0.152]} emissif="#3ad04a" arrondi={0.005} ombre={false} />
        </group>
      </>
    );
  }
  if (theme === "bowling") {
    return (
      <>
        {[
          [0.38, 0.86],
          [0.6, 0.9],
          [0.49, 0.72],
        ].map(([x, z], k) => (
          <group key={k} position={[x, 0, z]} rotation={[0, 0, k === 2 ? 0 : 0]}>
            <mesh geometry={G.quille} material={matiere("#f6f3ec", 0.35)} scale={1.2} castShadow receiveShadow />
            <Forme g="cyl" c="#e8364f" p={[0, 0.335, 0]} s={[0.046, 0.026, 0.046]} rug={0.35} />
          </group>
        ))}
        {/* une quille tombée */}
        <group position={[0.88, 0.07, 0.86]} rotation={[0, 0.7, Math.PI / 2]}>
          <mesh geometry={G.quille} material={matiere("#f6f3ec", 0.35)} scale={1.2} position={[0, -0.24, 0]} receiveShadow />
        </group>
        <group position={[1.0, 0.13, 0.55]} rotation={[0.3, 0.8, 0]}>
          <Forme g="boule" c="#7a3fd0" p={[0, 0, 0]} s={[0.13, 0.13, 0.13]} rug={0.15} ombre />
          {[
            [-0.03, 0.06],
            [0.03, 0.06],
            [0, 0.0],
          ].map(([x, y], k) => (
            <Forme key={k} g="boule" c="#140e1e" p={[x, y, 0.118]} s={[0.018, 0.018, 0.012]} />
          ))}
        </group>
      </>
    );
  }
  if (theme === "chat") {
    const pelage = n % 2 ? "#f0a050" : "#9aa0aa";
    return (
      <>
        {/* le chat assis à côté des marches, sa gamelle et une pelote */}
        <group position={[0.42, 0, 0.78]} rotation={[0, -0.35, 0]}>
          <Bloc t={[0.24, 0.26, 0.32]} c={pelage} p={[0, 0.15, 0]} arrondi={0.09} />
          <Bloc t={[0.24, 0.21, 0.2]} c={pelage} p={[0, 0.37, 0.08]} arrondi={0.07} />
          {[-0.07, 0.07].map((x) => (
            <Forme key={x} g="cone" c={pelage} p={[x, 0.5, 0.08]} s={[0.045, 0.08, 0.035]} r={[0, 0, x > 0 ? -0.25 : 0.25]} />
          ))}
          {[-0.05, 0.05].map((x) => (
            <Forme key={x} g="boule" c="#1c1a22" p={[x, 0.39, 0.18]} s={[0.022, 0.03, 0.012]} rug={0.2} />
          ))}
          <Forme g="boule" c="#ff8fa3" p={[0, 0.34, 0.185]} s={[0.016, 0.012, 0.01]} />
          <Bloc t={[0.06, 0.06, 0.3]} c={nuance(pelage, -0.15)} p={[0.12, 0.05, -0.12]} r={[0, -0.6, 0]} arrondi={0.03} ombre={false} />
          {n % 2 ? [0, 1, 2].map((k) => <Bloc key={k} t={[0.25, 0.03, 0.02]} c={nuance(pelage, -0.25)} p={[0, 0.12 + k * 0.07, 0.161]} arrondi={0.01} ombre={false} />) : null}
        </group>
        <Forme g="cyl" c="#3b7fd9" p={[0.78, 0.035, 0.92]} s={[0.1, 0.07, 0.1]} rug={0.35} />
        <Forme g="cyl" c="#c87a3a" p={[0.78, 0.07, 0.92]} s={[0.085, 0.01, 0.085]} />
        <Forme g="boule" c="#ff6fa1" p={[1.05, 0.07, 0.95]} s={[0.07, 0.07, 0.07]} rug={0.95} />
      </>
    );
  }
  if (theme === "facteur") {
    return (
      <>
        <Velo p={[0.7, 0, 0.5]} c="#ffc21a" panier />
        {/* colis empilés près des marches */}
        <Bloc t={[0.3, 0.22, 0.26]} c="#c89a62" p={[0.25, 0.11, 0.98]} arrondi={0.02} />
        <Bloc t={[0.22, 0.16, 0.2]} c="#b88a52" p={[0.27, 0.3, 0.98]} r={[0, 0.3, 0]} arrondi={0.02} />
        <Bloc t={[0.31, 0.03, 0.05]} c="#e8d8a8" p={[0.25, 0.22, 0.98]} arrondi={0.01} ombre={false} />
      </>
    );
  }
  void couleur;
  return null;
};

const ObjetGenerique: React.FC<{ readonly o: Objet; readonly n: number; readonly couleur: string }> = ({ o, n, couleur }) => {
  if (o === "velo") {
    return <Velo p={[0.68, 0, 0.5]} c={["#e8364f", "#2f7fe0", "#2fbf6f", "#ff9a3a"][n % 4]} />;
  }
  if (o === "poubelles") {
    return (
      <>
        <Poubelle p={[0.62, 0, 0.55]} c="#3f7a4a" couvercle="#2f5f3a" />
        <Poubelle p={[0.99, 0, 0.58]} c="#6a7480" couvercle="#ffc21a" ouverte />
        <Bloc t={[0.16, 0.03, 0.22]} c="#f4f0e8" p={[0.4, 0.015, 0.9]} r={[0, 0.5, 0]} arrondi={0.01} ombre={false} />
      </>
    );
  }
  if (o === "chaise") {
    return (
      <>
        <Chaise p={[0.75, 0, 0.66]} r={-0.45} c={["#e8f0f6", "#ffd86b", "#7fd0b0"][n % 3]} />
        <Bloc t={[0.28, 0.26, 0.24]} c="#a0703f" p={[1.08, 0.13, 0.82]} arrondi={0.02} />
        <Forme g="cyl" c="#ffffff" p={[1.04, 0.3, 0.82]} s={[0.04, 0.08, 0.04]} rug={0.3} />
        <Forme g="cyl" c="#5a3018" p={[1.04, 0.335, 0.82]} s={[0.032, 0.012, 0.032]} rug={0.2} />
      </>
    );
  }
  if (o === "pots") {
    return (
      <>
        <Pot p={[0.4, 0, 0.62]} e={1.25} plante={(n + 1) % 3} />
        <Pot p={[0.78, 0, 0.72]} e={0.85} plante={n % 3} />
        <Pot p={[1.06, 0, 0.6]} e={1.05} plante={(n + 2) % 3} />
        {/* arrosoir */}
        <group position={[0.62, 0, 0.95]} rotation={[0, 0.6, 0]}>
          <Forme g="cyl" c="#4fb8c8" p={[0, 0.1, 0]} s={[0.08, 0.2, 0.08]} rug={0.35} />
          <Forme g="cyl" c="#4fb8c8" p={[0.12, 0.14, 0]} s={[0.015, 0.2, 0.015]} r={[0, 0, -0.9]} rug={0.35} />
        </group>
      </>
    );
  }
  if (o === "etendoir") {
    return <Etendoir p={[0.72, 0, 0.66]} n={n} />;
  }
  void couleur;
  return <GuirlandeFacade n={n} />;
};

const SOL = 0.07; // dessus du trottoir (RueStructure)

// Couleur plafonnée en clarté (TSL, sRGB) : corniches et bandeaux qui ne brûlent plus derrière les têtes.
const plafonne = (hex: string, maxL: number) => {
  const n = parseInt(hex.slice(1), 16);
  const rr = ((n >> 16) & 255) / 255;
  const gg = ((n >> 8) & 255) / 255;
  const bb = (n & 255) / 255;
  const mx = Math.max(rr, gg, bb);
  const mn = Math.min(rr, gg, bb);
  const l = (mx + mn) / 2;
  if (l <= maxL) {
    return hex;
  }
  const d = mx - mn;
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const hue = d === 0 ? 0 : mx === rr ? ((gg - bb) / d + 6) % 6 : mx === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
  const c = (1 - Math.abs(2 * maxL - 1)) * sat;
  const x = c * (1 - Math.abs((hue % 2) - 1));
  const m = maxL - c / 2;
  const [r1, g1, b1] = hue < 1 ? [c, x, 0] : hue < 2 ? [x, c, 0] : hue < 3 ? [0, c, x] : hue < 4 ? [0, x, c] : hue < 5 ? [x, 0, c] : [c, 0, x];
  const v = (k: number) => Math.round((k + m) * 255);
  return `#${((v(r1) << 16) | (v(g1) << 8) | v(b1)).toString(16).padStart(6, "0")}`;
};

// Petite étiquette de nom sur la boîte aux lettres (reprend le @pseudo de la carte).
const texEtiquette = (pseudo: string) =>
  toile(`etiquetteBal|${pseudo}`, 256, 64, (g) => {
    g.fillStyle = "#f6f1e2";
    g.beginPath();
    g.roundRect(2, 2, 252, 60, 8);
    g.fill();
    g.strokeStyle = "#8a7a5a";
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = "#1a2350";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let t = pseudo;
    let taille = 40;
    g.font = `bold ${taille}px Helvetica, Arial, sans-serif`;
    while (g.measureText(t).width > 232 && taille > 26) {
      taille -= 2;
      g.font = `bold ${taille}px Helvetica, Arial, sans-serif`;
    }
    while (g.measureText(t).width > 232 && t.length > 4) {
      t = t.slice(0, -2) + "…";
    }
    g.fillText(t, 128, 34);
  });

// Ombre d'un habitant derrière le voilage (masque flou : tête carrée façon blocs + épaules).
const texSilhouette = () =>
  toile("silhouetteHabitant", 128, 192, (g) => {
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 128, 192);
    g.shadowColor = "#ffffff";
    g.shadowBlur = 6;
    g.shadowOffsetX = 1000;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.roundRect(34 - 1000, 18, 60, 58, 10);
    g.fill();
    g.beginPath();
    g.roundRect(14 - 1000, 84, 100, 120, 22);
    g.fill();
  });
let matSilhouetteCache: THREE.Material | null = null;
const matSilhouette = () => {
  if (!matSilhouetteCache) {
    matSilhouetteCache = new THREE.MeshBasicMaterial({ alphaMap: texSilhouette(), color: "#26100a", transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  }
  return matSilhouetteCache;
};
let matVoilageCache: THREE.Material | null = null;
const matVoilage = () => {
  if (!matVoilageCache) {
    matVoilageCache = new THREE.MeshBasicMaterial({ color: "#fff1d6", transparent: true, opacity: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  }
  return matVoilageCache;
};

// Vie derrière la fenêtre : l'ombre d'un habitant qui passe derrière le voilage, ou une lampe qui
// s'allume et s'éteint lentement (une maison sur trois chacune).
const VieFenetre: React.FC<{ readonly n: number; readonly x: number; readonly y: number }> = ({ n, x, y }) => {
  const frame = useCurrentFrame();
  const sorte = n % 3;
  const voile = useMemo(() => (sorte === 2 ? new THREE.MeshBasicMaterial({ color: "#1c0e06", transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }) : null), [sorte]);
  if (sorte === 1) {
    const dx = Math.sin(frame / 75 + n * 1.3) * 0.08;
    const dy = Math.abs(Math.sin(frame / 9)) * 0.006;
    return (
      <>
        <mesh geometry={G.plan} material={matSilhouette()} position={[x + dx, y - 0.11 + dy, 0.298]} scale={[0.34, 0.5, 1]} />
        <mesh geometry={G.plan} material={matVoilage()} position={[x, y - 0.02, 0.3]} scale={[0.34, 0.72, 1]} />
      </>
    );
  }
  if (voile) {
    // cycle d'environ 9 s : allumée, s'éteint doucement, éteinte, se rallume
    const cyc = (Math.sin(frame / 43 + n * 2.1) + 1) / 2;
    const t = Math.min(1, Math.max(0, (cyc - 0.25) / 0.5));
    voile.opacity = 0.68 * t * t * (3 - 2 * t);
    return <mesh geometry={G.plan} material={voile} position={[x, y, 0.297]} scale={[0.6, 0.76, 1]} />;
  }
  return null;
};

const MaisonDetaillee: React.FC<{ readonly p: V3; readonly n: number; readonly c?: Commentaire; readonly col: string; readonly ouverte: number; readonly lumiere: boolean; readonly habitant?: Commentaire | null }> = ({ p, n, c, col, ouverte, lumiere, habitant }) => {
  const H = (k: number) => hasard(n * 7.31 + k * 3.17 + 0.5);
  const style = STYLES[Math.floor(H(1) * STYLES.length)];
  const boiserie = BOISERIES[Math.floor(H(2) * BOISERIES.length)];
  const porte = PORTES[(n * 3 + Math.floor(H(3) * 2)) % PORTES.length];
  const auventToile = H(4) > 0.35;
  const auvent = AUVENTS[(n + Math.floor(H(5) * 3)) % AUVENTS.length];
  const tissu = TISSUS[Math.floor(H(6) * TISSUS.length)];
  const toit = TOITS[Math.floor(H(7) * TOITS.length)];
  const vitree = H(8) > 0.5;
  const gauche = H(9) > 0.5; // côté de la gouttière
  const theme = themeDe(habitant);
  const objet = OBJETS[(n + Math.floor(H(10) * 6)) % OBJETS.length];
  const DX = -0.45; // porte
  const WX = 0.66; // fenêtre
  const WY = 1.5;
  const sombre = nuance(col, -0.35);
  return (
    <group position={p as [number, number, number]}>
      {/* volume, façade dessinée, soubassement, pilastres, corniche */}
      <Bloc t={[2.5, 3.0, 0.5]} c={col} p={[0, 1.5, 0]} arrondi={0.06} />
      <Plaque tex={texFacade(style, col)} l={2.38} h={2.88} p={[0, 1.56, 0.252]} teinte="#d2d2d2" />
      <Bloc t={[2.58, 0.24, 0.58]} c="#8d8780" p={[0, 0.12, 0.01]} arrondi={0.04} />
      {[-1.2, 1.2].map((x) => (
        <Bloc key={x} t={[0.13, 2.8, 0.56]} c={nuance(boiserie, -0.14)} p={[x, 1.62, 0]} rugosite={0.9} arrondi={0.04} />
      ))}
      {/* bandeau et corniche mats et sombres : ils ne doivent pas faire de bande claire derrière les têtes */}
      <Bloc t={[2.62, 0.14, 0.6]} c={plafonne(sombre, 0.3)} p={[0, 2.9, 0.04]} rugosite={0.9} arrondi={0.04} ombre={false} />
      <Bloc t={[2.74, 0.2, 0.72]} c={plafonne(nuance(col, -0.25), 0.36)} p={[0, 3.06, 0.1]} rugosite={0.9} arrondi={0.05} />
      {/* denticules sous la corniche */}
      {Array.from({ length: 11 }).map((_, k) => (
        <Bloc key={k} t={[0.1, 0.07, 0.06]} c={plafonne(boiserie, 0.5)} p={[-1.15 + k * 0.23, 2.93, 0.44]} rugosite={0.9} arrondi={0.015} ombre={false} />
      ))}
      <Bloc t={[2.8, 0.08, 0.76]} c={toit} p={[0, 3.19, 0.08]} arrondi={0.03} ombre={false} />
      {/* gouttière + descente */}
      <Forme g="cyl" c="#5e666f" p={[0, 2.92, 0.5]} s={[0.04, 2.7, 0.04]} r={[0, 0, Math.PI / 2]} rug={0.7} />
      <group position={[gauche ? -1.2 : 1.2, 0, 0.36]}>
        <Forme g="cyl" c="#9aa4ae" p={[0, 1.55, 0]} s={[0.032, 2.7, 0.032]} rug={0.35} />
        <Bloc t={[0.12, 0.12, 0.16]} c="#8a949e" p={[0, 2.86, 0.06]} arrondi={0.03} ombre={false} />
        <Bloc t={[0.07, 0.07, 0.2]} c="#8a949e" p={[0, 0.2, 0.08]} r={[0.5, 0, 0]} arrondi={0.03} ombre={false} />
        {[0.8, 1.7, 2.5].map((y) => (
          <Bloc key={y} t={[0.08, 0.025, 0.05]} c="#6a747e" p={[0, y, -0.02]} arrondi={0.01} ombre={false} />
        ))}
      </group>
      {/* porte : encadrement, intérieur chaud derrière, battant avec panneaux, poignée, numéro */}
      <Bloc t={[0.9, 1.8, 0.02]} c="#3a2416" p={[DX, 1.17, 0.255]} emissif="#6a3a14" arrondi={0.005} ombre={false} />
      {[-0.5, 0.5].map((s) => (
        <Bloc key={s} t={[0.09, 1.94, 0.1]} c={boiserie} p={[DX + s, 1.22, 0.29]} arrondi={0.03} ombre={false} />
      ))}
      <Bloc t={[1.16, 0.13, 0.12]} c={boiserie} p={[DX, 2.16, 0.3]} arrondi={0.03} ombre={false} />
      <group position={[DX - 0.44, 1.17, 0.29]} rotation={[0, -ouverte * 1.7, 0]}>
        <Bloc t={[0.88, 1.8, 0.07]} c={porte} p={[0.44, 0, 0]} arrondi={0.025} />
        {vitree ? (
          <>
            <Bloc t={[0.62, 0.56, 0.02]} c={nuance(porte, -0.2)} p={[0.44, 0.42, 0.04]} arrondi={0.02} ombre={false} />
            <Plaque tex={texInterieur((n + 2) % 4)} l={0.52} h={0.46} p={[0.44, 0.42, 0.052]} lumineux />
            <Bloc t={[0.03, 0.46, 0.02]} c={nuance(porte, -0.2)} p={[0.44, 0.42, 0.06]} arrondi={0.008} ombre={false} />
            <Bloc t={[0.52, 0.03, 0.02]} c={nuance(porte, -0.2)} p={[0.44, 0.42, 0.06]} arrondi={0.008} ombre={false} />
          </>
        ) : (
          <Bloc t={[0.6, 0.62, 0.03]} c={nuance(porte, -0.12)} p={[0.44, 0.4, 0.04]} arrondi={0.03} ombre={false} />
        )}
        <Bloc t={[0.6, 0.62, 0.03]} c={nuance(porte, -0.12)} p={[0.44, -0.42, 0.04]} arrondi={0.03} ombre={false} />
        <Forme g="boule" c="#e8c25a" p={[0.78, -0.02, 0.07]} s={[0.045, 0.045, 0.045]} rug={0.25} />
        <Bloc t={[0.22, 0.04, 0.02]} c="#c8a24a" p={[0.44, -0.05, 0.045]} rugosite={0.3} arrondi={0.01} ombre={false} />
      </group>
      <Plaque tex={texNumero(n + 1)} l={0.24} h={0.18} p={[DX, 2.33, 0.262]} />
      {/* marches + paillasson */}
      <Bloc t={[1.14, 0.27, 0.42]} c="#b9b2a6" p={[DX, 0.135, 0.46]} arrondi={0.03} />
      <Bloc t={[1.14, 0.1, 0.3]} c="#a59e93" p={[DX, 0.12, 0.8]} arrondi={0.03} />
      <Plaque tex={texPaillasson(n)} l={0.62} h={0.3} p={[DX, 0.272, 0.47]} r={[-Math.PI / 2, 0, 0]} />
      {/* applique + boîte aux lettres, côté fenêtre (loin du côté où jouent les persos) */}
      <group position={[0.19, 1.9, 0.27]}>
        <Bloc t={[0.07, 0.14, 0.03]} c="#2a2a30" arrondi={0.01} ombre={false} />
        <Bloc t={[0.03, 0.03, 0.1]} c="#2a2a30" p={[0, 0, 0.05]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.11, 0.15, 0.11]} c="#e8c890" p={[0, -0.02, 0.12]} emissif="#d0882c" arrondi={0.02} ombre={false} />
        <Bloc t={[0.14, 0.04, 0.14]} c="#2a2a30" p={[0, 0.075, 0.12]} arrondi={0.015} ombre={false} />
      </group>
      <group position={[0.31, 0.74, 0.33]}>
        <Bloc t={[0.4, 0.3, 0.13]} c={["#d8a018", "#3b6fc0", "#2a8f5c", "#c8303f"][n % 4]} rugosite={0.6} arrondi={0.035} />
        <Bloc t={[0.44, 0.04, 0.16]} c={nuance(["#d8a018", "#3b6fc0", "#2a8f5c", "#c8303f"][n % 4], -0.3)} p={[0, 0.165, 0.01]} arrondi={0.015} ombre={false} />
        <Bloc t={[0.22, 0.025, 0.01]} c="#1a1420" p={[0, 0.09, 0.066]} arrondi={0.006} ombre={false} />
        {habitant ? <Plaque tex={texEtiquette(habitant.pseudo)} l={0.32} h={0.08} p={[0, -0.03, 0.068]} /> : <Bloc t={[0.2, 0.05, 0.01]} c="#f6f1e2" p={[0, -0.03, 0.066]} arrondi={0.005} ombre={false} />}
        <Forme g="boule" c="#c8ccd2" p={[0.15, -0.1, 0.07]} s={[0.018, 0.018, 0.012]} rug={0.3} />
        {theme === "facteur" ? [0, 1, 2].map((k) => <Bloc key={k} t={[0.16, 0.11, 0.012]} c={["#ffffff", "#f4e6c0", "#dfe8ff"][k]} p={[k * 0.05 - 0.05, 0.2 + k * 0.01, 0.03 - k * 0.03]} r={[0, 0, 0.25 - k * 0.25]} arrondi={0.005} ombre={false} />) : null}
      </group>
      {/* fenêtre : intérieur chaud, rideaux, croisillons, appui, jardinière */}
      <Bloc t={[0.74, 0.9, 0.05]} c={boiserie} p={[WX, WY, 0.265]} arrondi={0.02} ombre={false} />
      <Plaque tex={texInterieur(n % 3 === 1 ? 4 : (n + Math.floor(H(11) * 4)) % 4)} l={0.6} h={0.76} p={[WX, WY, 0.292]} lumineux />
      <VieFenetre n={n} x={WX} y={WY} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bloc t={[0.14, 0.66, 0.03]} c={tissu} p={[WX + s * 0.22, WY - 0.02, 0.305]} arrondi={0.015} ombre={false} />
          <Plaque tex={texRideau()} l={0.13} h={0.64} p={[WX + s * 0.22, WY - 0.02, 0.322]} teinte={tissu} />
        </group>
      ))}
      <Bloc t={[0.62, 0.11, 0.035]} c={nuance(tissu, -0.12)} p={[WX, WY + 0.32, 0.31]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.03, 0.76, 0.03]} c={boiserie} p={[WX, WY, 0.315]} arrondi={0.01} ombre={false} />
      <Bloc t={[0.6, 0.03, 0.03]} c={boiserie} p={[WX, WY + 0.1, 0.315]} arrondi={0.01} ombre={false} />
      {[
        [0, 0.42, 0.74, 0.08],
        [0, -0.42, 0.74, 0.08],
        [-0.33, 0, 0.08, 0.9],
        [0.33, 0, 0.08, 0.9],
      ].map(([x, y, l, h], k) => (
        <Bloc key={k} t={[l, h, 0.06]} c={boiserie} p={[WX + x, WY + y, 0.3]} arrondi={0.02} ombre={false} />
      ))}
      <Bloc t={[0.86, 0.06, 0.18]} c={boiserie} p={[WX, WY - 0.48, 0.33]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.7, 0.15, 0.17]} c="#8a5a32" p={[WX, WY - 0.38, 0.43]} arrondi={0.03} ombre={false} />
      {[-0.27, -0.16, -0.05, 0.06, 0.17, 0.27].map((x, k) => (
        <group key={x}>
          <Bloc t={[0.08, 0.05, 0.04]} c={k % 2 ? "#3f8f4a" : "#56b85a"} p={[WX + x + 0.03, WY - 0.28, 0.48]} r={[0, 0, k % 2 ? 0.5 : -0.5]} arrondi={0.015} ombre={false} />
          <Forme g="boule" c={FLEURS[(n + k * 2 + (k % 2)) % FLEURS.length]} p={[WX + x, WY - 0.25 + (k % 2) * 0.04, 0.44]} s={[0.055, 0.05, 0.055]} rug={0.7} />
          <Forme g="boule" c="#ffd23f" p={[WX + x, WY - 0.24 + (k % 2) * 0.04, 0.49]} s={[0.018, 0.018, 0.012]} rug={0.6} />
        </group>
      ))}
      {/* volets entrouverts (sans auvent) ou store rayé */}
      {!auventToile
        ? [-1, 1].map((s) => (
            <group key={s} position={[WX + s * 0.38, WY, 0.28]} rotation={[0, s * 1.1, 0]}>
              <Plaque tex={texPersienne()} l={0.2} h={0.9} p={[s * 0.1, 0, 0.026]} teinte={porte} />
              <Bloc t={[0.2, 0.9, 0.04]} c={porte} p={[s * 0.1, 0, 0]} arrondi={0.015} ombre={false} />
            </group>
          ))
        : null}
      {auventToile ? (
        <>
          {[-1, -0.5, 0, 0.5, 1].map((x, k) => (
            <Bloc key={x} t={[0.5, 0.08, 0.62]} c={k % 2 ? "#bcb09a" : plafonne(auvent, 0.42)} p={[x, 2.45, 0.45]} r={[0.35, 0, 0]} rugosite={0.95} arrondi={0.02} ombre={false} />
          ))}
          {Array.from({ length: 10 }).map((_, k) => (
            <Bloc key={k} t={[0.25, 0.13, 0.02]} c={Math.floor(k / 2) % 2 ? "#bcb09a" : plafonne(auvent, 0.42)} rugosite={0.95} p={[-1.125 + k * 0.25, 2.29, 0.745]} arrondi={0.06} ombre={false} />
          ))}
          {[-1.1, 1.1].map((x) => (
            <Bloc key={x} t={[0.025, 0.025, 0.56]} c="#5a5e66" p={[x, 2.16, 0.5]} r={[-0.6, 0, 0]} arrondi={0.01} ombre={false} />
          ))}
        </>
      ) : (
        <>
          {/* marquise en tuiles au-dessus de la porte */}
          <Bloc t={[1.34, 0.07, 0.58]} c={toit} p={[DX, 2.48, 0.55]} r={[0.42, 0, 0]} arrondi={0.025} />
          {[0, 1, 2].map((k) => (
            <Bloc key={k} t={[1.36, 0.035, 0.05]} c={nuance(toit, -0.2)} p={[DX, 2.55 - k * 0.09, 0.39 + k * 0.17]} r={[0.42, 0, 0]} arrondi={0.012} ombre={false} />
          ))}
          {[-0.58, 0.58].map((x) => (
            <Bloc key={x} t={[0.06, 0.24, 0.24]} c={boiserie} p={[DX + x, 2.3, 0.36]} r={[Math.PI / 4, 0, 0]} arrondi={0.02} ombre={false} />
          ))}
        </>
      )}
      <group position={[0, SOL, 0]}>
        {/* petit pot à gauche des marches */}
        <Pot p={[-1.12, 0, 0.62]} e={0.75} plante={(n + 1) % 3} />
        {/* objets qui racontent l'habitant */}
        {theme ? <ObjetsTheme theme={theme} n={n} couleur={col} /> : <ObjetGenerique o={objet} n={n} couleur={col} />}
      </group>
      {theme && objet === "guirlande" ? <GuirlandeFacade n={n} /> : null}
      {/* tableau de liège sur le toit, où est punaisée la carte de commentaire */}
      {[-0.95, 0.95].map((x) => (
        <Bloc key={x} t={[0.08, 0.34, 0.08]} c="#5e3e24" p={[x, 3.32, 0.25]} arrondi={0.02} ombre={false} />
      ))}
      <Bloc t={[2.52, 1.2, 0.07]} c="#6e4a2c" p={[0, 3.95, 0.265]} arrondi={0.03} />
      <Plaque tex={texLiege()} l={2.36} h={1.04} p={[0, 3.95, 0.302]} />
      {c ? <CarteCommentaire c={c} p={[0, 3.95, 0.35]} l={2.3} genre={n % 3} /> : <Forme g="boule" c="#e8364f" p={[0.9, 4.3, 0.32]} s={[0.04, 0.04, 0.03]} rug={0.3} />}
      {lumiere ? <pointLight position={[DX + 0.2, 1.35, 1.05]} intensity={2.3} distance={2.7} color="#ffd8a0" /> : null}
    </group>
  );
};

// Guirlande d'ampoules colorées sous le plafond.
export const GuirlandeCouleur: React.FC<{ readonly a: V3; readonly b: V3; readonly n?: number }> = ({ a, b, n = 18 }) => {
  const frame = useCurrentFrame();
  const cols = ["#ff4d5e", "#ffd23f", "#4fd6ff", "#7cff6b", "#ff8fd8"];
  return (
    <>
      {Array.from({ length: n + 1 }).map((_, k) => {
        const t = k / n;
        const creux = Math.sin(t * Math.PI) * 0.45;
        const on = (Math.floor(frame / 8) + k) % 3 !== 0;
        const c = cols[k % cols.length];
        return (
          <mesh key={k} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - creux, a[2] + (b[2] - a[2]) * t]} material={matiere(c, 0.3, on ? c : undefined)}>
            <sphereGeometry args={[0.09, 10, 8]} />
          </mesh>
        );
      })}
    </>
  );
};

// La rue : sol pavé, plafond à tuyaux, rangée de maisons le long de x (façades vers +z).
// Épisode 3 (rue longue) : on ne dessine que les maisons `de`…`a` (performances), `special(k)` remplace
// la maison k par un décor sur mesure, `chute(k)` la fait descendre du plafond (décalage en y).
export const RueSousSol: React.FC<{
  readonly commentaires: readonly (Commentaire | null)[];
  readonly x0?: number;
  readonly de?: number;
  readonly a?: number;
  readonly special?: (k: number, x: number) => React.ReactNode | undefined;
  readonly chute?: (k: number) => number;
  readonly sansLumiere?: readonly number[];
  readonly cartes?: (k: number) => boolean; // n'afficher que certaines cartes (moins de surcharge)
}> = ({ commentaires, x0 = -6, de = 0, a = 999, special, chute, sansLumiere, cartes }) => {
  const scene = useThree((s) => s.scene);
  const frame = useCurrentFrame();
  const phase = useRenduPhase();
  useLayoutEffect(() => {
    scene.background = new THREE.Color("#141a2a");
    scene.fog = new THREE.Fog("#1e2840", 14, 34);
  }, [scene]);
  const paves = toile(
    "pavesRue",
    256,
    256,
    (g) => {
      g.fillStyle = "#4a4f5c";
      g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          g.fillStyle = `hsl(225, 10%, ${30 + hasard(x * 9 + y) * 12}%)`;
          g.fillRect(x * 32 + (y % 2) * 16 + 2, y * 32 + 2, 28, 28);
        }
      }
    },
    [8, 4],
  );
  const L = commentaires.length * 2.9 + 4;
  return (
    <>
      <hemisphereLight args={["#ffe2c0", "#2a2a40", 1.05]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 8]} intensity={0.9} color="#ffe6c8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x0 + L / 2 - 2, 0, 1.5]} receiveShadow>
        <planeGeometry args={[L + 8, 12]} />
        <meshStandardMaterial map={paves} roughness={0.9} />
      </mesh>
      <Bloc t={[L + 8, 0.3, 12]} c="#2c323c" p={[x0 + L / 2 - 2, 5.0, 1.5]} arrondi={0.02} />
      <Bloc t={[L + 8, 0.25, 0.25]} c="#8a6a4a" p={[x0 + L / 2 - 2, 4.6, 0.5]} arrondi={0.1} />
      <Bloc t={[L + 8, 0.18, 0.18]} c="#7a8494" p={[x0 + L / 2 - 2, 4.5, 2.4]} arrondi={0.08} />
      <Bloc t={[L + 8, 5, 0.3]} c="#3a4252" p={[x0 + L / 2 - 2, 2.5, -0.6]} arrondi={0.02} />
      {commentaires.map((c, k) => {
        if (k < de || k > a) {
          return null;
        }
        const x = x0 + k * 2.9;
        const s = special?.(k, x);
        if (s !== undefined) {
          return <React.Fragment key={k}>{s}</React.Fragment>;
        }
        return <Maison key={k} p={[x, chute?.(k) ?? 0, -0.2]} n={k} c={c && (cartes?.(k) ?? true) ? c : undefined} habitant={c} lumiere={!sansLumiere?.includes(k) && (a - de < 10 || (k - de) % 2 === 0)} />;
      })}
      {phase > 0 ? <RueStructure x0={x0} L={L} de={de} a={a} /> : null}
      <GuirlandeCouleur a={[x0 - 2, 4.78, 3.4]} b={[x0 + L - 2, 4.78, 3.4]} n={Math.round(L * 2)} />
      {/* gouttes qui tombent des tuyaux */}
      {Array.from({ length: Math.ceil(L / 4.3) }).map((_, k) => (
        <mesh key={k} position={[x0 + 1 + k * 4.3, 4.4 - ((frame * 0.12 + k) % 4.4), 0.6]} material={matiere("#bfe6ff", 0.2, "#5aa0d0")}>
          <sphereGeometry args={[0.06, 8, 6]} />
        </mesh>
      ))}
    </>
  );
};

// Couronne de la princesse (« Prems »).
export const Couronne: React.FC<{ readonly tete: V3; readonly e?: number }> = ({ tete, e = 1 }) => (
  <group position={[tete[0], tete[1] + 0.62 * e, tete[2]]} scale={e}>
    <Bloc t={[0.8, 0.16, 0.8]} c="#ffd23f" arrondi={0.04} />
    {[-0.3, 0, 0.3].map((x) => (
      <Bloc key={x} t={[0.14, 0.3, 0.14]} c="#ffd23f" p={[x, 0.2, 0.33]} arrondi={0.03} />
    ))}
    <mesh position={[0, 0.2, 0.42]} material={matiere("#ff4d5e", 0.3, "#c01030")}>
      <sphereGeometry args={[0.07, 10, 8]} />
    </mesh>
  </group>
);

// Robot gardien (porte « C l'ia »).
export const Robot: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => {
  const frame = useCurrentFrame();
  const yeux = frame % 40 < 36;
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <Bloc t={[0.9, 1.1, 0.6]} c="#c8d0da" p={[0, 1.05, 0]} rugosite={0.3} arrondi={0.12} />
      <Bloc t={[0.8, 0.65, 0.6]} c="#d6dbe2" p={[0, 1.95, 0]} rugosite={0.3} arrondi={0.12} />
      {[-0.18, 0.18].map((x) => (
        <Bloc key={x} t={[0.16, yeux ? 0.12 : 0.03, 0.04]} c="#4fd6ff" p={[x, 2.0, 0.31]} emissif="#4fd6ff" arrondi={0.02} ombre={false} />
      ))}
      <Bloc t={[0.04, 0.35, 0.04]} c="#7a8494" p={[0, 2.45, 0]} arrondi={0.01} />
      <mesh position={[0, 2.66, 0]} material={matiere("#ff4d5e", 0.3, frame % 20 < 10 ? "#ff2020" : undefined)}>
        <sphereGeometry args={[0.07, 10, 8]} />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <Bloc key={x} t={[0.22, 0.8, 0.22]} c="#aab4c0" p={[x, 1.15, 0]} r={[0, 0, x > 0 ? -0.15 : 0.15]} arrondi={0.08} />
      ))}
      {[-0.22, 0.22].map((x) => (
        <Bloc key={x} t={[0.28, 0.5, 0.3]} c="#9aa4b0" p={[x, 0.25, 0]} arrondi={0.08} />
      ))}
      <Bloc t={[0.5, 0.2, 0.04]} c="#2a2433" p={[0, 1.2, 0.31]} arrondi={0.03} ombre={false} />
    </group>
  );
};

// Petit tableau blanc (exposé sur l'immobilier).
export const Tableau: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]}>
    <Bloc t={[1.4, 1.0, 0.08]} c="#ffffff" p={[0, 1.6, 0]} arrondi={0.03} />
    <Bloc t={[1.5, 0.1, 0.12]} c="#7a8494" p={[0, 2.12, 0]} arrondi={0.02} />
    <Bloc t={[0.06, 1.1, 0.06]} c="#7a8494" p={[-0.6, 0.55, -0.1]} r={[0.2, 0, 0]} arrondi={0.02} />
    <Bloc t={[0.06, 1.1, 0.06]} c="#7a8494" p={[0.6, 0.55, -0.1]} r={[0.2, 0, 0]} arrondi={0.02} />
    {/* courbe qui monte + maison */}
    {[0, 1, 2, 3].map((k) => (
      <Bloc key={k} t={[0.3, 0.04, 0.02]} c="#3ddc97" p={[-0.45 + k * 0.28, 1.35 + k * 0.12, 0.05]} r={[0, 0, 0.4]} arrondi={0.01} ombre={false} />
    ))}
    <Bloc t={[0.3, 0.22, 0.02]} c="#2d6fd1" p={[0.45, 1.85, 0.05]} arrondi={0.01} ombre={false} />
    <Bloc t={[0.24, 0.24, 0.02]} c="#2d6fd1" p={[0.45, 2.0, 0.05]} r={[0, 0, Math.PI / 4]} arrondi={0.01} ombre={false} />
  </group>
);
