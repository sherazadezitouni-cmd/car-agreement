// Monaco (FR "argent expliqué" channel): the Casino square of Monte-Carlo on the coast.
//
// Layout: paved square y = 0 for |x| < 40, -32 < z < 8, gardens with palms in the middle; the Casino faces +z at
// z = -24 (entrance canopy at z ≈ -16.6); the Hôtel de Paris on the west (-x) side; a white balustrade on the
// sea front at z = 8, the sea beyond (y -0.4); the Rock (cliff + pink Prince's Palace) across the bay to the south-west,
// modern towers behind the Casino, grey-green mountains far north.
//
// `variant` picks the era: 0 = today (towers, yachts in the port), 1 = 1860 (no Casino yet: a bare olive-grove
// plateau with three houses and fishing boats), 2 = 1868 (Casino, railway along the shore at z ≈ 5.5, no towers).
import React from 'react';
import * as THREE from 'three';
import { envMaterial, toon } from '../engine/materials';
import type { Vec3 } from '../types';
import type { SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, G, Plane, rng, Sign, WallClock } from './kit';
import { nightness } from './outdoorKit';

const PAVE = '#eadfc8';
const STONE = '#f1e2c4';
const TRIM = '#e2cfa6';
const COPPER = '#5aa58a';
const GOLD = '#e0b04a';
const SEA = '#2b8fc7';
const farMat = (c: string) => toon(c, { rim: 0, levels: [110, 190, 255] });

/** Mediterranean palm: a gently curved trunk of rings and a crown of drooping fronds. */
export const Palm: React.FC<{ p?: Vec3; h?: number; seed?: number }> = ({ p, h = 6, seed = 1 }) => {
  const r = rng(seed);
  const lean = (r() - 0.5) * 0.25;
  const rings = Math.round(h / 0.45);
  return (
    <At p={p}>
      {Array.from({ length: rings }, (_, i) => {
        const k = i / rings;
        return <Cyl key={i} p={[Math.sin(k * 1.4) * lean * h * 0.3, (i + 0.5) * (h / rings), 0]} s={[0.17 - 0.05 * k, h / rings * 1.02, 0.17 - 0.05 * k]} c={i % 2 ? '#8a6a4a' : '#7a5c3e'} seg8 />;
      })}
      <At p={[Math.sin(1.4) * lean * h * 0.3, h, 0]}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2 + r() * 0.3;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <Ball p={[0, -0.25, 1.15]} r={[0.55, 0, 0]} s={[0.32, 0.05, 1.3]} c={i % 2 ? '#3f8a3a' : '#4f9d45'} />
            </group>
          );
        })}
        <Ball p={[0, -0.15, 0]} s={0.28} c="#6b5a2e" />
      </At>
    </At>
  );
};

/** Arched window: a lit (or dark) pane with a cream surround and a round top. */
const ArchWindow: React.FC<{ p: Vec3; w?: number; h?: number; lit: boolean }> = ({ p, w = 1.3, h = 2.6, lit }) => (
  <At p={p}>
    <Box p={[0, 0, -0.02]} s={[w + 0.3, h + 0.3, 0.12]} c={TRIM} />
    <Plane p={[0, -0.15, 0.05]} s={[w, h - 0.3, 1]} c={lit ? '#ffd27e' : '#53637a'} glow={lit} />
    <mesh geometry={G.circle} material={lit ? new THREE.MeshBasicMaterial({ color: '#ffd27e', toneMapped: false }) : envMaterial('#53637a')} position={[0, h / 2 - 0.3, 0.05]} scale={[w / 2, w / 2, 1]} />
  </At>
);

/** The Casino de Monte-Carlo, front at z = 0 of its own frame (faces +z): cream Beaux-Arts block, central clock
 * pavilion with the glass-and-iron canopy, two corner towers with copper roofs, gold lettering. */
export const Casino: React.FC<{ lit: boolean; t: number }> = ({ lit, t }) => (
  <group>
    <Box p={[0, 5.5, -7]} s={[26, 11, 14]} c={STONE} />
    <Box p={[0, 11.3, -6.8]} s={[26.4, 0.6, 14.4]} c={TRIM} />
    {Array.from({ length: 13 }, (_, i) => <Box key={i} p={[-12.5 + i * 2.08, 12.1, 0.1]} s={[0.25, 1.0, 0.25]} c={TRIM} />)}
    <Box p={[0, 12.55, 0.1]} s={[26, 0.15, 0.4]} c={TRIM} />
    {/* central pavilion */}
    <Box p={[0, 7.5, 0.5]} s={[8, 15, 1.2]} c={STONE} />
    <Ball p={[0, 15.1, 0.2]} s={[3.6, 2.6, 1.6]} c={COPPER} />
    <Ball p={[0, 17.9, 0.2]} s={0.3} c={GOLD} />
    <WallClock p={[0, 12.6, 1.15]} s={1.5} t={t} />
    <Sign p={[0, 10.4, 1.16]} w={5.6} h={0.9} text="CASINO" bg="#1d2333" fg={GOLD} glow={lit} />
    <ArchWindow p={[0, 4.2, 1.1]} w={3.2} h={5.2} lit={lit} />
    {/* entrance canopy (marquise) */}
    <Box p={[0, 3.1, 2.6]} s={[6.5, 0.18, 3.4]} c="#2b3a3a" />
    <Box p={[0, 3.25, 2.6]} s={[6.3, 0.05, 3.2]} c="#bfe6ff" />
    {[-3, 3].map(x => <Cyl key={x} p={[x, 1.55, 4.1]} s={[0.08, 3.1, 0.08]} c="#2b3a3a" />)}
    {/* wings: two floors of arched windows */}
    {[-1, 1].map(sd => [0, 1].map(fl => [0, 1, 2].map(i => (
      <ArchWindow key={`${sd}${fl}${i}`} p={[sd * (6 + i * 2.2), 3 + fl * 4.4, 0.05]} lit={lit} />
    ))))}
    {/* corner towers */}
    {[-1, 1].map(sd => (
      <group key={sd} position={[sd * 11.5, 0, -0.4]}>
        <Box p={[0, 8.5, 0]} s={[3.6, 17, 3.6]} c={STONE} />
        <Box p={[0, 17.2, 0]} s={[4.0, 0.5, 4.0]} c={TRIM} />
        <Cone four p={[0, 19.6, 0]} r={[0, Math.PI / 4, 0]} s={[2.9, 4.4, 2.9]} c={COPPER} />
        <Ball p={[0, 22.0, 0]} s={0.25} c={GOLD} />
        <ArchWindow p={[0, 14.2, 1.85]} w={1.2} h={2.2} lit={lit} />
      </group>
    ))}
    {/* steps */}
    {[0, 1, 2].map(i => <Box key={i} p={[0, 0.1 + i * 0.2, 2.5 + 1.5 - i * 0.45]} s={[10 - i * 1.2, 0.2, 1.4]} c={TRIM} />)}
  </group>
);

/** A white motor yacht along x (~16 m), sitting on the water line at y = 0 of its frame. */
export const Yacht: React.FC<{ len?: number }> = ({ len = 16 }) => (
  <group>
    <Box p={[0, 0.6, 0]} s={[len, 1.6, len * 0.24]} c="#f6f4ef" />
    <Cone four p={[len / 2 + 1.2, 0.6, 0]} r={[0, Math.PI / 4, -Math.PI / 2]} s={[len * 0.17, 2.4, len * 0.17]} c="#f6f4ef" />
    <Box p={[-len * 0.08, 2.0, 0]} s={[len * 0.55, 1.2, len * 0.18]} c="#ffffff" />
    <Box p={[-len * 0.08, 2.05, 0]} s={[len * 0.5, 0.4, len * 0.185]} c="#2a3346" />
    <Box p={[-len * 0.15, 3.0, 0]} s={[len * 0.3, 0.9, len * 0.15]} c="#ffffff" />
    <Box p={[0, -0.05, 0]} s={[len * 1.02, 0.25, len * 0.25]} c="#1d4f7a" />
  </group>
);

/** 1868 steam train along x, locomotive at +x: black boiler, red wheels turning with `roll` (metres travelled). */
export const SteamTrain: React.FC<{ roll?: number; coaches?: number }> = ({ roll = 0, coaches = 2 }) => {
  const wheel = (x: number, z: number, r: number, k: string) => (
    <group key={k} position={[x, r, z]} rotation={[0, 0, -roll / r]}>
      <Cyl r={[Math.PI / 2, 0, 0]} s={[r, 0.12, r]} c="#b8302a" />
      <Box s={[r * 1.8, 0.06, 0.14]} c="#2b2d36" />
    </group>
  );
  return (
    <group>
      {/* locomotive */}
      <Cyl p={[1.4, 1.75, 0]} r={[0, 0, Math.PI / 2]} s={[0.75, 3.6, 0.75]} c="#2b2d36" />
      <Cyl p={[3.25, 1.75, 0]} r={[0, 0, Math.PI / 2]} s={[0.78, 0.12, 0.78]} c="#b8302a" />
      <Cone p={[2.6, 2.95, 0]} r={[Math.PI, 0, 0]} s={[0.35, 0.9, 0.35]} c="#2b2d36" />
      <Ball p={[1.2, 2.55, 0]} s={0.3} c={GOLD} />
      <Box p={[-0.9, 2.1, 0]} s={[1.6, 2.0, 1.8]} c="#2b2d36" />
      <Box p={[-0.9, 3.15, 0]} s={[1.9, 0.12, 2.0]} c="#b8302a" />
      <Box p={[1.0, 0.75, 0]} s={[5.4, 0.3, 1.7]} c="#3a3c46" />
      {[2.4, 0.9, -0.6].map((x, i) => [-0.8, 0.8].map(z => wheel(x, z, i === 2 ? 0.55 : 0.75, `l${i}${z}`)))}
      {/* coaches */}
      {Array.from({ length: coaches }, (_, c) => {
        const x0 = -3.6 - c * 6.4;
        return (
          <group key={c} position={[x0 - 2.6, 0, 0]}>
            <Box p={[0, 1.9, 0]} s={[5.8, 2.2, 2.2]} c="#2f6b4a" />
            <Box p={[0, 3.1, 0]} s={[6.0, 0.25, 2.3]} c="#3a3c46" />
            {[-2, -0.7, 0.6, 1.9].map(x => [-1, 1].map(sd => <Plane key={`${x}${sd}`} p={[x, 2.1, sd * 1.11]} r={[0, sd > 0 ? 0 : Math.PI, 0]} s={[0.8, 0.8, 1]} c="#ffd27e" glow />))}
            <Box p={[0, 1.0, 1.12]} s={[5.8, 0.12, 0.02]} c={GOLD} />
            <Box p={[0, 1.0, -1.12]} s={[5.8, 0.12, 0.02]} c={GOLD} />
            {[-2, 2].map(x => [-0.8, 0.8].map(z => wheel(x, z, 0.5, `c${c}${x}${z}`)))}
          </group>
        );
      })}
    </group>
  );
};

const Mountains: React.FC = () => {
  const r = rng(7);
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const x = -420 + i * 105 + (r() - 0.5) * 40, h = 140 + r() * 120;
        return <mesh key={i} geometry={G.cone} material={farMat(i % 2 ? '#6f8170' : '#7f8f78')} position={[x, h / 2 - 5, -360 - r() * 60]} scale={[110 + r() * 40, h, 90]} />;
      })}
    </group>
  );
};

/** Le Rocher across the bay: the cliff, the old town and the pink Prince's Palace with its crenellated tower. */
const Rock: React.FC = () => (
  <At p={[-120, 0, 120]} r={0.5}>
    <mesh geometry={G.box} material={farMat('#a8946c')} position={[0, 18, 0]} scale={[90, 38, 46]} />
    <mesh geometry={G.box} material={farMat('#94805a')} position={[0, 6, 26]} scale={[86, 14, 10]} />
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} geometry={G.ico} material={farMat(i % 2 ? '#5f7f45' : '#6d8f4f')} position={[-40 + i * 9, 38.5, -16 + (i % 3) * 3]} scale={[5, 3.5, 5]} />)}
    <Box p={[10, 42, 6]} s={[34, 10, 18]} c="#e49a7a" shadow={false} />
    <Box p={[10, 47.2, 6]} s={[34.6, 0.6, 18.6]} c="#d9a58a" shadow={false} />
    <Box p={[-5, 50, 6]} s={[5, 16, 5]} c="#e49a7a" shadow={false} />
    {Array.from({ length: 4 }, (_, i) => <Box key={i} p={[-7 + (i % 2) * 4, 58.6, 4 + Math.floor(i / 2) * 4]} s={[1.2, 1.4, 1.2]} c="#e49a7a" shadow={false} />)}
    <Box p={[-30, 41, 6]} s={[16, 8, 12]} c="#f3ede2" shadow={false} />
    <Ball p={[-30, 46, 6]} s={4} c="#f3ede2" shadow={false} />
    {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[28 + (i % 3) * 7, 40, -10 + Math.floor(i / 3) * 9]} s={[6, 6 + (i % 2) * 2, 7]} c={['#f0d9b5', '#e9c9a3', '#f4e6cc'][i % 3]} shadow={false} />)}
  </At>
);

const Towers: React.FC<{ lit: boolean }> = ({ lit }) => {
  const r = rng(13);
  return (
    <group>
      {Array.from({ length: 14 }, (_, i) => {
        const x = -150 + i * 23 + (r() - 0.5) * 8, h = 25 + r() * 45, z = -70 - r() * 50;
        if (Math.abs(x) < 20 && z > -80) return null;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh geometry={G.box} material={farMat(['#f2efe8', '#e6e0d4', '#f5ead8'][i % 3])} position={[0, h / 2, 0]} scale={[14, h, 12]} />
            {Array.from({ length: Math.floor(h / 3.2) }, (_, f) => (
              <Plane key={f} p={[0, 2 + f * 3.2, 6.05]} s={[12, 0.9, 1]} c={lit && (f + i) % 3 ? '#ffd27e' : '#7aa7c4'} glow={lit && (f + i) % 3 > 0} />
            ))}
          </group>
        );
      })}
    </group>
  );
};

const Houses1860: React.FC = () => (
  <group>
    {[[-14, -18, '#e9c9a3'], [9, -22, '#f0d9b5'], [22, -12, '#e6c08f']].map(([x, z, c], i) => (
      <group key={i} position={[x as number, 0, z as number]}>
        <Box p={[0, 2, 0]} s={[6, 4, 5]} c={c as string} />
        <Cone four p={[0, 4.9, 0]} r={[0, Math.PI / 4, 0]} s={[4.6, 1.8, 3.9]} c="#c0603a" />
        <Plane p={[0.8, 1.2, 2.52]} s={[1, 2, 1]} c="#6b4a2e" />
      </group>
    ))}
    {Array.from({ length: 16 }, (_, i) => {
      const r = rng(30 + i);
      return <Ball key={i} p={[-36 + r() * 72, 1.2, -30 + r() * 30]} s={[1.6, 1.3, 1.6]} c={i % 2 ? '#8a9a5a' : '#7c8f52'} ico />;
    })}
  </group>
);

export const MonacoSet: React.FC<SetProps> = ({ t, time, variant }) => {
  const era = variant === 1 ? 1860 : variant === 2 ? 1868 : 2026;
  const lit = nightness(time) > 0.3;
  return (
    <group>
      {/* the square (or the bare 1860 plateau) and the sea */}
      <mesh geometry={G.box} material={envMaterial(era === 1860 ? '#a9b06e' : PAVE)} position={[0, -0.25, -60]} scale={[220, 0.5, 136]} receiveShadow />
      <mesh geometry={G.plane} material={envMaterial(SEA)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 208]} scale={[1200, 400, 1]} receiveShadow />
      <Box p={[0, -0.2, 8.5]} s={[220, 0.8, 1.2]} c={TRIM} />
      {era !== 1860 && (
        <>
          {Array.from({ length: 41 }, (_, i) => <Cyl key={i} p={[-40 + i * 2, 0.5, 8.4]} s={[0.12, 1.0, 0.12]} c="#ffffff" />)}
          <Box p={[0, 1.05, 8.4]} s={[82, 0.14, 0.35]} c="#ffffff" />
          {/* gardens: lawn ovals with palms and flower borders */}
          {[[-12, -4], [12, -4]].map(([x, z], i) => (
            <group key={i}>
              <mesh geometry={G.circle} material={envMaterial('#6fb34f')} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]} scale={[7, 4.2, 1]} />
              <mesh geometry={G.circle} material={envMaterial('#e8455c')} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.015, z]} scale={[7.6, 4.8, 1]} />
              <Palm p={[x - 3, 0, z]} h={7} seed={i * 3 + 1} />
              <Palm p={[x + 3.2, 0, z + 0.6]} h={6} seed={i * 3 + 2} />
            </group>
          ))}
          {[-30, -22, 22, 30].map((x, i) => <Palm key={x} p={[x, 0, 4]} h={6.5 + (i % 2)} seed={10 + i} />)}
          <At p={[0, 0, -24]}><Casino lit={lit} t={t} /></At>
          {/* Hôtel de Paris, west side of the square */}
          <At p={[-36, 0, -14]} r={Math.PI / 2}>
            <Box p={[0, 7, -6]} s={[30, 14, 12]} c="#f4e9d6" />
            <Box p={[0, 14.4, -6]} s={[30.6, 0.8, 12.6]} c={TRIM} />
            {Array.from({ length: 30 }, (_, i) => <Plane key={i} p={[-12.5 + (i % 10) * 2.8, 3 + Math.floor(i / 10) * 3.8, 0.05]} s={[1.3, 2.2, 1]} c={lit ? '#ffd27e' : '#53637a'} glow={lit} />)}
            <Sign p={[0, 12.6, 0.06]} w={7} h={0.8} text="HÔTEL DE PARIS" bg="#1d2333" fg={GOLD} glow={lit} />
          </At>
        </>
      )}
      {era === 1860 && <Houses1860 />}
      {era === 1868 && (
        <group>
          {/* the railway along the shore, below the square's edge */}
          <Box p={[0, -0.15, 5.6]} s={[400, 0.3, 3.2]} c="#8d8576" />
          {[-0.72, 0.72].map(z => <Box key={z} p={[0, 0.06, 5.6 + z]} s={[400, 0.1, 0.1]} c="#5b5f68" />)}
          {Array.from({ length: 160 }, (_, i) => <Box key={i} p={[-200 + i * 2.5, 0.0, 5.6]} s={[0.25, 0.08, 2.2]} c="#6b4a2e" shadow={false} />)}
        </group>
      )}
      {era === 2026 && (
        <>
          <Towers lit={lit} />
          {Array.from({ length: 8 }, (_, i) => (
            <At key={i} p={[-110 + (i % 4) * 24, -0.4, 40 + Math.floor(i / 4) * 18]} r={0.4}><Yacht len={14 + (i % 3) * 4} /></At>
          ))}
        </>
      )}
      {era === 1860 && Array.from({ length: 4 }, (_, i) => (
        <At key={i} p={[-60 + i * 14, -0.4, 30 + (i % 2) * 8]} r={0.3 * i}>
          <Box p={[0, 0.3, 0]} s={[4, 0.6, 1.4]} c="#8a6a4a" />
          <Cyl p={[0, 2.0, 0]} s={[0.06, 3, 0.06]} c="#6b4a2e" />
          <Plane p={[0.6, 2.2, 0]} r={[0, Math.PI / 2, 0]} s={[1.6, 2.2, 1]} c="#f3ede2" />
        </At>
      ))}
      <Rock />
      <Mountains />
    </group>
  );
};

export const MONACO_MARKS: Record<string, Vec3> = {
  center: [0, 0, -4], // the middle of the square, between the two gardens
  casinoDoor: [0, 0.6, -18.6], // top of the Casino steps, under the canopy (rot 0 faces the square)
  steps: [0, 0, -15.2], // foot of the steps
  seafront: [0, 0, 6.6], // against the balustrade, the bay and the Rock behind (rot 0 faces the sea)
  hotel: [-27, 0, -10], // in front of the Hôtel de Paris
  train: [0, 0, 5.6], // the 1868 railway (variant 2), along x
};
