// Period sets for history stories (1920s Paris and beyond), detailed for close shots:
//   SalonSet     a grand Paris hotel salon (marble checkerboard, gilded panels, velvet drapes, crystal chandeliers,
//                a long banquet table with candelabras): the secret meeting.
//   TowerSet     the foot of the Eiffel Tower on the Champ-de-Mars: four iron lattice legs on stone feet, the great
//                arches and the first platform, the silhouette above; lawns, gravel, lamps.
//   GareSet      a 1920s station under an iron-and-glass roof: platforms, rails, clock, departure board, gas lamps.
//   AlcatrazSet  the island in the bay (rock, cell house, lighthouse, dock) and, at x = 300, a two-tier cell block.
import React from 'react';
import * as THREE from 'three';
import { envMaterial, flat, toon } from '../engine/materials';
import type { Vec3 } from '../types';
import type { SetProps } from './index';
import { At, Ball, Box, Chair, Cone, Cyl, G, Plane, rng, Sign, StreetLamp, Table, Tree, WallClock } from './kit';
import { nightness } from './outdoorKit';
import { EiffelTower } from './paris';

const GOLD = '#d9a93e';
const IRON = '#6d5442';
const farMat = (c: string) => toon(c, { rim: 0, levels: [110, 190, 255] });
const ARCH_OUT = new THREE.TorusGeometry(54, 1.1, 8, 56, Math.PI);
const ARCH_IN = new THREE.TorusGeometry(50, 0.5, 8, 56, Math.PI);
const TRUSS = new THREE.TorusGeometry(9.5, 0.18, 6, 40, Math.PI);
const TRUSS_IN = new THREE.TorusGeometry(8.6, 0.1, 6, 40, Math.PI);
const GLASS = new THREE.CylinderGeometry(9.5, 9.5, 8, 24, 1, true, 0, Math.PI);
const glassMat = (night: boolean) => {
  const k = night ? 'n' : 'd';
  return (GLASS_MATS[k] ??= new THREE.MeshBasicMaterial({ color: night ? '#22304a' : '#cfe3f3', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
};
const GLASS_MATS: Record<string, THREE.Material> = {};

/** A square-section beam from a to b (thickness t). */
const Beam: React.FC<{ a: Vec3; b: Vec3; t: number; c: string; shadow?: boolean }> = ({ a, b, t, c, shadow = true }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={G.box} material={envMaterial(c)} position={A.clone().add(d.multiplyScalar(0.5))} quaternion={q} scale={[t, A.distanceTo(B), t]} castShadow={shadow} />;
};

// ================================================================== the grand hotel salon
/** Crystal chandelier hanging from the ceiling at its origin: gold frame, two rings of glowing bulbs, crystal drops. */
const Chandelier: React.FC<{ lit: boolean }> = ({ lit }) => (
  <group>
    <Cyl p={[0, -0.6, 0]} s={[0.025, 1.2, 0.025]} c={GOLD} />
    <Ball p={[0, -1.3, 0]} s={[0.35, 0.25, 0.35]} c={GOLD} />
    {[[0.9, -1.45, 10], [0.55, -1.0, 7]].map(([r, y, n], k) => Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return (
        <group key={`${k}${i}`}>
          <Ball p={[Math.cos(a) * r, y, Math.sin(a) * r]} s={0.07} c={lit ? '#fff2c4' : '#f6efe0'} glow={lit} />
          <Cone p={[Math.cos(a) * r, y - 0.18, Math.sin(a) * r]} r={[Math.PI, 0, 0]} s={[0.04, 0.16, 0.04]} c="#dff1ff" />
        </group>
      );
    }))}
    <mesh geometry={G.torus} material={envMaterial(GOLD)} position={[0, -1.45, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.9} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <Cone key={i} p={[Math.cos(a) * 0.4, -1.7, Math.sin(a) * 0.4]} r={[Math.PI, 0, 0]} s={[0.05, 0.3, 0.05]} c="#e6f5ff" />;
    })}
  </group>
);

const ArchedWindow: React.FC<{ p: Vec3; lit: boolean }> = ({ p, lit }) => (
  <At p={p}>
    <Box p={[0, 0, -0.02]} s={[1.9, 3.7, 0.1]} c="#f3ead6" />
    <Plane p={[0, -0.15, 0.04]} s={[1.5, 3.1, 1]} c={lit ? '#2a3a66' : '#bcd6ef'} glow />
    <mesh geometry={G.circle} material={flat(lit ? '#2a3a66' : '#bcd6ef')} position={[0, 1.4, 0.045]} scale={[0.75, 0.55, 1]} />
    {[-0.35, 0.35].map(x => <Box key={x} p={[x, 0, 0.06]} s={[0.04, 3.2, 0.03]} c="#f3ead6" />)}
    {[-1, 1].map(sd => <Box key={sd} p={[sd * 1.15, -0.45, 0.18]} s={[0.55, 4.6, 0.12]} c="#8e1f2a" />)}
    <Box p={[0, 2.05, 0.2]} s={[2.9, 0.45, 0.16]} c="#7a1824" />
    <Box p={[0, 1.83, 0.28]} s={[2.9, 0.06, 0.04]} c={GOLD} />
  </At>
);

export const SalonSet: React.FC<SetProps> = ({ time }) => {
  const lit = time === 'interiorNight';
  const tiles: React.ReactNode[] = [];
  for (let x = -8; x < 8; x++)
    for (let z = -6; z < 8; z++)
      tiles.push(<mesh key={`${x},${z}`} geometry={G.plane} material={envMaterial((x + z) & 1 ? '#2b2a30' : '#efe6d2')} rotation={[-Math.PI / 2, 0, 0]} position={[x + 0.5, 0.002, z + 0.5]} receiveShadow />);
  const seatsBack = [-1.5, 0, 1.5], seatsFront = [-1.5, 0, 1.5];
  return (
    <group>
      {tiles}
      {/* walls: cream, gold-framed panels, pilasters with gilded capitals; ceiling with a gold cornice */}
      <Box p={[0, 3, -6.1]} s={[16.4, 6, 0.2]} c="#efe2c8" />
      {[-1, 1].map(sd => <Box key={sd} p={[sd * 8.1, 3, 0]} s={[0.2, 6, 12.4]} c="#ebdcbf" />)}
      <Box p={[0, 6.05, 0]} s={[16.4, 0.1, 12.4]} c="#f4ead6" />
      <Box p={[0, 5.75, -5.95]} s={[16, 0.35, 0.25]} c={GOLD} />
      {[-1, 1].map(sd => <Box key={sd} p={[sd * 7.95, 5.75, 0]} s={[0.25, 0.35, 12]} c={GOLD} />)}
      <Box p={[0, 0.25, -5.98]} s={[16, 0.5, 0.1]} c="#d8c7a4" />
      {[-6.5, -2.2, 2.2, 6.5].map(x => (
        <group key={x} position={[x, 0, -5.9]}>
          <Box p={[0, 2.9, 0]} s={[0.55, 5.6, 0.25]} c="#f3ead6" />
          <Box p={[0, 5.45, 0.02]} s={[0.75, 0.3, 0.3]} c={GOLD} />
          <Box p={[0, 0.4, 0.02]} s={[0.7, 0.8, 0.3]} c="#d8c7a4" />
        </group>
      ))}
      {[-4.35, 4.35].map(x => <ArchedWindow key={x} p={[x, 2.9, -5.95]} lit={lit} />)}
      {/* the gilded mirror over the marble fireplace, centre back */}
      <Box p={[0, 3.6, -5.95]} s={[2.4, 2.6, 0.12]} c={GOLD} />
      <Plane p={[0, 3.6, -5.88]} s={[2.0, 2.2, 1]} c="#c9d6df" glow={false} />
      <Box p={[0, 0.6, -5.75]} s={[2.6, 1.2, 0.5]} c="#f4f1ea" />
      <Box p={[0, 1.25, -5.7]} s={[2.9, 0.12, 0.65]} c="#e8e2d6" />
      <Plane p={[0, 0.45, -5.47]} s={[1.3, 0.75, 1]} c={lit ? '#ff9a3c' : '#3a2a22'} glow={lit} />
      {/* side-wall panels with gold frames */}
      {[-1, 1].map(sd => [-3.5, 0, 3.5].map(z => (
        <group key={`${sd}${z}`} position={[sd * 7.98, 2.8, z]} rotation={[0, -sd * Math.PI / 2, 0]}>
          <Box s={[2.2, 3.2, 0.04]} c={GOLD} />
          <Box p={[0, 0, 0.02]} s={[2.0, 3.0, 0.04]} c="#efe2c8" />
          {lit && <Ball p={[0, 1.95, 0.25]} s={0.12} c="#fff2c4" glow />}
        </group>
      )))}
      <At p={[-3.2, 6.0, -1.5]}><Chandelier lit={lit} /></At>
      <At p={[3.2, 6.0, -1.5]}><Chandelier lit={lit} /></At>
      {/* the banquet table: white cloth, candelabras, glasses, papers */}
      <Table p={[0, 0, -1.5]} w={4.6} d={1.3} c="#5a3a2a" />
      <Box p={[0, 0.77, -1.5]} s={[4.75, 0.03, 1.45]} c="#f8f6f0" />
      <Box p={[0, 0.6, -0.79]} s={[4.75, 0.34, 0.02]} c="#f8f6f0" />
      {[-1.2, 1.2].map(x => (
        <group key={x} position={[x, 0.79, -1.5]}>
          <Cyl p={[0, 0.2, 0]} s={[0.05, 0.4, 0.05]} c={GOLD} />
          {[-0.18, 0, 0.18].map(dx => (
            <group key={dx}>
              <Cyl p={[dx, 0.45, 0]} s={[0.025, 0.2, 0.025]} c="#fbf4e2" />
              <Ball p={[dx, 0.58, 0]} s={[0.025, 0.05, 0.025]} c="#ffcf6a" glow />
            </group>
          ))}
          <Box p={[0, 0.36, 0]} s={[0.42, 0.03, 0.03]} c={GOLD} />
        </group>
      ))}
      {[-1.5, 0, 1.5].map(x => [-1, 1].map(sd => <Cyl key={`${x}${sd}`} p={[x + 0.25, 0.85, -1.5 + sd * 0.42]} s={[0.035, 0.12, 0.035]} c="#e4f2f8" />))}
      {seatsBack.map(x => <Chair key={`b${x}`} p={[x, 0, -2.55]} c="#9a2430" />)}
      {seatsFront.map(x => <Chair key={`f${x}`} p={[x, 0, -0.45]} r={Math.PI} c="#9a2430" />)}
      {/* side tables with lamps and potted palms by the windows */}
      {[-6.6, 6.6].map(x => (
        <group key={x} position={[x, 0, -5]}>
          <Cyl p={[0, 0.25, 0]} s={[0.35, 0.5, 0.35]} c="#c46b47" />
          <Ball p={[0, 1.0, 0]} s={[0.7, 0.6, 0.7]} c="#4e8a52" ico />
          <Cone p={[0.2, 1.5, 0.1]} s={[0.25, 0.8, 0.25]} c="#5a9a5e" />
        </group>
      ))}
      <Box p={[0, 0.005, -1.5]} s={[7, 0.01, 3.6]} c="#8e1f2a" />
    </group>
  );
};

export const SALON_MARKS: Record<string, Vec3> = {
  head: [2.85, 0, -1.5], // standing at the head of the table (rot -90 faces along it)
  back1: [-1.5, 0, -2.55], back2: [0, 0, -2.55], back3: [1.5, 0, -2.55], // seats facing +z (rot 0)
  front1: [-1.5, 0, -0.45], front2: [0, 0, -0.45], front3: [1.5, 0, -0.45], // seats facing -z (rot 180)
  door: [-6.5, 0, 2],
  fireplace: [0, 0, -4.8],
};

// ================================================================== the foot of the Eiffel Tower
/** One lattice leg from its stone foot (corner sx, sz) up to the first platform: four corner girders, rings, X bracing. */
const LatticeLeg: React.FC<{ sx: number; sz: number; c: string }> = React.memo(({ sx, sz, c }) => {
  const H = 63, levels = 12;
  const at = (k: number) => {
    const f = k / levels;
    const cx = sx * (66 - 38 * f), cz = sz * (66 - 38 * f), half = 8 - 3.5 * f;
    return { y: H * f, c: [[cx - half, cz - half], [cx + half, cz - half], [cx + half, cz + half], [cx - half, cz + half]] as [number, number][] };
  };
  const parts: React.ReactNode[] = [];
  for (let k = 0; k < levels; k++) {
    const A = at(k), B = at(k + 1);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      parts.push(<Beam key={`g${k}${i}`} a={[A.c[i][0], A.y, A.c[i][1]]} b={[B.c[i][0], B.y, B.c[i][1]]} t={1.0} c={c} />);
      parts.push(<Beam key={`r${k}${i}`} a={[B.c[i][0], B.y, B.c[i][1]]} b={[B.c[j][0], B.y, B.c[j][1]]} t={0.5} c={c} />);
      parts.push(<Beam key={`x${k}${i}`} a={[A.c[i][0], A.y, A.c[i][1]]} b={[B.c[j][0], B.y, B.c[j][1]]} t={0.25} c={c} />);
      parts.push(<Beam key={`y${k}${i}`} a={[A.c[j][0], A.y, A.c[j][1]]} b={[B.c[i][0], B.y, B.c[i][1]]} t={0.25} c={c} />);
    }
  }
  return (
    <group>
      {parts}
      <Box p={[sx * 66, 1.2, sz * 66]} s={[20, 2.4, 20]} c="#cdbf9f" />
      <Box p={[sx * 66, 2.5, sz * 66]} s={[18, 0.3, 18]} c="#b9ab8a" />
    </group>
  );
});

export const TowerSet: React.FC<SetProps> = ({ time }) => {
  const lit = nightness(time) > 0.3;
  const c = lit ? '#c98f3e' : IRON;
  const r = rng(21);
  const city: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2 + r() * 0.05, d = 260 + r() * 160;
    const h = 18 + r() * 14;
    city.push(<mesh key={i} geometry={G.box} material={farMat(i % 3 ? '#e8dcc4' : '#d9cbb0')} position={[Math.cos(a) * d, h / 2, Math.sin(a) * d]} rotation={[0, -a, 0]} scale={[30 + r() * 20, h, 14]} />);
  }
  return (
    <group>
      <mesh geometry={G.plane} material={envMaterial('#6fae4c')} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} scale={[900, 900, 1]} receiveShadow />
      <Box p={[0, -0.05, 0]} s={[180, 0.1, 180]} c="#e3d3b0" />
      {[-1, 1].map(sd => <Box key={sd} p={[sd * 14, -0.04, 180]} s={[10, 0.1, 200]} c="#e3d3b0" />)}
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => <LatticeLeg key={`${sx}${sz}`} sx={sx} sz={sz} c={c} />)}
      {/* the great arches, leaning in with the legs, and the first platform with its gallery */}
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map(a => (
        <group key={a} rotation={[0, a, 0]}>
          <group position={[0, 12, 59]} rotation={[-0.42, 0, 0]}>
            <mesh geometry={ARCH_OUT} material={envMaterial(c)} />
            <mesh geometry={ARCH_IN} material={envMaterial(c)} />
            {Array.from({ length: 13 }, (_, i) => {
              const t = ((i + 1) / 14) * Math.PI;
              return <Beam key={i} a={[Math.cos(t) * 50, Math.sin(t) * 50, 0]} b={[Math.cos(t) * 54, Math.sin(t) * 54, 0]} t={0.35} c={c} />;
            })}
          </group>
          <Box p={[0, 66, 35.4]} s={[72, 3.4, 1.2]} c={c} />
          {Array.from({ length: 18 }, (_, i) => <Box key={i} p={[-34 + i * 4, 66, 36.1]} s={[0.5, 3.2, 0.3]} c={lit ? '#ffd48a' : '#8a6b52'} glow={lit} />)}
          <Box p={[0, 68.2, 35.6]} s={[73, 0.5, 1.6]} c={c} />
        </group>
      ))}
      <Box p={[0, 63.5, 0]} s={[72, 1.6, 72]} c={c} />
      {Array.from({ length: 11 }, (_, i) => -30 + i * 6).map(v => (
        <group key={v}>
          <Box p={[v, 62.2, 0]} s={[0.8, 1.2, 70]} c={c} />
          <Box p={[0, 62.2, v]} s={[70, 1.2, 0.8]} c={c} />
        </group>
      ))}
      <EiffelTower s={330} lit={lit} upperOnly />
      {/* the Champ-de-Mars: rows of trees, lamps, benches; Paris all around */}
      {Array.from({ length: 16 }, (_, i) => [-1, 1].map(sd => (
        <Tree key={`${i}${sd}`} p={[sd * (26 + r() * 2), 0, 95 + i * 12]} s={1.6} kind="round" />
      )))}
      {Array.from({ length: 10 }, (_, i) => [-1, 1].map(sd => <StreetLamp key={`${i}${sd}`} p={[sd * 9, 0, 86 + i * 12]} on={lit} />))}
      {Array.from({ length: 6 }, (_, i) => [-1, 1].map(sd => (
        <group key={`${i}${sd}`} position={[sd * 10.5, 0, 92 + i * 16]} rotation={[0, -sd * Math.PI / 2, 0]}>
          <Box p={[0, 0.45, 0]} s={[1.8, 0.08, 0.5]} c="#3f6b45" />
          <Box p={[0, 0.75, -0.22]} s={[1.8, 0.45, 0.06]} c="#3f6b45" />
          {[-0.8, 0.8].map(dx => <Box key={dx} p={[dx, 0.22, 0]} s={[0.08, 0.45, 0.45]} c="#2b2d36" />)}
        </group>
      )))}
      {city}
    </group>
  );
};

export const TOWER_MARKS: Record<string, Vec3> = {
  center: [0, 0, 0], // under the tower, between the four legs
  front: [0, 0, 90], // on the Champ-de-Mars side (+z), the tower ahead (rot 180 faces it)
  legFoot: [52, 0, 78], // just in front of the south-east leg's stone foot (+x, +z)
  lawn: [0, 0, 120],
};

// ================================================================== a 1920s station
export const GareSet: React.FC<SetProps> = ({ time }) => {
  const lit = nightness(time) > 0.3;
  return (
    <group>
      <Box p={[0, -0.05, -1.5]} s={[200, 0.1, 30]} c="#6b6458" />
      {/* platforms (top y 0.9) either side of the track at z -1.5 */}
      <Box p={[0, 0.45, 3.6]} s={[200, 0.9, 6.2]} c="#b9b2a4" />
      <Box p={[0, 0.91, 0.62]} s={[200, 0.04, 0.3]} c="#e8d26a" />
      <Box p={[0, 0.45, -7.4]} s={[200, 0.9, 6.2]} c="#b9b2a4" />
      {[-0.8, 0.8].map(z => <Box key={z} p={[0, 0.07, -1.5 + z]} s={[200, 0.12, 0.1]} c="#5b5f68" />)}
      {Array.from({ length: 80 }, (_, i) => <Box key={i} p={[-100 + i * 2.5, 0.02, -1.5]} s={[0.25, 0.06, 2.2]} c="#5a4632" shadow={false} />)}
      {/* back wall: brick with lit arched windows, the big clock and the departure board */}
      <Box p={[0, 5, 7.1]} s={[200, 10, 0.4]} c="#a4583c" />
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} position={[-44 + i * 8, 4.6, 6.88]}>
          <Plane s={[2.4, 3.6, 1]} r={[0, Math.PI, 0]} c={lit ? '#ffd27e' : '#c9dcea'} glow />
          <mesh geometry={G.circle} material={flat(lit ? '#ffd27e' : '#c9dcea')} position={[0, 1.8, 0]} rotation={[0, Math.PI, 0]} scale={[1.2, 1.2, 1]} />
        </group>
      ))}
      <At p={[0, 7.9, 6.85]} r={Math.PI}><WallClock s={2.2} /></At>
      <Box p={[0, 7.9, 6.95]} s={[2.6, 2.6, 0.1]} c="#d9a93e" />
      <Sign p={[0, 3.3, 6.86]} r={[0, Math.PI, 0]} w={5.2} h={1.2} text="DÉPART 20 H 15 · VIENNE" bg="#1d2333" fg="#ffd56b" />
      <Box p={[0, 3.3, 6.93]} s={[5.5, 1.5, 0.08]} c="#2b2d36" />
      <Box p={[0, 0.9 + 0.6, 6.88]} s={[200, 1.2, 0.06]} c="#6e3a28" />
      <Box p={[0, 9.9, 6.8]} s={[200, 0.4, 0.6]} c="#c9b28e" />
      {[[-8, 'PARIS · VIENNE · BUDAPEST', '#8e1f2a'], [8, 'VOYAGEZ EN 1re CLASSE', '#2f5a7a'], [-24, 'CHEMINS DE FER DE L\'EST', '#2f5a3a'], [24, 'BAGAGES · CONSIGNE', '#5a3a2a']].map(([x, t, bg]) => (
        <Sign key={x as number} p={[x as number, 3.0, 6.86]} r={[0, Math.PI, 0]} w={2.2} h={2.8} text={t as string} bg={bg as string} fg="#f6efe0" glow={false} />
      ))}
      {/* far wall beyond the other platform */}
      <Box p={[0, 5, -10.9]} s={[200, 10, 0.4]} c="#9a5038" />
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} position={[-44 + i * 8, 4.6, -10.68]}>
          <Plane s={[2.4, 3.6, 1]} c={lit ? '#ffd27e' : '#c9dcea'} glow />
          <mesh geometry={G.circle} material={flat(lit ? '#ffd27e' : '#c9dcea')} position={[0, 1.8, 0]} scale={[1.2, 1.2, 1]} />
        </group>
      ))}
      {Array.from({ length: 6 }, (_, i) => <StreetLamp key={i} p={[-20 + i * 8, 0.9, -8.6]} on={lit} />)}
      {/* iron-and-glass roof: arched trusses every 8 m, glazing between */}
      {Array.from({ length: 13 }, (_, i) => (
        <group key={i} position={[-48 + i * 8, 6.5, -1.5]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={TRUSS} material={envMaterial('#3d4a52')} />
          <mesh geometry={TRUSS_IN} material={envMaterial('#3d4a52')} />
          {Array.from({ length: 11 }, (_, k) => {
            const t = ((k + 1) / 12) * Math.PI;
            return <Beam key={k} a={[Math.cos(t) * 8.6, Math.sin(t) * 8.6, 0]} b={[Math.cos(t) * 9.5, Math.sin(t) * 9.5, 0]} t={0.08} c="#3d4a52" shadow={false} />;
          })}
          <Cyl p={[-9.5, -3.3, 0]} s={[0.22, 6.6, 0.22]} c="#3d4a52" />
          <Cyl p={[9.5, -3.3, 0]} s={[0.22, 6.6, 0.22]} c="#3d4a52" />
        </group>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} geometry={GLASS} material={glassMat(lit)} position={[-44 + i * 8, 6.5, -1.5]} rotation={[0, 0, Math.PI / 2]} />
      ))}
      {/* gas lamps, benches, a luggage cart */}
      {Array.from({ length: 10 }, (_, i) => <StreetLamp key={i} p={[-36 + i * 8, 0.9, 5.6]} on={lit} />)}
      {[-16, 16].map(x => (
        <group key={x} position={[x, 0.9, 5.9]}>
          <Box p={[0, 0.45, 0]} s={[2, 0.08, 0.5]} c="#6b4a2e" />
          <Box p={[0, 0.75, 0.22]} s={[2, 0.5, 0.06]} c="#6b4a2e" />
          {[-0.9, 0.9].map(dx => <Box key={dx} p={[dx, 0.22, 0]} s={[0.08, 0.45, 0.45]} c="#2b2d36" />)}
        </group>
      ))}
      <group position={[8, 0.9, 4.6]}>
        <Box p={[0, 0.5, 0]} s={[1.6, 0.1, 0.9]} c="#5a4632" />
        <Box p={[0, 0.85, 0]} s={[0.9, 0.6, 0.6]} c="#8a4a2a" />
        <Box p={[0.3, 1.3, 0]} s={[0.6, 0.3, 0.4]} c="#3a5a7a" />
        {[-0.6, 0.6].map(dx => <Cyl key={dx} p={[dx, 0.22, 0.5]} r={[Math.PI / 2, 0, 0]} s={[0.22, 0.08, 0.22]} c="#2b2d36" />)}
      </group>
    </group>
  );
};

export const GARE_MARKS: Record<string, Vec3> = {
  platform: [0, 0.9, 3.0], // on the near platform, the train track behind (rot 180 faces the train)
  edge: [0, 0.9, 1.1], // at the platform edge, by the yellow line
  track: [0, 0, -1.5], // the rails, along x (SteamTrain prop pos here, rot 0 = locomotive to +x)
  board: [6, 0.9, 5.6], // under the departure board
};

// ================================================================== Alcatraz
export const AlcatrazSet: React.FC<SetProps> = () => {
  const r = rng(5);
  return (
    <group>
      <mesh geometry={G.plane} material={envMaterial('#3b5f7a')} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} scale={[1400, 1400, 1]} receiveShadow />
      {/* the island: stacked rock with green patches */}
      {/* stepped rock core, a skirt of boulders all round, scrub on the slopes */}
      <Box p={[0, 6, 0]} s={[128, 12, 34]} c="#6b5d4a" />
      <Box p={[0, 15, 0]} s={[100, 10, 26]} c="#74654f" />
      {Array.from({ length: 14 }, (_, i) => [-1, 1].map(sd => (
        <mesh key={`${i}${sd}`} geometry={G.ico} material={farMat(['#7a6a55', '#6b5d4a', '#857661', '#5f5446'][(i + (sd > 0 ? 1 : 0)) % 4])}
          position={[-62 + i * 9.5 + (r() - 0.5) * 3, 3.5 + r() * 4, sd * (16 + r() * 2)]} rotation={[r(), r(), r()]} scale={[7 + r() * 4, 6 + r() * 5, 6 + r() * 3]} />
      )))}
      {Array.from({ length: 10 }, (_, i) => [-1, 1].map(sd => (
        <mesh key={`u${i}${sd}`} geometry={G.ico} material={farMat(i % 2 ? '#7d6e58' : '#6f604c')}
          position={[-46 + i * 10 + (r() - 0.5) * 3, 13 + r() * 3, sd * (12 + r() * 1.5)]} rotation={[r(), r(), r()]} scale={[6 + r() * 3, 5 + r() * 3, 4 + r() * 2]} />
      )))}
      {[-1, 1].map(sd => <mesh key={sd} geometry={G.ico} material={farMat('#6b5d4a')} position={[sd * 66, 6, 0]} scale={[10, 10, 18]} />)}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={`g${i}`} geometry={G.ico} material={farMat(i % 2 ? '#5f7f45' : '#6e8f4e')} position={[-54 + i * 10 + (r() - 0.5) * 4, 12.5 + r() * 2, (i % 2 ? 1 : -1) * (14 + r() * 2)]} scale={[4 + r() * 2, 1.6, 3 + r()]} />
      ))}
      {/* the cell house on top */}
      <Box p={[0, 25, 0]} s={[62, 10, 22]} c="#e9e4d8" />
      <Box p={[0, 30.4, 0]} s={[63, 0.8, 23]} c="#cfc9bb" />
      {[-1, 1].map(sd => Array.from({ length: 14 }, (_, i) => <Plane key={`${sd}${i}`} p={[-27 + i * 4.2, 25.5, sd * 11.05]} r={[0, sd > 0 ? 0 : Math.PI, 0]} s={[1.6, 5, 1]} c="#4b5866" glow={false} />))}
      <Sign p={[0, 28.6, 11.06]} w={14} h={1.6} text="ALCATRAZ" bg="#e9e4d8" fg="#2b2d36" glow={false} />
      {/* lighthouse and water tower */}
      <Box p={[38, 28, -4]} s={[4, 24, 4]} c="#f2efe8" />
      <Cyl p={[38, 41, -4]} s={[2.2, 2.4, 2.2]} c="#2b2d36" />
      <Ball p={[38, 41, -4]} s={1.6} c="#fff2c4" glow />
      <Cone p={[38, 43.2, -4]} s={[2.4, 2, 2.4]} c="#2b2d36" />
      <Cyl p={[-40, 32, 6]} s={[5, 6, 5]} c="#e9e4d8" />
      {[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, z], i) => <Cyl key={i} p={[-40 + x, 23, 6 + z]} s={[0.3, 12, 0.3]} c="#cfc9bb" />)}
      {/* the ferry coming in, and a guard house */}
      <group position={[-14, 0, 40]}>
        <Box p={[0, 1.0, 0]} s={[16, 2.4, 5]} c="#f2efe8" />
        <Box p={[0, 0.2, 0]} s={[16.4, 0.6, 5.2]} c="#2b2d36" />
        <Box p={[-1, 3.2, 0]} s={[8, 2, 4]} c="#e9e4d8" />
        {Array.from({ length: 6 }, (_, i) => <Plane key={i} p={[-4.2 + i * 1.3, 3.3, 2.02]} s={[0.8, 0.8, 1]} c="#4b5866" glow={false} />)}
        <Cyl p={[1.5, 5.0, 0]} s={[0.6, 1.8, 0.6]} c="#2b2d36" />
      </group>
      <Box p={[22, 9, 22]} s={[6, 5, 6]} c="#e9e4d8" />
      <Box p={[22, 11.7, 22]} s={[7, 0.5, 7]} c="#8a4a3a" />
      {/* the dock */}
      <Box p={[10, 2, 26]} s={[40, 4, 8]} c="#c9bfa8" />
      <Box p={[10, 5, 26]} s={[38, 3, 7]} c="#e3dccb" />
      {/* the bay: far hills */}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} geometry={G.cone} material={farMat('#8f9f9a')} position={[-500 + i * 200, 30, -520]} scale={[220, 90, 80]} />)}
    </group>
  );
};

export const ALCATRAZ_MARKS: Record<string, Vec3> = {
  bay: [0, 0, 120], // out on the water, the island ahead (cameras at y 4–10 here)
  dock: [10, 6.5, 27.5], // on the landing dock, island behind (-z)
};

// ================================================================== the cell block
/** Two tiers of barred cells either side of a 5 m corridor along x (bars at z = ±2.5). */
export const CellBlockSet: React.FC<SetProps> = () => (
  <group>
    <Box p={[0, -0.05, 0]} s={[40, 0.1, 10]} c="#9b9890" />
    <Box p={[0, 9, 0]} s={[40, 0.3, 10]} c="#7d7a72" />
    {[-1, 1].map(sd => (
      <group key={sd}>
        {[0, 3.2].map(y => Array.from({ length: 12 }, (_, i) => {
          const x = -15 + i * 2.6;
          return (
            <group key={`${y}${i}`} position={[x, y, sd * 2.5]}>
              <Box p={[0, 1.5, sd * 1.4]} s={[2.6, 3, 0.15]} c="#d9d5c8" />
              <Box p={[-1.25, 1.5, sd * 0.7]} s={[0.12, 3, 1.4]} c="#cfcabd" />
              <Box p={[0.5, 0.45, sd * 0.95]} s={[1.4, 0.12, 0.6]} c="#8a8f99" />
              <Box p={[0.5, 0.52, sd * 0.95]} s={[1.3, 0.06, 0.55]} c="#e8e4d6" />
              {Array.from({ length: 9 }, (_, b) => <Cyl key={b} p={[-1.1 + b * 0.27, 1.5, 0]} s={[0.025, 3, 0.025]} c="#4b4f58" />)}
              <Box p={[0, 2.95, 0]} s={[2.6, 0.08, 0.08]} c="#4b4f58" />
            </group>
          );
        }))}
        <Box p={[0, 3.1, sd * 1.9]} s={[32, 0.12, 1.0]} c="#7d7a72" />
        <Box p={[0, 4.0, sd * 1.42]} s={[32, 0.06, 0.06]} c="#4b4f58" />
      </group>
    ))}
    {Array.from({ length: 6 }, (_, i) => <Ball key={i} p={[-12 + i * 5, 8.6, 0]} s={[0.4, 0.15, 0.4]} c="#fff2c4" glow />)}
    {[-1, 1].map(sd => (
      <group key={sd} position={[sd * 17, 0, 0]}>
        <Box p={[0, 4.5, 0]} s={[0.3, 9, 10]} c="#cfcabd" />
        <Box p={[-sd * 0.2, 1.4, 0]} s={[0.05, 2.8, 2.2]} c="#2b2d36" />
        {Array.from({ length: 8 }, (_, b) => <Cyl key={b} p={[-sd * 0.3, 1.4, -0.95 + b * 0.27]} s={[0.03, 2.8, 0.03]} c="#4b4f58" />)}
        <Sign p={[-sd * 0.2, 3.6, 0]} r={[0, -sd * Math.PI / 2, 0]} w={2.6} h={0.5} text="BLOC D" bg="#2b2d36" fg="#f6efe0" glow={false} />
      </group>
    ))}
  </group>
);

export const CELLBLOCK_MARKS: Record<string, Vec3> = {
  corridor: [0, 0, 0], // the corridor between the two rows (x along the cells)
  cell: [0.75, 0, 3.0], // inside a ground-floor cell on the +z side, behind the bars (rot 180 faces the corridor)
};

