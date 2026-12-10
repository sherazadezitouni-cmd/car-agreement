import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { random, useCurrentFrame } from "remotion";
import { toile } from "./dessins";
import { Lumieres, Nuages } from "./Decors";
import { Bloc, matiere } from "./Perso";
import type { V3 } from "./poses";
import { policeAnton } from "../troupe/Kit";

// Lieux en blocs pour les histoires : cinéma, cantine, chambre, île, plage ; et accessoires d'or.

const OR = new THREE.MeshStandardMaterial({ color: "#f5c518", roughness: 0.25, metalness: 0.6, emissive: "#a87a00", emissiveIntensity: 0.35 });

// Panneau dessiné (texte blanc ou foncé sur fond coloré).
export const panneau = (texte: string, fond: string, encre = "#ffffff", l = 512, h = 256) =>
  toile(`panneau|${texte}|${fond}|${encre}|${l}|${h}|${policeAnton}`, l, h, (c) => {
    c.fillStyle = fond;
    c.fillRect(0, 0, l, h);
    c.strokeStyle = encre;
    c.lineWidth = 10;
    c.strokeRect(12, 12, l - 24, h - 24);
    c.fillStyle = encre;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const lignes = texte.split("\n");
    let t = Math.floor((h * 0.7) / lignes.length);
    c.font = `${t}px ${policeAnton}`;
    while (lignes.some((x) => c.measureText(x).width > l - 60) && t > 20) {
      t -= 4;
      c.font = `${t}px ${policeAnton}`;
    }
    lignes.forEach((x, i) => c.fillText(x, l / 2, h / 2 + (i - (lignes.length - 1) / 2) * t * 1.05));
  });

export const Panneau: React.FC<{ readonly p: V3; readonly texte: string; readonly fond: string; readonly encre?: string; readonly l?: number; readonly h?: number; readonly r?: V3; readonly lumineux?: boolean }> = ({ p, texte, fond, encre, l = 1.6, h = 0.8, r = [0, 0, 0], lumineux }) => (
  <mesh position={p as [number, number, number]} rotation={r as [number, number, number]}>
    <planeGeometry args={[l, h]} />
    {lumineux ? <meshBasicMaterial map={panneau(texte, fond, encre, 512, Math.round((512 * h) / l))} toneMapped={false} /> : <meshStandardMaterial map={panneau(texte, fond, encre, 512, Math.round((512 * h) / l))} roughness={0.8} />}
  </mesh>
);

// Tas de pièces d'or posées au sol (instancié).
export const TapisOr: React.FC<{ readonly n: number; readonly x: readonly [number, number]; readonly z: readonly [number, number]; readonly y?: number; readonly graine?: string; readonly epaisseur?: number }> = ({ n, x, z, y = 0, graine = "t", epaisseur = 1 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 0.028, 16), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      e.set((random(`${graine}a${i}`) - 0.5) * 0.5, random(`${graine}b${i}`) * 6, (random(`${graine}c${i}`) - 0.5) * 0.5);
      q.setFromEuler(e);
      m.compose(
        new THREE.Vector3(x[0] + random(`${graine}x${i}`) * (x[1] - x[0]), y + 0.015 + random(`${graine}y${i}`) * 0.06 * epaisseur, z[0] + random(`${graine}z${i}`) * (z[1] - z[0])),
        q,
        new THREE.Vector3(1, 1, 1),
      );
      ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) {
      ref.current.instanceMatrix.needsUpdate = true;
    }
  }, [n, x, z, y, graine, epaisseur]);
  return <instancedMesh ref={ref} args={[geo, OR, n]} castShadow receiveShadow />;
};

// Montagne de pièces (cône bosselé doré).
export const MontagneOr: React.FC<{ readonly p: V3; readonly r?: number; readonly h?: number }> = ({ p, r = 1.2, h = 0.8 }) => (
  <group position={p as [number, number, number]}>
    <mesh material={OR} position={[0, h / 2, 0]} castShadow receiveShadow>
      <coneGeometry args={[r, h, 20]} />
    </mesh>
    <TapisOr n={60} x={[-r, r]} z={[-r, r]} graine={`m${p[0]}`} />
  </group>
);

// Lingot d'or.
export const Lingot: React.FC<{ readonly p: V3; readonly t?: number; readonly r?: V3 }> = ({ p, t = 1, r = [0, 0, 0] }) => {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.42, 0.6, 0.32, 4, 1);
    g.rotateY(Math.PI / 4);
    g.scale(1.3, 1, 0.75);
    return g;
  }, []);
  return <mesh geometry={geo} material={OR} position={p as [number, number, number]} rotation={r as [number, number, number]} scale={t} castShadow receiveShadow />;
};

// Enveloppe posée sur la table, avec son étiquette.
export const EnveloppeTable: React.FC<{ readonly p: V3; readonly texte: string; readonly or?: number }> = ({ p, texte, or = 0 }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.9, 0.05, 0.6]} c="#fbf3dc" p={[0, 0.025, 0]} arrondi={0.02} />
    <mesh position={[0, 0.052, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.7, 0.24]} />
      <meshStandardMaterial map={panneau(texte, "#fbf3dc", "#3a2418", 512, 176)} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
    {or > 0 ? <TapisOr n={Math.round(or)} x={[-0.3, 0.3]} z={[-0.25, 0.0]} y={0.05} graine="env" epaisseur={Math.min(4, or / 15)} /> : null}
  </group>
);

// ───────────── Cinéma ─────────────

const texEcran = () =>
  toile("ecran-film-triste", 512, 288, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 288);
    g.addColorStop(0, "#2a3a6a");
    g.addColorStop(1, "#0e1430");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 288);
    c.strokeStyle = "rgba(160,190,255,0.5)";
    c.lineWidth = 2;
    for (let i = 0; i < 60; i++) {
      const x = (i * 97) % 512;
      const y = (i * 53) % 288;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 6, y + 20);
      c.stroke();
    }
    // Un chiot en blocs sous la pluie.
    c.fillStyle = "#c98a4a";
    c.fillRect(220, 170, 80, 50);
    c.fillRect(290, 140, 50, 46);
    c.fillStyle = "#1a1410";
    c.fillRect(318, 156, 8, 8);
    c.fillStyle = "#8fdcff";
    c.fillRect(320, 168, 6, 18);
  });

export const Cinema: React.FC = () => {
  const rangs = [0.2, 2.0, 3.8];
  return (
    <>
      <SceneNoire couleur="#120e18" />
      <hemisphereLight args={["#8a9ad0", "#3a2a30", 0.85]} />
      <ambientLight intensity={0.18} />
      <pointLight position={[0, 4.5, -4.5]} intensity={26} distance={22} color="#9fb6ff" />
      <spotLight position={[0, 7, 6]} angle={0.6} penumbra={0.8} intensity={30} distance={25} color="#ffd9a0" castShadow />
      <Bloc t={[16, 0.1, 16]} c="#5a1a24" p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
      <Bloc t={[16, 7, 0.2]} c="#24182a" p={[0, 3.5, -6.5]} arrondi={0.02} ombre={false} />
      <mesh position={[0, 3.6, -6.35]}>
        <planeGeometry args={[9, 5]} />
        <meshBasicMaterial map={texEcran()} toneMapped={false} />
      </mesh>
      <Bloc t={[0.2, 7, 16]} c="#24182a" p={[-6.5, 3.5, 0]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.2, 7, 16]} c="#24182a" p={[6.5, 3.5, 0]} arrondi={0.02} ombre={false} />
      <Bloc t={[16, 7, 0.2]} c="#24182a" p={[0, 3.5, 8]} arrondi={0.02} ombre={false} />
      {rangs.flatMap((z, j) =>
        [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => (
          <group key={`${x}|${z}`} position={[x, 0, z]} rotation={[0, Math.PI, 0]}>
            <Bloc t={[0.86, 0.36, 0.7]} c="#b3202f" p={[0, 0.2, 0.05]} arrondi={0.06} />
            <Bloc t={[0.86, 0.9, 0.18]} c="#b3202f" p={[0, 0.75, -0.34]} arrondi={0.06} />
            <Bloc t={[0.1, 0.5, 0.6]} c="#3a1a20" p={[0.46, 0.4, 0]} arrondi={0.02} />
            {j === 0 ? null : null}
          </group>
        )),
      )}
      <TapisOr n={700} x={[-5, 5]} z={[-2.4, 4.6]} graine="cine" epaisseur={2} />
    </>
  );
};

// Fond uni (intérieurs fermés).
const SceneNoire: React.FC<{ readonly couleur: string }> = ({ couleur }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.background = new THREE.Color(couleur);
    scene.fog = null;
  }, [scene, couleur]);
  return null;
};

// ───────────── Cantine ─────────────

const texCarrelage = () =>
  toile(
    "carrelage",
    64,
    64,
    (c) => {
      c.fillStyle = "#e8e4dc";
      c.fillRect(0, 0, 64, 64);
      c.fillStyle = "#cfd9e0";
      c.fillRect(0, 0, 32, 32);
      c.fillRect(32, 32, 32, 32);
    },
    [24, 24],
  );

export const Cantine: React.FC<{ readonly affiche?: boolean; readonly enseigne?: string }> = ({ affiche = false, enseigne = "CANTINE" }) => (
  <>
    <Lumieres a="interieur" soleil={[5, 8, 4]} zone={9} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 18]} />
      <meshStandardMaterial map={texCarrelage()} roughness={0.6} />
    </mesh>
    <Bloc t={[18, 6, 0.2]} c="#f2e6b8" p={[0, 3, -4.5]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.2, 6, 18]} c="#f2e6b8" p={[-7, 3, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.2, 6, 18]} c="#f2e6b8" p={[7, 3, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[18, 6, 0.2]} c="#f2e6b8" p={[0, 3, 8]} arrondi={0.02} ombre={false} />
    <Bloc t={[18, 1.2, 0.22]} c="#7cc4f0" p={[0, 0.6, -4.42]} arrondi={0.02} ombre={false} />
    {[-2.5, 2.5].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        <Bloc t={[1.3, 0.1, 5]} c="#e2a03a" p={[0, 0.72, 0]} arrondi={0.03} />
        <Bloc t={[0.1, 0.7, 0.1]} c="#7a8494" p={[-0.5, 0.35, -2.2]} arrondi={0.02} />
        <Bloc t={[0.1, 0.7, 0.1]} c="#7a8494" p={[0.5, 0.35, 2.2]} arrondi={0.02} />
        <Bloc t={[0.1, 0.7, 0.1]} c="#7a8494" p={[0.5, 0.35, -2.2]} arrondi={0.02} />
        <Bloc t={[0.1, 0.7, 0.1]} c="#7a8494" p={[-0.5, 0.35, 2.2]} arrondi={0.02} />
        {[-1.6, -0.5, 0.6, 1.7].flatMap((z) =>
          [-0.38, 0.38].map((dx) => <Bloc key={`${z}|${dx}`} t={[0.5, 0.04, 0.4]} c="#9aa5b3" p={[dx, 0.79, z]} arrondi={0.02} />),
        )}
        <Bloc t={[0.4, 0.4, 5]} c="#2d6fd1" p={[-1.15, 0.2, 0]} arrondi={0.04} />
        <Bloc t={[0.4, 0.4, 5]} c="#2d6fd1" p={[1.15, 0.2, 0]} arrondi={0.04} />
      </group>
    ))}
    {affiche ? (
      <group position={[0, 3.0, -4.38]}>
        <Panneau p={[0, 0, 0]} texte={"VOYAGE À LA MER\n300 €"} fond="#2d6fd1" l={3.4} h={2.0} />
        <Bloc t={[1.0, 0.6, 0.04]} c="#f5c518" p={[1.2, -0.75, 0.02]} r={[0, 0, -0.3]} arrondi={0.01} ombre={false} />
      </group>
    ) : (
      <Panneau p={[0, 3.0, -4.38]} texte={enseigne} fond="#e2453c" l={3.4} h={1} />
    )}
  </>
);

// ───────────── Chambre de Noé ─────────────

export const Chambre: React.FC<{ readonly nuit?: boolean; readonly lego?: boolean }> = ({ nuit = false, lego = false }) => (
  <>
    {nuit ? (
      <>
        <SceneNoire couleur="#0b1030" />
        <hemisphereLight args={["#5a6ab0", "#1a1a2a", 0.5]} />
        <ambientLight intensity={0.12} />
        <directionalLight position={[3, 5, 4]} intensity={0.7} color="#9fb6ff" castShadow shadow-mapSize={[1024, 1024]} />
        <pointLight position={[2.6, 2.6, -1.0]} intensity={5} distance={7} color="#9fb6ff" />
      </>
    ) : (
      <Lumieres a="interieur" soleil={[4, 7, 5]} zone={7} />
    )}
    <Bloc t={[12, 0.1, 12]} c={nuit ? "#3a3a5a" : "#b98552"} p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
    <Bloc t={[12, 5, 0.2]} c={nuit ? "#2a3560" : "#9fd3ff"} p={[0, 2.5, -2.6]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.2, 5, 12]} c={nuit ? "#2a3560" : "#9fd3ff"} p={[-4, 2.5, 0]} arrondi={0.02} ombre={false} />
    <Bloc t={[0.2, 5, 12]} c={nuit ? "#2a3560" : "#9fd3ff"} p={[4, 2.5, 0]} arrondi={0.02} ombre={false} />
    {/* Fenêtre avec la lune */}
    <group position={[2.2, 2.6, -2.48]}>
      <Bloc t={[1.5, 1.3, 0.1]} c="#f7f4ee" arrondi={0.03} ombre={false} />
      <Bloc t={[1.3, 1.1, 0.05]} c={nuit ? "#16204a" : "#bfe9ff"} p={[0, 0, 0.04]} emissif={nuit ? undefined : "#bfe9ff"} arrondi={0.02} ombre={false} />
      {nuit ? <Bloc t={[0.3, 0.3, 0.03]} c="#fff6c8" p={[0.3, 0.2, 0.08]} emissif="#fff6c8" arrondi={0.14} ombre={false} /> : null}
    </group>
    {/* Lit */}
    <group position={[-2.2, 0, -0.6]}>
      <Bloc t={[1.6, 0.5, 3.0]} c="#7a4e2c" p={[0, 0.25, 0]} arrondi={0.05} />
      <Bloc t={[1.5, 0.22, 2.9]} c="#f4f4f2" p={[0, 0.6, 0]} arrondi={0.08} />
      <Bloc t={[1.55, 0.18, 1.9]} c="#e2453c" p={[0, 0.74, 0.5]} arrondi={0.08} />
      <Bloc t={[1.0, 0.25, 0.6]} c="#ffffff" p={[0, 0.82, -1.1]} arrondi={0.1} />
      <Bloc t={[1.6, 1.1, 0.15]} c="#7a4e2c" p={[0, 0.55, -1.5]} arrondi={0.04} />
    </group>
    {/* Poster et bureau */}
    <Panneau p={[-1.2, 3.0, -2.48]} texte="⚽" fond="#2f8f5b" l={0.9} h={1.2} />
    <Bloc t={[1.4, 0.08, 0.7]} c="#f2e6b8" p={[2.4, 0.9, -1.9]} arrondi={0.02} />
    <Bloc t={[0.08, 0.9, 0.6]} c="#c9b48a" p={[1.8, 0.45, -1.9]} arrondi={0.02} />
    <Bloc t={[0.08, 0.9, 0.6]} c="#c9b48a" p={[3.0, 0.45, -1.9]} arrondi={0.02} />
    {lego ? <Lego /> : null}
  </>
);

const Lego: React.FC = () => {
  const couleurs = ["#e2453c", "#2d6fd1", "#f5c518", "#2f8f5b", "#ffffff"];
  return (
    <>
      {Array.from({ length: 70 }).map((_, i) => {
        const x = -1.2 + random(`lx${i}`) * 3.2;
        const z = -0.8 + random(`lz${i}`) * 3.4;
        return (
          <group key={i} position={[x, 0.06, z]} rotation={[0, random(`lr${i}`) * 3, 0]}>
            <Bloc t={[0.2, 0.1, 0.1]} c={couleurs[i % 5]} arrondi={0.015} rugosite={0.3} />
            <Bloc t={[0.05, 0.03, 0.05]} c={couleurs[i % 5]} p={[-0.05, 0.06, 0]} arrondi={0.01} rugosite={0.3} ombre={false} />
            <Bloc t={[0.05, 0.03, 0.05]} c={couleurs[i % 5]} p={[0.05, 0.06, 0]} arrondi={0.01} rugosite={0.3} ombre={false} />
          </group>
        );
      })}
    </>
  );
};

// ───────────── Mer, île, plage ─────────────

const Mer: React.FC<{ readonly couleur?: string }> = ({ couleur = "#2f9fe0" }) => {
  const f = useCurrentFrame();
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow material={matiere(couleur, 0.25)}>
        <planeGeometry args={[400, 400]} />
      </mesh>
      {Array.from({ length: 14 }).map((_, i) => (
        <Bloc key={i} t={[1.6, 0.04, 0.12]} c="#e8f6ff" p={[-20 + ((i * 7.3 + f * 0.03) % 40), 0.0, -4 - (i % 5) * 4]} arrondi={0.02} ombre={false} />
      ))}
    </>
  );
};

const Palmier: React.FC<{ readonly p: V3; readonly t?: number }> = ({ p, t = 1 }) => (
  <group position={p as [number, number, number]} scale={t}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Bloc key={i} t={[0.32, 0.7, 0.32]} c={i % 2 ? "#a0703e" : "#8a5a30"} p={[i * 0.08, 0.35 + i * 0.68, 0]} r={[0, 0, -0.06]} arrondi={0.05} />
    ))}
    {[0, 1, 2, 3, 4].map((k) => (
      <Bloc key={k} t={[0.25, 0.08, 1.8]} c="#3fae4a" p={[0.4 + Math.sin(k * 1.26) * 0.7, 3.5, Math.cos(k * 1.26) * 0.7]} r={[0.35, k * 1.26, 0]} arrondi={0.04} />
    ))}
  </group>
);

export const Ile: React.FC = () => (
  <>
    <Lumieres a="jour" soleil={[10, 16, 8]} zone={10} />
    <Nuages />
    <Mer />
    <mesh position={[0, -0.3, 0]} material={matiere("#f2d9a0", 0.95)} receiveShadow>
      <cylinderGeometry args={[4.5, 5.2, 0.6, 28]} />
    </mesh>
    <Palmier p={[-1.6, 0, -1.2]} />
    <Palmier p={[1.9, 0, -1.6]} t={0.85} />
    <group position={[1.2, 0, 0.8]} rotation={[0, -0.5, 0]}>
      <Bloc t={[0.8, 0.1, 1.8]} c="#e2453c" p={[0, 0.35, 0]} r={[0.2, 0, 0]} arrondi={0.03} />
      <Bloc t={[0.8, 0.1, 0.9]} c="#e2453c" p={[0, 0.7, -0.9]} r={[-0.9, 0, 0]} arrondi={0.03} />
    </group>
  </>
);

export const Plage: React.FC = () => (
  <>
    <Lumieres a="couchant" soleil={[-6, 6, -20]} zone={10} />
    <Nuages a="couchant" />
    <Mer couleur="#3a7ac0" />
    <Bloc t={[60, 0.2, 14]} c="#f2d9a0" p={[0, -0.05, 6]} arrondi={0.02} ombre={false} />
    <mesh position={[0, 4, -60]}>
      <circleGeometry args={[5, 32]} />
      <meshBasicMaterial color="#ffb06a" toneMapped={false} />
    </mesh>
    <group position={[0, 0, 1.2]}>
      <Bloc t={[2.6, 0.12, 0.6]} c="#b5763e" p={[0, 0.48, 0]} arrondi={0.03} />
      <Bloc t={[0.12, 0.45, 0.5]} c="#7a4e2c" p={[-1.1, 0.22, 0]} arrondi={0.02} />
      <Bloc t={[0.12, 0.45, 0.5]} c="#7a4e2c" p={[1.1, 0.22, 0]} arrondi={0.02} />
    </group>
    <Palmier p={[-4.5, 0, 0.5]} />
    <Palmier p={[5, 0, 1.5]} t={0.9} />
    <group position={[8, 0, 4]} rotation={[0, -0.4, 0]}>
      <Bloc t={[6, 2.2, 2.2]} c="#f2a33a" p={[0, 1.5, 0]} arrondi={0.3} />
      <Bloc t={[5.6, 0.8, 2.25]} c="#bfe9ff" p={[0, 2.0, 0]} arrondi={0.1} />
      {[-2, 2].map((x) => (
        <mesh key={x} position={[x, 0.45, 1.1]} rotation={[Math.PI / 2, 0, 0]} material={matiere("#1e1f24")}>
          <cylinderGeometry args={[0.45, 0.45, 0.3, 18]} />
        </mesh>
      ))}
    </group>
  </>
);
