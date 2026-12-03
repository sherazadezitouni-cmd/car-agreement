// Paris street: same footprint as the city set so its cameras and marks carry
// over, but Haussmann blocks instead of towers. Cream stone facades, a shop on every ground floor,
// continuous wrought-iron balconies on the 2nd and 5th floors, a zinc mansard roof with dormers and
// chimney stacks, white-only road paint, plane trees, a Morris column and a métro sign — and the
// Eiffel Tower at the far +x end of the street (also exported as the `eiffel` prop).
//
// Layout (metres, y up), as in city.tsx:
//   road (top y = 0) |z| < 6 · sidewalks 6 < |z| < 10.5 (top y = 0.15) · facades at |z| = 10.5
//   zebra crossing x = k·40 + 12 · Eiffel Tower at x = 520, z = -30 (330 m tall)
import React from 'react';
import * as THREE from 'three';
import { envMaterial, flat } from '../engine/materials';
import type { Vec3 } from '../types';
import type { SetProps } from './index';
import { At, Box, Car, Cone, Cyl, Door, G, mix, rng, Sign } from './kit';
import { CityLamp, decalMaterial, facadeWindows, Inst, Instances, lampsOn, mapMaterial, nightness, PlanterTree, TrashCan, WindowSet } from './outdoorKit';

export const PARIS_SEG = 40;
const FRONT = 10.5;
const WALK_Y = 0.15;
const CROSS_X = 12;
const GROUND = 4.6; // shop storey
const STOREY = 3.1;
const CORNICE = GROUND + STOREY * 5; // 20.1 m
const IRON = '#23262c';
const ZINC = '#7f8b98';
const STONES = ['#e9dfc9', '#e3d6bc', '#efe6d3', '#ddd0b5', '#e6dac2', '#d9cbb0'];
const SHOPS = ['BOULANGERIE', 'TABAC', 'BRASSERIE', 'PHARMACIE', 'FROMAGERIE', 'PRIMEUR', 'CAFÉ', 'LIBRAIRIE', 'BOUCHERIE', 'FLEURISTE', 'PRESSING', 'CRÊPERIE', 'KEBAB', 'OPTICIEN', 'PÂTISSERIE', 'BISTROT'];
const SIGN_BG = ['#1f3d2e', '#6e1f2a', '#1f2a44', '#2b2b30', '#f4ead6', '#3a5a40'];
const AWNINGS: [string, string][] = [['#a3262c', '#a3262c'], ['#1f4d36', '#1f4d36'], ['#1f2a44', '#1f2a44'], ['#a3262c', '#f6f1e6'], ['#1f4d36', '#f6f1e6'], ['#6e1f2a', '#6e1f2a']];
const CARS = ['#e9e4da', '#3d6fb6', '#2b2f3a', '#c8402f', '#8a8f99', '#e9e4da', '#4e6b5a'];

const stripeCache = new Map<string, THREE.CanvasTexture>();
function stripes(a: string, b: string, n: number) {
  const key = `${a}${b}${n}`;
  let t = stripeCache.get(key);
  if (!t) {
    const c = document.createElement('canvas');
    c.width = 64 * n;
    c.height = 8;
    const g = c.getContext('2d')!;
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? b : a;
      g.fillRect(i * 64, 0, 64, 8);
    }
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    stripeCache.set(key, t);
  }
  return t;
}

/** Shop awning (local: wall at z = 0, top edge at y = 0, projects to +z). */
const Awning: React.FC<{ w: number; cols: [string, string] }> = ({ w, cols }) => {
  const n = Math.max(4, Math.round(w / 0.55) | 1);
  const m = mapMaterial(stripes(cols[0], cols[1], n));
  const d = 1.3, tilt = 0.38;
  const yF = -Math.sin(tilt) * d, zF = Math.cos(tilt) * d;
  return (
    <group>
      <mesh geometry={G.box} material={m} position={[0, yF / 2, zF / 2]} rotation={[tilt, 0, 0]} scale={[w, 0.05, d]} castShadow receiveShadow />
      <mesh geometry={G.box} material={m} position={[0, yF - 0.14, zF]} scale={[w, 0.28, 0.04]} castShadow receiveShadow />
    </group>
  );
};

/** Ground-floor shop in a dark painted wooden frame (local: facade plane z = 0, facing +z). */
const ShopFront: React.FC<{ w: number; seed: number; night: boolean; name?: string }> = ({ w, seed, night, name: forced }) => {
  const rand = rng(seed * 17 + 5);
  const name = forced || SHOPS[Math.floor(rand() * SHOPS.length)];
  const bg = SIGN_BG[Math.floor(rand() * SIGN_BG.length)];
  const fg = bg === '#f4ead6' ? '#2a2f45' : '#f3e2b0';
  const aw = AWNINGS[Math.floor(rand() * AWNINGS.length)];
  const hasAwning = rand() < 0.7;
  const doorLeft = rand() < 0.5;
  const sw = w - 1.2;
  const dx = (doorLeft ? -1 : 1) * (sw / 2 - 0.75);
  const gw = sw - 1.9, gx = doorLeft ? 0.95 : -0.95;
  const frame = bg === '#f4ead6' ? '#1f3d2e' : bg;
  const glass = night ? '#ffd890' : '#a9cbe0';
  const signW = Math.min(sw * 0.8, 1.0 + name.length * 0.36);
  return (
    <group>
      <Box p={[0, 1.95, 0.08]} s={[sw + 0.3, 3.9, 0.12]} c={frame} />
      <mesh geometry={G.plane} material={night ? flat(glass) : envMaterial(glass)} position={[gx, 1.75, 0.15]} scale={[gw, 2.3, 1]} receiveShadow={!night} />
      {!night && <mesh geometry={G.plane} material={flat('#ffffff', 0.3)} position={[gx - gw * 0.22, 1.85, 0.16]} rotation={[0, 0, 0.7]} scale={[0.14, 1.4, 1]} />}
      <Box p={[gx, 0.3, 0.16]} s={[gw + 0.1, 0.6, 0.06]} c={mix(frame, '#000', 0.25)} />
      <Door p={[dx, 0.0, 0.14]} c={night ? '#e9b65a' : mix(frame, '#8fb3cc', 0.35)} frame={mix(frame, '#000', 0.3)} />
      <Sign p={[0, 3.45, 0.2]} w={signW} h={0.62} text={name} bg={bg} fg={fg} />
      {name === 'PHARMACIE' && <Box p={[sw / 2 + 0.05, 3.3, 0.55]} s={[0.12, 0.7, 0.7]} c="#2fbf5a" glow />}
      {name === 'TABAC' && <Box p={[sw / 2 + 0.05, 3.3, 0.5]} s={[0.12, 0.9, 0.38]} c="#c8402f" />}
      {hasAwning && name !== 'PHARMACIE' && (
        <group position={[gx, 3.08, 0.12]}>
          <Awning w={gw + 0.4} cols={aw} />
        </group>
      )}
    </group>
  );
};

type Bld = { x: number; w: number; c: string; seed: number; extra: number; name?: string };

function packBlock(x0: number, seed: number): Bld[] {
  const rand = rng(seed);
  const out: Bld[] = [];
  let x = x0 - PARIS_SEG / 2;
  const end = x0 + PARIS_SEG / 2;
  let i = 0;
  while (x < end - 0.5) {
    let w = 9 + Math.floor(rand() * 3) * 2;
    if (end - (x + w) < 7) w = end - x;
    out.push({ x: x + w / 2, w, c: STONES[Math.floor(rand() * STONES.length)], seed: seed * 10 + i, extra: rand() < 0.3 ? STOREY : 0 });
    x += w;
    i++;
  }
  return out;
}

/** One Haussmann building (local: facade at z = 0 facing +z). Windows are emitted separately. */
const Haussmann: React.FC<{ b: Bld; night: boolean }> = ({ b, night }) => {
  const top = CORNICE + b.extra;
  const trim = mix(b.c, '#ffffff', 0.3);
  const shade = mix(b.c, '#000000', 0.1);
  const dormers = Math.max(1, Math.floor((b.w - 1) / 2.6));
  return (
    <group>
      <Box p={[0, top / 2, -7]} s={[b.w, top, 14]} c={b.c} />
      {/* rusticated ground floor + cornices */}
      <Box p={[0, GROUND / 2, 0.04]} s={[b.w, GROUND, 0.08]} c={shade} />
      <Box p={[0, GROUND + 0.12, 0.18]} s={[b.w, 0.24, 0.36]} c={trim} />
      <Box p={[0, top - 0.15, 0.3]} s={[b.w + 0.1, 0.32, 0.6]} c={trim} />
      {/* party-wall pilasters */}
      {[-1, 1].map(s => <Box key={s} p={[s * (b.w / 2 - 0.15), top / 2, 0.08]} s={[0.3, top, 0.16]} c={trim} />)}
      {/* continuous balconies: 2nd floor (y ≈ 7.7) and 5th floor */}
      {[GROUND + STOREY, GROUND + STOREY * 4].map(y => (
        <group key={y} position={[0, y, 0]}>
          <Box p={[0, 0, 0.4]} s={[b.w - 0.5, 0.16, 0.8]} c={trim} />
          <Box p={[0, 0.95, 0.78]} s={[b.w - 0.5, 0.06, 0.06]} c={IRON} />
          <Box p={[0, 0.45, 0.79]} s={[b.w - 0.5, 0.7, 0.02]} c={IRON} opacity={1} />
        </group>
      ))}
      {/* zinc mansard: steep front face + flat top, dormers, chimney stacks */}
      <mesh geometry={G.box} material={envMaterial(ZINC)} position={[0, top + 1.5, -1.0]} rotation={[-0.42, 0, 0]} scale={[b.w, 3.4, 0.25]} castShadow receiveShadow />
      <Box p={[0, top + 1.6, -7.5]} s={[b.w, 3.2, 12.4]} c={mix(ZINC, '#000', 0.08)} />
      {Array.from({ length: dormers }, (_, i) => {
        const x = -((dormers - 1) * 2.6) / 2 + i * 2.6;
        return (
          <group key={i} position={[x, top + 1.3, -0.55]}>
            <Box p={[0, 0, 0]} s={[1.1, 1.5, 0.9]} c={trim} />
            <Cone p={[0, 0.95, 0]} s={[0.85, 0.45, 0.6]} c={ZINC} four r={[0, Math.PI / 4, 0]} />
            <mesh geometry={G.plane} material={night && (b.seed + i) % 3 === 0 ? flat('#ffd27e') : envMaterial('#6e8299')} position={[0, -0.05, 0.46]} scale={[0.7, 1.0, 1]} />
          </group>
        );
      })}
      {[-1, 1].map(s => (
        <group key={'ch' + s} position={[s * (b.w / 2 - 0.9), top + 3.6, -4]}>
          <Box s={[1.2, 1.6, 0.8]} c="#b7745a" />
          {[-0.35, 0, 0.35].map(x => <Cyl key={x} p={[x, 0.95, 0]} s={[0.1, 0.35, 0.1]} c="#c9845e" seg8 />)}
        </group>
      ))}
      <group position={[0, WALK_Y, 0]}><ShopFront w={b.w} seed={b.seed} night={night} name={b.name} /></group>
    </group>
  );
};

/** A block side: Haussmann buildings with their windows instanced, plus a row of roofs behind. */
const BlockSide: React.FC<{ k: number; side: 1 | -1; time: string }> = React.memo(({ k, side, time }) => {
  const x0 = k * PARIS_SEG;
  const n = nightness(time);
  const night = n > 0.3;
  const litFrac = n >= 1 ? 0.55 : n >= 0.75 ? 0.4 : n > 0.3 ? 0.15 : 0;
  const seed = Math.abs(k * 7919 + (side > 0 ? 3 : 11));
  const blds = packBlock(x0, seed);
  if (k === 0 && side < 0) blds[0].name = 'BOULANGERIE';
  const ry = side < 0 ? 0 : Math.PI;
  const zw = (d: number) => (side < 0 ? -d : d);
  const lit: Inst[] = [], dark: Inst[] = [];
  blds.forEach(b => facadeWindows({ x: b.x, z: zw(FRONT), ry, w: b.w - 0.9, h: CORNICE + b.extra, y0: GROUND + 0.65, col: 2.3, floor: STOREY, ww: 1.05, wh: 2.1, off: 0.05, wall: b.c, seed: b.seed }, litFrac, lit, dark, '#7f97b3'));
  // second row of roofs over the courtyards
  const rand = rng(seed + 9);
  const back = Array.from({ length: 4 }, (_, i) => ({ x: x0 - 15 + i * 10 + (rand() - 0.5) * 3, h: CORNICE + 2 + rand() * 6, c: STONES[Math.floor(rand() * STONES.length)] }));
  return (
    <group>
      {blds.map((b, i) => (
        <At key={i} p={[b.x, 0, zw(FRONT)]} r={ry}>
          <Haussmann b={b} night={night} />
        </At>
      ))}
      {back.map((b, i) => (
        <At key={'b' + i} p={[b.x, 0, zw(FRONT + 26)]} r={ry}>
          <Box p={[0, b.h / 2, -5]} s={[10, b.h, 10]} c={b.c} shadow={false} />
          <Box p={[0, b.h + 1.4, -5]} s={[10, 2.8, 9]} c={ZINC} shadow={false} />
        </At>
      ))}
      <WindowSet lit={lit} dark={dark} k={`p${k}|${side}|${time}`} />
    </group>
  );
});

/** Green Morris advertising column. */
const Morris: React.FC<{ p: Vec3 }> = ({ p }) => (
  <At p={p}>
    <Cyl p={[0, 0.15, 0]} s={[0.75, 0.3, 0.75]} c="#1f4d36" />
    <Cyl p={[0, 1.7, 0]} s={[0.62, 2.8, 0.62]} c="#efe2c4" />
    <Cyl p={[0, 3.2, 0]} s={[0.7, 0.2, 0.7]} c="#1f4d36" />
    <mesh geometry={G.sphere} material={envMaterial('#1f4d36')} position={[0, 3.3, 0]} scale={[0.66, 0.5, 0.66]} castShadow />
    <Cyl p={[0, 3.9, 0]} s={[0.06, 0.4, 0.06]} c="#1f4d36" />
  </At>
);

/** Métro sign: yellow "M" disc on a dark post. */
const MetroSign: React.FC<{ p: Vec3; r?: number }> = ({ p, r = 0 }) => (
  <At p={p} r={r}>
    <Cyl p={[0, 1.4, 0]} s={[0.06, 2.8, 0.06]} c="#2b2d33" seg8 />
    <mesh geometry={G.circle} material={envMaterial('#f2c230')} position={[0, 3.05, 0.04]} scale={0.38} />
    <mesh geometry={G.circle} material={envMaterial('#f2c230')} position={[0, 3.05, -0.04]} rotation={[0, Math.PI, 0]} scale={0.38} />
    <Sign p={[0, 3.05, 0.05]} w={0.5} h={0.42} text="M" bg="#f2c230" fg="#1d1d22" />
  </At>
);

/** Low-poly Eiffel Tower, 1 unit tall at s = 1 (use s ≈ 330 in the distance). */
const Strut: React.FC<{ a: Vec3; b: Vec3; t: number; c: string }> = ({ a, b, t, c }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={G.box} material={envMaterial(c)} position={A.clone().add(d.multiplyScalar(0.5))} quaternion={q} scale={[t, A.distanceTo(B), t]} />;
};
export const EiffelTower: React.FC<{ p?: Vec3; s?: number; lit?: boolean; upperOnly?: boolean }> = React.memo(({ p, s = 330, lit, upperOnly }) => {
  const c = lit ? '#e0a64a' : '#6d5442';
  const corners: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  return (
    <At p={p} s={s}>
      {!upperOnly && corners.map(([x, z], i) => <Strut key={'l' + i} a={[x * 0.2, 0, z * 0.2]} b={[x * 0.085, 0.19, z * 0.085]} t={0.045} c={c} />)}
      {corners.map(([x, z], i) => <Strut key={'m' + i} a={[x * 0.08, 0.2, z * 0.08]} b={[x * 0.038, 0.38, z * 0.038]} t={0.026} c={c} />)}
      {!upperOnly && [[0, 0.075], [Math.PI / 2, 0.075]].map(([r], i) => (
        <mesh key={'arch' + i} geometry={G.torus} material={envMaterial(c)} position={[0, 0.06, 0]} rotation={[0, r, 0]} scale={[0.15, 0.1, 0.6]} />
      ))}
      {!upperOnly && <Box p={[0, 0.195, 0]} s={[0.22, 0.022, 0.22]} c={c} />}
      <Box p={[0, 0.385, 0]} s={[0.1, 0.016, 0.1]} c={c} />
      <Cone p={[0, 0.66, 0]} s={[0.05, 0.56, 0.05]} c={c} four r={[0, Math.PI / 4, 0]} />
      <Box p={[0, 0.9, 0]} s={[0.022, 0.03, 0.022]} c={c} />
      <Cyl p={[0, 0.96, 0]} s={[0.004, 0.09, 0.004]} c={c} />
      {lit && <mesh geometry={G.sphere} material={flat('#fff3c8')} position={[0, 1.0, 0]} scale={0.008} />}
    </At>
  );
});

/** One 40 m block: road, sidewalks, furniture, both rows. */
const Block: React.FC<{ k: number; time: string }> = React.memo(({ k, time }) => {
  const x0 = k * PARIS_SEG;
  const xs = x0 - PARIS_SEG / 2;
  const rand = rng(Math.abs(k * 131 + 17));
  const night = lampsOn(time);
  const marks: Inst[] = [];
  const cx = x0 + CROSS_X;
  [[xs, cx - 2.6], [cx + 2.6, xs + PARIS_SEG]].forEach(([a, b]) => {
    for (let x = Math.ceil(a / 5) * 5; x + 3 <= b; x += 5) marks.push({ p: [x + 1.5, 0.006, 0], s: [3, 0.012, 0.14] });
    [-5.6, 5.6].forEach(z => marks.push({ p: [(a + b) / 2, 0.006, z], s: [b - a, 0.012, 0.13] }));
  });
  for (let i = 0; i < 10; i++) marks.push({ p: [cx, 0.007, -5.1 + i * 1.133], s: [4, 0.014, 0.55] });
  const joints: Inst[] = [];
  [-1, 1].forEach(sd => {
    for (let i = 0; i < PARIS_SEG / 1.25; i++) joints.push({ p: [xs + i * 1.25, WALK_Y + 0.002, sd * 8.3], s: [0.03, 0.004, 4.3] });
  });
  const parked: React.ReactNode[] = [];
  [-1, 1].forEach(sd => {
    for (let i = 0; i < 4; i++) {
      const x = xs + 3 + i * 9 + rand() * 3;
      if (Math.abs(x - cx) < 5) continue;
      if (k === 0 && sd < 0 && x < 9) continue;
      if (rand() < 0.6) parked.push(<Car key={`${sd}${i}`} p={[x, 0, sd * 4.35]} r={sd < 0 ? Math.PI / 2 : -Math.PI / 2} c={CARS[Math.floor(rand() * CARS.length)]} />);
    }
  });
  return (
    <group>
      <Instances geo={G.box} mat={decalMaterial('#f1eee6')} items={() => marks} k={`pm${k}`} />
      {[-1, 1].map(sd => (
        <group key={sd}>
          <Box p={[x0, WALK_Y / 2, sd * 8.25]} s={[PARIS_SEG, WALK_Y, 4.5]} c="#c7c1b6" shadow={false} />
          <Box p={[x0, WALK_Y / 2 + 0.006, sd * 6.075]} s={[PARIS_SEG, WALK_Y, 0.25]} c="#b8b2a6" shadow={false} />
        </group>
      ))}
      <Instances geo={G.box} mat={decalMaterial('#aca596')} items={() => joints} k={`pj${k}`} receive />
      {[-14, 6].map(x => <CityLamp key={'a' + x} p={[x0 + x, WALK_Y, -6.7]} on={night} />)}
      {[-4, 16].map(x => <CityLamp key={'b' + x} p={[x0 + x, WALK_Y, 6.7]} r={Math.PI} on={night} />)}
      {[-18, -9, 9].map(x => <PlanterTree key={'t' + x} p={[x0 + x, WALK_Y, -7.1]} s={1.05} leaf="#5f9e4a" />)}
      {[-12, 3, 20].map(x => (k !== 0 || x !== 3) && <PlanterTree key={'u' + x} p={[x0 + x, WALK_Y, 7.1]} s={1.05} leaf="#5f9e4a" />)}
      <TrashCan p={[x0 + 5.2, WALK_Y, -6.9]} c="#3a6b4c" />
      {k % 2 === 0 && <Morris p={[x0 - 3.2, WALK_Y, 7.4]} />}
      {k % 2 !== 0 && <MetroSign p={[cx - 3.4, WALK_Y, -6.9]} />}
      {parked}
      <BlockSide k={k} side={-1} time={time} />
      <BlockSide k={k} side={1} time={time} />
    </group>
  );
});

export const Paris: React.FC<{ centerX?: number; behind?: number; ahead?: number; time: string }> = ({ centerX = 0, behind = 90, ahead = 130, time }) => {
  const k0 = Math.round((centerX - behind) / PARIS_SEG), k1 = Math.round((centerX + ahead) / PARIS_SEG);
  const blocks: React.ReactNode[] = [];
  for (let k = k0; k <= k1; k++) blocks.push(<Block key={k} k={k} time={time} />);
  return (
    <group>
      {blocks}
      <EiffelTower p={[centerX + 420, 0, -24]} lit={lampsOn(time)} />
      <mesh geometry={G.plane} material={envMaterial('#45474f')} rotation={[-Math.PI / 2, 0, 0]} position={[centerX, 0, 0]} scale={[1600, 600, 1]} receiveShadow />
    </group>
  );
};

export const ParisSet: React.FC<SetProps> = ({ center, time }) => <Paris centerX={center[0]} time={time} />;

const BAKERY = packBlock(0, 11)[0]; // block 0, back side: the first building is the boulangerie

export const PARIS_MARKS: Record<string, Vec3> = {
  center: [0, WALK_Y, -8],
  bakery: [BAKERY.x + 1, WALK_Y, -9.2], // in front of the boulangerie window
  corner: [8.6, WALK_Y, -7.2],
  crosswalk: [12, 0, 0],
  road: [0, 0, -1.6],
  farSidewalk: [0, WALK_Y, 8.2],
};
