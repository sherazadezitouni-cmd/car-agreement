// Dubai sets, detailed for close portrait shots:
//   DubaiSet   today: a waterfront promenade on the Burj lake (glass railing, palms, lamps), dancing fountains, the
//              Downtown skyline with the Burj Khalifa across the water and the Burj Al Arab sail on the right.
//   CriqueSet  the creek around 1930: coral-stone houses with wind towers, palm-frond huts, the fort, a minaret,
//              moored dhows. Far out at x = 600 the open sea with a pearling dhow and its fleet; at x = -600 the
//              offshore oil rig (1966). variant 1 = the 1959 dredging (dredger, pipeline, sand mound),
//              variant 2 = the 1960s boom (freighters in the creek, crates on the quay).
//   FondSet    the pearl bank under the dhow: sand, rocks, coral, swaying seaweed, oyster beds, light shafts,
//              the dhow's hull at the surface and the diver's rope.
//   PortSet    Jebel Ali: quay, a container ship, ship-to-shore gantry cranes, the container yard, trucks.
//   DesertSet  the desert highway: dunes, camels, ghaf trees and a big sign to Abu Dhabi, nodding oil pumps on the
//              horizon in that direction.
import React from 'react';
import * as THREE from 'three';
import { envMaterial, flat, toon } from '../engine/materials';
import type { Vec3 } from '../types';
import type { SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, G, Plane, rng, Sign } from './kit';
import { PALETTES } from './look';
import { Instances, type Inst, nightness } from './outdoorKit';
import { Palm } from './monaco';

Object.assign(PALETTES, {
  // sunset on the Burj lake: the fog is pushed far back so the skyline reads across the water
  dubaiGolden: {
    skyTop: '#3d4a8a', skyHorizon: '#f7b26a', skyBottom: '#f2c48e', fog: '#efb488', fogNear: 280, fogFar: 1700,
    hemiSky: '#a7aee0', hemiGround: '#7a5a42', hemi: 1.75, key: '#ffb873', keyInt: 1.9, keyDir: [-0.7, 0.34, -0.5],
    rim: '#ffc98c', rimAmbient: 0.45, sun: { color: '#ffe3a6', size: 6, dir: [-0.55, 0.09, -0.83] }, windows: '#ffcf7a', windowsLit: true,
  },
  dubaiNight: {
    skyTop: '#070b22', skyHorizon: '#2c3a72', skyBottom: '#2c3a72', fog: '#1d2550', fogNear: 280, fogFar: 1700,
    hemiSky: '#5a6cb0', hemiGround: '#2a2430', hemi: 1.75, key: '#b9ccff', keyInt: 0.9, keyDir: [0.4, 0.7, 0.5],
    rim: '#b3ccff', rimAmbient: 0.55, stars: true, windows: '#ffcf7a', windowsLit: true,
  },
  // the old creek in warm afternoon light (sun from the camera side, faces lit)
  creek: {
    skyTop: '#5d98d6', skyHorizon: '#f1dcb8', skyBottom: '#f1dcb8', fog: '#ecd8b6', fogNear: 90, fogFar: 760,
    hemiSky: '#f6efe0', hemiGround: '#a8906a', hemi: 2.0, key: '#fff0d0', keyInt: 1.75, keyDir: [-0.45, 0.6, 0.6],
    rim: '#ffe2b0', rimAmbient: 0.25, windows: '#b9d4e6', windowsLit: false,
  },
  creekDusk: {
    skyTop: '#2c2858', skyHorizon: '#e3876a', skyBottom: '#ee9f78', fog: '#a2697c', fogNear: 70, fogFar: 620,
    hemiSky: '#8a7cc8', hemiGround: '#4a3440', hemi: 1.75, key: '#ffa27e', keyInt: 1.45, keyDir: [-0.6, 0.3, -0.5],
    rim: '#ffbf95', rimAmbient: 0.5, sun: { color: '#ffd6a8', size: 7, dir: [-0.6, 0.06, -0.8] }, windows: '#ffcf7a', windowsLit: true,
  },
  desertDay: {
    skyTop: '#4a8fd4', skyHorizon: '#f4e0b8', skyBottom: '#f4e0b8', fog: '#f0dcb4', fogNear: 120, fogFar: 820,
    hemiSky: '#e6f0ff', hemiGround: '#b8925a', hemi: 2.0, key: '#fff2d8', keyInt: 1.85, keyDir: [-0.4, 0.72, 0.55],
    rim: '#fff0cf', rimAmbient: 0.2, windows: '#b9d4e6', windowsLit: false,
  },
  portDay: {
    skyTop: '#4f8fd0', skyHorizon: '#dce9f2', skyBottom: '#dce9f2', fog: '#d9e3e9', fogNear: 160, fogFar: 860,
    hemiSky: '#e3eeff', hemiGround: '#8a8a7a', hemi: 2.0, key: '#fff3df', keyInt: 1.75, keyDir: [0.45, 0.7, 0.55],
    rim: '#fff4dc', rimAmbient: 0.3, windows: '#a9c8e2', windowsLit: false,
  },
  // high aerial shots (Palm Jumeirah): clear air far out
  aerialDay: {
    skyTop: '#4f8fd0', skyHorizon: '#dce9f2', skyBottom: '#dce9f2', fog: '#d9e3e9', fogNear: 500, fogFar: 1800,
    hemiSky: '#e3eeff', hemiGround: '#8a8a7a', hemi: 2.0, key: '#fff3df', keyInt: 1.75, keyDir: [0.45, 0.7, 0.55],
    rim: '#fff4dc', rimAmbient: 0.3, windows: '#a9c8e2', windowsLit: false,
  },
  // under the sea: teal water all around, light from straight above
  underwater: {
    skyTop: '#0b4a66', skyHorizon: '#1f8aa3', skyBottom: '#145a72', fog: '#1d7c94', fogNear: 3, fogFar: 32,
    hemiSky: '#aef0fa', hemiGround: '#2f5a52', hemi: 2.1, key: '#e2fdff', keyInt: 1.35, keyDir: [0.15, 0.95, 0.25],
    rim: '#a8f0ff', rimAmbient: 0.55, windows: '#9fe3f0', windowsLit: false,
  },
});

const SAND = '#e8cd96';
const SAND_D = '#d6b47a';
const CORAL = '#eadcbf';
const CORAL2 = '#e2d0ab';
const CORAL_D = '#cbb892';
const WOOD = '#8a5a34';
const WOOD_D = '#5f3c22';
const DECK = '#c79f6c';
const FROND = '#bb9558';
const FROND_D = '#8f6e3c';
const WATER = '#2f97b5';
const CLOTH = '#f4ecd8';
const farMat = (c: string) => toon(c, { rim: 0, levels: [110, 190, 255] });
const white = () => envMaterial('#ffffff');

function shapeGeo(pts: [number, number][], depth = 0.05) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  pts.slice(1).forEach(p => s.lineTo(p[0], p[1]));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
}
// lateen sail (unit triangle: tack at +x low, peak high at -x, clew low at -x)
const SAIL = shapeGeo([[0.5, 0], [-0.44, 1], [-0.38, 0.03]]);
// raked bow: a triangular prism (tip at +x) whose tip reaches further forward at the top; unit box x 0..1, y 0..1, z ±0.5
const WEDGE = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(0, -0.5);
  sh.lineTo(1, 0);
  sh.lineTo(0, 0.5);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false });
  g.rotateX(Math.PI / 2);
  g.translate(0, 1, 0);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * (0.5 + 0.5 * pos.getY(i)));
  g.computeVertexNormals();
  return g;
})();
const Bow: React.FC<{ p: Vec3; len: number; h: number; w: number; c: string }> = ({ p, len, h, w, c }) => (
  <mesh geometry={WEDGE} material={envMaterial(c)} position={p} scale={[len, h, w]} castShadow receiveShadow />
);
// the Burj Al Arab sail seen side-on (unit height)
const SAIL_HOTEL = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 1);
  s.quadraticCurveTo(0.42, 0.62, 0.38, 0);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false });
})();

/** A square-section beam from a to b (thickness t). */
const Beam: React.FC<{ a: Vec3; b: Vec3; t: number; c: string; shadow?: boolean; glow?: boolean }> = ({ a, b, t, c, shadow = true, glow }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={G.box} material={glow ? flat(c) : envMaterial(c)} position={A.clone().add(d.multiplyScalar(0.5))} quaternion={q} scale={[t, A.distanceTo(B), t]} castShadow={shadow} />;
};

// ================================================================== boats
/** Wooden dhow along x (bow at +x), waterline at y = 0, deck at y ≈ 1.03. `sail`: up (lateen sail set), furled, none. */
export const Dhow: React.FC<{ len?: number; sail?: 'up' | 'furled' | 'none'; hull?: string; oars?: number; ropes?: number; jar?: boolean }> = ({ len = 12, sail = 'furled', hull = WOOD, oars = 0, ropes = 0, jar = true }) => {
  const L = len, B = len * 0.26;
  return (
    <group>
      <Box p={[0, 0.45, 0]} s={[L * 0.78, 1.1, B]} c={hull} />
      <Box p={[0, -0.12, 0]} s={[L * 0.7, 0.3, B * 0.66]} c={WOOD_D} />
      <Bow p={[L * 0.39, -0.1, 0]} len={L * 0.24} h={1.1} w={B} c={hull} />
      <Beam a={[L * 0.5, 0.0, 0]} b={[L * 0.64, 1.9, 0]} t={0.18} c={WOOD_D} />
      {/* high stern deck and its carved transom */}
      <Box p={[-L * 0.33, 1.35, 0]} s={[L * 0.16, 0.7, B * 1.02]} c={hull} />
      <Box p={[-L * 0.405, 1.05, 0]} s={[0.14, 1.5, B * 0.92]} c={WOOD_D} />
      <Box p={[-L * 0.33, 1.72, 0]} s={[L * 0.16, 0.06, B * 1.04]} c={DECK} />
      {/* deck, rails, a white band along the hull */}
      <Box p={[L * 0.03, 1.01, 0]} s={[L * 0.66, 0.04, B * 0.86]} c={DECK} />
      {[-1, 1].map(sd => (
        <group key={sd}>
          <Box p={[0, 1.1, sd * B * 0.5]} s={[L * 0.78, 0.14, 0.08]} c={WOOD_D} />
          <Box p={[0, 0.72, sd * (B * 0.5 + 0.01)]} s={[L * 0.74, 0.1, 0.02]} c="#efe2c4" />
        </group>
      ))}
      {/* mast */}
      <Beam a={[L * 0.1, 1.0, 0]} b={[L * 0.15, 1.0 + L * 0.56, 0]} t={0.13} c={WOOD_D} />
      {sail === 'up' && (
        <>
          <mesh geometry={SAIL} material={envMaterial(CLOTH)} position={[L * 0.05, 1.75, 0.12]} scale={[L * 0.98, L * 0.64, 1]} castShadow />
          <Beam a={[L * 0.05 + 0.5 * L * 0.98, 1.75, 0.15]} b={[L * 0.05 - 0.44 * L * 0.98, 1.75 + L * 0.64, 0.15]} t={0.09} c={WOOD_D} />
        </>
      )}
      {sail === 'furled' && (
        <>
          <Beam a={[L * 0.44, 1.5, 0]} b={[-L * 0.3, 1.0 + L * 0.3, 0]} t={0.1} c={WOOD_D} />
          <Beam a={[L * 0.3, 1.6, 0]} b={[-L * 0.18, 1.0 + L * 0.25, 0]} t={0.26} c={CLOTH} />
        </>
      )}
      {/* stays from the masthead */}
      <Beam a={[L * 0.15, 1.0 + L * 0.55, 0]} b={[L * 0.56, 1.9, 0]} t={0.025} c="#3a2a1a" shadow={false} />
      <Beam a={[L * 0.15, 1.0 + L * 0.55, 0]} b={[-L * 0.38, 1.75, 0]} t={0.025} c="#3a2a1a" shadow={false} />
      {/* oars, ropes going down to the divers, water jar and a coil of rope */}
      {Array.from({ length: oars }, (_, i) => [-1, 1].map(sd => {
        const x = -L * 0.22 + i * (L * 0.5 / Math.max(1, oars - 1));
        return <Beam key={`o${i}${sd}`} a={[x, 1.15, sd * B * 0.5]} b={[x - 0.5, -0.5, sd * (B * 0.5 + 2.6)]} t={0.07} c="#a87a4a" />;
      }))}
      {Array.from({ length: ropes }, (_, i) => {
        const x = -L * 0.15 + i * 1.3;
        return <Beam key={`r${i}`} a={[x, 1.15, B * 0.5 + 0.05]} b={[x + 0.2, -8, B * 0.5 + 0.7]} t={0.035} c="#d9c7a0" shadow={false} />;
      })}
      {jar && (
        <>
          <Ball p={[L * 0.3, 1.32, -B * 0.22]} s={[0.28, 0.32, 0.28]} c="#b86a3c" />
          <mesh geometry={G.torus} material={envMaterial('#d9c7a0')} position={[-L * 0.1, 1.08, -B * 0.25]} rotation={[Math.PI / 2, 0, 0]} scale={[0.4, 0.4, 2.2]} />
        </>
      )}
      {/* a cloth awning over the stern deck */}
      <Box p={[-L * 0.33, 2.85, 0]} s={[L * 0.15, 0.05, B * 0.95]} c="#e9d6b0" />
      {[-1, 1].map(x => [-1, 1].map(z => <Cyl key={`${x}${z}`} p={[-L * 0.33 + x * L * 0.065, 2.3, z * B * 0.42]} s={[0.04, 1.1, 0.04]} c={WOOD_D} />))}
    </group>
  );
};

/** Small abra (water taxi): an open wooden boat with a canopy. Waterline y = 0, along x. */
const Abra: React.FC<{ c?: string }> = ({ c = '#9a6a3e' }) => (
  <group>
    <Box p={[0, 0.25, 0]} s={[6, 0.7, 1.8]} c={c} />
    <Bow p={[3, -0.1, 0]} len={1.4} h={0.7} w={1.8} c={c} />
    <Box p={[0, 0.62, 0]} s={[5.4, 0.04, 1.5]} c={DECK} />
    <Box p={[0, 0.66, 0]} s={[3.6, 0.3, 0.4]} c="#7a4a26" />
    <Box p={[0, 1.75, 0]} s={[4.4, 0.06, 1.9]} c="#e9d6b0" />
    {[-1.9, 1.9].map(x => [-0.8, 0.8].map(z => <Cyl key={`${x}${z}`} p={[x, 1.2, z]} s={[0.04, 1.1, 0.04]} c={WOOD_D} />))}
  </group>
);

/** 1960s steel freighter along x (bow +x), waterline y = 0: dark hull, red boot top, white bridge aft, cargo derricks. */
const Freighter: React.FC<{ len?: number; hull?: string }> = ({ len = 44, hull = '#2f3d4f' }) => {
  const L = len, B = len * 0.2;
  return (
    <group>
      <Box p={[0, 2.2, 0]} s={[L * 0.86, 5.4, B]} c={hull} />
      <Box p={[0, -0.2, 0]} s={[L * 0.86, 0.8, B * 1.01]} c="#a8322a" />
      <Bow p={[L * 0.43, -0.5, 0]} len={L * 0.12} h={5.4} w={B} c={hull} />
      <Box p={[0, 5.0, 0]} s={[L * 0.86, 0.25, B * 1.02]} c="#e9e4da" />
      {/* bridge and funnel aft */}
      <Box p={[-L * 0.32, 7.6, 0]} s={[L * 0.14, 5, B * 0.86]} c="#f2efe8" />
      <Box p={[-L * 0.32, 8.9, 0]} s={[L * 0.142, 0.7, B * 0.87]} c="#3a4a5e" />
      <Cyl p={[-L * 0.38, 11.4, 0]} s={[1.0, 3.6, 1.0]} c="#c8302a" />
      <Cyl p={[-L * 0.38, 13.0, 0]} s={[1.02, 0.5, 1.02]} c="#1d1b18" />
      {/* hatches and derricks */}
      {[-0.1, 0.12, 0.32].map(k => <Box key={k} p={[L * k, 5.6, 0]} s={[L * 0.1, 1.0, B * 0.6]} c="#556070" />)}
      {[0.01, 0.22].map(k => (
        <group key={k}>
          <Cyl p={[L * k, 9.5, 0]} s={[0.3, 9, 0.3]} c="#e9e4da" />
          <Beam a={[L * k, 6, 0]} b={[L * k + 6, 12, 1.5]} t={0.25} c="#e9e4da" />
          <Beam a={[L * k + 6, 12, 1.5]} b={[L * k + 6, 6.2, 1.5]} t={0.04} c="#2b2d36" shadow={false} />
        </group>
      ))}
    </group>
  );
};

// ================================================================== old Dubai buildings
const WindTower: React.FC<{ p: Vec3; s?: number; c?: string }> = ({ p, s = 1, c = CORAL }) => (
  <At p={p} s={s}>
    <Box p={[0, 1.15, 0]} s={[2.4, 2.3, 2.4]} c={c} />
    {/* open top: corner piers, a middle mullion on each face, the X baffle inside */}
    {[-1, 1].map(x => [-1, 1].map(z => <Box key={`${x}${z}`} p={[x * 1.0, 3.45, z * 1.0]} s={[0.4, 2.3, 0.4]} c={c} />))}
    {[0, 1, 2, 3].map(k => <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}><Box p={[0, 3.45, 1.0]} s={[0.26, 2.3, 0.4]} c={c} /></group>)}
    <Box p={[0, 3.45, 0]} r={[0, Math.PI / 4, 0]} s={[2.7, 2.3, 0.1]} c={CORAL_D} />
    <Box p={[0, 3.45, 0]} r={[0, -Math.PI / 4, 0]} s={[2.7, 2.3, 0.1]} c={CORAL_D} />
    <Box p={[0, 4.75, 0]} s={[2.7, 0.3, 2.7]} c={CORAL_D} />
    {[-1, 1].map(x => [-1, 1].map(z => <Box key={`m${x}${z}`} p={[x * 1.15, 5.12, z * 1.15]} s={[0.32, 0.45, 0.32]} c={c} />))}
    {[-1, 1].map(x => <Box key={`mm${x}`} p={[0, 5.12, x * 1.15]} s={[0.32, 0.45, 0.32]} c={c} />)}
  </At>
);

/** Coral-stone house facing +z: parapet with merlons, roof beams poking out, carved door, shuttered windows,
 * a wind tower on the roof. */
const CoralHouse: React.FC<{ p: Vec3; r?: number; w?: number; d?: number; h?: number; tower?: boolean; seed?: number }> = ({ p, r = 0, w = 8, d = 7, h = 4.6, tower = true, seed = 1 }) => {
  const R = rng(seed);
  const c = R() < 0.5 ? CORAL : CORAL2;
  const door = R() < 0.5 ? '#7a4a26' : '#5f7a8a';
  return (
    <At p={p} r={r}>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} c={c} />
      <Box p={[0, h + 0.2, 0]} s={[w + 0.12, 0.4, d + 0.12]} c={c} />
      {Array.from({ length: Math.floor(w / 0.9) }, (_, i) => <Box key={i} p={[-w / 2 + 0.45 + i * 0.9, h + 0.58, d / 2 + 0.01]} s={[0.36, 0.36, 0.2]} c={c} />)}
      {Array.from({ length: Math.floor(w / 1.1) }, (_, i) => <Cyl key={'b' + i} p={[-w / 2 + 0.6 + i * 1.1, h - 0.4, d / 2 + 0.22]} r={[Math.PI / 2, 0, 0]} s={[0.07, 0.45, 0.07]} c={WOOD_D} />)}
      <Box p={[0, h - 0.95, d / 2 + 0.02]} s={[w, 0.12, 0.06]} c={CORAL_D} />
      {/* carved wooden door with a stone frame */}
      <Box p={[-w * 0.22, 1.15, d / 2 + 0.03]} s={[1.6, 2.5, 0.06]} c={CORAL_D} />
      <Box p={[-w * 0.22, 1.05, d / 2 + 0.06]} s={[1.2, 2.1, 0.06]} c={door} />
      {[0.55, 1.05, 1.55].map(y => <Box key={y} p={[-w * 0.22, y, d / 2 + 0.1]} s={[1.1, 0.04, 0.02]} c="#3a2a1a" />)}
      {/* shuttered windows */}
      {[w * 0.1, w * 0.32].map(x => (
        <group key={x}>
          <Box p={[x, 2.4, d / 2 + 0.03]} s={[1.0, 1.3, 0.05]} c={CORAL_D} />
          <Box p={[x, 2.4, d / 2 + 0.06]} s={[0.8, 1.1, 0.04]} c="#4a3a2a" />
          <Box p={[x, 2.4, d / 2 + 0.09]} s={[0.04, 1.1, 0.03]} c={WOOD} />
          <Box p={[x, 2.4, d / 2 + 0.09]} s={[0.8, 0.04, 0.03]} c={WOOD} />
        </group>
      ))}
      {/* small arched niches on the upper wall */}
      {[-w * 0.36, -w * 0.06, w * 0.24].map(x => <Plane key={x} p={[x, h - 1.6, d / 2 + 0.04]} s={[0.35, 0.7, 1]} c={CORAL_D} />)}
      {tower && <WindTower p={[w * 0.27, h, -d * 0.2]} c={c} />}
    </At>
  );
};

/** Palm-frond (barasti) hut facing +z: frond walls with ribs, a gable roof, a dark doorway. */
const Barasti: React.FC<{ p: Vec3; r?: number; w?: number; d?: number; h?: number }> = ({ p, r = 0, w = 4.5, d = 3.6, h = 2.5 }) => (
  <At p={p} r={r}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} c={FROND} />
    {Array.from({ length: Math.round(w / 0.3) }, (_, i) => <Box key={'f' + i} p={[-w / 2 + 0.15 + i * 0.3, h / 2, d / 2 + 0.02]} s={[0.07, h, 0.04]} c={FROND_D} shadow={false} />)}
    {Array.from({ length: Math.round(d / 0.3) }, (_, i) => [-1, 1].map(sd => <Box key={`s${i}${sd}`} p={[sd * (w / 2 + 0.02), h / 2, -d / 2 + 0.15 + i * 0.3]} s={[0.04, h, 0.07]} c={FROND_D} shadow={false} />))}
    {[-1, 1].map(sd => <Box key={sd} p={[0, h + 0.45, sd * d * 0.26]} r={[sd * 0.5, 0, 0]} s={[w + 0.5, 0.18, d * 0.62]} c={FROND_D} />)}
    <Box p={[0, h + 0.92, 0]} s={[w + 0.5, 0.16, 0.3]} c="#7a5a2e" />
    <Plane p={[w * 0.18, 0.9, d / 2 + 0.05]} s={[0.9, 1.8, 1]} c="#3c2a1a" />
  </At>
);

/** The fort (Al Fahidi style): square coral walls with merlons, a round tower, a square tower, a studded gate. */
const Fort: React.FC<{ p: Vec3; r?: number }> = ({ p, r = 0 }) => {
  const S = 26, H = 6.5;
  return (
    <At p={p} r={r}>
      {[[0, S / 2, S, 1.2], [0, -S / 2, S, 1.2], [S / 2, 0, 1.2, S], [-S / 2, 0, 1.2, S]].map(([x, z, w, d], i) => (
        <Box key={i} p={[x, H / 2, z]} s={[w, H, d]} c={CORAL} />
      ))}
      {Array.from({ length: 22 }, (_, i) => <Box key={'m' + i} p={[-S / 2 + 0.6 + i * 1.2, H + 0.3, S / 2]} s={[0.55, 0.6, 1.2]} c={CORAL} />)}
      <Cyl p={[-S / 2, 5.5, S / 2]} s={[3.4, 11, 3.4]} c={CORAL2} />
      <Cyl p={[-S / 2, 11.2, S / 2]} s={[3.7, 0.5, 3.7]} c={CORAL_D} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <Box key={'t' + i} p={[-S / 2 + Math.cos(a) * 3.4, 11.8, S / 2 + Math.sin(a) * 3.4]} r={[0, -a, 0]} s={[0.5, 0.7, 0.6]} c={CORAL2} />;
      })}
      {Array.from({ length: 4 }, (_, i) => <Plane key={'sl' + i} p={[-S / 2 + (i - 1.5) * 1.2, 8 - (i % 2) * 3, S / 2 + 3.42]} s={[0.25, 0.8, 1]} c="#3e2f22" />)}
      <Box p={[S / 2 - 3, 5, -S / 2 + 3]} s={[6, 10, 6]} c={CORAL2} />
      {Array.from({ length: 5 }, (_, i) => <Box key={'q' + i} p={[S / 2 - 5.4 + i * 1.2, 10.3, -S / 2 + 6]} s={[0.55, 0.6, 0.3]} c={CORAL2} />)}
      {/* gate */}
      <Box p={[0, 2.3, S / 2 + 0.62]} s={[4.2, 4.6, 0.12]} c={CORAL_D} />
      <Box p={[0, 2.0, S / 2 + 0.7]} s={[3.2, 4.0, 0.1]} c="#7a4a26" />
      {Array.from({ length: 24 }, (_, i) => <Ball key={'st' + i} p={[-1.2 + (i % 6) * 0.48, 0.6 + Math.floor(i / 6) * 0.9, S / 2 + 0.77]} s={0.05} c="#2b2d36" />)}
      {/* flag on the round tower */}
      <Cyl p={[-S / 2, 14, S / 2]} s={[0.06, 5, 0.06]} c="#e9e4da" />
      <Box p={[-S / 2 + 0.9, 15.7, S / 2]} s={[1.7, 1.0, 0.03]} c="#c8302a" />
    </At>
  );
};

const Minaret: React.FC<{ p: Vec3 }> = ({ p }) => (
  <At p={p}>
    <Box p={[0, 1.6, 0]} s={[3.2, 3.2, 3.2]} c={CORAL} />
    <Cyl p={[0, 7.2, 0]} s={[0.95, 9, 0.95]} c="#efe6d2" seg8 />
    <Cyl p={[0, 11.0, 0]} s={[1.4, 0.35, 1.4]} c={CORAL_D} seg8 />
    <Cyl p={[0, 12.4, 0]} s={[0.7, 2.6, 0.7]} c="#efe6d2" seg8 />
    <Ball p={[0, 13.9, 0]} s={[0.78, 0.92, 0.78]} c="#efe6d2" />
    <Cone p={[0, 15.0, 0]} s={[0.1, 0.8, 0.1]} c="#c9a24a" />
  </At>
);

/** Quay clutter: sacks, baskets of dates, crates, a rolled carpet, water jars. */
const Goods: React.FC<{ p: Vec3; seed?: number; n?: number; crates?: boolean }> = ({ p, seed = 1, n = 10, crates = false }) => {
  const R = rng(seed);
  return (
    <At p={p}>
      {Array.from({ length: n }, (_, i) => {
        const x = (R() - 0.5) * 4, z = (R() - 0.5) * 2.2, k = R();
        if (crates && k < 0.45) return <Box key={i} p={[x, 0.35, z]} r={R() * 0.6} s={[0.8, 0.7, 0.7]} c={R() < 0.5 ? '#b98a5e' : '#a07850'} />;
        if (k < 0.7) return <Ball key={i} p={[x, 0.3, z]} r={R()} s={[0.38, 0.32, 0.3]} c={R() < 0.5 ? '#e6d6b0' : '#d9c49a'} />;
        if (k < 0.85) return <group key={i}><Cyl p={[x, 0.22, z]} s={[0.3, 0.44, 0.3]} c="#b8945a" /><Ball p={[x, 0.46, z]} s={[0.27, 0.1, 0.27]} c="#6b3a1e" /></group>;
        return <Ball key={i} p={[x, 0.32, z]} s={[0.24, 0.32, 0.24]} c="#b86a3c" />;
      })}
    </At>
  );
};

const PearlCloth: React.FC<{ p: Vec3; r?: number; n?: number }> = ({ p, r = 0, n = 40 }) => {
  const R = rng(9);
  return (
    <At p={p} r={r}>
      <Box p={[0, 0.03, 0]} s={[1.4, 0.04, 1.0]} c="#b8302a" />
      <Box p={[0, 0.052, 0]} s={[1.3, 0.004, 0.9]} c="#d84a3a" />
      {Array.from({ length: n }, (_, i) => <Ball key={i} p={[(R() - 0.5) * 1.1, 0.075, (R() - 0.5) * 0.75]} s={0.022 + R() * 0.012} c="#fbf6ec" glow />)}
      {/* brass scale */}
      <Cyl p={[0.5, 0.25, -0.3]} s={[0.015, 0.45, 0.015]} c="#c9a24a" />
      <Box p={[0.5, 0.46, -0.3]} s={[0.4, 0.015, 0.015]} c="#c9a24a" />
      {[-0.18, 0.18].map(x => <Cyl key={x} p={[0.5 + x, 0.33, -0.3]} s={[0.08, 0.01, 0.08]} c="#c9a24a" />)}
    </At>
  );
};

/** A trader's red cloth with neatly stacked gold ingots (the 1960s gold trade). */
const GoldCloth: React.FC<{ p: Vec3 }> = ({ p }) => {
  const bars: Vec3[] = [];
  for (let i = 0; i < 4; i++) bars.push([-0.33 + i * 0.22, 0.09, 0]);
  for (let i = 0; i < 3; i++) bars.push([-0.22 + i * 0.22, 0.16, 0]);
  for (let i = 0; i < 2; i++) bars.push([-0.11 + i * 0.22, 0.23, 0]);
  return (
    <At p={p}>
      <Box p={[0, 0.03, 0]} s={[1.4, 0.04, 1.0]} c="#7a1f22" />
      <Box p={[0, 0.052, 0]} s={[1.3, 0.004, 0.9]} c="#a8322a" />
      {bars.map((b, i) => <Box key={i} p={b} s={[0.2, 0.07, 0.1]} c="#f2c14e" />)}
      {bars.map((b, i) => <Box key={'r' + i} p={[b[0], b[1] + 0.037, b[2]]} s={[0.16, 0.004, 0.07]} c="#ffe9a8" shadow={false} />)}
      {[[0.45, 0.07, 0.25], [-0.5, 0.07, 0.28], [0.3, 0.07, -0.3]].map(([x, y, z], i) => <Cyl key={'c' + i} p={[x, y, z]} s={[0.05, 0.02, 0.05]} c="#e8b84a" />)}
      <Cyl p={[0.5, 0.25, -0.3]} s={[0.015, 0.45, 0.015]} c="#c9a24a" />
      <Box p={[0.5, 0.46, -0.3]} s={[0.4, 0.015, 0.015]} c="#c9a24a" />
      {[-0.18, 0.18].map(x => (
        <group key={x}>
          <Cyl p={[0.5 + x, 0.38, -0.3]} s={[0.004, 0.16, 0.004]} c="#8a6a2a" />
          <Cyl p={[0.5 + x, 0.3, -0.3]} s={[0.08, 0.012, 0.08]} c="#c9a24a" />
        </group>
      ))}
    </At>
  );
};

/** Dredger moored in the creek (1959): steel barge, crane with a grab bucket, the floating pipeline to the bank. */
const Dredger: React.FC<{ t: number }> = ({ t }) => {
  const sw = Math.sin(t * 0.8) * 0.15;
  return (
    <group>
      <Box p={[0, 0.6, 0]} s={[18, 2.0, 8]} c="#596270" />
      <Box p={[0, 1.2, 0]} s={[18.1, 0.25, 8.1]} c="#c8302a" />
      <Box p={[-5, 3.2, 0]} s={[5, 3.2, 5]} c="#e9e4da" />
      <Box p={[-5, 4.0, 2.52]} s={[4, 0.8, 0.04]} c="#3a4a5e" />
      <Cyl p={[-6.5, 6.0, 0]} s={[0.5, 3, 0.5]} c="#2b2d36" />
      <group position={[3, 1.6, 0]} rotation={[0, sw, 0]}>
        <Box p={[0, 1.4, 0]} s={[3, 2.8, 3]} c="#e0a33a" />
        <Beam a={[0, 2.5, 0]} b={[11, 11, 0]} t={0.6} c="#e0a33a" />
        <Beam a={[11, 11, 0]} b={[11, 2.0, 0]} t={0.06} c="#2b2d36" shadow={false} />
        <Box p={[11, 1.4, 0]} s={[1.6, 1.2, 1.6]} c="#3a3c46" />
      </group>
      {/* pipeline on floats toward the bank (+z, +x) */}
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i}>
          <Beam a={[9 + i * 3, 0.15, 3 + i * 1.6]} b={[12 + i * 3, 0.15, 4.6 + i * 1.6]} t={0.6} c="#2b2d36" />
          <Ball p={[10.5 + i * 3, -0.1, 3.8 + i * 1.6]} s={[0.6, 0.35, 0.6]} c="#e0a33a" />
        </group>
      ))}
    </group>
  );
};

/** Offshore oil platform (Fateh, 1966): four yellow legs, two decks, the derrick, a crane, a burning flare. */
const OilRig: React.FC<{ t: number }> = ({ t }) => {
  const legs: Vec3[] = [[-9, 0, -8], [9, 0, -8], [-9, 0, 8], [9, 0, 8]];
  const lat: React.ReactNode[] = [];
  const H0 = 22, H1 = 52;
  const half = (y: number) => 4 - ((y - H0) / (H1 - H0)) * 2.8;
  const lv = 8;
  for (let k = 0; k < lv; k++) {
    const y0 = H0 + (k / lv) * (H1 - H0), y1 = H0 + ((k + 1) / lv) * (H1 - H0);
    const a = half(y0), b = half(y1);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      lat.push(<Beam key={`l${k}${sx}${sz}`} a={[sx * a, y0, sz * a]} b={[sx * b, y1, sz * b]} t={0.35} c="#e9e4da" />);
    }
    for (let f = 0; f < 4; f++) {
      const [x0, z0, x1, z1] = [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]][f];
      lat.push(<Beam key={`h${k}${f}`} a={[x0 * b, y1, z0 * b]} b={[x1 * b, y1, z1 * b]} t={0.2} c="#e9e4da" shadow={false} />);
      lat.push(<Beam key={`x${k}${f}`} a={[x0 * a, y0, z0 * a]} b={[x1 * b, y1, z1 * b]} t={0.14} c="#e9e4da" shadow={false} />);
    }
  }
  const fl = 1 + Math.sin(t * 13) * 0.12 + Math.sin(t * 7.3) * 0.08;
  return (
    <group>
      {legs.map((p, i) => (
        <group key={i}>
          <Cyl p={[p[0], 8, p[2]]} s={[1.3, 22, 1.3]} c="#e8b830" />
          <Cyl p={[p[0], 0.2, p[2]]} s={[1.6, 1.2, 1.6]} c="#2b2d36" />
        </group>
      ))}
      {[-8, 8].map(z => <Beam key={z} a={[-9, 6, z]} b={[9, 14, z]} t={0.5} c="#e8b830" />)}
      <Box p={[0, 19, 0]} s={[26, 1.6, 22]} c="#8d939c" />
      <Box p={[0, 21, 0]} s={[24, 1.4, 20]} c="#a8aeb6" />
      <Box p={[-7, 23.6, 5]} s={[8, 4, 7]} c="#f2efe8" />
      <Box p={[-7, 24.2, 8.55]} s={[7, 0.9, 0.04]} c="#3a4a5e" />
      <Cyl p={[8, 22.3, -6]} s={[5, 0.4, 5]} c="#3a4a3a" />
      <Box p={[8, 22.55, -6]} s={[1.2, 0.02, 4]} c="#f4f1ea" />
      {lat}
      <Box p={[0, H1 + 0.6, 0]} s={[3, 1.2, 3]} c="#c8302a" />
      {/* crane */}
      <Cyl p={[10, 25, 7]} s={[0.8, 6, 0.8]} c="#e8b830" />
      <Beam a={[10, 27.5, 7]} b={[22, 34, 14]} t={0.7} c="#e8b830" />
      {/* flare boom */}
      <Beam a={[-12, 20, -8]} b={[-30, 34, -18]} t={0.8} c="#c9ccd2" />
      <group position={[-30.5, 35.5, -18.3]} scale={fl}>
        <Ball s={[1.6, 2.6, 1.6]} c="#ff9a3a" glow />
        <Ball p={[0, 1.4, 0]} s={[1.0, 1.9, 1.0]} c="#ffd27e" glow />
        <Ball p={[0, -0.4, 0]} s={[0.7, 1.0, 0.7]} c="#fff2c4" glow />
      </group>
    </group>
  );
};

/** Far sea sparkles drifting on the swell around a point (instanced flat strips). */
const Sparkles: React.FC<{ p: Vec3; t: number; n?: number; spread?: number; seed?: number }> = ({ p, t, n = 40, spread = 40, seed = 3 }) => {
  const R = rng(seed);
  return (
    <At p={p}>
      {Array.from({ length: n }, (_, i) => {
        const x = (R() - 0.5) * spread, z = (R() - 0.5) * spread, ph = R() * 6;
        const o = 0.5 + 0.5 * Math.sin(t * 2 + ph);
        return o > 0.35 ? <Plane key={i} p={[x + Math.sin(t * 0.5 + ph) * 0.4, 0.02, z]} r={[-Math.PI / 2, 0, 0]} s={[0.9 * o, 0.12, 1]} c="#e9f8ff" glow /> : null;
      })}
    </At>
  );
};

// ================================================================== the creek (1930 / 1959 / 1960s)
const FAR_BANK: [number, number, number, boolean][] = [];
{
  const R = rng(21);
  for (let x = -150; x <= 150; x += 11) FAR_BANK.push([x + (R() - 0.5) * 3, -36 - R() * 4, 7 + R() * 4, R() < 0.75]);
}
const NEAR_BANK: [number, number, number, boolean][] = [];
{
  const R = rng(31);
  for (let x = -140; x <= 140; x += 12) if (Math.abs(x) > 14) NEAR_BANK.push([x + (R() - 0.5) * 3, 22 + R() * 5, 7 + R() * 3, R() < 0.6]);
}

export const CriqueSet: React.FC<SetProps> = ({ t, time, variant }) => {
  const era = variant === 1 ? 1959 : variant === 2 ? 1965 : variant === 3 ? 1905 : variant === 4 ? 1969 : variant === 5 ? 1955 : variant === 6 ? 1833 : 1930;
  const early = era === 1833;
  const dusk = nightness(time) > 0.5;
  return (
    <group>
      {/* the water everywhere (creek and open sea), the two banks with stone quays */}
      <mesh geometry={G.plane} material={envMaterial(WATER)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} scale={[2400, 2400, 1]} receiveShadow />
      <Box p={[0, -1, 102.25]} s={[400, 2, 195.5]} c={SAND} />
      <Box p={[0, -1, -144]} s={[400, 2, 232]} c={SAND} />
      <Box p={[0, -0.25, 4.85]} s={[400, 1.1, 0.7]} c={CORAL_D} />
      <Box p={[0, -0.25, -28.35]} s={[400, 1.1, 0.7]} c={CORAL_D} />
      {Array.from({ length: 30 }, (_, i) => <Cyl key={'bl' + i} p={[-58 + i * 4, 0.25, 4.95]} s={[0.12, 0.5, 0.12]} c={WOOD_D} />)}
      {/* wooden jetty in front of the quay */}
      <Box p={[9, -0.1, 0.8]} s={[2.4, 0.15, 8]} c={DECK} />
      {Array.from({ length: 5 }, (_, i) => [-1, 1].map(sd => <Cyl key={`j${i}${sd}`} p={[9 + sd * 1.1, -0.4, 4 - i * 1.8]} s={[0.12, 1.3, 0.12]} c={WOOD_D} />))}

      {/* near bank (faces the creek, -z): fort, houses, huts, palms, drying nets */}
      <Fort p={[-34, 0, 42]} r={Math.PI} />
      {NEAR_BANK.map(([x, z, h, tw], i) => (early || i % 3 === 1
        ? <Barasti key={i} p={[x, 0, z - 4]} r={Math.PI} />
        : <CoralHouse key={i} p={[x, 0, z]} r={Math.PI} h={h * 0.7} tower={tw} seed={i + 4} />))}
      {[-13, -8, 13, 18, 24].map((x, i) => <Palm key={'np' + i} p={[x, 0, 12 + (i % 2) * 4]} h={7 + (i % 3)} seed={40 + i} />)}
      {[-25, -23].map(x => <Cyl key={x} p={[x, 1.1, 13]} s={[0.06, 2.2, 0.06]} c={WOOD_D} />)}
      <Plane p={[-24, 1.5, 13.02]} r={[0, Math.PI, 0]} s={[2.0, 1.2, 1]} c="#5f7a6a" />

      {/* far bank (faces +z): houses with wind towers, huts, palms, the minaret */}
      {FAR_BANK.map(([x, z, h, tw], i) => (early || i % 4 === 2
        ? <Barasti key={i} p={[x, 0, z + 2]} w={5} />
        : <CoralHouse key={i} p={[x, 0, z]} h={h * 0.75} w={9} tower={tw} seed={i + 50} />))}
      {Array.from({ length: 16 }, (_, i) => <Palm key={'fp' + i} p={[-140 + i * 18.5, 0, -31 - (i % 3) * 2]} h={7 + (i % 4)} seed={60 + i} />)}
      {/* a showcase merchant house with its wind tower on the near bank (close-ups) */}
      {!early && <CoralHouse p={[-30, 0, 12]} r={Math.PI / 2} w={8} d={7} h={5} tower seed={77} />}
      {!early && <Minaret p={[14, 0, -48]} />}
      {!early && <Minaret p={[-62, 0, -52]} />}

      {/* boats */}
      {early && (
        <>
          <At p={[-14, -0.6, -9]} r={0.2}><Dhow len={9} sail="furled" /></At>
          <At p={[3, -0.6, -3.4]} r={0.15}><Abra /></At>
        </>
      )}
      {(era === 1930 || era === 1905 || era === 1969) && (
        <>
          {[[-38, -8, 0.2, 12], [-22, -16, -0.15, 14], [-9, -9.5, 0.05, 11], [16, -15, 0.1, 13], [34, -7, -0.2, 12], [56, -12, 0.15, 15]].map(([x, z, r, l], i) => (
            <At key={i} p={[x, -0.6, z]} r={r}><Dhow len={l} sail={i === 3 ? 'up' : 'furled'} /></At>
          ))}
          <At p={[3, -0.6, -3.4]} r={0.15}><Abra /></At>
          <At p={[-20, -0.6, -2.6]} r={-0.1}><Abra c="#7f5a36" /></At>
        </>
      )}
      {era === 1905 && (
        <>
          {/* the steamers start calling: a black steamship in the creek, dhows arriving under sail, goods piling up */}
          <At p={[44, -0.6, -18]} r={-0.05}><Freighter len={40} hull="#2b2d36" /></At>
          {[[-60, -20, 0.1], [72, -6, -0.2]].map(([x, z, r], i) => <At key={'ar' + i} p={[x, -0.6, z]} r={r}><Dhow len={13} sail="up" /></At>)}
          <Goods p={[-11, 0, 7]} seed={13} n={16} crates />
          <Goods p={[13, 0, 7.5]} seed={14} n={14} crates />
        </>
      )}
      {era === 1955 && (
        <>
          {/* the creek silting up: sand banks breaking the surface, a freighter anchored far out, abras ferrying the cargo */}
          {[[-30, -21, 14, 4], [10, -22, 18, 4], [40, -19, 12, 3], [-62, -21, 16, 4], [62, -22, 15, 4]].map(([x, z, a, b], i) => (
            <Ball key={'sb' + i} p={[x, -0.62, z]} s={[a, 0.32, b]} c={i % 2 ? '#d9bf8a' : '#cfb47c'} />
          ))}
          {[[-26, -16, 0.2, 12], [24, -14, -0.15, 12]].map(([x, z, r, l], i) => <At key={i} p={[x, -0.6, z]} r={r}><Dhow len={l} sail="furled" /></At>)}
          <At p={[-150, -0.6, -12]} r={0.05}><Freighter len={44} /></At>
          {[0, 1, 2].map(i => {
            const k = ((t * 0.09 + i * 0.33) % 1);
            const x = -130 + k * 120;
            return <At key={'fe' + i} p={[x, -0.6, -4 - i * 4]} r={k < 0.5 ? 0 : Math.PI}><Abra c={i % 2 ? '#7f5a36' : '#9a6a3e'} /></At>;
          })}
          <Goods p={[-11, 0, 7]} seed={23} n={10} crates />
        </>
      )}
      {era === 1959 && (
        <>
          <At p={[12, -0.6, -12]}><Dredger t={t} /></At>
          <Ball p={[44, 0, 14]} s={[9, 3.2, 6]} c={SAND_D} />
          {[[6, -10, 7], [20, -16, 9], [32, -6, 6]].map(([x, z, s], i) => (
            <mesh key={i} geometry={G.circle} material={flat('#9a8a5a', 0.6)} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.53, z]} scale={[s, s * 0.6, 1]} />
          ))}
          {[[-34, -9, 0.2, 12], [-16, -17, -0.15, 13]].map(([x, z, r, l], i) => <At key={i} p={[x, -0.6, z]} r={r}><Dhow len={l} sail="furled" /></At>)}
          <At p={[-6, -0.6, -3.4]} r={0.1}><Abra /></At>
        </>
      )}
      {era === 1965 && (
        <>
          <At p={[-30, -0.6, -15]} r={0.05}><Freighter /></At>
          <At p={[36, -0.6, -13]} r={-0.04}><Freighter len={50} hull="#3a4a3a" /></At>
          {[[-5, -7, 0.1, 12], [12, -6, -0.1, 13], [62, -8, 0.15, 12]].map(([x, z, r, l], i) => <At key={i} p={[x, -0.6, z]} r={r}><Dhow len={l} sail="furled" /></At>)}
          <Goods p={[-11, 0, 7]} seed={3} n={16} crates />
          <Goods p={[12, 0, 7.5]} seed={4} n={16} crates />
          <Goods p={[24, 0, 8]} seed={5} n={14} crates />
        </>
      )}
      <Goods p={[-6, 0, 8.2]} seed={1} n={era === 1930 ? 12 : 8} />
      <Goods p={[6, 0, 8.6]} seed={2} n={era === 1930 ? 10 : 6} />
      {!early && (era === 1965 ? <GoldCloth p={[-2.4, 0, 7.4]} /> : <PearlCloth p={[-2.4, 0, 7.4]} r={Math.PI} />)}

      {/* the open sea at x = 600: the pearling dhow (deck y ≈ 0.45) and the fleet */}
      <At p={[600, -0.6, 0]}><Dhow len={13} sail="none" oars={5} ropes={4} /></At>
      {[[588, 32, 0.4], [628, 48, -0.3], [565, 95, 0.2], [670, 120, 0.6], [610, 200, -0.1], [540, 60, 0.1], [700, 70, -0.4], [520, 150, 0.5], [650, 170, 0.2], [580, 250, -0.3], [720, 240, 0.4], [480, 220, 0.0], [690, 320, -0.2], [560, 330, 0.3], [620, 400, 0.1]].map(([x, z, r], i) => <At key={i} p={[x, -0.6, z]} r={r}><Dhow len={13} sail="up" /></At>)}
      <Sparkles p={[600, -0.55, 18]} t={t} spread={60} />
      {/* the offshore rig at x = -600 and the first tanker leaving it (oil era only) */}
      {era === 1969 && (
        <>
          <At p={[-600, -0.6, -40]}><OilRig t={t} /></At>
          <At p={[-548 + t * 2.2, -0.6, -6]} r={0.15}><Freighter len={46} hull="#6a2a2a" /></At>
          <Sparkles p={[-600, -0.55, 0]} t={t} spread={70} seed={5} />
        </>
      )}
      {dusk && <Sparkles p={[0, -0.55, -12]} t={t} spread={50} seed={7} />}
    </group>
  );
};

export const CRIQUE_MARKS: Record<string, Vec3> = {
  quay: [0, 0, 6.4], // (variant 3 = 1905: steamship and arriving dhows) on the near quay, the creek and the far bank behind (rot 0 faces +z, away from the water)
  souk: [-2.4, 0, 6.5], // the pearl merchant's spot, sitting behind his red cloth (cloth at [-2.4, 0, 7.4]; rot 0 faces +z)
  jetty: [9, 0.05, 0.2], // end of the wooden jetty
  deck: [600, 0.45, 0], // middle of the pearling dhow's deck (dhow along x, rails at z ±1.69)
  rig: [-600, 0, -40], // the offshore rig (deck y 22)
};

// ================================================================== under the sea: the pearl bank
const SEAWEED: [number, number, number][] = [];
const OYSTERS: Inst[] = [];
const ROCKS: Inst[] = [];
{
  const R = rng(77);
  for (let i = 0; i < 60; i++) {
    const a = R() * Math.PI * 2, d = 3 + R() * 22;
    if (Math.hypot(Math.cos(a) * d - 1.2, Math.sin(a) * d - 4 - 1.5) < 3.2) continue;
    SEAWEED.push([Math.cos(a) * d, Math.sin(a) * d - 4, 1.2 + R() * 2.2]);
  }
  for (let i = 0; i < 160; i++) {
    const a = R() * Math.PI * 2, d = 0.6 + R() * 7;
    OYSTERS.push({ p: [Math.cos(a) * d, 0.04, Math.sin(a) * d - 1], r: [0.2 * (R() - 0.5), R() * 6, 0.2 * (R() - 0.5)], s: [0.13 + R() * 0.05, 0.05, 0.11], c: R() < 0.5 ? '#8a8478' : '#9a9282' });
  }
  for (let i = 0; i < 46; i++) {
    const a = R() * Math.PI * 2, d = 4 + R() * 24;
    if (Math.hypot(Math.cos(a) * d - 1.2, Math.sin(a) * d - 6 - 1.5) < 4.5) continue;
    ROCKS.push({ p: [Math.cos(a) * d, 0.1, Math.sin(a) * d - 6], r: [R(), R() * 6, R()], s: [0.6 + R() * 1.6, 0.4 + R() * 1.0, 0.6 + R() * 1.4], c: R() < 0.5 ? '#7d7a6a' : '#6a6f66' });
  }
}

/** A pearl oyster lying open on the sand with a glowing pearl inside (unit ~0.3 m). */
/** Open oyster; `pearl` 'gloss' = a bigger, toon-lit pearl with a hot highlight and a soft halo (for close-ups and covers). */
export const OpenOyster: React.FC<{ pearl?: boolean | 'gloss' }> = ({ pearl = true }) => (
  <group>
    <Ball p={[0, 0.03, 0]} s={[0.16, 0.04, 0.13]} c="#8a8478" />
    <Ball p={[0, 0.045, 0]} s={[0.135, 0.025, 0.11]} c="#f3ecf6" />
    <group position={[0, 0.05, -0.1]} rotation={[-0.9, 0, 0]}>
      <Ball p={[0, 0, 0.1]} s={[0.16, 0.035, 0.13]} c="#6f6658" />
      <Ball p={[0, -0.012, 0.1]} s={[0.13, 0.025, 0.105]} c="#efe6f2" />
    </group>
    {pearl === true && <Ball p={[0, 0.07, 0.01]} s={0.024} c="#fffaf0" glow />}
    {pearl === true && <Ball p={[0, 0.07, 0.01]} s={0.045} c="#fff2d8" glow opacity={0.25} />}
    {pearl === 'gloss' && (
      <>
        <Ball p={[0, 0.088, 0.01]} s={0.042} c="#fbf7f4" />
        <Ball p={[0, 0.088, 0.013]} s={0.041} c="#fff8ee" glow opacity={0.38} />
        <Ball p={[-0.013, 0.105, 0.04]} s={0.01} c="#ffffff" glow />
        <Ball p={[0.016, 0.077, 0.045]} s={0.008} c="#d9ecff" glow opacity={0.7} />
      </>
    )}
  </group>
);

export const FondSet: React.FC<SetProps> = ({ t }) => {
  const fish = Array.from({ length: 3 }, (_, g) => {
    const R = rng(90 + g);
    const cx = (g - 1) * 7, cz = -8 - g * 4, y0 = 3 + g * 1.5, rad = 4 + g;
    return Array.from({ length: 9 }, (_, i) => {
      const a = t * (0.35 + g * 0.1) + i * 0.16 + g;
      return { p: [cx + Math.cos(a) * rad + (R() - 0.5) * 1.2, y0 + (R() - 0.5) * 1.2 + Math.sin(t + i) * 0.1, cz + Math.sin(a) * rad * 0.6 + (R() - 0.5) * 1.2] as Vec3, r: -a, c: ['#f2b632', '#e8735a', '#cfe8f0'][g] };
    });
  }).flat();
  return (
    <group>
      <Box p={[0, -0.5, 0]} s={[220, 1, 220]} c="#d6c08e" />
      {/* sand mounds and ripples */}
      {Array.from({ length: 26 }, (_, i) => {
        const R = rng(200 + i);
        const a = R() * Math.PI * 2, d = 8 + R() * 40;
        if (Math.hypot(Math.cos(a) * d - 1, Math.sin(a) * d - 10 - 1) < 13) return null;
        return <Ball key={'m' + i} p={[Math.cos(a) * d, -0.4, Math.sin(a) * d - 10]} s={[4 + R() * 6, 0.9 + R() * 1.3, 3 + R() * 5]} c={i % 2 ? '#d0b985' : '#c9b27e'} />;
      })}
      <Instances geo={G.ico} mat={white()} items={() => ROCKS} k="rocks" cast />
      <Instances geo={G.sphere} mat={white()} items={() => OYSTERS} k="oysters" cast />
      {/* coral heads */}
      {Array.from({ length: 14 }, (_, i) => {
        const R = rng(300 + i);
        const a = R() * Math.PI * 2, d = 4 + R() * 14;
        const x = Math.cos(a) * d, z = Math.sin(a) * d - 5;
        const c = ['#e8735a', '#f2a65a', '#c86aa0', '#e9d07a'][i % 4];
        return (
          <group key={'c' + i} position={[x, 0, z]}>
            <Ball p={[0, 0.35, 0]} s={[0.6, 0.45, 0.6]} c={c} ico />
            {Array.from({ length: 5 }, (_, k) => <Cone key={k} p={[(R() - 0.5) * 0.8, 0.7 + R() * 0.3, (R() - 0.5) * 0.8]} r={[(R() - 0.5) * 0.6, 0, (R() - 0.5) * 0.6]} s={[0.08, 0.5 + R() * 0.4, 0.08]} c={c} />)}
          </group>
        );
      })}
      {/* swaying seaweed */}
      {SEAWEED.map(([x, z, h], i) => (
        <group key={'w' + i} position={[x, 0, z]} rotation={[Math.sin(t * 1.1 + i) * 0.12, i, Math.sin(t * 1.3 + i * 0.7) * 0.16]}>
          {[0, 1, 2].map(k => <Box key={k} p={[(k - 1) * 0.12, h / 2, 0]} r={[0, 0, (k - 1) * 0.15]} s={[0.07, h, 0.02]} c={k === 1 ? '#3f8f5a' : '#4fa36a'} />)}
        </group>
      ))}
      {/* a few open oysters with pearls near the diver */}
      {[[0.9, -0.5], [-1.1, 0.4], [0.4, 1.2]].map(([x, z], i) => <At key={i} p={[x, 0, z]} r={i * 1.7} s={1.4}><OpenOyster pearl={i !== 2} /></At>)}
      {/* fish */}
      {fish.map((f, i) => (
        <At key={'f' + i} p={f.p} r={f.r}>
          <Ball s={[0.08, 0.06, 0.18]} c={f.c} />
          <Cone p={[0, 0, -0.2]} r={[-Math.PI / 2, 0, 0]} s={[0.06, 0.1, 0.03]} c={f.c} />
        </At>
      ))}
      {/* light shafts from the surface */}
      {Array.from({ length: 9 }, (_, i) => {
        const R = rng(400 + i);
        const x = (R() - 0.5) * 30, z = -4 - R() * 18, w = 2.5 + R() * 3.5;
        const o = 0.1 + 0.05 * Math.sin(t * 0.8 + i);
        return (
          <group key={'l' + i} position={[x, 8, z]} rotation={[0, 0, 0.18]}>
            <Plane s={[w, 18, 1]} c="#e8fcff" glow opacity={o} />
            <Plane r={[0, Math.PI / 2, 0]} s={[w, 18, 1]} c="#e8fcff" glow opacity={o} />
          </group>
        );
      })}
      {/* the surface seen from below, the dhow's hull and the diver's rope */}
      <mesh geometry={G.plane} material={flat('#7fd6e6', 0.85)} rotation={[Math.PI / 2, 0, 0]} position={[0, 16, 0]} scale={[220, 220, 1]} />
      <At p={[1.5, 15.6, -1.5]} r={0.4}>
        <Box s={[10, 1.4, 2.8]} c="#2a3a3a" />
        <Bow p={[5, -0.7, 0]} len={2.6} h={1.4} w={2.8} c="#2a3a3a" />
      </At>
      <Beam a={[0.5, 15.4, -0.6]} b={[0.45, 0.2, -0.4]} t={0.035} c="#d9c7a0" shadow={false} />
      <Ball p={[0.45, 0.14, -0.4]} s={[0.16, 0.12, 0.14]} c="#6a6f66" />
      <Beam a={[-2.2, 15.4, -1.8]} b={[-2.6, 0.2, -2.4]} t={0.035} c="#d9c7a0" shadow={false} />
      <Ball p={[-2.6, 0.18, -2.4]} s={[0.22, 0.16, 0.18]} c="#6a6f66" />
      {/* the diver's breath: bubbles rising from his head */}
      {Array.from({ length: 12 }, (_, i) => {
        const y = 1.25 + ((t * 1.1 + i * 0.47) % 5.6);
        return <Ball key={'bu' + i} p={[0.08 + Math.sin(t * 3 + i) * 0.06, y, 0.12 + Math.cos(t * 2.3 + i) * 0.05]} s={0.025 + (i % 3) * 0.012} c="#e8fcff" glow opacity={0.7} />;
      })}
    </group>
  );
};

export const FOND_MARKS: Record<string, Vec3> = {
  diver: [0, 0, 0], // on the oyster bed, the rope comes down from the dhow to his right hand
  oyster: [0.9, 0, -0.5], // an open oyster with its pearl (scale 1.4)
};

// ================================================================== Jebel Ali port
const BOX_COLS = ['#c0392b', '#2e7d6b', '#1f5fa8', '#e0a33a', '#7a4a8a', '#d9d4c8', '#3a5a3a', '#b85a2a', '#2b4f8a', '#8a2a2a'];
const CONT_SHIP: Inst[] = [];
const CONT_YARD: Inst[] = [];
{
  const R = rng(55);
  for (let bay = 0; bay < 15; bay++) for (let row = 0; row < 11; row++) {
    const tiers = 2 + Math.floor(R() * 5);
    for (let k = 0; k < tiers; k++) CONT_SHIP.push({ p: [-80 + bay * 12.6, 12.6 + k * 2.6, -30.5 + row * 2.5], s: [12.2, 2.55, 2.42], c: BOX_COLS[Math.floor(R() * BOX_COLS.length)] });
  }
  for (let blk = 0; blk < 10; blk++) for (let ln = 0; ln < 3; ln++) {
    const tiers = 2 + Math.floor(R() * 3); // a block of stacks of equal height
    for (let row = 0; row < 6; row++) {
    const x0 = -150 + blk * 30, z0 = 40 + ln * 26 + row * 2.9;
    for (let b = 0; b < 2; b++) {
      for (let k = 0; k < tiers; k++) CONT_YARD.push({ p: [x0 + b * 12.6, 1.3 + k * 2.6, z0], s: [12.2, 2.55, 2.42], c: BOX_COLS[Math.floor(R() * BOX_COLS.length)] });
    }
    }
  }
}

/** Ship-to-shore gantry crane straddling the quay (legs at z 3 and 21), boom out over the water to z -48. */
const GantryCrane: React.FC<{ p: Vec3; c?: string; trolley?: number }> = ({ p, c = '#3a78c0', trolley = 0 }) => (
  <At p={p}>
    {[-8, 8].map(x => [3, 21].map(z => <Box key={`${x}${z}`} p={[x, 20, z]} s={[1.3, 40, 1.3]} c={c} />))}
    {[3, 21].map(z => <Box key={'pz' + z} p={[0, 40, z]} s={[17.3, 1.5, 1.3]} c={c} />)}
    {[-8, 8].map(x => <Box key={'px' + x} p={[x, 40, 12]} s={[1.3, 1.5, 19.3]} c={c} />)}
    {[-8, 8].map(x => <Box key={'pl' + x} p={[x, 12, 12]} s={[1.0, 1.0, 19]} c={c} />)}
    {[-8, 8].map(x => [3, 21].map(z => <Box key={`w${x}${z}`} p={[x, 0.6, z]} s={[2.2, 1.2, 3.2]} c="#2b2d36" />))}
    {/* boom and back-reach */}
    {[-2.2, 2.2].map(x => <Box key={'b' + x} p={[x, 46, -8]} s={[1.2, 2.2, 82]} c={c} />)}
    <Box p={[0, 46, 33]} s={[6, 3, 8]} c="#e9e4da" />
    {/* A-frame and stays */}
    {[-6, 6].map(x => (
      <group key={'a' + x}>
        <Beam a={[x, 41, 3]} b={[x * 0.5, 64, 12]} t={1.0} c={c} />
        <Beam a={[x, 41, 21]} b={[x * 0.5, 64, 12]} t={1.0} c={c} />
        <Beam a={[x * 0.5, 64, 12]} b={[x * 0.4, 47, -46]} t={0.3} c={c} shadow={false} />
        <Beam a={[x * 0.5, 64, 12]} b={[x * 0.4, 47, 33]} t={0.3} c={c} shadow={false} />
      </group>
    ))}
    <Box p={[0, 64.5, 12]} s={[7, 1.2, 1.2]} c={c} />
    {/* machinery house and the trolley with its spreader */}
    <Box p={[0, 49, 18]} s={[7, 4, 7]} c="#e9e4da" />
    <group position={[0, 0, -10 - trolley * 30]}>
      <Box p={[0, 44.4, 0]} s={[5, 1.4, 4]} c="#e9e4da" />
      {[-1.5, 1.5].map(x => <Beam key={x} a={[x, 43.7, 0]} b={[x, 26, 0]} t={0.06} c="#2b2d36" shadow={false} />)}
      <Box p={[0, 25.6, 0]} s={[2.6, 0.6, 12.4]} c="#e8b830" />
      <Box p={[0, 24.0, 0]} s={[2.42, 2.55, 12.2]} c="#c0392b" />
    </group>
  </At>
);

const Truck: React.FC<{ c?: string; box?: string }> = ({ c = '#e9e4da', box = '#1f5fa8' }) => (
  <group>
    <Box p={[5.8, 1.6, 0]} s={[2.6, 2.6, 2.4]} c={c} />
    <Box p={[6.6, 2.2, 0]} s={[0.9, 1.1, 2.2]} c="#3a4a5e" />
    <Box p={[0, 1.1, 0]} s={[12.4, 0.3, 2.3]} c="#2b2d36" />
    <Box p={[-0.2, 2.55, 0]} s={[12.2, 2.55, 2.42]} c={box} />
    {[-4.5, -3.2, 4.8, 6.2].map(x => [-1, 1].map(z => <Cyl key={`${x}${z}`} p={[x, 0.5, z * 1.1]} r={[Math.PI / 2, 0, 0]} s={[0.5, 0.4, 0.5]} c="#1d1b18" />))}
  </group>
);

export const PortSet: React.FC<SetProps> = ({ t }) => {
  const tr = (Math.sin(t * 0.5) + 1) / 2;
  return (
    <group>
      <mesh geometry={G.plane} material={envMaterial('#2b7fa8')} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} scale={[2400, 2400, 1]} receiveShadow />
      <Box p={[0, -1.5, 150]} s={[900, 3, 300]} c="#cfcabd" />
      <Box p={[0, 0.01, 12]} s={[900, 0.02, 0.4]} c="#f2d64a" />
      {[3, 21].map(z => <Box key={z} p={[0, 0.03, z]} s={[900, 0.06, 0.3]} c="#5b5f68" />)}
      <Box p={[0, -0.6, 0.1]} s={[900, 1.4, 0.4]} c="#1d1b18" />
      {Array.from({ length: 40 }, (_, i) => <Cyl key={'bo' + i} p={[-200 + i * 10, 0.35, 1.0]} s={[0.35, 0.7, 0.35]} c="#e8b830" />)}
      {/* the container ship along the quay */}
      <group position={[0, -2, -18]}>
        <Box p={[10, 6.5, 0]} s={[250, 14, 32]} c="#1f3f6a" />
        <Box p={[10, 0.4, 0]} s={[250.5, 2.2, 32.4]} c="#a8322a" />
        <Bow p={[135, -0.5, 0]} len={30} h={14} w={32} c="#1f3f6a" />
        <Box p={[-102, 25, 0]} s={[16, 24, 30]} c="#f2efe8" />
        {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[-102, 16 + i * 3.6, 15.05]} s={[15, 0.9, 0.05]} c="#3a4a5e" />)}
        <Box p={[-102, 37.5, 0]} s={[20, 1, 34]} c="#f2efe8" />
        <Box p={[-114, 22, 0]} s={[6, 16, 8]} c="#2b2d36" />
        <Sign p={[40, 9, 16.05]} w={60} h={4} text="DUBAI · JEBEL ALI" bg="#1f3f6a" fg="#f4f1ea" />
      </group>
      <group position={[0, -2, 0]}><Instances geo={G.box} mat={white()} items={() => CONT_SHIP} k="ship" cast /></group>
      {/* gantry cranes */}
      {[-60, -20, 20, 60].map((x, i) => <GantryCrane key={x} p={[x, 0, 0]} trolley={i % 2 ? tr : 1 - tr} c={i % 2 ? '#3a78c0' : '#2f6aaa'} />)}
      {/* the container yard and its rubber-tyred gantries */}
      <Instances geo={G.box} mat={white()} items={() => CONT_YARD} k="yard" cast />
      {[-120, -30, 60].map(x => (
        <group key={x} position={[x, 0, 60]}>
          {[-1, 1].map(sd => <Box key={sd} p={[0, 7, sd * 9]} s={[1, 14, 1]} c="#e8b830" />)}
          <Box p={[0, 14, 0]} s={[1.2, 1.2, 19]} c="#e8b830" />
        </group>
      ))}
      {/* trucks shuttling along the lane at z 28 */}
      {[0, 1, 2].map(i => {
        const x = ((t * 7 + i * 70) % 300) - 150;
        return <At key={i} p={[x, 0, 28 + (i % 2) * 4]}><Truck box={BOX_COLS[i * 3]} /></At>;
      })}
      {/* the terminal building, far cranes and ships */}
      <At p={[-170, 0, 30]}>
        <Box p={[0, 9, 0]} s={[30, 18, 20]} c="#f2efe8" />
        {Array.from({ length: 4 }, (_, i) => <Box key={i} p={[0, 4 + i * 4, 10.05]} s={[28, 1.2, 0.05]} c="#5a7a9a" />)}
        <Sign p={[0, 16.2, 10.08]} w={20} h={2.2} text="JEBEL ALI" bg="#c8302a" fg="#ffffff" />
      </At>
      {[-420, -340, 300, 380, 460].map((x, i) => (
        <group key={x} position={[x, 0, -10]}>
          {[3, 21].map(z => <mesh key={z} geometry={G.box} material={farMat('#7a96b8')} position={[0, 23, z]} scale={[1.6, 46, 1.6]} />)}
          <mesh geometry={G.box} material={farMat('#7a96b8')} position={[0, 46, -5]} scale={[2, 2.2, 70]} />
          <mesh geometry={G.box} material={farMat('#7a96b8')} position={[0, 30, 12]} scale={[1.2, 1.2, 18]} />
          {i % 2 === 0 && <mesh geometry={G.box} material={farMat('#3a4f6a')} position={[0, 3, -30]} scale={[180, 12, 28]} />}
        </group>
      ))}
    </group>
  );
};

export const PORT_MARKS: Record<string, Vec3> = {
  quay: [0, 0, 8], // on the quay between two cranes (x ±20), the ship behind (rot 0 faces +z, away from the ship)
  yard: [0, 0, 32], // the lane in front of the container yard
};

// ================================================================== the desert road to Abu Dhabi
/** Dromedary facing +x, ~2.1 m at the hump; legs swing with `walk` (metres walked). */
export const Camel: React.FC<{ walk?: number; c?: string }> = ({ walk = 0, c = '#c99a5c' }) => {
  const ph = walk * 2.2;
  const leg = (x: number, z: number, k: number) => (
    <group key={`${x}${z}`} position={[x, 1.55, z]} rotation={[0, 0, Math.sin(ph + k) * 0.35]}>
      <Cyl p={[0, -0.78, 0]} s={[0.08, 1.56, 0.08]} c={c} />
      <Ball p={[0, -1.55, 0]} s={[0.11, 0.05, 0.13]} c="#8a6a4a" />
    </group>
  );
  return (
    <group>
      <Ball p={[0, 1.75, 0]} s={[0.95, 0.5, 0.42]} c={c} />
      <Ball p={[-0.1, 2.2, 0]} s={[0.45, 0.42, 0.34]} c={c} />
      <Beam a={[0.75, 1.85, 0]} b={[1.25, 2.55, 0]} t={0.22} c={c} />
      <Ball p={[1.4, 2.62, 0]} s={[0.3, 0.16, 0.15]} c={c} />
      <Ball p={[1.62, 2.58, 0]} s={[0.12, 0.1, 0.11]} c="#b8885a" />
      <Ball p={[1.38, 2.7, 0.1]} s={0.025} c="#1d1b18" />
      <Ball p={[1.38, 2.7, -0.1]} s={0.025} c="#1d1b18" />
      {leg(0.55, 0.2, 0)}{leg(0.55, -0.2, Math.PI)}{leg(-0.6, 0.2, Math.PI)}{leg(-0.6, -0.2, 0)}
      <Beam a={[-0.92, 1.8, 0]} b={[-1.05, 1.2, 0]} t={0.05} c="#8a6a4a" />
      {/* a red saddle blanket */}
      <Box p={[0.35, 2.12, 0]} s={[0.5, 0.06, 0.86]} c="#b8302a" />
    </group>
  );
};

/** Nodding oil pump facing +x; the beam rocks with t. */
const Pumpjack: React.FC<{ t: number; ph?: number }> = ({ t, ph = 0 }) => {
  const a = Math.sin(t * 1.6 + ph) * 0.32;
  return (
    <group>
      <Box p={[0, 0.3, 0]} s={[9, 0.6, 2]} c="#5b5f68" />
      <Beam a={[0, 0.6, -0.8]} b={[0.4, 5, 0]} t={0.35} c="#e8b830" />
      <Beam a={[0, 0.6, 0.8]} b={[0.4, 5, 0]} t={0.35} c="#e8b830" />
      <Beam a={[1.6, 0.6, 0]} b={[0.4, 5, 0]} t={0.35} c="#e8b830" />
      <group position={[0.4, 5.2, 0]} rotation={[0, 0, a]}>
        <Box p={[0, 0, 0]} s={[7, 0.6, 0.6]} c="#e0702b" />
        <Box p={[3.7, -0.4, 0]} s={[0.8, 1.8, 0.7]} c="#e0702b" />
      </group>
      <group position={[-3.2, 2.0, 0]} rotation={[0, 0, t * 3.2 + ph]}>
        <Box p={[0.8, 0, 0]} s={[2.2, 0.9, 0.5]} c="#5b5f68" />
      </group>
      <Cyl p={[4.1, 1.3, 0]} s={[0.12, 2.0, 0.12]} c="#8d939c" />
    </group>
  );
};

const DUNES: Inst[] = [];
{
  const R = rng(99);
  for (let i = 0; i < 70; i++) {
    const x = -420 + R() * 840, z = (R() < 0.5 ? -1 : 1) * (24 + R() * 360);
    if (Math.abs(z) < 30 && Math.abs(x) < 60) continue;
    const s = 14 + R() * 40;
    DUNES.push({ p: [x, -s * 0.12, z], r: [0, R() * 3, 0], s: [s * 1.6, s * 0.38, s], c: ['#e8c48a', '#e2b97a', '#edcf98', '#dcae6c'][i % 4] });
  }
}

/** Bedouin tent opening toward +z: goat-hair roof on poles, a back wall, rugs, cushions, coffee pots, a fire. */
const Tent: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {[-1, 1].map(sd => <Box key={sd} p={[0, 2.3, sd * 1.6]} r={[sd * 0.22, 0, 0]} s={[9, 0.12, 3.4]} c="#2b2622" />)}
    <Box p={[0, 1.2, -3.1]} s={[9, 2.4, 0.08]} c="#3a332c" />
    {[-1, 1].map(sd => <Box key={'w' + sd} p={[sd * 4.5, 1.2, -1.5]} s={[0.08, 2.4, 3.2]} c="#3a332c" />)}
    {[-4.2, -1.4, 1.4, 4.2].map(x => [-2.9, 0, 2.9].map(z => <Cyl key={`${x}${z}`} p={[x, 1.2, z]} s={[0.07, z === 0 ? 2.75 : 2.0, 0.07]} c="#6b4a2e" />))}
    <Box p={[0, 0.02, -0.6]} s={[7.6, 0.04, 4.4]} c="#a8322a" />
    <Box p={[0, 0.045, -0.6]} s={[7.0, 0.01, 3.8]} c="#d9a24a" />
    <Box p={[0, 0.05, -0.6]} s={[6.6, 0.01, 3.4]} c="#7a1f22" />
    {[-3, -1.5, 0, 1.5, 3].map(x => <Box key={'c' + x} p={[x, 0.22, -2.6]} s={[1.3, 0.4, 0.6]} c={x % 3 === 0 ? '#c8a24a' : '#8e2a2a'} />)}
    {[[-0.5, -0.2], [0.4, -0.1]].map(([x, z], i) => (
      <group key={'d' + i} position={[x, 0.06, z]}>
        <Cyl p={[0, 0.14, 0]} s={[0.1, 0.24, 0.1]} c="#c9a24a" />
        <Cone p={[0, 0.32, 0]} s={[0.09, 0.14, 0.09]} c="#c9a24a" />
        <Beam a={[0.08, 0.18, 0]} b={[0.22, 0.3, 0]} t={0.025} c="#c9a24a" />
      </group>
    ))}
    <group position={[0, 0, 2.6]}>
      {[0, 1, 2, 3, 4, 5].map(i => <Ball key={i} p={[Math.cos(i) * 0.35, 0.08, Math.sin(i) * 0.35]} s={[0.12, 0.08, 0.1]} c="#6a6f66" />)}
      <Ball p={[0, 0.28 + Math.sin(t * 9) * 0.03, 0]} s={[0.16, 0.3, 0.16]} c="#ff9a3a" glow />
      <Ball p={[0, 0.2, 0]} s={[0.1, 0.18, 0.1]} c="#fff2c4" glow />
    </group>
  </group>
);

/** 1950s-60s twin-engine propeller airliner, nose toward +x, wheels on the ground (y = 0). */
export const PropPlane: React.FC<{ t?: number; c?: string; stripe?: string }> = ({ t = 0, c = '#d9dde4', stripe = '#1f4f8a' }) => (
  <group>
    {/* fuselage: a cylinder, a rounded nose, a tapered tail cone in line with it */}
    <Cyl p={[0, 2.4, 0]} r={[0, 0, Math.PI / 2]} s={[1.25, 16, 1.25]} c={c} />
    <Ball p={[8.0, 2.4, 0]} s={[1.6, 1.25, 1.25]} c={c} />
    <At p={[-10.0, 2.4, 0]} r={[0, 0, Math.PI / 2]}><Cone s={[1.25, 4.1, 1.25]} c={c} /></At>
    <Box p={[0, 2.25, 0]} s={[16, 0.18, 2.52]} c={stripe} />
    {Array.from({ length: 9 }, (_, i) => [-1, 1].map(sd => <Box key={`w${i}${sd}`} p={[-5 + i * 1.2, 2.75, sd * 1.24]} s={[0.4, 0.32, 0.03]} c="#2a3346" />))}
    <Box p={[8.6, 2.9, 0]} s={[0.7, 0.4, 1.4]} c="#2a3346" />
    {/* low wing through the belly, engines under it well clear of the fuselage */}
    <Box p={[0.8, 1.75, 0]} s={[3.2, 0.3, 29]} c={c} />
    {[-1, 1].map(sd => (
      <group key={sd}>
        <Cyl p={[2.0, 1.45, sd * 6.0]} r={[0, 0, Math.PI / 2]} s={[0.7, 3.2, 0.7]} c="#b9bec8" />
        <group position={[3.7, 1.45, sd * 6.0]} rotation={[t * 40, 0, 0]}>
          <Box s={[0.08, 3.0, 0.25]} c="#2b2d36" />
          <Box r={[Math.PI / 2, 0, 0]} s={[0.08, 3.0, 0.25]} c="#2b2d36" />
        </group>
        <Beam a={[1.8, 0.55, sd * 6.0]} b={[1.8, 1.2, sd * 6.0]} t={0.16} c="#8d939c" />
        <Cyl p={[1.8, 0.55, sd * 6.0]} r={[Math.PI / 2, 0, 0]} s={[0.55, 0.35, 0.55]} c="#1d1b18" />
      </group>
    ))}
    {/* tail: fin and tailplane on the cone, tail wheel on its strut */}
    <Box p={[-10.6, 2.9, 0]} s={[2.4, 0.15, 8]} c={c} />
    <Box p={[-10.9, 4.3, 0]} r={[0, 0, 0.35]} s={[2.4, 2.8, 0.16]} c={stripe} />
    <Beam a={[-10.4, 0.3, 0]} b={[-10.4, 2.2, 0]} t={0.12} c="#8d939c" />
    <Cyl p={[-10.4, 0.3, 0]} r={[Math.PI / 2, 0, 0]} s={[0.28, 0.2, 0.28]} c="#1d1b18" />
  </group>
);

/** The 1979 World Trade Centre: a 149 m white concrete tower with a honeycomb of deep windows. */
const TradeCentre: React.FC<{ lit: boolean }> = ({ lit }) => (
  <group>
    <Box p={[0, 74.5, 0]} s={[30, 149, 30]} c="#ece6da" />
    {[0, 1, 2, 3].map(k => (
      <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
        {Array.from({ length: 36 }, (_, f) => Array.from({ length: 6 }, (_, c) => (
          <Box key={`${f}${c}`} p={[-12.5 + c * 5, 6 + f * 3.9, 15.14]} s={[2.6, 2.6, 0.12]} c={lit && (f + c) % 3 ? '#ffcf7a' : '#5a6a7e'} glow={lit && (f + c) % 3 > 0} />
        )))}
      </group>
    ))}
    <Box p={[0, 150, 0]} s={[31, 2, 31]} c="#d6cdbb" />
    <Cyl p={[0, 160, 0]} s={[0.4, 18, 0.4]} c="#c9ccd2" />
  </group>
);

const DUNES_ROAD = DUNES.filter(d => Math.abs(d.p[2]) - (Array.isArray(d.s) ? d.s[2] : 0) > 24);

export const DesertSet: React.FC<SetProps> = ({ t, time, variant }) => {
  const era = variant === 1 ? 1833 : variant === 2 ? 1960 : variant === 3 ? 1979 : 2026;
  const road = era === 2026 || era === 1979;
  return (
    <group>
      <Box p={[0, -0.5, 0]} s={[1800, 1, 1800]} c="#e9cb92" />
      <Instances geo={G.sphere} mat={white()} items={() => (road ? DUNES_ROAD : DUNES)} k={road ? 'dunesR' : 'dunes'} cast />
      {road && (
        <>
          {/* the highway along x: two carriageways, lines */}
          {/* raised clear of the sand (top 0.25) and the paint 0.06 above it: wide shots see the road from 300+ units */}
          <Box p={[0, 0.1, -3]} s={[1800, 0.3, 9]} c="#5b5f68" />
          <Box p={[0, 0.1, -13]} s={[1800, 0.3, 9]} c="#5b5f68" />
          <Box p={[0, 0.15, -8]} s={[1800, 0.4, 1.0]} c="#d9d4c8" />
          {[1.35, -7.35, -8.65, -17.35].map(z => <Box key={z} p={[0, 0.28, z]} s={[1800, 0.06, 0.15]} c="#f2d64a" />)}
          {Array.from({ length: 80 }, (_, i) => [-3, -13].map(z => <Box key={`${i}${z}`} p={[-400 + i * 10, 0.28, z]} s={[4, 0.06, 0.15]} c="#ffffff" />))}
        </>
      )}
      {era === 2026 && (
        <>
          {/* the big sign to Abu Dhabi, arrow toward +x */}
          <At p={[9, 0, 3.5]}>
            {[-3.6, 3.6].map(x => <Box key={x} p={[x, 3.8, -0.3]} s={[0.3, 7.6, 0.3]} c="#8d939c" />)}
            <Box p={[0, 6.4, -0.05]} s={[8.8, 3.4, 0.12]} c="#f4f1ea" />
            <Sign p={[0, 6.4, 0.03]} w={8.4} h={3.0} text="ABOU DHABI  →" bg="#1f6a3a" fg="#ffffff" />
          </At>
          {/* oil field on the horizon toward Abu Dhabi (+x), tanks, pylons along the road */}
          {Array.from({ length: 12 }, (_, i) => <At key={'pj' + i} p={[150 + (i % 4) * 34, 0, -60 - Math.floor(i / 4) * 40]} r={0.4}><Pumpjack t={t} ph={i} /></At>)}
          {Array.from({ length: 4 }, (_, i) => (
            <group key={'tk' + i} position={[180 + i * 30, 0, -190]}>
              <Cyl p={[0, 8, 0]} s={[10, 16, 10]} c="#e9e4da" />
              <Box p={[0, 16.4, 0]} s={[4, 0.8, 0.5]} c="#c8302a" />
            </group>
          ))}
        </>
      )}
      {/* camels: crossing beyond the road today, walking with the 1833 caravan, grazing near the 1960 strip */}
      {[0, 1, 2, 3].map(i => {
        const x = era === 1833 ? -14 + i * 3.4 + t * 0.9 : 4 + i * 3.6 + t * 0.9;
        const z = era === 1833 ? 2.5 - (i % 2) * 1.6 : era === 1960 ? -40 - i * 3 : -24 - (i % 2) * 1.8;
        return <At key={i} p={[x, 0, z]}><Camel walk={x} c={['#c99a5c', '#b8885a', '#d4a86a', '#c4945a'][i]} /></At>;
      })}
      {/* ghaf trees */}
      {[[-30, 14], [-12, 22], [22, 18], [40, 26], [-50, -40], [30, -46]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Beam a={[0, 0, 0]} b={[0.3, 2.4, 0]} t={0.3} c="#6b4a2e" />
          <Ball p={[0.3, 3.1, 0]} s={[2.4, 1.3, 2.2]} c="#7f8f4a" ico />
          <Ball p={[-0.6, 2.7, 0.5]} s={[1.4, 0.9, 1.3]} c="#8a9a52" ico />
        </group>
      ))}
      {era === 1833 && (
        <>
          {/* the tent (1968 meeting uses this too) and the sea on the horizon (-z) */}
          <At p={[0, 0, -12]}><Tent t={t} /></At>
          <mesh geometry={G.plane} material={envMaterial('#3a9cc0')} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -420]} scale={[2400, 500, 1]} />
        </>
      )}
      {era === 1960 && (
        <>
          {/* the packed-sand runway along x, edge markers, windsock, a little terminal and tower, a parked airliner */}
          <Box p={[0, 0.02, -10]} s={[900, 0.04, 30]} c="#d9bf8a" />
          {Array.from({ length: 60 }, (_, i) => [-25, 5].map(z => <Box key={`m${i}${z}`} p={[-300 + i * 10, 0.15, z]} s={[1.2, 0.3, 0.5]} c="#f4f1ea" />))}
          <Cyl p={[-14, 3, 9]} s={[0.08, 6, 0.08]} c="#d9d4c8" />
          <At p={[-13.2, 5.8, 9]} r={[0, 0, Math.PI / 2 + 0.2]}><Cone s={[0.35, 1.6, 0.35]} c="#e0702b" /></At>
          <At p={[20, 0, 16]}>
            <Box p={[0, 2, 0]} s={[16, 4, 8]} c="#efe6d2" />
            <Box p={[0, 4.2, 0]} s={[16.6, 0.4, 8.6]} c="#d6cdbb" />
            {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[-6 + i * 2.4, 2.2, -4.05]} s={[1.4, 1.4, 0.05]} c="#5a6a7e" />)}
            <Box p={[6, 6.5, -1]} s={[3.2, 5, 3.2]} c="#efe6d2" />
            <Box p={[6, 9.6, -1]} s={[3.8, 1.6, 3.8]} c="#7fb2d0" />
            <Sign p={[-2, 3.4, -4.1]} r={Math.PI} w={7} h={0.9} text="DUBAI AIRPORT" bg="#1d2333" fg="#f4f1ea" />
          </At>
          <At p={[6, 0, -8]} r={-0.35}><PropPlane t={t} /></At>
        </>
      )}
      {era === 1979 && <At p={[30, 0, -70]}><TradeCentre lit={nightness(time) > 0.5} /></At>}
    </group>
  );
};

export const DESERT_MARKS: Record<string, Vec3> = {
  shoulder: [0, 0, 4.5], // the sand shoulder beside the road, the sign at x 9 (rot 0 faces +z)
  tent: [0, 0, -11.2], // inside the 1833 tent (variant 1), on the rug, facing +z out of the tent
  strip: [0, 0, 6], // beside the 1960 runway (variant 2), the parked plane at [6,0,-8]
};

// ================================================================== Dubai today: the Burj lake
/** The Burj Khalifa (scale 1 = 828 m): three stepped wings around a hexagonal core, the spire on top. */
const BurjKhalifa: React.FC<{ s?: number; lit?: boolean }> = ({ s = 1, lit }) => {
  const glass = lit ? '#41568e' : '#b9cde2';
  const steps = [[0.68, 0.0], [0.6, 0.16], [0.52, 0.3], [0.44, 0.42], [0.36, 0.52], [0.28, 0.6], [0.2, 0.66]];
  return (
    <group scale={s}>
      <Cyl p={[0, 300, 0]} s={[13, 600, 13]} c={glass} />
      {[0, 1, 2].map(k => (
        <group key={k} rotation={[0, (k * Math.PI * 2) / 3 + 0.3, 0]}>
          {steps.map(([h, r0], i) => {
            const shift = ((k + i) % 3) * 0.012;
            const H = (h - shift) * 828;
            const r = 14 + (r0 + 0.04) * 75;
            return <Box key={i} p={[r * 0.6, H / 2, 0]} s={[r * 1.2 - i * 4, H, 22 - i * 1.4]} c={glass} />;
          })}
        </group>
      ))}
      <Cyl p={[0, 620, 0]} s={[9, 40, 9]} c={glass} />
      <Cone p={[0, 715, 0]} s={[5, 210, 5]} c="#dfe7ef" />
      {lit && Array.from({ length: 28 }, (_, i) => <Cyl key={i} p={[0, 20 + i * 21, 0]} s={[13.3, 2.4, 13.3]} c="#ffe2a8" glow />)}
      {lit && [0, 1, 2].map(k => <group key={'ls' + k} rotation={[0, (k * Math.PI * 2) / 3 + 0.3, 0]}><Box p={[40, 200, 11.5]} s={[1.5, 400, 0.4]} c="#cfe3ff" glow /></group>)}
      {lit && <Ball p={[0, 822, 0]} s={3} c="#ff5a4a" glow />}
    </group>
  );
};

const TOWERS: { x: number; z: number; h: number; w: number; d: number; c: string; top: number; round: boolean; y2k: boolean }[] = [];
const WIN_DAY: Inst[] = [];
const WIN_NIGHT: Inst[] = [];
const WIN_DAY_2K: Inst[] = []; // the lower, sparser skyline of around 2000
const WIN_NIGHT_2K: Inst[] = [];
{
  const R = rng(17);
  for (let i = 0; i < 60; i++) {
    const x = -560 + R() * 1120, z = -380 - R() * 420;
    if (Math.abs(x) < 75 && z < -500) continue;
    if (Math.hypot(x - 420, z + 560) < 130) continue;
    const D = Math.hypot(x, z);
    const h = Math.min(D * 0.42, 60 + R() * 260);
    const w = 22 + R() * 22, d = 18 + R() * 16;
    const top = R(), round = R() < 0.25;
    const y2k = h < 170 && i % 3 !== 0;
    TOWERS.push({ x, z, h, w, d, c: ['#9fb8d0', '#c9d3dc', '#e3d6c0', '#8aa4bf', '#d8dee6'][i % 5], top, round, y2k });
    for (let f = 0; f < Math.floor(h / 9); f++) {
      const y = 6 + f * 9;
      const wd: Inst = { p: [x, y, z + d / 2 + 0.3], s: [w * 0.9, 2.2, 1], c: (f + i) % 4 ? '#f6cf9c' : '#ffe2b0' };
      WIN_DAY.push(wd);
      if (y2k) WIN_DAY_2K.push(wd);
      if (R() < 0.7) {
        const wn: Inst = { p: [x, y, z + d / 2 + 0.3], s: [w * 0.9, 2.2, 1], c: R() < 0.8 ? '#ffd27e' : '#cfe3ff' };
        WIN_NIGHT.push(wn);
        if (y2k) WIN_NIGHT_2K.push(wn);
      }
    }
  }
}

export const DubaiSet: React.FC<SetProps> = ({ t, time, variant }) => {
  const lit = nightness(time) > 0.6;
  const y2000 = variant === 1; // before the Burj Khalifa and the fountains (1990s-2000s)
  return (
    <group>
      {/* promenade, coping, glass railing */}
      <Box p={[0, -0.5, 60]} s={[700, 1, 120]} c="#eadfca" />
      {Array.from({ length: 60 }, (_, i) => <Box key={'pv' + i} p={[-90 + i * 3, 0.005, 6]} s={[0.08, 0.01, 12]} c="#d9cbb0" />)}
      <Box p={[0, 0.12, 0.35]} s={[700, 0.24, 0.7]} c="#cfc3ad" />
      <Box p={[0, 0.72, 0.3]} s={[700, 0.95, 0.04]} c="#bfe3f0" glow opacity={0.3} />
      <Box p={[0, 1.22, 0.3]} s={[700, 0.06, 0.1]} c="#c9ccd2" />
      {Array.from({ length: 80 }, (_, i) => <Box key={'rp' + i} p={[-80 + i * 2, 0.7, 0.3]} s={[0.06, 1.0, 0.06]} c="#c9ccd2" />)}
      {/* palms in planters, modern lamps, benches */}
      {[-14, -7, 7, 14, 24, -24].map((x, i) => (
        <group key={'pp' + i}>
          <Box p={[x, 0.3, 4.2]} s={[1.6, 0.6, 1.6]} c="#d4c6aa" />
          <Palm p={[x, 0.6, 4.2]} h={7.5 + (i % 3)} seed={70 + i} />
        </group>
      ))}
      {[-10.5, 10.5, -20, 20].map(x => (
        <group key={'lp' + x}>
          <Cyl p={[x, 2.5, 2.2]} s={[0.07, 5, 0.07]} c="#3a3c46" />
          <Box p={[x, 5.05, 2.2]} s={[0.5, 0.12, 0.5]} c="#3a3c46" />
          <Ball p={[x, 4.9, 2.2]} s={[0.2, 0.08, 0.2]} c={lit ? '#fff2c4' : '#f2efe8'} glow={lit} />
        </group>
      ))}
      {[-3.6, 3.6].map(x => <Box key={'bn' + x} p={[x, 0.25, 5.4]} s={[2.2, 0.5, 0.6]} c="#d9cbb0" />)}
      {/* the lake, the sunset path on the water, the dancing fountains */}
      <mesh geometry={G.plane} material={envMaterial(lit ? '#1d2f5a' : '#2f88b8')} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, -300]} scale={[1800, 600, 1]} receiveShadow />
      {!lit && <mesh geometry={G.plane} material={flat('#ffd29a', 0.35)} rotation={[-Math.PI / 2, 0, 0.55]} position={[-160, -0.68, -300]} scale={[40, 520, 1]} />}
      {!y2000 && Array.from({ length: 31 }, (_, i) => {
        const x = -90 + i * 6;
        const wave = Math.max(0, Math.sin(t * 2.4 - i * 0.42));
        const h = 6 + 52 * wave * (0.65 + 0.35 * Math.abs(Math.sin(i * 0.9)));
        const c = lit ? '#e6f4ff' : '#ffffff';
        return (
          <group key={'fo' + i} position={[x, -0.7, -130 - Math.abs(i - 15) * 1.2]}>
            <Cyl p={[0, h / 2, 0]} s={[0.35, h, 0.35]} c={c} glow opacity={0.8} />
            <Ball p={[0, h, 0]} s={[1.6, 3.5, 1.6]} c={c} glow opacity={0.4} />
            <Ball p={[0, h * 0.82, 0]} s={[2.4, 2.6, 2.4]} c={c} glow opacity={0.22} />
            <Ball p={[0, 0.3, 0]} s={[3.2, 1.0, 3.2]} c={c} glow opacity={0.3} />
          </group>
        );
      })}
      {/* Downtown across the water */}
      {!y2000 && <At p={[0, -0.7, -580]}><BurjKhalifa s={0.82} lit={lit} /></At>}
      {TOWERS.map((b, i) => (y2000 && !b.y2k) ? null : (
        <group key={'tw' + i} position={[b.x, -0.7, b.z]}>
          {b.round
            ? <mesh geometry={G.cyl} material={farMat(lit ? '#2a3554' : b.c)} position={[0, b.h / 2, 0]} scale={[b.w / 2, b.h, b.w / 2]} />
            : <mesh geometry={G.box} material={farMat(lit ? '#2a3554' : b.c)} position={[0, b.h / 2, 0]} scale={[b.w, b.h, b.d]} />}
          {b.top > 0.6 && <mesh geometry={G.cone4} material={farMat(lit ? '#3a4a70' : '#c9d3dc')} position={[0, b.h + 10, 0]} rotation={[0, Math.PI / 4, 0]} scale={[b.w * 0.6, 20, b.d * 0.6]} />}
          {b.top < 0.15 && <mesh geometry={G.cyl} material={farMat('#8d939c')} position={[0, b.h + 12, 0]} scale={[0.6, 24, 0.6]} />}
        </group>
      ))}
      <group position={[0, -0.7, 0]}>
        <Instances geo={G.plane} mat={flat('#ffffff')} items={() => (y2000 ? (lit ? WIN_NIGHT_2K : WIN_DAY_2K) : (lit ? WIN_NIGHT : WIN_DAY))} k={(y2000 ? 'k' : '') + (lit ? 'wn' : 'wd')} receive={false} />
      </group>
      {/* the Burj Al Arab sail on its island (right) */}
      <At p={[420, -0.7, -560]} r={-0.6}>
        <Ball p={[0, 0, 0]} s={[60, 6, 40]} c="#e8d9b6" />
        <mesh geometry={SAIL_HOTEL} material={envMaterial(lit ? '#cfe0ff' : '#f6f4ef')} position={[-14, 4, -3]} scale={[90, 300, 50]} />
        <Beam a={[-14, 4, 2.5]} b={[-14, 330, 2.5]} t={4} c="#dfe7ef" />
      </At>
      {lit && <Instances geo={G.plane} mat={flat('#ffffff')} items={() => WIN_NIGHT.slice(0, 40).map(w => ({ ...w, p: [w.p[0], -0.66, w.p[2] + 80] as Vec3, r: [-Math.PI / 2, 0, 0] as Vec3, s: [w.s && Array.isArray(w.s) ? w.s[0] : 10, 30, 1] as Vec3 }))} k="refl" receive={false} />}
    </group>
  );
};

export const DUBAI_MARKS: Record<string, Vec3> = {
  promenade: [0, 0, 7.5], // on the promenade, the lake, the fountains and the Burj Khalifa behind (rot 0 faces +z)
};

/** Airliner flying toward +x (unit = metres, ~40 m long), wings level; generic white livery with a gold tail. */
export const Airliner: React.FC<{ c?: string; tail?: string }> = ({ c = '#f6f4ef', tail = '#c9a24a' }) => (
  <group>
    <Cyl p={[0, 0, 0]} r={[0, 0, Math.PI / 2]} s={[2.1, 34, 2.1]} c={c} />
    <Ball p={[17, -0.1, 0]} s={[3.6, 2.0, 2.1]} c={c} />
    <Box p={[18.2, 0.5, 0]} s={[1.2, 0.5, 2.6]} c="#2a3346" />
    <At p={[-19.5, 0.5, 0]} r={[0, 0, Math.PI / 2 + 0.1]}><Cone s={[2.05, 8, 2.05]} c={c} /></At>
    <Box p={[0, -0.5, 0]} s={[34, 0.35, 0.02]} c={tail} />
    {Array.from({ length: 22 }, (_, i) => [-1, 1].map(sd => <Box key={`w${i}${sd}`} p={[-12 + i * 1.2, 0.6, sd * 2.08]} s={[0.4, 0.35, 0.02]} c="#2a3346" />))}
    {[-1, 1].map(sd => (
      <group key={sd}>
        <Box p={[-1.5, -0.9, sd * 9]} r={[0, sd * 0.45, sd * -0.05]} s={[5.5, 0.4, 16]} c="#e6e8ec" />
        <Cyl p={[1.8, -2.0, sd * 6.5]} r={[0, 0, Math.PI / 2]} s={[1.1, 4.4, 1.1]} c="#d9dde4" />
        <Cyl p={[4.05, -2.0, sd * 6.5]} r={[0, 0, Math.PI / 2]} s={[0.9, 0.1, 0.9]} c="#2b2d36" />
        <Box p={[-18, 1.4, sd * 4]} r={[0, sd * 0.5, 0]} s={[3.2, 0.25, 7]} c="#e6e8ec" />
      </group>
    ))}
    <Box p={[-18.5, 5.2, 0]} r={[0, 0, 0.55]} s={[6, 8.5, 0.35]} c={tail} />
    <Ball p={[-1, -1.6, 0]} s={[5, 0.7, 1.6]} c="#d9dde4" />
  </group>
);


// ================================================================== Palm Jumeirah from the air
const PALM_VILLAS: Inst[] = [];
{
  const R = rng(141);
  for (let f = 0; f < 16; f++) {
    const side = f < 8 ? -1 : 1, k = f % 8;
    const z0 = -150 + k * 40, ry = side * 1.22;
    const ux = Math.sin(ry), uz = Math.cos(ry), px = Math.cos(ry), pz = -Math.sin(ry);
    for (let i = 0; i < 15; i++) for (const o of [-6, 6]) {
      const d = 18 + i * 11.5;
      PALM_VILLAS.push({ p: [side * 24 + ux * d + px * o, 3.2, z0 + uz * d + pz * o], r: ry, s: [5, 4 + R() * 2, 4], c: ['#f4efe6', '#e9dcc4', '#f2e6d0'][(i + f) % 3] });
    }
  }
}

/** Sand jet of a dredger "rainbowing" onto the island: grains flowing along a parabola from a to b. */
const SandJet: React.FC<{ a: Vec3; b: Vec3; t: number; h?: number; n?: number }> = ({ a, b, t, h = 40, n = 20 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const u = (i / n + t * 0.45) % 1;
      const sz = 5 + 3 * Math.sin(Math.PI * u);
      return <Ball key={i} p={[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * h * u * (1 - u), a[2] + (b[2] - a[2]) * u]} s={[sz, sz * 0.8, sz]} c="#e6c88f" ico />;
    })}
  </group>
);

/** Palm Jumeirah. variant 1 = 2001 construction site: bare sand fronds (four still short), half the crescent,
 *  three dredgers rainbowing sand from the sea floor, and a low-rise coast (the big towers come later). */
export const PalmSet: React.FC<SetProps> = ({ t, variant }) => {
  const build = variant === 1;
  const short = (f: number) => build && f % 8 >= 4;
  const fl = (f: number) => (short(f) ? 100 : 190);
  // frond f tip, in the set's local units (the whole set is drawn at half scale)
  const tip = (f: number): Vec3 => {
    const side = f < 8 ? -1 : 1, z0 = -150 + (f % 8) * 40, ry = side * 1.22;
    return [side * 24 + Math.sin(ry) * fl(f), 2, z0 + Math.cos(ry) * fl(f)];
  };
  const jets = [5, 13, 6].map(f => {
    const e = tip(f), side = f < 8 ? -1 : 1;
    const d: Vec3 = [e[0] + side * 55, -0.6, e[2] + 20]; // in the frond's extension, well inside the crescent
    return { f, e, d, side };
  });
  return (
    <group scale={0.5}>
      {/* sea, lagoon halo, sand and roads are kept >= 1 unit apart: the aerials see them from 400+ units away */}
      <mesh geometry={G.plane} material={envMaterial('#2e9fc0')} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} scale={[4000, 4000, 1]} receiveShadow />
      {/* shallow water halo around the island (stops short of the coast at z -290); milky with sand while it is being built */}
      <mesh geometry={G.circle} material={flat(build ? '#8fd0c6' : '#5fc9d6', 0.55)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.9, 10]} scale={[420, 290, 1]} renderOrder={1} />
      {/* the trunk, the 16 fronds (8 per side, sweeping toward the sea) and the crescent breakwater */}
      <Box p={[0, 1, -10]} s={[50, 2, 420]} c="#eadbb4" />
      {!build && <Box p={[0, 3.0, -10]} s={[14, 1.0, 420]} c="#5b5f68" />}
      {Array.from({ length: 16 }, (_, f) => {
        const side = f < 8 ? -1 : 1, k = f % 8;
        const z0 = -150 + k * 40, L = fl(f);
        return (
          <group key={f} position={[side * 24, 1, z0]} rotation={[0, side * 1.22, 0]}>
            <Box p={[0, 0, L / 2]} s={[16, 2, L]} c="#eadbb4" />
            {!build && <Box p={[0, 2.0, 95]} s={[5, 1.0, 190]} c="#8d939c" />}
          </group>
        );
      })}
      <group position={[0, 1, -60]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh geometry={build ? new THREE.TorusGeometry(330, 12, 6, 60, Math.PI * 0.75) : new THREE.TorusGeometry(330, 12, 6, 80, Math.PI * 1.25)} material={envMaterial('#e2d2a8')} rotation={[0, 0, build ? Math.PI * 1.125 : -Math.PI * 0.125 + Math.PI]} />
      </group>
      {!build && (
        <>
          <Instances geo={G.box} mat={white()} items={() => PALM_VILLAS} k="villas" cast />
          {/* palms along the trunk */}
          {Array.from({ length: 30 }, (_, i) => <Ball key={'tr' + i} p={[i % 2 ? 18 : -18, 4, -200 + i * 14]} s={[4, 3, 4]} c="#4f9d45" ico />)}
          {/* the big pink hotel arch on the crescent (+z end, toward the open sea) */}
          <At p={[0, 1, 268]}>
            {[-1, 1].map(sd => <Box key={sd} p={[sd * 22, 30, 0]} s={[20, 60, 16]} c="#e9b9a3" />)}
            <Box p={[0, 54, 0]} s={[24, 14, 14]} c="#e9b9a3" />
            <Box p={[0, 62, 0]} s={[66, 3, 18]} c="#d99a86" />
          </At>
        </>
      )}
      {build && jets.map(j => (
        <group key={'dr' + j.f}>
          <group position={j.d} rotation={[0, j.side > 0 ? Math.PI : 0, 0]} scale={3}><Dredger t={t + j.f} /></group>
          <SandJet a={[j.d[0], 12, j.d[2]]} b={[j.e[0] - j.side * 6, 3, j.e[2] - 4]} t={t + j.f * 0.13} h={34} />
        </group>
      ))}
      {/* the coast and its towers on the land side (-z): low-rise in 2001, the skyline today */}
      <Box p={[0, 1, -420]} s={[4000, 2, 260]} c="#e2cc98" />
      {Array.from({ length: 40 }, (_, i) => {
        const R = rng(500 + i);
        const x = -900 + i * 46 + (R() - 0.5) * 20, h = build ? 8 + R() * 22 : 30 + R() * 160;
        const z = -470 - R() * 60;
        if (build && i % 3 === 1) return null;
        return <Box key={'ct' + i} p={[x, h / 2, z]} s={[26, h, 22]} c={['#c9d3dc', '#e3d6c0', '#9fb8d0'][i % 3]} />;
      })}
      {/* a few boats with wakes */}
      {[0, 1, 2].map(i => {
        const x = -260 + ((t * 9 + i * 160) % 520);
        return (
          <group key={'b' + i} position={[x, -1.0, 120 + i * 60]}>
            <Box s={[8, 1.2, 3]} c="#f6f4ef" />
            <Box p={[-12, 0.1, 0]} s={[18, 0.05, 2.2]} c="#e9f8ff" glow opacity={0.6} />
          </group>
        );
      })}
    </group>
  );
};

export const PALM_MARKS: Record<string, Vec3> = {
  center: [0, 0, 0], // middle of the trunk (the whole set is drawn at half scale: fronds z -75..65, crescent radius 165 around z -30)
};
