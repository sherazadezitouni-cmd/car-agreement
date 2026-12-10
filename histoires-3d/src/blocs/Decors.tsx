import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { nuance, toile } from "./dessins";
import { Bloc, boite, matiere } from "./Perso";
import type { V3 } from "./poses";

// ---------------------------------------------------------------- Caméra

export const Cam: React.FC<{ readonly pos: V3; readonly cible: V3; readonly fov?: number; readonly roulis?: number }> = ({ pos, cible, fov = 38, roulis = 0 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.up.set(Math.sin(roulis), Math.cos(roulis), 0);
    camera.lookAt(cible[0], cible[1], cible[2]);
    if (camera.fov !== fov) {
      camera.fov = fov;
    }
    camera.near = 0.1;
    camera.far = 400;
    camera.updateProjectionMatrix();
  });
  return null;
};

// ---------------------------------------------------------------- Ciel, lumière

const texCiel = (haut: string, bas: string) =>
  toile(`ciel|${haut}|${bas}`, 16, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, haut);
    g.addColorStop(1, bas);
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 512);
  });

export type Ambiance = "jour" | "couchant" | "nuit" | "interieur" | "soir";

const AMB: Record<Ambiance, { haut: string; bas: string; brume: string; soleil: string; iSoleil: number; ciel: string; sol: string; iHemi: number }> = {
  jour: { haut: "#3f9dff", bas: "#bfe6ff", brume: "#cdeaff", soleil: "#fff2d6", iSoleil: 2.4, ciel: "#d6efff", sol: "#a89a80", iHemi: 1.25 },
  couchant: { haut: "#4b3f9a", bas: "#ffb27a", brume: "#f5b48a", soleil: "#ffb36b", iSoleil: 2.2, ciel: "#ffd2b0", sol: "#7a5a60", iHemi: 1.0 },
  nuit: { haut: "#0b1030", bas: "#2a3570", brume: "#1c2550", soleil: "#9fb6ff", iSoleil: 0.9, ciel: "#5a6ab0", sol: "#202030", iHemi: 0.55 },
  interieur: { haut: "#f4e3c8", bas: "#f4e3c8", brume: "#f4e3c8", soleil: "#ffe9c4", iSoleil: 1.7, ciel: "#fff4e0", sol: "#b49a7a", iHemi: 1.15 },
  soir: { haut: "#141a38", bas: "#2a2f5a", brume: "#1a1f40", soleil: "#8fa0ff", iSoleil: 0.35, ciel: "#6a6fa8", sol: "#3a2a30", iHemi: 0.5 },
};

export const Lumieres: React.FC<{ readonly a?: Ambiance; readonly soleil?: V3; readonly zone?: number; readonly transparent?: boolean }> = ({ a = "jour", soleil = [9, 16, 12], zone = 16, transparent = false }) => {
  const s = AMB[a];
  const scene = useThree((st) => st.scene);
  const fond = texCiel(s.haut, s.bas);
  const dedans = a === "interieur" || a === "soir";
  useLayoutEffect(() => {
    scene.background = transparent ? null : fond;
    scene.fog = transparent ? null : new THREE.Fog(s.brume, dedans ? 30 : 38, dedans ? 80 : 120);
  }, [scene, fond, s.brume, dedans, transparent]);
  return (
    <>
      <hemisphereLight args={[s.ciel, s.sol, s.iHemi]} />
      <ambientLight intensity={0.22} />
      <directionalLight
        position={soleil as [number, number, number]}
        intensity={s.iSoleil}
        color={s.soleil}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-zone}
        shadow-camera-right={zone}
        shadow-camera-top={zone}
        shadow-camera-bottom={-zone}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
    </>
  );
};

// Nuages en boule qui dérivent lentement.
const Nuage: React.FC<{ readonly p: V3; readonly t: number; readonly couleur: string }> = ({ p, t, couleur }) => {
  const frame = useCurrentFrame();
  const boules: [number, number, number, number][] = [
    [0, 0, 0, 2.6],
    [2.6, -0.5, 0.3, 2.0],
    [-2.5, -0.6, 0.2, 1.9],
    [1.1, 1.3, -0.2, 1.9],
    [-1.0, 1.0, 0.3, 1.6],
    [4.2, -1.0, 0, 1.3],
  ];
  return (
    <group position={[p[0] + frame * 0.012, p[1], p[2]]} scale={t}>
      {boules.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} material={matiere(couleur, 1, couleur)}>
          <sphereGeometry args={[r, 18, 14]} />
        </mesh>
      ))}
    </group>
  );
};

export const Nuages: React.FC<{ readonly a?: Ambiance }> = ({ a = "jour" }) => {
  const c = a === "couchant" ? "#ffd9c4" : a === "nuit" ? "#4a5590" : "#ffffff";
  return (
    <>
      <Nuage p={[-30, 26, -70]} t={1.6} couleur={c} />
      <Nuage p={[8, 32, -80]} t={2.0} couleur={c} />
      <Nuage p={[34, 24, -66]} t={1.3} couleur={c} />
      <Nuage p={[-12, 22, 70]} t={1.5} couleur={c} />
      <Nuage p={[26, 28, 80]} t={1.8} couleur={c} />
      <Nuage p={[-60, 30, 0]} t={1.7} couleur={c} />
      <Nuage p={[64, 26, -10]} t={1.6} couleur={c} />
    </>
  );
};

// ---------------------------------------------------------------- Rue en blocs

const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const texDalles = () =>
  toile(
    "dalles",
    128,
    128,
    (c) => {
      c.fillStyle = "#d9d4cc";
      c.fillRect(0, 0, 128, 128);
      c.strokeStyle = "#bdb7ad";
      c.lineWidth = 4;
      c.strokeRect(0, 0, 128, 128);
      c.fillStyle = "#e2ddd6";
      c.fillRect(6, 6, 56, 56);
      c.fillRect(66, 66, 56, 56);
    },
    [30, 3],
  );

const texFacade = (couleur: string, cols: number, etages: number, graine: number, nuit: boolean, eteint = false) =>
  toile(`facade|${couleur}|${cols}|${etages}|${graine}|${nuit}|${eteint}`, cols * 64, etages * 80 + 40, (c) => {
    const L = cols * 64;
    const Hh = etages * 80 + 40;
    c.fillStyle = couleur;
    c.fillRect(0, 0, L, Hh);
    c.fillStyle = nuance(couleur, -0.12);
    c.fillRect(0, 0, L, 14);
    for (let e = 0; e < etages; e++) {
      for (let k = 0; k < cols; k++) {
        const x = k * 64 + 14;
        const y = 30 + e * 80;
        const rdc = e === etages - 1;
        if (rdc) {
          continue;
        }
        const allume = !eteint && hasard(graine * 31 + e * 7 + k) < (nuit ? 0.55 : 0.18);
        c.fillStyle = "#ffffff";
        c.fillRect(x - 4, y - 4, 44, 58);
        c.fillStyle = allume ? "#ffd98a" : nuit ? "#1d2747" : "#7cc4f0";
        c.fillRect(x, y, 36, 50);
        c.fillStyle = "rgba(255,255,255,0.35)";
        c.fillRect(x + 4, y + 4, 8, 24);
        c.fillStyle = "#ffffff";
        c.fillRect(x + 16, y, 4, 50);
        // Petit balcon
        if (hasard(graine + e * 3 + k * 5) < 0.3) {
          c.fillStyle = "#2c2f3a";
          c.fillRect(x - 8, y + 50, 52, 6);
          for (let b = 0; b < 6; b++) {
            c.fillRect(x - 6 + b * 9, y + 36, 3, 16);
          }
        }
      }
    }
    // Rez-de-chaussée : vitrine et store.
    const y0 = Hh - 80;
    c.fillStyle = nuance(couleur, -0.2);
    c.fillRect(0, y0, L, 80);
    c.fillStyle = eteint ? "#141a30" : nuit ? "#ffcf7a" : "#a8dcff";
    c.fillRect(10, y0 + 22, L - 20, 50);
    const store = ["#e2453c", "#2f8f5b", "#2d6fd1", "#f2a33a"][graine % 4];
    for (let s = 0; s < L; s += 24) {
      c.fillStyle = (s / 24) % 2 === 0 ? store : "#ffffff";
      c.fillRect(s, y0 + 4, 24, 18);
    }
  });

export const Immeuble: React.FC<{ readonly x: number; readonly z: number; readonly l: number; readonly h: number; readonly face: 1 | -1; readonly g: number; readonly nuit: boolean; readonly eteint?: boolean; readonly ry?: number }> = ({ x, z, l, h, face, g, nuit, eteint = false, ry = 0 }) => {
  const couleurs = ["#f2e2c4", "#e9a07a", "#b8c9d9", "#f0cf6c", "#d8b4a0", "#9fc9a8", "#f4f0e8", "#c98a6a"];
  const couleur = couleurs[g % couleurs.length];
  const cols = Math.max(2, Math.round(l / 1.6));
  const etages = Math.max(2, Math.round(h / 2));
  const tex = texFacade(couleur, cols, etages, g, nuit, eteint);
  const p = 6;
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <Bloc t={[l, h, p]} c={couleur} p={[0, h / 2, 0]} arrondi={0.08} />
      <mesh position={[0, h / 2, face * (p / 2 + 0.01)]} rotation={[0, face === 1 ? 0 : Math.PI, 0]} receiveShadow>
        <planeGeometry args={[l - 0.1, h - 0.05]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
      <Bloc t={[l + 0.3, 0.35, p + 0.3]} c={nuance(couleur, -0.18)} p={[0, h + 0.17, 0]} arrondi={0.05} />
    </group>
  );
};

export const Arbre: React.FC<{ readonly p: V3; readonly t?: number }> = ({ p, t = 1 }) => (
  <group position={p as [number, number, number]} scale={t}>
    <Bloc t={[0.4, 2.4, 0.4]} c="#7a4e2c" p={[0, 1.2, 0]} />
    <Bloc t={[2.2, 1.6, 2.2]} c="#4fb04a" p={[0, 3.0, 0]} arrondi={0.2} />
    <Bloc t={[1.6, 1.0, 1.6]} c="#5cc456" p={[0, 4.1, 0]} arrondi={0.2} />
    <Bloc t={[0.9, 0.6, 0.9]} c="#6bd463" p={[0, 4.8, 0]} arrondi={0.15} />
  </group>
);

export const Lampadaire: React.FC<{ readonly p: V3; readonly nuit: boolean }> = ({ p, nuit }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.18, 4.4, 0.18]} c="#2c2f3a" p={[0, 2.2, 0]} arrondi={0.04} />
    <Bloc t={[0.9, 0.14, 0.2]} c="#2c2f3a" p={[0.35, 4.4, 0]} arrondi={0.04} />
    <Bloc t={[0.5, 0.18, 0.4]} c={nuit ? "#ffe3a0" : "#f4f1e6"} p={[0.65, 4.28, 0]} emissif={nuit ? "#ffcf6a" : undefined} arrondi={0.04} />
    {nuit ? <pointLight position={[0.65, 3.9, 0]} color="#ffcf6a" intensity={6} distance={9} /> : null}
  </group>
);

export const Voiture: React.FC<{ readonly p: V3; readonly c: string; readonly r?: number }> = ({ p, c, r = 0 }) => {
  const roue = useMemo(() => new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18), []);
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <Bloc t={[3.6, 0.8, 1.7]} c={c} p={[0, 0.75, 0]} arrondi={0.18} rugosite={0.4} />
      <Bloc t={[2.0, 0.7, 1.5]} c={c} p={[-0.2, 1.45, 0]} arrondi={0.16} rugosite={0.4} />
      <Bloc t={[2.02, 0.5, 1.52]} c="#9fd6ff" p={[-0.2, 1.47, 0]} arrondi={0.14} rugosite={0.15} />
      {[
        [1.15, 0.42, 0.78],
        [-1.15, 0.42, 0.78],
        [1.15, 0.42, -0.78],
        [-1.15, 0.42, -0.78],
      ].map(([x, y, z], i) => (
        <mesh key={i} geometry={roue} material={matiere("#1e1f24")} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow />
      ))}
      <Bloc t={[0.1, 0.2, 0.4]} c="#fff6c8" p={[1.82, 0.85, 0.5]} emissif="#fff2b0" arrondi={0.03} />
      <Bloc t={[0.1, 0.2, 0.4]} c="#fff6c8" p={[1.82, 0.85, -0.5]} emissif="#fff2b0" arrondi={0.03} />
    </group>
  );
};

const Banc: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]}>
    <Bloc t={[2.2, 0.14, 0.6]} c="#b5763e" p={[0, 0.5, 0]} arrondi={0.04} />
    <Bloc t={[2.2, 0.5, 0.12]} c="#b5763e" p={[0, 0.85, -0.26]} arrondi={0.04} />
    <Bloc t={[0.12, 0.5, 0.5]} c="#2c2f3a" p={[-0.95, 0.25, 0]} arrondi={0.03} />
    <Bloc t={[0.12, 0.5, 0.5]} c="#2c2f3a" p={[0.95, 0.25, 0]} arrondi={0.03} />
  </group>
);

// La rue : on joue sur le trottoir (z ≈ 0, de x = -20 à 20), la route est derrière (z ≈ -5),
// les immeubles d'en face plus loin, et une rangée d'immeubles derrière la caméra pour les contrechamps.
export const Rue: React.FC<{ readonly a?: Ambiance }> = ({ a = "jour" }) => {
  const nuit = a === "nuit";
  const dalles = texDalles();
  const immeubles = useMemo(() => {
    const liste: { x: number; z: number; l: number; h: number; face: 1 | -1; g: number }[] = [];
    let x = -40;
    let g = 1;
    while (x < 40) {
      const l = 4 + Math.round(hasard(g) * 3);
      liste.push({ x: x + l / 2, z: -16, l, h: 7 + Math.round(hasard(g + 9) * 8), face: 1, g });
      x += l + 0.2;
      g++;
    }
    x = -40;
    while (x < 40) {
      const l = 4 + Math.round(hasard(g) * 3);
      liste.push({ x: x + l / 2, z: 16, l, h: 7 + Math.round(hasard(g + 9) * 8), face: -1, g });
      x += l + 0.2;
      g++;
    }
    return liste;
  }, []);
  return (
    <>
      {/* Trottoir de jeu */}
      <mesh position={[0, -0.1, 1.5]} receiveShadow geometry={boite(90, 0.2, 7, 0.02)}>
        <meshStandardMaterial map={dalles} roughness={0.95} />
      </mesh>
      <Bloc t={[90, 0.24, 0.3]} c="#b9b3aa" p={[0, -0.06, -2.05]} arrondi={0.03} ombre={false} />
      {/* Route */}
      <Bloc t={[90, 0.2, 7.6]} c="#4a4f5a" p={[0, -0.22, -6]} arrondi={0.02} ombre={false} rugosite={0.95} />
      {Array.from({ length: 22 }).map((_, i) => (
        <Bloc key={i} t={[1.8, 0.02, 0.22]} c="#f4f1e6" p={[-42 + i * 4, -0.11, -6]} arrondi={0.005} ombre={false} />
      ))}
      {/* Trottoir d'en face */}
      <Bloc t={[90, 0.2, 3.6]} c="#d4cfc6" p={[0, -0.1, -11.6]} arrondi={0.02} ombre={false} />
      <Bloc t={[90, 0.24, 0.3]} c="#b9b3aa" p={[0, -0.06, -9.95]} arrondi={0.03} ombre={false} />
      {/* Sol lointain */}
      <Bloc t={[300, 0.1, 300]} c="#9ccf7a" p={[0, -0.4, 0]} arrondi={0.01} ombre={false} />
      {immeubles.map((b) => (
        <Immeuble key={`${b.x}|${b.z}`} {...b} z={b.z - (b.face === 1 ? 0 : -3)} nuit={nuit} />
      ))}
      <Arbre p={[-7, 0, -1.2]} />
      <Arbre p={[7.5, 0, -1.2]} t={1.1} />
      <Arbre p={[-9, 0, -11]} t={0.9} />
      <Arbre p={[12, 0, -11]} t={1} />
      <Lampadaire p={[-3.6, 0, -1.4]} nuit={nuit} />
      <Lampadaire p={[11, 0, -1.4]} nuit={nuit} />
      <Banc p={[4.2, 0, -0.9]} />
      <Voiture p={[-4, 0, -4.4]} c="#e2453c" />
      <Voiture p={[9, 0, -7.6]} c="#2d6fd1" r={Math.PI} />
      <Voiture p={[-14, 0, -7.6]} c="#f2c230" r={Math.PI} />
      <Lumieres a={a} />
      <Nuages a={a} />
    </>
  );
};
