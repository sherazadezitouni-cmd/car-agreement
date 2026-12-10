import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { toile } from "./dessins";
import { Bloc, matiere } from "./Perso";
import { Panneau } from "./Lieux";
import type { V3 } from "./poses";

// Série « La Tour » (26 nov 2026) : un gratte-ciel de 100 étages, les riches en haut, les pauvres au sous-sol.
// Un étage = 3 unités. Le sol de la ville est à y = 0, le sous-sol est un décor intérieur séparé.

export const ETAGE = 3;
const hasard = (n: number) => {
  const x = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return x - Math.floor(x);
};

// ───────────── Ciel du crépuscule (pour les plans extérieurs de la Tour) ─────────────

export const CielTour: React.FC<{ readonly haut?: string; readonly bas?: string; readonly brume?: string }> = ({ haut = "#1d1b4f", bas = "#ff9a6a", brume = "#8a6f9a" }) => {
  const scene = useThree((s) => s.scene);
  const fond = toile(`cieltour|${haut}|${bas}`, 16, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, haut);
    g.addColorStop(0.55, "#7b4f9e");
    g.addColorStop(1, bas);
    c.fillStyle = g;
    c.fillRect(0, 0, 16, 512);
  });
  useLayoutEffect(() => {
    scene.background = fond;
    scene.fog = new THREE.Fog(brume, 90, 520);
  }, [scene, fond, brume]);
  return (
    <>
      <hemisphereLight args={["#ffc8a0", "#3a3560", 1.0]} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[120, 260, 160]} intensity={2.4} color="#ffc27a" />
      <directionalLight position={[-80, 60, -40]} intensity={0.5} color="#8fa0ff" />
      <mesh position={[-170, 255, -380]} material={matiere("#ffe2a0", 1, "#ffb060")}>
        <sphereGeometry args={[34, 32, 24]} />
      </mesh>
    </>
  );
};

// ───────────── Façade : texture de fenêtres (8 étages × 8 fenêtres par motif) ─────────────

type Style = "beton" | "verre" | "or";
const STYLES: Record<Style, { mur: string; vitre: string; allume: string; taux: number }> = {
  beton: { mur: "#6d6a72", vitre: "#2c3140", allume: "#ffcf7a", taux: 0.12 },
  verre: { mur: "#3a4a6a", vitre: "#5a8ccc", allume: "#ffe0a0", taux: 0.3 },
  or: { mur: "#ffc93a", vitre: "#fff3c0", allume: "#ffffff", taux: 0.6 },
};

const dessineFacade = (st: Style, lumiere: boolean) => (c: CanvasRenderingContext2D) => {
  const s = STYLES[st];
  c.fillStyle = lumiere ? "#000000" : s.mur;
  c.fillRect(0, 0, 512, 768);
  for (let e = 0; e < 8; e++) {
    // dalle d'étage
    if (!lumiere) {
      c.fillStyle = "rgba(0,0,0,0.18)";
      c.fillRect(0, e * 96 + 88, 512, 8);
    }
    for (let f = 0; f < 8; f++) {
      const allume = hasard(e * 13 + f * 7 + st.length) < s.taux;
      const x = f * 64 + 8;
      const y = e * 96 + 14;
      if (lumiere) {
        c.fillStyle = allume ? s.allume : "#000000";
      } else {
        c.fillStyle = allume ? s.allume : s.vitre;
      }
      c.fillRect(x, y, 48, 66);
      if (!lumiere) {
        c.fillStyle = "rgba(255,255,255,0.18)";
        c.fillRect(x + 4, y + 4, 12, 58);
      }
    }
  }
};

const matFacade = (st: Style, largeur: number, etages: number) => {
  const rep: [number, number] = [largeur / 14, etages / 8];
  const map = toile(`facade|${st}|${largeur}|${etages}`, 512, 768, dessineFacade(st, false), rep);
  const lum = toile(`facadeL|${st}|${largeur}|${etages}`, 512, 768, dessineFacade(st, true), rep);
  return new THREE.MeshStandardMaterial({ map, emissiveMap: lum, emissive: "#ffffff", emissiveIntensity: st === "or" ? 1.1 : 0.75, roughness: st === "verre" ? 0.35 : 0.5, metalness: st === "or" ? 0.15 : 0.1 });
};

const Troncon: React.FC<{ readonly st: Style; readonly l: number; readonly bas: number; readonly etages: number }> = ({ st, l, bas, etages }) => {
  const h = etages * ETAGE;
  const mat = useMemo(() => matFacade(st, l, etages), [st, l, etages]);
  const geo = useMemo(() => new THREE.BoxGeometry(l, h, l), [l, h]);
  return (
    <group position={[0, bas + h / 2, 0]}>
      <mesh geometry={geo} material={mat} />
      {/* corniche */}
      <Bloc t={[l + 0.8, 0.6, l + 0.8]} c={st === "or" ? "#e8c25a" : st === "verre" ? "#2a3550" : "#4a474e"} p={[0, h / 2 + 0.3, 0]} arrondi={0.1} ombre={false} />
    </group>
  );
};

// La Tour complète : béton (0-15), verre (15-70), or (70-98), penthouse (99-100) et couronne lumineuse.
export const TOIT_Y = 296.4;

// Feux rouges qui clignotent aux coins d'un toit de tronçon.
const Feux: React.FC<{ readonly y: number; readonly l: number; readonly decal?: number }> = ({ y, l, decal = 0 }) => {
  const frame = useCurrentFrame();
  const on = (frame + decal) % 36 < 14;
  return (
    <>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}|${sz}`} position={[(sx * l) / 2, y + 0.9, (sz * l) / 2]} material={matiere(on ? "#ff3b3b" : "#6a1a1a", 0.3, on ? "#ff2020" : undefined)}>
            <sphereGeometry args={[0.28, 10, 8]} />
          </mesh>
        )),
      )}
    </>
  );
};

// Machinerie sur un toit de tronçon : réservoirs d'eau, clims.
const Machinerie: React.FC<{ readonly y: number; readonly l: number }> = ({ y, l }) => {
  const cyl = useMemo(() => new THREE.CylinderGeometry(1.0, 1.0, 2.2, 16), []);
  const d = l / 2 + 1.2;
  return (
    <group position={[0, y, 0]}>
      {[
        [-d + 0.6, d - 1.2],
        [d - 1.4, -d + 1.0],
      ].map(([x, z], k) => (
        <group key={k} position={[x, 0, z]}>
          <mesh geometry={cyl} position={[0, 1.4, 0]} material={matiere("#8a6a4a", 0.9)} />
          {[-0.6, 0.6].map((dx) => (
            <Bloc key={dx} t={[0.15, 0.4, 0.15]} c="#4a474e" p={[dx, 0.2, 0]} arrondi={0.03} ombre={false} />
          ))}
        </group>
      ))}
      {[-1.5, 0, 1.5].map((x) => (
        <Bloc key={x} t={[1.1, 0.8, 1.1]} c="#b8bcc4" p={[x, 0.4, d - 0.8]} arrondi={0.06} />
      ))}
    </group>
  );
};

// La Tour complète : béton (0-15), verre (15-70), or (70-98), terrasse de luxe au sommet.
export const Tour: React.FC<{ readonly sommet?: React.ReactNode }> = ({ sommet }) => {
  const hBeton = 15 * ETAGE;
  const basVerre = hBeton + 0.6;
  const hVerre = 55 * ETAGE;
  const basOr = 70 * ETAGE + 1.2;
  const hOr = 28 * ETAGE;
  return (
    <group>
      <Troncon st="beton" l={18} bas={0} etages={15} />
      <Troncon st="verre" l={15} bas={basVerre} etages={55} />
      <Troncon st="or" l={11} bas={basOr} etages={28} />
      {/* balcons en bandeaux tous les 5 étages (verre) */}
      {Array.from({ length: 10 }).map((_, k) => (
        <Bloc key={k} t={[16.2, 0.28, 16.2]} c="#24304a" p={[0, basVerre + (k + 1) * 5 * ETAGE, 0]} arrondi={0.06} ombre={false} />
      ))}
      {/* ailettes dorées (or) */}
      {[0, 1, 2, 3].flatMap((f) =>
        [-4, -2, 0, 2, 4].map((u) => {
          const a = (f * Math.PI) / 2;
          return (
            <group key={`${f}|${u}`} rotation={[0, a, 0]}>
              <Bloc t={[0.22, hOr, 0.55]} c="#ffd76a" p={[u, basOr + hOr / 2, 5.75]} emissif="#a87a10" arrondi={0.06} ombre={false} />
            </group>
          );
        }),
      )}
      {/* toits des tronçons */}
      <Machinerie y={hBeton + 0.6} l={15} />
      <Feux y={hBeton} l={17.4} />
      <Machinerie y={basVerre + hVerre + 0.6} l={11} />
      <Feux y={basVerre + hVerre} l={14.4} decal={12} />
      {/* sommet : terrasse (fournie par l'épisode) */}
      <group position={[0, TOIT_Y, 0]}>{sommet}</group>
      {/* Entrée au pied de la Tour */}
      <Bloc t={[6, 5, 0.4]} c="#2a2a33" p={[0, 2.5, 9.05]} emissif="#3a2a10" arrondi={0.1} />
      <Panneau p={[0, 6.2, 9.3]} texte="LA TOUR" fond="#1a1420" encre="#ffd23f" l={6} h={1.4} lumineux />
    </group>
  );
};

// ───────────── Mer de nuages autour des étages riches ─────────────

export const MerNuages: React.FC<{ readonly y?: number }> = ({ y = 205 }) => {
  const frame = useCurrentFrame();
  const boules = useMemo(
    () =>
      Array.from({ length: 70 }).map((_, k) => {
        const a = hasard(k * 3.1) * Math.PI * 2;
        const r = 12 + hasard(k * 5.7) * 110;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 5 + hasard(k * 2.3) * 9, dy: hasard(k * 8.1) * 4 };
      }),
    [],
  );
  return (
    <group position={[frame * 0.01, y, 0]}>
      {boules.map((b, k) => (
        <mesh key={k} position={[b.x, b.dy, b.z]} scale={[b.s * 1.6, b.s * 0.55, b.s * 1.6]} material={matiere(k % 3 ? "#ffd9c8" : "#f4b8b0", 1, "#a86a7a")}>
          <sphereGeometry args={[1, 18, 12]} />
        </mesh>
      ))}
    </group>
  );
};

// ───────────── La ville grise au pied de la Tour, et sa brume ─────────────

export const VilleGrise: React.FC = () => {
  const blocs = useMemo(
    () =>
      Array.from({ length: 46 }).map((_, k) => {
        const a = hasard(k * 1.7) * Math.PI * 2;
        const r = 26 + hasard(k * 4.3) * 90;
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, l: 7 + hasard(k * 6.1) * 8, h: 8 + hasard(k * 9.9) * 34 };
      }),
    [],
  );
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[800, 800]} />
        <meshStandardMaterial color="#2c2a36" roughness={1} />
      </mesh>
      {blocs.map((b, k) => (
        <group key={k} position={[b.x, 0, b.z]}>
          <Troncon st="beton" l={Math.round(b.l)} bas={0} etages={Math.round(b.h / ETAGE)} />
        </group>
      ))}
      {/* brume basse */}
      {[3, 7, 12, 18].map((y, k) => (
        <mesh key={y} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
          <planeGeometry args={[700, 700]} />
          <meshBasicMaterial color="#6f7ea0" transparent opacity={0.16 - k * 0.025} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
};

// ───────────── Le sous-sol de Noé ─────────────

const texBeton = () =>
  toile(
    "betonSousSol",
    256,
    256,
    (c) => {
      c.fillStyle = "#5d6878";
      c.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 140; k++) {
        c.fillStyle = `rgba(${hasard(k) > 0.5 ? "30,35,45" : "120,130,145"},${0.06 + hasard(k * 2) * 0.1})`;
        const r = 4 + hasard(k * 3) * 20;
        c.beginPath();
        c.arc(hasard(k * 5) * 256, hasard(k * 7) * 256, r, 0, Math.PI * 2);
        c.fill();
      }
      // traces d'humidité
      for (let k = 0; k < 6; k++) {
        const x = hasard(k * 11) * 256;
        const g = c.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, "rgba(20,25,35,0.35)");
        g.addColorStop(1, "rgba(20,25,35,0)");
        c.fillStyle = g;
        c.fillRect(x, 0, 10 + hasard(k) * 14, 256);
      }
    },
    [3, 1],
  );

const texFenetrePeinte = () =>
  toile("fenetrePeinte", 256, 256, (c) => {
    c.fillStyle = "#7cc4f0";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#ffd23f";
    c.beginPath();
    c.arc(170, 90, 44, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#ffd23f";
    c.lineWidth = 8;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      c.beginPath();
      c.moveTo(170 + Math.cos(a) * 58, 90 + Math.sin(a) * 58);
      c.lineTo(170 + Math.cos(a) * 80, 90 + Math.sin(a) * 80);
      c.stroke();
    }
    c.fillStyle = "#5cc456";
    c.fillRect(0, 200, 256, 56);
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.ellipse(70, 70, 40, 18, 0, 0, Math.PI * 2);
    c.fill();
    // croisillons peints
    c.fillStyle = "#e8e2d4";
    c.fillRect(122, 0, 12, 256);
    c.fillRect(0, 122, 256, 12);
  });

const Matelas: React.FC<{ readonly p: V3; readonly r?: number; readonly c?: string }> = ({ p, r = 0, c = "#8a7a9a" }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]}>
    <Bloc t={[2.0, 0.28, 1.0]} c={c} p={[0, 0.14, 0]} arrondi={0.12} />
    <Bloc t={[0.6, 0.18, 0.8]} c="#e8e2d4" p={[-0.65, 0.36, 0]} arrondi={0.08} />
  </group>
);

// Fuite d'eau : filet qui tombe du plafond et flaque au sol.
export const Fuite: React.FC<{ readonly p: V3; readonly haut?: number; readonly fort?: number }> = ({ p, haut = 3.6, fort = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <group position={p as [number, number, number]}>
      <mesh position={[0, haut / 2, 0]}>
        <boxGeometry args={[0.12 * fort, haut, 0.12 * fort]} />
        <meshStandardMaterial color="#8fd0ff" transparent opacity={0.55} emissive="#3a7ab0" emissiveIntensity={0.4} />
      </mesh>
      {Array.from({ length: 6 }).map((_, k) => {
        const y = haut - (((frame * 0.25 + k * (haut / 6)) % haut) + 0.0);
        return (
          <mesh key={k} position={[Math.sin(k * 2) * 0.12, y, Math.cos(k * 3) * 0.12]} material={matiere("#bfe6ff", 0.2, "#5aa0d0")}>
            <sphereGeometry args={[0.07, 10, 8]} />
          </mesh>
        );
      })}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[1.1 + Math.sin(frame / 9) * 0.05, 32]} />
        <meshStandardMaterial color="#6fb0e0" transparent opacity={0.55} roughness={0.05} metalness={0.3} />
      </mesh>
    </group>
  );
};

export const SousSol: React.FC<{ readonly ampoule?: number }> = ({ ampoule = 1 }) => {
  // ampoule au-dessus du cercle des figurants (x 0, z -0,6)
  const frame = useCurrentFrame();
  const scene = useThree((s) => s.scene);
  const beton = texBeton();
  const peinte = texFenetrePeinte();
  useLayoutEffect(() => {
    scene.background = new THREE.Color("#0d1018");
    scene.fog = new THREE.Fog("#1a2232", 12, 30);
  }, [scene]);
  // L'ampoule grésille un peu.
  const gresille = 0.85 + 0.15 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37) + (frame % 47 < 2 ? -0.5 : 0);
  const i = Math.max(0.2, gresille) * ampoule;
  return (
    <>
      <hemisphereLight args={["#8fa6d0", "#2a2a34", 0.9]} />
      <ambientLight intensity={0.3} color="#8fa6d0" />
      {/* sol, murs, plafond */}
      {/* la pièce se prolonge vers l'avant (z jusqu'à 31) pour les plans très larges */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 13.25]} receiveShadow>
        <planeGeometry args={[16, 35.5]} />
        <meshStandardMaterial color="#3d4450" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.9, -4.5]} receiveShadow>
        <planeGeometry args={[16, 3.8]} />
        <meshStandardMaterial map={beton} roughness={0.95} />
      </mesh>
      <mesh position={[-6.5, 1.9, 13.25]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[35.5, 3.8]} />
        <meshStandardMaterial map={beton} roughness={0.95} />
      </mesh>
      <mesh position={[6.5, 1.9, 13.25]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[35.5, 3.8]} />
        <meshStandardMaterial map={beton} roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.8, 13.25]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 35.5]} />
        <meshStandardMaterial color="#2c323c" roughness={1} />
      </mesh>
      {/* tuyaux au plafond */}
      <Bloc t={[14, 0.22, 0.22]} c="#8a6a4a" p={[0, 3.55, -3.6]} arrondi={0.1} />
      <Bloc t={[14, 0.16, 0.16]} c="#7a8494" p={[0, 3.45, -3.2]} arrondi={0.07} />
      <Bloc t={[0.2, 0.2, 10]} c="#8a6a4a" p={[3.2, 3.55, 0]} arrondi={0.1} />
      {/* fenêtre peinte (faux soleil) */}
      <group position={[-2.2, 2.1, -4.45]}>
        <Bloc t={[2.3, 1.9, 0.12]} c="#e8e2d4" arrondi={0.04} />
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[2.0, 1.6]} />
          <meshStandardMaterial map={peinte} roughness={0.9} />
        </mesh>
      </group>
      {/* porte 4 */}
      <Bloc t={[1.3, 2.5, 0.12]} c="#6a4a3a" p={[4.6, 1.25, -4.44]} arrondi={0.03} />
      <Panneau p={[4.6, 2.75, -4.36]} texte="SOUS-SOL · PORTE 4" fond="#1a1420" encre="#e8e2d4" l={1.8} h={0.34} />
      {/* matelas, cartons */}
      <Matelas p={[-5.2, 0, -3.4]} r={0.1} />
      <Matelas p={[-5.3, 0, -1.8]} r={-0.05} c="#6a7a8a" />
      <Matelas p={[5.2, 0, 1.2]} r={Math.PI / 2} c="#9a6a6a" />
      <Bloc t={[0.9, 0.7, 0.7]} c="#b08a5a" p={[-4.6, 0.35, 1.4]} r={[0, 0.3, 0]} arrondi={0.03} />
      <Bloc t={[0.7, 0.5, 0.6]} c="#c49a6a" p={[-4.7, 0.95, 1.4]} r={[0, -0.2, 0]} arrondi={0.03} />
      <Bloc t={[1.2, 0.8, 0.7]} c="#a07a4a" p={[5.6, 0.4, -3.4]} arrondi={0.03} />
      {/* l'ampoule partagée */}
      <Bloc t={[0.03, 0.9, 0.03]} c="#1a1a1a" p={[0, 3.35, -0.6]} arrondi={0.01} ombre={false} />
      <mesh position={[0, 2.82, -0.6]} material={matiere("#fff2c0", 0.3, i > 0.5 ? "#ffd27a" : "#5a4a2a")}>
        <sphereGeometry args={[0.16, 16, 12]} />
      </mesh>
      <pointLight position={[0, 2.7, -0.6]} intensity={30 * i} distance={14} decay={1.4} color="#ffc878" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    </>
  );
};
