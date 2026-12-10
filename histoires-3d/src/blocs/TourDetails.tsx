import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { Bloc, matiere } from "./Perso";
import { Panneau } from "./Lieux";
import type { V3 } from "./poses";

// Détails et petites animations pour « La Tour » ép. 2 (27 nov 2026) : linge qui sèche, affiches drôles,
// rat qui traverse, vapeur des tuyaux, vieille télé, flaques (sous-sol) ; boîtes aux lettres, chat,
// poubelles, vélo, fanions (rue des commentateurs). Placés pour ne rien cacher aux plans.

// ───────────── Sous-sol ─────────────

const Linge: React.FC<{ readonly a: V3; readonly b: V3 }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const pieces: { t: V3; c: string }[] = [
    { t: [0.55, 0.6, 0.04], c: "#4fd6ff" },
    { t: [0.2, 0.4, 0.04], c: "#ff6b8a" },
    { t: [0.6, 0.45, 0.04], c: "#ffd23f" },
    { t: [0.2, 0.35, 0.04], c: "#f4f4f2" },
    { t: [0.5, 0.65, 0.04], c: "#7cff6b" },
    { t: [0.45, 0.5, 0.04], c: "#c9a6ff" },
  ];
  return (
    <>
      <Bloc t={[Math.hypot(b[0] - a[0], b[2] - a[2]), 0.02, 0.02]} c="#e8e2d4" p={[(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2]} arrondi={0.005} ombre={false} />
      {pieces.map((pc, k) => {
        const t = (k + 0.6) / (pieces.length + 0.4);
        const x = a[0] + (b[0] - a[0]) * t;
        const z = a[2] + (b[2] - a[2]) * t;
        return (
          <group key={k} position={[x, a[1], z]} rotation={[Math.sin(frame / 14 + k) * 0.18, 0, Math.sin(frame / 19 + k * 2) * 0.06]}>
            <Bloc t={pc.t} c={pc.c} p={[0, -pc.t[1] / 2 - 0.02, 0]} arrondi={0.02} ombre={false} />
            <Bloc t={[0.04, 0.08, 0.06]} c="#c98a4a" p={[-pc.t[0] / 3, 0, 0]} arrondi={0.01} ombre={false} />
          </group>
        );
      })}
    </>
  );
};

const Rat: React.FC<{ readonly z: number; readonly periode?: number; readonly decal?: number }> = ({ z, periode = 150, decal = 0 }) => {
  const frame = useCurrentFrame();
  const t = ((frame + decal) % periode) / periode;
  const x = -6 + t * 12;
  const trot = Math.abs(Math.sin(frame * 0.9)) * 0.03;
  return (
    <group position={[x, trot, z]} rotation={[0, Math.PI / 2, 0]}>
      <Bloc t={[0.22, 0.16, 0.36]} c="#8a8a94" p={[0, 0.1, 0]} arrondi={0.07} />
      <Bloc t={[0.15, 0.13, 0.16]} c="#9a9aa4" p={[0, 0.12, 0.24]} arrondi={0.05} />
      {[-0.06, 0.06].map((xx) => (
        <Bloc key={xx} t={[0.07, 0.07, 0.02]} c="#ff9ab0" p={[xx, 0.21, 0.2]} arrondi={0.02} ombre={false} />
      ))}
      <Bloc t={[0.03, 0.03, 0.4]} c="#ff9ab0" p={[0, 0.08, -0.36]} r={[0.2, Math.sin(frame / 3) * 0.4, 0]} arrondi={0.01} ombre={false} />
    </group>
  );
};

const Vapeur: React.FC<{ readonly p: V3 }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <group position={p as [number, number, number]}>
      {[0, 1, 2, 3].map((k) => {
        const t = ((frame / 40 + k / 4) % 1);
        return (
          <mesh key={k} position={[Math.sin(k * 2.1) * 0.15, -t * 0.9, Math.cos(k) * 0.1]} scale={0.15 + t * 0.45}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#e8eef6" transparent opacity={0.35 * (1 - t)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Tele: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => {
  const frame = useCurrentFrame();
  const neige = (frame % 6) / 6;
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <Bloc t={[0.9, 0.7, 0.6]} c="#6a5a4a" p={[0, 0.35, 0]} arrondi={0.08} />
      <mesh position={[-0.08, 0.37, 0.31]}>
        <planeGeometry args={[0.55, 0.45]} />
        <meshBasicMaterial color={neige < 0.5 ? "#9fd0ff" : "#c8e6ff"} />
      </mesh>
      {[0.32].map((x) => (
        <group key={x}>
          <Bloc t={[0.08, 0.08, 0.04]} c="#2a2433" p={[x, 0.5, 0.31]} arrondi={0.02} ombre={false} />
          <Bloc t={[0.08, 0.08, 0.04]} c="#2a2433" p={[x, 0.3, 0.31]} arrondi={0.02} ombre={false} />
        </group>
      ))}
      <Bloc t={[0.02, 0.6, 0.02]} c="#2a2433" p={[-0.15, 0.95, 0]} r={[0, 0, 0.5]} arrondi={0.005} ombre={false} />
      <Bloc t={[0.02, 0.6, 0.02]} c="#2a2433" p={[0.15, 0.95, 0]} r={[0, 0, -0.5]} arrondi={0.005} ombre={false} />
      <pointLight position={[0, 0.4, 0.6]} intensity={1.5} distance={2.5} color="#9fd0ff" />
    </group>
  );
};

const Flaque: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0.6 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p[0], 0.012, p[2]]}>
    <circleGeometry args={[r, 28]} />
    <meshStandardMaterial color="#5a7090" transparent opacity={0.6} roughness={0.05} metalness={0.4} />
  </mesh>
);

export const DetailsSousSol: React.FC = () => (
  <>
    <Linge a={[0.9, 3.35, -4.05]} b={[6.2, 3.35, -4.05]} />
    <Panneau p={[-0.35, 2.45, -4.43]} texte={"À VENDRE :\n1 AMPOULE\n(D'OCCASION)"} fond="#f4f0e8" encre="#1a1420" l={1.0} h={0.75} />
    <Panneau p={[-6.43, 2.4, -2.2]} r={[0, Math.PI / 2, 0]} texte={"ASCENSEUR\nEN PANNE\nDEPUIS 1998"} fond="#ffd23f" encre="#1a1420" l={1.2} h={0.9} />
    <Panneau p={[-6.43, 2.3, 0.6]} r={[0, Math.PI / 2, 0]} texte={"CHERCHE COLOC\n(RAT ACCEPTÉ)"} fond="#f4f0e8" encre="#b3202f" l={1.3} h={0.7} />
    <Rat z={-4.15} />
    <Vapeur p={[3.2, 3.4, -2.0]} />
    <Vapeur p={[-2.5, 3.3, -3.6]} />
    <Tele p={[5.6, 0.8, -3.4]} r={-0.4} />
    <Flaque p={[1.2, 0, 3.6]} r={0.55} />
    <Flaque p={[-3.0, 0, 2.6]} r={0.4} />
  </>
);

// ───────────── Rue des commentateurs ─────────────

const BoiteLettres: React.FC<{ readonly p: V3; readonly nom: string; readonly c?: string }> = ({ p, nom, c = "#e62e2e" }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.08, 0.9, 0.08]} c="#4a474e" p={[0, 0.45, 0]} arrondi={0.02} />
    <Bloc t={[0.42, 0.32, 0.55]} c={c} p={[0, 1.02, 0]} arrondi={0.12} />
    <Bloc t={[0.04, 0.2, 0.12]} c="#ffd23f" p={[0.23, 1.15, -0.1]} arrondi={0.02} ombre={false} />
    <Panneau p={[0, 1.02, 0.285]} texte={nom} fond="#f4f0e8" encre="#1a1420" l={0.38} h={0.12} />
  </group>
);

const Chat: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <Bloc t={[0.32, 0.36, 0.42]} c="#ff9a3a" p={[0, 0.18, 0]} arrondi={0.12} />
      <Bloc t={[0.3, 0.26, 0.26]} c="#ffa64d" p={[0, 0.46, 0.14]} arrondi={0.09} />
      {[-0.09, 0.09].map((x) => (
        <Bloc key={x} t={[0.08, 0.1, 0.04]} c="#ff9a3a" p={[x, 0.62, 0.12]} arrondi={0.02} ombre={false} />
      ))}
      {[-0.06, 0.06].map((x) => (
        <Bloc key={x} t={[0.04, frame % 70 < 66 ? 0.05 : 0.01, 0.02]} c="#1a1420" p={[x, 0.48, 0.28]} arrondi={0.01} ombre={false} />
      ))}
      <group position={[0, 0.12, -0.22]} rotation={[0.9, Math.sin(frame / 9) * 0.6, 0]}>
        <Bloc t={[0.06, 0.06, 0.42]} c="#ff9a3a" p={[0, 0, -0.2]} arrondi={0.03} />
      </group>
    </group>
  );
};

const Poubelle: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.55, 0.8, 0.55]} c="#2f8f5b" p={[0, 0.4, 0]} arrondi={0.06} />
    <Bloc t={[0.6, 0.08, 0.6]} c="#256f47" p={[0, 0.84, 0]} r={[0, 0, 0.12]} arrondi={0.03} />
  </group>
);

const Velo: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => {
  const roue = useMemo(() => new THREE.TorusGeometry(0.32, 0.04, 8, 24), []);
  return (
    <group position={p as [number, number, number]} rotation={[0, r, 0]}>
      <mesh geometry={roue} position={[-0.5, 0.34, 0]} material={matiere("#1a1420", 0.6)} />
      <mesh geometry={roue} position={[0.5, 0.34, 0]} material={matiere("#1a1420", 0.6)} />
      <Bloc t={[1.0, 0.06, 0.06]} c="#ff4d5e" p={[0, 0.62, 0]} r={[0, 0, 0.1]} arrondi={0.02} />
      <Bloc t={[0.06, 0.5, 0.06]} c="#ff4d5e" p={[-0.15, 0.5, 0]} r={[0, 0, -0.3]} arrondi={0.02} />
      <Bloc t={[0.3, 0.06, 0.14]} c="#1a1420" p={[-0.2, 0.78, 0]} arrondi={0.02} />
      <Bloc t={[0.06, 0.06, 0.5]} c="#c8d0da" p={[0.45, 0.86, 0]} arrondi={0.02} />
    </group>
  );
};

const Fanions: React.FC<{ readonly a: V3; readonly b: V3; readonly n?: number }> = ({ a, b, n = 20 }) => {
  const frame = useCurrentFrame();
  const cols = ["#ff4d5e", "#ffd23f", "#4fd6ff", "#7cff6b", "#ff8fd8", "#ffffff"];
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, -0.38, 0], 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <>
      {Array.from({ length: n }).map((_, k) => {
        const t = (k + 0.5) / n;
        const creux = Math.sin(t * Math.PI) * 0.35;
        return (
          <mesh key={k} geometry={geo} position={[a[0] + (b[0] - a[0]) * t, a[1] - creux, a[2] + (b[2] - a[2]) * t]} rotation={[Math.sin(frame / 12 + k) * 0.2, 0, 0]}>
            <meshStandardMaterial color={cols[k % cols.length]} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        );
      })}
    </>
  );
};

// Détails de la rue : `xs` = x des maisons, `noms` = noms sur les boîtes aux lettres.
export const DetailsRue: React.FC<{ readonly xs: readonly number[]; readonly noms: readonly string[] }> = ({ xs, noms }) => (
  <>
    {xs.map((x, k) => (
      <BoiteLettres key={k} p={[x + 1.05, 0, 0.75]} nom={noms[k] ?? ""} c={["#e62e2e", "#2d6fd1", "#2f8f5b", "#ff9a3a", "#8a6ad0"][k % 5]} />
    ))}
    {xs.slice(0, -1).map((x, k) => (k % 2 === 0 ? <Poubelle key={k} p={[x + 1.45, 0, 0.3]} /> : null))}
    <Chat p={[xs[1] - 1.05, 0, 0.9]} r={0.4} />
    <Velo p={[xs[3] - 1.0, 0, 0.55]} r={0.15} />
    <Fanions a={[xs[0] - 2, 4.8, -0.15]} b={[xs[xs.length - 1] + 2, 4.8, -0.15]} n={Math.round((xs[xs.length - 1] - xs[0] + 4) * 1.6)} />
  </>
);
