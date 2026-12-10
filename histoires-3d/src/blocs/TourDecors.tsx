import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { toile } from "./dessins";
import { Bloc, matiere } from "./Perso";
import { Panneau } from "./Lieux";
import { useRenduPhase } from "./Rendu";
import { policeAnton } from "../troupe/Kit";
import type { V3 } from "./poses";

// Décors intérieurs de « La Tour » (26 nov 2026) : cabine d'ascenseur, palier du 50ᵉ (ascenseur à chiens),
// appartement du 10ᵉ (fenêtre minuscule), couloir de l'étage 2 (vraie fenêtre, rayon de soleil),
// porte de l'étage 3 (air payant) et écran géant de Mouchoir.

// Éclairage intérieur commun (sans brouillard lointain).
export const LumiereInterieur: React.FC<{ readonly fond?: string; readonly chaud?: number; readonly brume?: [string, number, number] }> = ({ fond = "#1a1420", chaud = 1, brume }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.background = new THREE.Color(fond);
    scene.fog = brume ? new THREE.Fog(brume[0], brume[1], brume[2]) : null;
  }, [scene, fond, brume]);
  return (
    <>
      <hemisphereLight args={["#fff2dc", "#4a3a30", 0.9 * chaud]} />
      <ambientLight intensity={0.3} />
    </>
  );
};

const texMarbre = (base: string, veine: string) =>
  toile(
    `marbre|${base}|${veine}`,
    256,
    256,
    (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = veine;
      c.lineWidth = 2;
      for (let k = 0; k < 9; k++) {
        c.beginPath();
        let x = (k * 53) % 256;
        let y = 0;
        c.moveTo(x, y);
        while (y < 256) {
          x += Math.sin(y / 17 + k) * 9;
          y += 12;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.strokeStyle = "rgba(0,0,0,0.12)";
      c.lineWidth = 2;
      c.strokeRect(0, 0, 256, 256);
    },
    [4, 4],
  );

const texMoquette = () =>
  toile(
    "moquetteRouge",
    128,
    128,
    (c) => {
      c.fillStyle = "#9a2a35";
      c.fillRect(0, 0, 128, 128);
      c.strokeStyle = "#e8c25a";
      c.lineWidth = 6;
      c.strokeRect(10, 10, 108, 108);
      c.fillStyle = "#7a1f2a";
      c.fillRect(40, 40, 48, 48);
    },
    [1, 6],
  );

// ───────────── Cabine : habillage « palace » (nouveau rendu seulement, phase > 0) ─────────────
// Sol en damier, velours capitonné, gravures art déco sur le laiton, miroir, mains courantes en tube,
// plaque de capacité ; côté palier : cadre doré ouvragé, cadran d'étage à aiguille, boutons d'appel, seuil.
const LAITON = new THREE.MeshStandardMaterial({ color: "#d9b25a", roughness: 0.28, metalness: 0.85 });
const LAITON_SOMBRE = new THREE.MeshStandardMaterial({ color: "#a8802e", roughness: 0.35, metalness: 0.8 });

const texDamier = () =>
  toile("cabDamier2", 512, 480, (c) => {
    const n = 64;
    // damier crème et bordeaux en marbre doux (veines légères et floues)
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 8; i++) {
        const fonce = (i + j) % 2 === 0;
        c.fillStyle = fonce ? "#6a2a33" : "#e6d8bc";
        c.fillRect(i * n, j * n, n, n);
        const gr = c.createLinearGradient(i * n, j * n, (i + 1) * n, (j + 1) * n);
        gr.addColorStop(0, fonce ? "rgba(140,70,80,0.25)" : "rgba(255,248,230,0.35)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gr;
        c.fillRect(i * n, j * n, n, n);
      }
    }
    c.filter = "blur(1.5px)";
    for (let k = 0; k < 6; k++) {
      c.strokeStyle = k % 2 ? "rgba(200,170,150,0.14)" : "rgba(120,90,80,0.1)";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-20, 40 + k * 85);
      c.bezierCurveTo(140, k * 85, 300, 120 + k * 70, 540, 60 + k * 80);
      c.stroke();
    }
    c.filter = "none";
    // joints fins
    c.strokeStyle = "rgba(60,40,30,0.25)";
    c.lineWidth = 1;
    for (let k = 1; k < 8; k++) {
      c.beginPath();
      c.moveTo(k * n, 0);
      c.lineTo(k * n, 480);
      c.moveTo(0, k * n);
      c.lineTo(512, k * n);
      c.stroke();
    }
    c.strokeStyle = "#c9a24a";
    c.lineWidth = 14;
    c.strokeRect(7, 7, 498, 466);
  });

const texVelours = () =>
  toile("cabVelours2", 512, 128, (c) => {
    c.fillStyle = "#6e1222";
    c.fillRect(0, 0, 512, 128);
    const p = 64;
    for (let y = -p; y < 128 + p; y += p) {
      for (let x = -p; x < 512 + p; x += p) {
        const ox = (y / p) % 2 ? p / 2 : 0;
        const g = c.createRadialGradient(x + ox, y, 2, x + ox, y, p * 0.7);
        g.addColorStop(0, "rgba(190,60,80,0.55)");
        g.addColorStop(1, "rgba(40,0,10,0.25)");
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x + ox, y - p / 2);
        c.lineTo(x + ox + p / 2, y);
        c.lineTo(x + ox, y + p / 2);
        c.lineTo(x + ox - p / 2, y);
        c.closePath();
        c.fill();
        c.fillStyle = "#e8c25a";
        c.beginPath();
        c.arc(x + ox + p / 2, y, 4.5, 0, Math.PI * 2);
        c.fill();
      }
    }
  });

const texGravure = () =>
  toile("cabGravure", 128, 352, (c) => {
    c.clearRect(0, 0, 128, 352);
    const trait = (f: () => void) => {
      c.strokeStyle = "rgba(90,58,16,0.75)";
      c.lineWidth = 2;
      f();
      c.stroke();
      c.save();
      c.translate(1.5, 1.5);
      c.strokeStyle = "rgba(255,240,190,0.45)";
      c.lineWidth = 1;
      f();
      c.stroke();
      c.restore();
    };
    // soleil art déco en haut
    trait(() => {
      c.beginPath();
      for (let k = 0; k <= 10; k++) {
        const a = Math.PI + (k / 10) * Math.PI;
        c.moveTo(64, 70);
        c.lineTo(64 + Math.cos(a) * 52, 70 + Math.sin(a) * 52);
      }
      c.moveTo(20, 70);
      c.lineTo(108, 70);
    });
    trait(() => {
      c.beginPath();
      c.arc(64, 70, 18, Math.PI, 0);
    });
    // filets et chevrons
    trait(() => {
      c.beginPath();
      c.rect(12, 12, 104, 328);
      c.rect(20, 92, 88, 240);
    });
    trait(() => {
      c.beginPath();
      for (let y = 120; y < 330; y += 26) {
        c.moveTo(32, y + 10);
        c.lineTo(64, y);
        c.lineTo(96, y + 10);
      }
    });
  });

const texMiroir = () =>
  toile("cabMiroir", 160, 340, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 340);
    g.addColorStop(0, "#fff2cc");
    g.addColorStop(0.12, "#8a6a40");
    g.addColorStop(0.5, "#b8a98c");
    g.addColorStop(0.75, "#6a5a48");
    g.addColorStop(1, "#2a2430");
    c.fillStyle = g;
    c.fillRect(0, 0, 160, 340);
    // l'ouverture des portes dans le reflet
    c.fillStyle = "rgba(225,205,160,0.55)";
    c.fillRect(30, 90, 100, 200);
    c.strokeStyle = "rgba(255,220,130,0.7)";
    c.lineWidth = 4;
    c.strokeRect(30, 90, 100, 200);
    // reflets en biais
    c.fillStyle = "rgba(255,255,255,0.22)";
    c.beginPath();
    c.moveTo(0, 120);
    c.lineTo(160, 20);
    c.lineTo(160, 60);
    c.lineTo(0, 160);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.12)";
    c.beginPath();
    c.moveTo(0, 200);
    c.lineTo(160, 100);
    c.lineTo(160, 112);
    c.lineTo(0, 212);
    c.fill();
  });

// Tapis rouge de la cabine : velours rouge, galons dorés sur les côtés, s'arrête net au seuil.
const texTapisRouge = () =>
  toile("cabTapis", 256, 512, (c) => {
    c.fillStyle = "#a3172b";
    c.fillRect(0, 0, 256, 512);
    for (let k = 0; k < 900; k++) {
      const x = (Math.sin(k * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(k * 78.233) * 12543.123) % 1;
      c.fillStyle = k % 2 ? "rgba(255,120,130,0.12)" : "rgba(60,0,10,0.15)";
      c.fillRect(Math.abs(x) * 256, Math.abs(y) * 512, 2, 3);
    }
    c.fillStyle = "#d9b25a";
    c.fillRect(10, 0, 14, 512);
    c.fillRect(232, 0, 14, 512);
    c.fillStyle = "#8a1222";
    c.fillRect(30, 0, 4, 512);
    c.fillRect(222, 0, 4, 512);
  });

const CRANS = [-1, 1, 2, 3, 10, 50, 100];
const angleCran = (i: number) => Math.PI * (0.88 - (0.76 * i) / (CRANS.length - 1));
const texCadran = () =>
  toile(`cabCadran|${policeAnton}`, 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = "#f6ecd2";
    c.beginPath();
    c.arc(128, 128, 126, Math.PI, 0);
    c.fill();
    c.fillStyle = "#1a1420";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `24px ${policeAnton}`;
    CRANS.forEach((n, i) => {
      const a = angleCran(i);
      c.fillText(String(n), 128 + Math.cos(a) * 92, 128 - Math.sin(a) * 92);
      c.strokeStyle = "#1a1420";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(128 + Math.cos(a) * 110, 128 - Math.sin(a) * 110);
      c.lineTo(128 + Math.cos(a) * 122, 128 - Math.sin(a) * 122);
      c.stroke();
    });
    c.font = `18px ${policeAnton}`;
    c.fillStyle = "#a8802e";
    c.fillText("ÉTAGE", 128, 108);
  });

// Angle de l'aiguille pour un texte d'étage (« 1 », « 99 ▼ »…) : interpolé entre les crans.
const angleEtage = (etage: string) => {
  const n = parseInt(etage, 10);
  if (Number.isNaN(n)) {
    return angleCran(0);
  }
  for (let i = 0; i < CRANS.length - 1; i++) {
    if (n <= CRANS[i + 1]) {
      const t = Math.max(0, (n - CRANS[i]) / (CRANS[i + 1] - CRANS[i]));
      return angleCran(i) + (angleCran(i + 1) - angleCran(i)) * t;
    }
  }
  return angleCran(CRANS.length - 1);
};

const matsCab = new Map<string, THREE.Material>();
const matCab = (cle: string, f: () => THREE.Material) => {
  let m = matsCab.get(cle);
  if (!m) {
    m = f();
    matsCab.set(cle, m);
  }
  return m;
};

const Tube: React.FC<{ readonly a: V3; readonly l: number; readonly axe: "x" | "z"; readonly r?: number }> = ({ a, l, axe, r = 0.03 }) => (
  <mesh position={a as [number, number, number]} rotation={axe === "x" ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]} material={LAITON}>
    <cylinderGeometry args={[r, r, l, 14]} />
  </mesh>
);

const CabineLuxe: React.FC<{ readonly etage: string }> = ({ etage }) => {
  const frame = useCurrentFrame();
  const damier = matCab("damier", () => new THREE.MeshStandardMaterial({ map: texDamier(), roughness: 0.18, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  const velours = matCab("velours", () => {
    const t = texVelours();
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 16;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  });
  const tapis = matCab("tapis", () => new THREE.MeshStandardMaterial({ map: texTapisRouge(), roughness: 0.92 }));
  const gravure = matCab("gravure", () => new THREE.MeshStandardMaterial({ map: texGravure(), transparent: true, alphaTest: 0.05, depthWrite: false, roughness: 0.4, metalness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const miroir = matCab("miroir", () => new THREE.MeshStandardMaterial({ map: texMiroir(), roughness: 0.08, metalness: 0.55, envMapIntensity: 1.4 }));
  const cadran = matCab("cadran", () => new THREE.MeshStandardMaterial({ map: texCadran(), roughness: 0.5, transparent: true, alphaTest: 0.05 }));
  const appel = frame % 40 < 30;
  return (
    <group>
      {/* sol en damier et seuil en laiton */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]} material={damier} receiveShadow>
        <planeGeometry args={[3.2, 3.0]} />
      </mesh>
      <mesh position={[0, 0.014, 1.62]} material={LAITON_SOMBRE} receiveShadow>
        <boxGeometry args={[3.2, 0.028, 0.3]} />
      </mesh>
      {/* tapis rouge : commence net au seuil, ne déborde pas sur la moquette du palier */}
      <mesh position={[0, 0.022, 0.16]} material={tapis} receiveShadow>
        <boxGeometry args={[1.3, 0.016, 2.62]} />
      </mesh>
      {/* chevalet « TAPIS RÉSERVÉ (PAS VOUS) » posé au sol, à côté du tapis */}
      <group position={[1.05, 0, 1.12]}>
        <group rotation={[-0.22, 0, 0]}>
          <mesh position={[0, 0.2, 0]} material={LAITON}>
            <boxGeometry args={[0.52, 0.34, 0.02]} />
          </mesh>
          <Panneau p={[0, 0.2, 0.012]} texte={"TAPIS RÉSERVÉ\n(PAS VOUS)"} fond="#1a1420" encre="#ffd23f" l={0.46} h={0.28} />
        </group>
        <mesh position={[0, 0.16, -0.17]} rotation={[0.25, 0, 0]} material={LAITON_SOMBRE}>
          <boxGeometry args={[0.46, 0.32, 0.015]} />
        </mesh>
      </group>
      {/* plante dans un pot doré, près des portes */}
      <group position={[-1.28, 0, 1.18]}>
        <mesh position={[0, 0.2, 0]} material={matiere("#e8c25a", 0.25)}>
          <cylinderGeometry args={[0.19, 0.14, 0.4, 20]} />
        </mesh>
        <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]} material={matiere("#f0d070", 0.2)}>
          <torusGeometry args={[0.19, 0.022, 8, 24]} />
        </mesh>
        <mesh position={[0, 0.03, 0]} material={LAITON_SOMBRE}>
          <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
        </mesh>
        <Bloc t={[0.05, 0.3, 0.05]} c="#5a3a20" p={[0, 0.52, 0]} arrondi={0.02} ombre={false} />
        <Bloc t={[0.46, 0.42, 0.46]} c="#2f8a44" p={[0, 0.86, 0]} arrondi={0.2} rugosite={0.6} ombre={false} />
        <Bloc t={[0.3, 0.28, 0.3]} c="#3aa452" p={[0.05, 1.12, 0.04]} arrondi={0.14} rugosite={0.6} ombre={false} />
        {[0, 1, 2, 3, 4].map((k) => (
          <mesh key={k} position={[Math.cos(k * 1.3) * 0.2, 0.82 + (k % 3) * 0.12, Math.sin(k * 1.3) * 0.2]} material={LAITON}>
            <sphereGeometry args={[0.03, 10, 8]} />
          </mesh>
        ))}
      </group>
      {/* velours capitonné en bas des murs, plinthe en laiton */}
      <mesh position={[0, 0.52, -1.448]} material={velours}>
        <planeGeometry args={[3.18, 0.8]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.587, 0.52, -0.2]} rotation={[0, -s * (Math.PI / 2), 0]} material={velours}>
          <planeGeometry args={[2.5, 0.8]} />
        </mesh>
      ))}
      <mesh position={[0, 0.06, -1.44]} material={LAITON_SOMBRE}>
        <boxGeometry args={[3.18, 0.12, 0.03]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.575, 0.06, -0.05]} material={LAITON_SOMBRE}>
          <boxGeometry args={[0.03, 0.12, 2.9]} />
        </mesh>
      ))}
      {/* gravures art déco sur les panneaux de laiton */}
      {[-1, 1].map((x) => (
        <mesh key={x} position={[x, 1.7, -1.452]} material={gravure}>
          <planeGeometry args={[0.78, 2.16]} />
        </mesh>
      ))}
      {/* miroir au centre, cadre doré à rosaces */}
      <mesh position={[0, 1.98, -1.446]} material={miroir}>
        <planeGeometry args={[0.62, 1.32]} />
      </mesh>
      {[
        [0, 2.66, 0.74, 0.06],
        [0, 1.3, 0.74, 0.06],
      ].map(([x, y, l, h], k) => (
        <mesh key={k} position={[x, y, -1.43]} material={LAITON}>
          <boxGeometry args={[l, h, 0.04]} />
        </mesh>
      ))}
      {[-0.34, 0.34].map((x) => (
        <mesh key={x} position={[x, 1.98, -1.43]} material={LAITON}>
          <boxGeometry args={[0.06, 1.38, 0.04]} />
        </mesh>
      ))}
      {[
        [-0.34, 2.66],
        [0.34, 2.66],
        [-0.34, 1.3],
        [0.34, 1.3],
      ].map(([x, y], k) => (
        <mesh key={k} position={[x, y, -1.42]} material={LAITON}>
          <sphereGeometry args={[0.055, 14, 10]} />
        </mesh>
      ))}
      <mesh position={[0, 2.76, -1.42]} rotation={[0, 0, 0]} material={LAITON}>
        <torusGeometry args={[0.1, 0.02, 8, 18, Math.PI]} />
      </mesh>
      {/* plaque de capacité */}
      <mesh position={[1.12, 2.45, -1.446]} material={LAITON_SOMBRE}>
        <boxGeometry args={[0.58, 0.4, 0.02]} />
      </mesh>
      <Panneau p={[1.12, 2.45, -1.434]} texte={"CAPACITÉ :\n1 RICHE\nOU 12 PAUVRES"} fond="#1a1420" encre="#ffd23f" l={0.52} h={0.34} />
      {/* mains courantes en tube de laiton */}
      <Tube a={[0, 1.0, -1.33]} l={2.9} axe="x" />
      {[-1.2, 0, 1.2].map((x) => (
        <mesh key={x} position={[x, 1.0, -1.39]} material={LAITON}>
          <boxGeometry args={[0.04, 0.04, 0.12]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube a={[s * 1.47, 1.0, -0.35]} l={1.8} axe="z" />
          {[-1.0, 0.3].map((z) => (
            <mesh key={z} position={[s * 1.53, 1.0, z]} material={LAITON}>
              <boxGeometry args={[0.12, 0.04, 0.04]} />
            </mesh>
          ))}
          <mesh position={[s * 1.47, 1.0, 0.55]} material={LAITON}>
            <sphereGeometry args={[0.042, 12, 8]} />
          </mesh>
        </group>
      ))}
      {/* frise dorée en haut des murs et cadre du plafond lumineux */}
      <mesh position={[0, 2.93, -1.45]} material={LAITON}>
        <boxGeometry args={[3.18, 0.05, 0.03]} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.58, 2.93, -0.05]} material={LAITON}>
            <boxGeometry args={[0.03, 0.05, 2.9]} />
          </mesh>
          <mesh position={[0, 3.33, s * 1.04]} material={LAITON}>
            <boxGeometry args={[2.6, 0.05, 0.08]} />
          </mesh>
          <mesh position={[s * 1.24, 3.33, 0]} material={LAITON}>
            <boxGeometry args={[0.08, 0.05, 2.0]} />
          </mesh>
          {/* appliques tulipes */}
          <group position={[s * 1.47, 2.38, -1.4]}>
            <mesh material={LAITON}>
              <boxGeometry args={[0.03, 0.18, 0.06]} />
            </mesh>
            <mesh position={[0, 0.12, 0.06]} material={matiere("#fff4d8", 0.3, "#ffcc70")}>
              <sphereGeometry args={[0.06, 12, 10]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* ───── côté palier : cadre doré ouvragé ───── */}
      <group position={[0, 0, 1.6]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 1.69, 1.62, 0.185]} material={LAITON}>
              <boxGeometry args={[0.18, 3.24, 0.07]} />
            </mesh>
            {[-0.045, 0.045].map((dx) => (
              <mesh key={dx} position={[s * 1.69 + dx, 1.62, 0.222]} material={LAITON_SOMBRE}>
                <boxGeometry args={[0.022, 2.7, 0.01]} />
              </mesh>
            ))}
            <mesh position={[s * 1.69, 0.1, 0.19]} material={LAITON_SOMBRE}>
              <boxGeometry args={[0.26, 0.2, 0.1]} />
            </mesh>
            <mesh position={[s * 1.69, 3.08, 0.19]} material={LAITON_SOMBRE}>
              <boxGeometry args={[0.26, 0.1, 0.1]} />
            </mesh>
            <mesh position={[s * 1.69, 3.14, 0.23]} material={LAITON}>
              <sphereGeometry args={[0.05, 12, 8]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 3.31, 0.185]} material={LAITON}>
          <boxGeometry args={[3.56, 0.18, 0.07]} />
        </mesh>
        <mesh position={[0, 3.23, 0.222]} material={LAITON_SOMBRE}>
          <boxGeometry args={[3.4, 0.02, 0.01]} />
        </mesh>
        {/* cadran d'étage à aiguille */}
        <mesh position={[0, 3.2, 0.226]} material={cadran}>
          <circleGeometry args={[0.2, 32, 0, Math.PI]} />
        </mesh>
        <mesh position={[0, 3.2, 0.222]} material={LAITON}>
          <torusGeometry args={[0.205, 0.018, 8, 24, Math.PI]} />
        </mesh>
        <group position={[0, 3.2, 0.236]} rotation={[0, 0, angleEtage(etage) - Math.PI / 2]}>
          <mesh position={[0, 0.075, 0]} material={matiere("#b3202f", 0.4)}>
            <boxGeometry args={[0.016, 0.15, 0.006]} />
          </mesh>
        </group>
        <mesh position={[0, 3.2, 0.24]} material={LAITON}>
          <sphereGeometry args={[0.02, 10, 8]} />
        </mesh>
        {/* boutons d'appel */}
        <group position={[-1.94, 1.25, 0.165]}>
          <mesh material={LAITON}>
            <boxGeometry args={[0.16, 0.34, 0.025]} />
          </mesh>
          {[0.07, -0.07].map((y, k) => (
            <mesh key={y} position={[0, y, 0.016]} rotation={[Math.PI / 2, 0, 0]} material={k === 1 && appel ? matiere("#ffb347", 0.3, "#ff9a20") : matiere("#f4f0e8", 0.35)}>
              <cylinderGeometry args={[0.035, 0.035, 0.012, 16]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};

// ───────────── Cabine d'ascenseur ─────────────
// Cabine ouverte côté +z (portes coulissantes). `etage` = texte de l'indicateur. Origine = sol de la cabine.
export const Cabine: React.FC<{ readonly ouvert?: number; readonly etage?: string; readonly palier?: string; readonly eclat?: number }> = ({ ouvert = 1, etage = "-1", palier = "#5d6878", eclat = 1 }) => {
  const frame = useCurrentFrame();
  const lumiere = (0.9 + Math.sin(frame / 7) * 0.04) * eclat; // eclat < 1 : plafonnier adouci (visage non brûlé)
  const phase = useRenduPhase();
  return (
    <group>
      {phase > 0 ? <CabineLuxe etage={etage} /> : null}
      {/* cabine */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[3.2, 3.0]} />
        <meshStandardMaterial map={texMarbre("#2a2433", "#4a4058")} roughness={0.3} />
      </mesh>
      <Bloc t={[3.4, 3.4, 0.12]} c="#6a4a2a" p={[0, 1.7, -1.55]} arrondi={0.03} />
      <Bloc t={[0.12, 3.4, 3.1]} c="#6a4a2a" p={[-1.65, 1.7, 0]} arrondi={0.03} />
      <Bloc t={[0.12, 3.4, 3.1]} c="#6a4a2a" p={[1.65, 1.7, 0]} arrondi={0.03} />
      {/* panneaux en laiton */}
      {[-1.0, 0, 1.0].map((x) => (
        <Bloc key={x} t={[0.8, 2.2, 0.05]} c="#c9a24a" p={[x, 1.7, -1.48]} rugosite={0.35} arrondi={0.02} ombre={false} />
      ))}
      {phase > 0 ? null : <Bloc t={[3.0, 0.08, 0.08]} c="#e8c25a" p={[0, 1.0, -1.45]} rugosite={0.3} arrondi={0.03} ombre={false} />}
      {/* plafond lumineux */}
      <Bloc t={[3.4, 0.15, 3.1]} c="#2a2433" p={[0, 3.45, 0]} arrondi={0.02} />
      <Bloc t={[2.4, 0.04, 2.0]} c="#fff6d8" p={[0, 3.36, 0]} emissif="#ffe6a8" arrondi={0.01} ombre={false} />
      <pointLight position={[0, 3.0, 0]} intensity={10 * lumiere} distance={7} color="#ffe2b0" />
      {/* tableau de boutons */}
      <Bloc t={[0.06, 1.0, 0.5]} c="#c9a24a" p={[1.58, 1.4, 1.0]} arrondi={0.02} ombre={false} />
      {Array.from({ length: 10 }).map((_, k) => (
        <mesh key={k} position={[1.54, 1.05 + (k % 5) * 0.16, 0.88 + Math.floor(k / 5) * 0.22]} rotation={[0, -Math.PI / 2, 0]} material={matiere(k === 2 ? "#ffd23f" : "#f4f0e8", 0.3, k === 2 ? "#ffd23f" : undefined)}>
          <circleGeometry args={[0.05, 12]} />
        </mesh>
      ))}
      {/* palier : mur avec l'ouverture des portes */}
      <group position={[0, 0, 1.6]}>
        <Bloc t={[2.2, 3.8, 0.3]} c={palier} p={[-2.7, 1.9, 0]} arrondi={0.03} />
        <Bloc t={[2.2, 3.8, 0.3]} c={palier} p={[2.7, 1.9, 0]} arrondi={0.03} />
        <Bloc t={[7.6, 0.6, 0.3]} c={palier} p={[0, 3.7, 0]} arrondi={0.03} />
        <Bloc t={[3.3, 0.12, 0.34]} c="#e8c25a" p={[0, 3.42, 0]} arrondi={0.02} />
        <Panneau p={[0, 3.72, 0.17]} texte={etage} fond="#1a1420" encre="#ff9a3a" l={0.8} h={0.42} lumineux />
        {/* portes coulissantes */}
        <Bloc t={[1.6, 3.35, 0.08]} c="#c8d0da" p={[-0.8 - ouvert * 1.5, 1.68, -0.1]} rugosite={0.25} arrondi={0.02} />
        <Bloc t={[1.6, 3.35, 0.08]} c="#c8d0da" p={[0.8 + ouvert * 1.5, 1.68, -0.1]} rugosite={0.25} arrondi={0.02} />
      </group>
    </group>
  );
};

// Scanner du liftier (petit boîtier à lumière rouge, bip vert quand il lit).
export const Scanner: React.FC<{ readonly p: V3; readonly bip?: boolean }> = ({ p, bip = false }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.22, 0.34, 0.12]} c="#2a2433" arrondi={0.04} />
    <mesh position={[0, 0.1, 0.07]} material={matiere(bip ? "#7cff6b" : "#ff3b3b", 0.3, bip ? "#3ad04a" : "#ff2020")}>
      <circleGeometry args={[0.06, 12]} />
    </mesh>
    {bip ? (
      <mesh position={[0, 0.1, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.22, 0.9, 12, 1, true]} />
        <meshBasicMaterial color="#ff4040" transparent opacity={0.35} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    ) : null}
  </group>
);

// ───────────── Le caniche du 50ᵉ ─────────────
export const Caniche: React.FC<{ readonly p: V3; readonly r?: number; readonly patte?: number }> = ({ p, r = 0, patte = 0 }) => {
  const boule = (pos: V3, rr: number, c = "#f4f0e8") => (
    <mesh position={pos as [number, number, number]} material={matiere(c, 0.95)} castShadow>
      <sphereGeometry args={[rr, 16, 12]} />
    </mesh>
  );
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      {boule([0, 0.62, 0], 0.32)}
      {boule([0, 0.66, -0.36], 0.28)}
      {boule([0, 1.05, 0.28], 0.24)}
      <Bloc t={[0.18, 0.16, 0.24]} c="#f4f0e8" p={[0, 0.98, 0.5]} arrondi={0.07} />
      <Bloc t={[0.07, 0.06, 0.05]} c="#1a1420" p={[0, 1.0, 0.63]} arrondi={0.02} ombre={false} />
      {[-0.09, 0.09].map((x) => (
        <Bloc key={x} t={[0.05, 0.05, 0.03]} c="#1a1420" p={[x, 1.12, 0.47]} arrondi={0.01} ombre={false} />
      ))}
      {boule([-0.24, 1.0, 0.24], 0.12)}
      {boule([0.24, 1.0, 0.24], 0.12)}
      {boule([0, 1.3, 0.24], 0.14, "#ff9ac4")}
      {boule([0, 0.9, -0.66], 0.13)}
      {/* pattes, l'avant droite levée vers le bouton */}
      {[
        [-0.15, -0.36],
        [0.15, -0.36],
        [-0.15, 0.12],
      ].map(([x, z], k) => (
        <group key={k}>
          <Bloc t={[0.08, 0.42, 0.08]} c="#f4f0e8" p={[x, 0.21, z]} arrondi={0.03} />
          {boule([x, 0.05, z], 0.08)}
        </group>
      ))}
      <group position={[0.15, 0.42, 0.12]} rotation={[-0.6 - patte * 0.9, 0, 0]}>
        <Bloc t={[0.08, 0.42, 0.08]} c="#f4f0e8" p={[0, -0.21, 0]} arrondi={0.03} />
        {boule([0, -0.42, 0], 0.08)}
      </group>
      {/* collier doré */}
      <Bloc t={[0.36, 0.06, 0.3]} c="#e8c25a" p={[0, 0.88, 0.22]} arrondi={0.03} ombre={false} />
    </group>
  );
};

// Palier du 50ᵉ : marbre blanc, colonnes dorées, ascenseur à chiens (petite porte à patte).
export const Palier50: React.FC<{ readonly clic?: boolean }> = ({ clic = false }) => {
  const marbre = texMarbre("#f4f0e8", "#d8d0c4");
  return (
    <>
      <LumiereInterieur fond="#2a2433" chaud={1.1} />
      <directionalLight position={[4, 8, 6]} intensity={1.4} color="#fff2dc" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial map={marbre} roughness={0.25} metalness={0.05} />
      </mesh>
      <Bloc t={[16, 5, 0.3]} c="#efe6d4" p={[0, 2.5, -3]} arrondi={0.03} />
      {[-4.5, 4.5].map((x) => (
        <group key={x} position={[x, 0, -2.6]}>
          <Bloc t={[0.7, 4.8, 0.7]} c="#e8c25a" p={[0, 2.4, 0]} rugosite={0.35} arrondi={0.08} />
          <Bloc t={[1.0, 0.3, 1.0]} c="#f0c860" p={[0, 4.75, 0]} arrondi={0.06} />
        </group>
      ))}
      {/* grand ascenseur (humains) */}
      <Bloc t={[2.4, 3.4, 0.1]} c="#c9a24a" p={[-1.8, 1.7, -2.84]} rugosite={0.3} arrondi={0.02} />
      <Panneau p={[-1.8, 3.75, -2.82]} texte="50" fond="#1a1420" encre="#ffd23f" l={0.7} h={0.4} lumineux />
      {/* ascenseur à chiens */}
      <Bloc t={[1.1, 1.3, 0.1]} c="#e8c25a" p={[1.8, 0.65, -2.84]} rugosite={0.3} arrondi={0.02} />
      <Bloc t={[1.3, 0.12, 0.14]} c="#f0c860" p={[1.8, 1.37, -2.82]} arrondi={0.02} />
      <Panneau p={[1.8, 1.75, -2.82]} texte="ASCENSEUR CHIENS" fond="#1a1420" encre="#ffd23f" l={1.8} h={0.32} lumineux />
      <group position={[2.65, 0.75, -2.8]}>
        <Bloc t={[0.3, 0.3, 0.06]} c="#c9a24a" arrondi={0.02} />
        <mesh position={[0, 0, 0.04]} material={matiere(clic ? "#ffd23f" : "#f4f0e8", 0.3, clic ? "#ffb020" : undefined)}>
          <circleGeometry args={[0.09, 14]} />
        </mesh>
      </group>
      {/* plantes et tapis */}
      {[-6.5, 6.5].map((x) => (
        <group key={x} position={[x, 0, -2.2]}>
          <Bloc t={[0.8, 0.8, 0.8]} c="#e8c25a" p={[0, 0.4, 0]} arrondi={0.1} />
          <Bloc t={[1.2, 1.4, 1.2]} c="#3fae4a" p={[0, 1.5, 0]} arrondi={0.4} />
        </group>
      ))}
      <Bloc t={[5, 0.03, 3]} c="#9a2a35" p={[0, 0.015, -0.6]} arrondi={0.01} ombre={false} />
      {/* lustre */}
      <mesh position={[0, 4.4, -0.8]} material={matiere("#fff6d0", 0.3, "#ffd98a")}>
        <sphereGeometry args={[0.45, 18, 14]} />
      </mesh>
      <pointLight position={[0, 4.0, -0.5]} intensity={14} distance={10} color="#ffe0b0" />
    </>
  );
};

// Appartement du 10ᵉ : mur crème, fenêtre minuscule (mais une vraie), cadre doré.
export const Appart10: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <LumiereInterieur fond="#2a2433" chaud={1.0} />
      <directionalLight position={[3, 6, 8]} intensity={1.0} color="#fff2dc" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#b49a7a" roughness={0.8} />
      </mesh>
      <Bloc t={[14, 4.4, 0.3]} c="#e9dcc0" p={[0, 2.2, -2.6]} arrondi={0.03} />
      {/* la fenêtre minuscule, avec un vrai ciel derrière */}
      <group position={[0, 2.6, -2.42]}>
        <Bloc t={[0.7, 0.7, 0.08]} c="#e8c25a" arrondi={0.03} />
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshBasicMaterial color={frame % 60 < 30 ? "#ffe0a0" : "#ffd890"} />
        </mesh>
        <Panneau p={[0, -0.75, 0.05]} texte="NOTRE FENÊTRE" fond="#e8c25a" encre="#1a1420" l={1.4} h={0.3} />
        <pointLight position={[0, 0, 0.6]} intensity={3} distance={4} color="#ffd890" />
      </group>
      {/* déco modeste : cadre, canapé, plante */}
      <Bloc t={[1.0, 0.7, 0.06]} c="#7a4e2c" p={[-3.4, 2.7, -2.42]} arrondi={0.02} />
      <Bloc t={[3.4, 0.7, 1.0]} c="#6a7a9a" p={[3.6, 0.35, -1.8]} arrondi={0.12} />
      <Bloc t={[3.4, 0.8, 0.3]} c="#6a7a9a" p={[3.6, 0.85, -2.25]} arrondi={0.1} />
      <Bloc t={[0.6, 0.6, 0.6]} c="#c49a6a" p={[-4.6, 0.3, -2.0]} arrondi={0.1} />
      <Bloc t={[0.9, 1.0, 0.9]} c="#3fae4a" p={[-4.6, 1.1, -2.0]} arrondi={0.35} />
      <Panneau p={[-1.6, 4.0, -2.42]} texte="ÉTAGE 10" fond="#1a1420" encre="#ffd23f" l={1.4} h={0.36} />
    </>
  );
};

// Couloir de l'étage 2 : moquette rouge, portes, fenêtre au bout avec un rayon de soleil.
export const Couloir2: React.FC<{ readonly soleil?: number; readonly porte3?: boolean }> = ({ soleil = 1, porte3 = false }) => {
  const frame = useCurrentFrame();
  const moquette = texMoquette();
  return (
    <>
      <LumiereInterieur fond="#2a2433" chaud={0.8} brume={["#3a3040", 14, 34]} />
      {/* sol, murs, plafond (couloir le long de z, fenêtre au fond en z = -12) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[4.4, 20]} />
        <meshStandardMaterial color="#8a7a6a" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -4]} receiveShadow>
        <planeGeometry args={[2.0, 20]} />
        <meshStandardMaterial map={moquette} roughness={1} />
      </mesh>
      {[-2.2, 2.2].map((x) => (
        <group key={x}>
          <Bloc t={[0.2, 3.6, 20]} c="#d8c8a8" p={[x, 1.8, -4]} arrondi={0.02} />
          <Bloc t={[0.24, 0.9, 20]} c="#a88a6a" p={[x, 0.45, -4]} arrondi={0.02} ombre={false} />
          {[-1, -6, -11].map((z, k) => (
            <group key={z} position={[x - Math.sign(x) * 0.12, 0, z]}>
              <Bloc t={[0.08, 2.5, 1.2]} c="#7a4e2c" p={[0, 1.25, 0]} arrondi={0.02} />
              <Bloc t={[0.1, 0.1, 0.12]} c="#e8c25a" p={[-Math.sign(x) * 0.06, 1.2, 0.4]} arrondi={0.02} ombre={false} />
              <Panneau p={[-Math.sign(x) * 0.06, 2.75, 0]} r={[0, -Math.sign(x) * Math.PI / 2, 0]} texte={`2${x < 0 ? "0" : "1"}${k + 1}`} fond="#1a1420" encre="#e8c25a" l={0.6} h={0.26} />
            </group>
          ))}
          {/* appliques */}
          {[-3.5, -8.5].map((z) => (
            <mesh key={z} position={[x - Math.sign(x) * 0.2, 2.6, z]} material={matiere("#fff2c8", 0.3, "#ffcf8a")}>
              <sphereGeometry args={[0.14, 12, 10]} />
            </mesh>
          ))}
        </group>
      ))}
      <Bloc t={[4.6, 0.2, 20]} c="#3a3040" p={[0, 3.7, -4]} arrondi={0.02} />
      <pointLight position={[0, 3.0, -2]} intensity={5} distance={8} color="#ffcf8a" />
      <pointLight position={[0, 3.0, -8]} intensity={4} distance={8} color="#ffcf8a" />
      {/* mur du fond avec la fenêtre (ou la porte de l'étage 3) */}
      <Bloc t={[4.6, 3.8, 0.2]} c="#d8c8a8" p={[0, 1.9, -13.2]} arrondi={0.02} />
      {porte3 ? (
        <group position={[0, 0, -13.05]}>
          <Bloc t={[1.6, 2.7, 0.12]} c="#3a4a5a" p={[0, 1.35, 0]} arrondi={0.03} />
          <Bloc t={[1.8, 0.14, 0.16]} c="#e8c25a" p={[0, 2.78, 0]} arrondi={0.02} />
          <Panneau p={[0, 3.25, 0.08]} texte="ÉTAGE 3" fond="#1a1420" encre="#ffd23f" l={1.4} h={0.36} lumineux />
          <Panneau p={[0, 1.7, 0.08]} texte={"AIR : 2 €\nLA RESPIRATION"} fond="#f4f0e8" encre="#b3202f" l={1.3} h={0.8} />
          <mesh position={[0.6, 1.2, 0.09]} material={matiere("#ff3b3b", 0.3, frame % 30 < 15 ? "#ff2020" : undefined)}>
            <circleGeometry args={[0.06, 12]} />
          </mesh>
        </group>
      ) : (
        <group position={[0, 1.9, -13.05]}>
          <Bloc t={[2.2, 2.4, 0.1]} c="#f4f0e8" arrondi={0.03} />
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[1.9, 2.1]} />
            <meshBasicMaterial color="#ffe6b0" />
          </mesh>
          <Bloc t={[0.08, 2.1, 0.12]} c="#f4f0e8" p={[0, 0, 0.08]} arrondi={0.02} ombre={false} />
          <Bloc t={[1.9, 0.08, 0.12]} c="#f4f0e8" p={[0, 0.2, 0.08]} arrondi={0.02} ombre={false} />
          {/* rayon de soleil */}
          <mesh position={[0, -0.6, 3.6]} rotation={[0.42, 0, 0]}>
            <boxGeometry args={[1.9, 2.0, 7.5]} />
            <meshBasicMaterial color="#ffd98a" transparent opacity={0.13 * soleil} depthWrite={false} />
          </mesh>
          <pointLight position={[0, 0.2, 1.2]} intensity={28 * soleil} distance={14} decay={1.3} color="#ffd890" />
          {/* poussières dans le rayon */}
          {Array.from({ length: 22 }).map((_, k) => (
            <mesh key={k} position={[Math.sin(k * 7.1) * 0.8, -0.4 + Math.sin(frame / 40 + k) * 0.6 - (k % 5) * 0.3, 1 + ((k * 0.7 + frame * 0.01) % 6)]} material={matiere("#fff2c8", 0.3, "#ffe0a0")}>
              <sphereGeometry args={[0.025, 6, 4]} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
};

// Écran géant de Mouchoir sur la terrasse : il voit Noé monter. Console avec gros bouton rouge.
export const EcranMouchoir: React.FC<{ readonly p: V3; readonly r?: number; readonly alerte?: string; readonly solde?: string; readonly appui?: boolean; readonly titre?: string }> = ({ p, r = 0, alerte = "SOUS-SOL", solde = "0 €", appui = false, titre = "NOÉ" }) => {
  const frame = useCurrentFrame();
  const clignote = frame % 20 < 10;
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <Bloc t={[6.4, 3.8, 0.4]} c="#1a1420" p={[0, 3.2, 0]} arrondi={0.08} />
      <Bloc t={[0.3, 1.4, 0.3]} c="#e8c25a" p={[-2.2, 0.7, 0]} arrondi={0.05} />
      <Bloc t={[0.3, 1.4, 0.3]} c="#e8c25a" p={[2.2, 0.7, 0]} arrondi={0.05} />
      <Panneau p={[0, 4.3, 0.22]} texte="SURVEILLANCE · LA TOUR" fond="#0e1220" encre="#4fd6ff" l={5.8} h={0.5} lumineux />
      <Panneau p={[0, 3.1, 0.22]} texte={titre + "\n" + alerte} fond={clignote ? "#3a0e14" : "#0e1220"} encre={clignote ? "#ff4d5e" : "#ffd23f"} l={5.8} h={1.6} lumineux />
      <Panneau p={[0, 1.95, 0.22]} texte={solde} fond="#0e1220" encre={solde.startsWith("0") ? "#ff4d5e" : "#3ddc97"} l={3} h={0.5} lumineux />
      {/* console et gros bouton rouge */}
      <group position={[0, 0, 1.6]}>
        <Bloc t={[1.4, 1.1, 0.9]} c="#2a2433" p={[0, 0.55, 0]} arrondi={0.08} />
        <Bloc t={[1.5, 0.1, 1.0]} c="#e8c25a" p={[0, 1.12, 0]} arrondi={0.03} />
        <mesh position={[0, appui ? 1.2 : 1.27, 0]} material={matiere("#ff2a2a", 0.3, "#c01010")}>
          <cylinderGeometry args={[0.32, 0.36, 0.22, 24]} />
        </mesh>
      </group>
    </group>
  );
};
