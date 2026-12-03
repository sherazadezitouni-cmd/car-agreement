// Close-up props built for extreme inserts (the Ifverse look: the object of the action fills the frame).
// Real-world sizes in metres, so a `fov` 20–30 camera a few decimetres away frames them; every one stands on y=0
// at its origin and faces +z unless noted. Liquids and crumbs freeze in the air for the slow-motion beats.
import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { At, Ball, Box, Cone, Cyl, Plane, Sign, rng } from './kit';
import { envMaterial } from '../engine/materials';

const taper = new THREE.CylinderGeometry(1, 0.78, 1, 24);
const handleGeo = new THREE.TorusGeometry(1, 0.26, 8, 18, Math.PI * 1.15);
const penta = new THREE.CylinderGeometry(1, 1, 1, 5);
const ICO = new THREE.IcosahedronGeometry(1, 0).attributes.position;
const VERTS: THREE.Vector3[] = [];
for (let i = 0; i < ICO.count; i++) {
  const v = new THREE.Vector3().fromBufferAttribute(ICO, i).normalize();
  if (!VERTS.some(u => u.distanceTo(v) < 1e-3)) VERTS.push(v);
}
const UP = new THREE.Vector3(0, 1, 0);

/** Espresso cup with a handle (+x side), saucer and a dark coffee surface. `full` 0..1 lowers the coffee. */
export const Coffee: React.FC<{ c?: string; saucer?: boolean; full?: number }> = ({ c = '#f3efe6', saucer = true, full = 1 }) => (
  <group>
    {saucer && (
      <>
        <Cyl p={[0, 0.005, 0]} s={[0.075, 0.01, 0.075]} c={c} />
        <Cyl p={[0, 0.011, 0]} s={[0.05, 0.003, 0.05]} c="#e4ddd0" />
      </>
    )}
    <mesh geometry={taper} material={envMaterial(c)} position={[0, (saucer ? 0.012 : 0) + 0.04, 0]} scale={[0.038, 0.08, 0.038]} castShadow receiveShadow />
    <mesh geometry={taper} material={envMaterial('#3a2015')} position={[0, (saucer ? 0.012 : 0) + 0.02 + 0.058 * full, 0]} scale={[0.034, 0.004, 0.034]} />
    <Cyl p={[0, (saucer ? 0.012 : 0) + 0.0215 + 0.058 * full, 0]} s={[0.012, 0.001, 0.012]} c="#c99a6a" />
    <mesh geometry={handleGeo} material={envMaterial(c)} position={[0.04, (saucer ? 0.012 : 0) + 0.045, 0]} rotation={[0, 0, -Math.PI / 2 - 0.25]} scale={0.02} castShadow />
  </group>
);

/** A splash frozen in the air: a stretched tongue from the origin toward `to`, then droplets strung along it. */
export const Drops: React.FC<{ to: [number, number, number]; n?: number; size?: number; c?: string; seed?: number; tongue?: boolean }> = ({ to, n = 12, size = 0.01, c = '#5b3421', seed = 3, tongue = true }) => {
  const r = rng(seed);
  const end = new THREE.Vector3(...to);
  const len = end.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, end.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <group>
      {tongue && <Ball p={end.clone().multiplyScalar(0.2).toArray() as [number, number, number]} r={[e.x, e.y, e.z]} s={[size * 0.9, len * 0.2, size * 1.3]} c={c} shadow={false} />}
      {Array.from({ length: n }, (_, i) => {
        const k = 0.3 + (0.7 * (i + 0.5)) / n;
        const j = (r() - 0.5) * len * 0.22, jy = (r() - 0.5) * len * 0.16, jz = (r() - 0.5) * len * 0.22;
        const s = size * (0.45 + r() * 0.75) * (1.15 - k * 0.5);
        return <Ball key={i} p={[end.x * k + j, end.y * k + jy, end.z * k + jz]} s={[s, s * (1 + r() * 0.6), s]} c={c} shadow={false} />;
      })}
    </group>
  );
};

/** A wasp, ~3 cm long, facing +z. Wings beat `flap` times per second (slow motion: 3–6). */
export const Wasp: React.FC<{ t: number; flap?: number }> = ({ t, flap = 40 }) => {
  const a = 0.35 + 0.55 * Math.sin(t * flap * Math.PI * 2);
  const Y = '#f2c230', K = '#1d1b18';
  return (
    <group position={[0, 0.012, 0]}>
      <Ball p={[0, 0, 0.012]} s={[0.0062, 0.006, 0.0058]} c={Y} />
      <Ball p={[0.004, 0.0015, 0.0155]} s={0.0024} c={K} shadow={false} />
      <Ball p={[-0.004, 0.0015, 0.0155]} s={0.0024} c={K} shadow={false} />
      {[-1, 1].map(sd => <Cyl key={sd} p={[sd * 0.004, 0.0065, 0.019]} r={[1.0, 0, -sd * 0.6]} s={[0.0004, 0.011, 0.0004]} c={K} shadow={false} />)}
      <Ball p={[0, 0.0005, 0.002]} s={[0.0062, 0.006, 0.0085]} c={K} />
      <Ball p={[0, 0, -0.0055]} s={[0.0012, 0.0012, 0.003]} c={K} />
      <Ball p={[0, -0.0005, -0.0135]} s={[0.0075, 0.0072, 0.0068]} c={Y} />
      <Ball p={[0, -0.001, -0.0195]} s={[0.0068, 0.0066, 0.0045]} c={K} />
      <Ball p={[0, -0.0015, -0.0245]} s={[0.0056, 0.0054, 0.0042]} c={Y} />
      <Ball p={[0, -0.002, -0.029]} s={[0.0038, 0.0036, 0.0034]} c={K} />
      <Cone p={[0, -0.0022, -0.034]} r={[-Math.PI / 2, 0, 0]} s={[0.0011, 0.004, 0.0011]} c={K} />
      {[-1, 1].map(sd => [0.006, 0.002, -0.002].map((z, i) => (
        <Cyl key={`${sd}${i}`} p={[sd * 0.007, -0.006, z]} r={[0, 0, sd * 0.55]} s={[0.0006, 0.013, 0.0006]} c={K} shadow={false} />
      )))}
      {[-1, 1].map(sd => (
        <group key={sd} position={[sd * 0.003, 0.006, 0.003]} rotation={[0.12, sd * 0.25, sd * a]}>
          <Plane p={[sd * 0.013, 0, -0.009]} r={[-Math.PI / 2, 0, sd * 0.35]} s={[0.013, 0.03, 1]} c="#cfe3ff" glow opacity={0.8} />
          <Plane p={[sd * 0.013, -0.0004, -0.009]} r={[-Math.PI / 2, 0, sd * 0.35]} s={[0.0145, 0.032, 1]} c="#3a3f4a" glow opacity={0.5} />
        </group>
      ))}
    </group>
  );
};

/** A 30 cm school ruler lying along +x, graduations on top, the 0 at the origin end. */
export const Ruler: React.FC<{ c?: string }> = ({ c = '#f6e9a6' }) => (
  <group>
    <Box p={[0.15, 0.0015, 0]} s={[0.31, 0.003, 0.035]} c={c} />
    {Array.from({ length: 31 }, (_, i) => (
      <Box key={i} p={[0.005 + i * 0.01, 0.0032, -0.0175 + (i % 10 === 0 ? 0.006 : i % 5 === 0 ? 0.0045 : 0.003)]}
        s={[0.0008, 0.0006, i % 10 === 0 ? 0.012 : i % 5 === 0 ? 0.009 : 0.006]} c="#2b2d36" shadow={false} />
    ))}
  </group>
);

/** Terracotta pot of red geraniums, ~30 cm tall. `lost` 0..1 empties the soil (crumbs flying out). */
export const GeraniumPot: React.FC<{ seed?: number }> = ({ seed = 4 }) => {
  const r = rng(seed);
  const clusters = [[0.04, 0.3, 0.02], [-0.06, 0.27, -0.03], [0.01, 0.33, -0.05], [-0.02, 0.29, 0.06]];
  return (
    <group>
      <mesh geometry={taper} material={envMaterial('#c9673d')} position={[0, 0.08, 0]} scale={[0.11, 0.16, 0.11]} castShadow receiveShadow />
      <Cyl p={[0, 0.165, 0]} s={[0.12, 0.03, 0.12]} c="#b85a33" />
      <Cyl p={[0, 0.178, 0]} s={[0.1, 0.004, 0.1]} c="#4a3324" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + r();
        const d = 0.04 + r() * 0.05;
        return <Ball key={`l${i}`} p={[Math.cos(a) * d, 0.2 + r() * 0.05, Math.sin(a) * d]} s={[0.04, 0.012, 0.04]} r={[r() * 0.5, a, 0]} c={i % 2 ? '#3f8a4a' : '#4f9d55'} />;
      })}
      {clusters.map(([x, y, z], k) => (
        <group key={k}>
          <Cyl p={[x * 0.6, y - 0.06, z * 0.6]} s={[0.003, 0.12, 0.003]} c="#3f7a3a" shadow={false} />
          {Array.from({ length: 7 }, (_, i) => <Ball key={i} p={[x + (r() - 0.5) * 0.04, y + (r() - 0.5) * 0.03, z + (r() - 0.5) * 0.04]} s={0.012 + r() * 0.005} c={i % 3 ? '#e2364a' : '#f0566a'} />)}
        </group>
      ))}
    </group>
  );
};

/** A golden croissant lying flat (~12 cm), horns toward ±x: overlapping lobes along an arc, fattest in the middle. */
export const Croissant: React.FC = () => (
  <group position={[0, 0.018, 0]}>
    {Array.from({ length: 7 }, (_, i) => {
      const k = (i - 3) / 3, a = k * 1.25;
      const w = 0.024 * (1 - 0.55 * k * k);
      return <Ball key={i} p={[Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05 - 0.05]} r={[0, a, 0]} s={[0.013, w * 0.75, w]} c={i % 2 ? '#d9963f' : '#c98330'} />;
    })}
  </group>
);

/** Match football: white with the 12 black pentagons, radius 0.11. */
export const Football: React.FC<{ c?: string; patch?: string }> = ({ c = '#f4f1ea', patch = '#1d1b18' }) => (
  <group position={[0, 0.11, 0]}>
    <Ball s={0.11} c={c} />
    {VERTS.map((v, i) => {
      const q = new THREE.Quaternion().setFromUnitVectors(UP, v);
      const e = new THREE.Euler().setFromQuaternion(q);
      return <mesh key={i} geometry={penta} material={envMaterial(patch)} position={v.clone().multiplyScalar(0.1035).toArray() as [number, number, number]} rotation={e} scale={[0.036, 0.014, 0.036]} />;
    })}
  </group>
);

/** A street pigeon, ~30 cm, facing +z; wings beat `flap` times per second (slow motion: 2–4). */
export const Pigeon: React.FC<{ t: number; flap?: number }> = ({ t, flap = 8 }) => {
  const a = 0.15 + 0.9 * (0.5 + 0.5 * Math.sin(t * flap * Math.PI * 2));
  const G1 = '#9aa1ad', G2 = '#5d636e', BAR = '#3c4049';
  return (
    <group position={[0, 0.12, 0]}>
      <Ball s={[0.068, 0.062, 0.12]} c={G1} />
      <Ball p={[0, 0.03, 0.08]} s={[0.058, 0.058, 0.058]} c="#8a93a3" />
      <Ball p={[0, 0.058, 0.1]} s={[0.046, 0.03, 0.046]} c="#5f9c86" />
      <Ball p={[0, 0.05, 0.088]} s={[0.05, 0.022, 0.044]} c="#7b5c9a" />
      <Ball p={[0, 0.088, 0.135]} s={0.034} c="#8a919e" />
      {[-1, 1].map(sd => <Ball key={sd} p={[sd * 0.024, 0.097, 0.15]} s={0.007} c="#f08a24" shadow={false} />)}
      <Ball p={[0, 0.092, 0.163]} s={[0.012, 0.008, 0.01]} c="#eeeae2" shadow={false} />
      <Cone p={[0, 0.084, 0.177]} r={[Math.PI / 2, 0, 0]} s={[0.007, 0.024, 0.007]} c="#3a3a3a" />
      <Ball p={[0, 0.008, -0.15]} r={[0.12, 0, 0]} s={[0.042, 0.008, 0.075]} c={G2} />
      <Ball p={[0, 0.006, -0.205]} r={[0.12, 0, 0]} s={[0.04, 0.007, 0.02]} c={BAR} shadow={false} />
      {[-1, 1].map(sd => <Cyl key={sd} p={[sd * 0.02, -0.07, 0.02]} s={[0.005, 0.05, 0.005]} c="#d9776f" shadow={false} />)}
      {[-1, 1].map(sd => (
        <group key={sd} position={[sd * 0.045, 0.035, 0.02]} rotation={[0, 0, sd * a]}>
          <Ball p={[sd * 0.12, 0, -0.01]} s={[0.125, 0.012, 0.062]} c={G1} />
          <Ball p={[sd * 0.215, -0.002, -0.025]} s={[0.05, 0.01, 0.045]} c={G2} />
          {[0.0, -0.025].map(z => <Box key={z} p={[sd * 0.1, 0.009, z]} s={[0.07, 0.004, 0.01]} c={BAR} shadow={false} />)}
        </group>
      ))}
    </group>
  );
};

/** A French baguette, ~65 cm along x, with its three slashes on top. */
export const Baguette: React.FC = () => (
  <group position={[0, 0.035, 0]}>
    <Ball s={[0.33, 0.035, 0.042]} c="#d9963f" />
    {[-0.16, 0, 0.16].map(x => <Ball key={x} p={[x, 0.03, 0]} r={[0, 0.5, 0]} s={[0.06, 0.008, 0.016]} c="#f0c47a" shadow={false} />)}
  </group>
);

/** A banana skin lying on the pavement (~18 cm), three flaps splayed out. */
export const BananaPeel: React.FC = () => (
  <group position={[0, 0.012, 0]}>
    <Ball s={[0.03, 0.012, 0.05]} c="#f2d23c" />
    {[0, 2.1, 4.2].map(a => <Ball key={a} p={[Math.sin(a) * 0.055, -0.004, Math.cos(a) * 0.055]} r={[0, a, 0]} s={[0.022, 0.005, 0.06]} c="#f6dc52" />)}
    <Cyl p={[0, 0.01, -0.045]} r={[1.2, 0, 0]} s={[0.006, 0.025, 0.006]} c="#6b4a2a" shadow={false} />
  </group>
);

/** A crisp: a thin golden curl, ~5 cm. */
export const Chip: React.FC = () => (
  <group position={[0, 0.01, 0]}>
    <Ball r={[0.4, 0, 0.25]} s={[0.025, 0.004, 0.021]} c="#f2c14e" shadow={false} />
    <Ball p={[0.006, 0.003, 0.004]} r={[0.4, 0, 0.25]} s={[0.006, 0.0015, 0.005]} c="#d99a2b" shadow={false} />
  </group>
);

/** A glass of orange juice (~11 cm), or with `bottle` a 1 L juice bottle (~28 cm). */
export const Juice: React.FC<{ bottle?: boolean }> = ({ bottle }) => bottle ? (
  <group>
    <Cyl p={[0, 0.1, 0]} s={[0.045, 0.2, 0.045]} c="#f39c2c" />
    <Box p={[0, 0.1, 0.043]} s={[0.06, 0.08, 0.004]} c="#f6f2e8" />
    <Cone p={[0, 0.225, 0]} s={[0.045, 0.05, 0.045]} c="#f39c2c" />
    <Cyl p={[0, 0.262, 0]} s={[0.02, 0.025, 0.02]} c="#2f7a5a" />
  </group>
) : (
  <group>
    <mesh geometry={taper} material={envMaterial('#f39c2c')} position={[0, 0.05, 0]} scale={[0.034, 0.1, 0.034]} castShadow receiveShadow />
    <Cyl p={[0, 0.101, 0]} s={[0.036, 0.006, 0.036]} c="#eef7fa" />
    <Cyl p={[0, 0.004, 0]} s={[0.028, 0.008, 0.028]} c="#eef7fa" />
  </group>
);

/** Stadium LED board (centred on its origin, facing +z): a dark casing, the glowing message on both faces. */
export const LedBoard: React.FC<{ w: number; h: number; text: string; bg?: string; fg?: string }> = ({ w, h, text, bg = '#2f4f9a', fg = '#ffffff' }) => (
  <group>
    <Box s={[w + 0.12, h + 0.12, 0.14]} c="#1b1e26" />
    <Sign p={[0, 0, 0.072]} w={w} h={h} text={text} bg={bg} fg={fg} />
    <Sign p={[0, 0, -0.072]} r={[0, Math.PI, 0]} w={w} h={h} text={text} bg={bg} fg={fg} />
    {[-1, 1].map(sd => <Cyl key={sd} p={[sd * (w / 2 - 0.15), h / 2 + 0.1, 0]} s={[0.05, 0.12, 0.05]} c="#8d8a82" />)}
  </group>
);

/** Renders its children as flat translucent afterimages (motion trails of a moving prop). */
export const GhostCopy: React.FC<{ color: string; opacity: number; children: React.ReactNode }> = ({ color, opacity, children }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
    ref.current?.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) { mesh.material = m; mesh.castShadow = false; mesh.renderOrder = 30; }
    });
    return () => m.dispose();
  });
  return <group ref={ref}>{children}</group>;
};
