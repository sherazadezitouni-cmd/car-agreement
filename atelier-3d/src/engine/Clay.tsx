// "Pâte à modeler" characters : chunky plasticine bodies sculpted on the same
// skeleton as the stickman, so every pose, gait and keyframe works unchanged. Coloured clay skin with a
// fingerprint texture, big white eyes with round pupils, clay-worm brows, a blob nose, a sculpted mouth,
// lumpy hair, thick sleeves and chunky shoes. No ink outlines (clay has none). Picked by `style: "clay"`.
import React from 'react';
import * as THREE from 'three';
import type { ActorState } from './actor';
import { DIM } from './actor';
import { flat } from './materials';
import { HandProp } from '../sets/props';

const geoCache = new Map<string, THREE.BufferGeometry>();
const memo = (key: string, make: () => THREE.BufferGeometry) => {
  if (!geoCache.has(key)) geoCache.set(key, make());
  return geoCache.get(key)!;
};
const cap = (len: number, r: number) => memo(`ccap|${len.toFixed(3)}|${r.toFixed(3)}`, () => new THREE.CapsuleGeometry(r, Math.max(0.001, len), 10, 20));
const SPH = memo('csph', () => new THREE.SphereGeometry(1, 36, 24));
const CONE = memo('ccone', () => new THREE.ConeGeometry(1, 1, 14));
const tor = (r: number, tube: number, arc: number) => memo(`ctor|${r}|${tube}|${arc.toFixed(3)}`, () => new THREE.TorusGeometry(r, tube, 10, 28, arc));

// ---- clay material: matte, slightly waxy, with a fingerprint / thumb-smudge normal map ----
let printTex: THREE.Texture | null = null;
export function fingerprints(): THREE.Texture {
  if (printTex) return printTex;
  const N = 256;
  const h = new Float32Array(N * N);
  let seed = 17;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // thumb smudges: concentric ridges around a few centres, plus soft dents
  for (let k = 0; k < 14; k++) {
    const cx = rnd() * N, cy = rnd() * N, R = 30 + rnd() * 50, f = 0.55 + rnd() * 0.3;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let dx = Math.abs(x - cx), dy = Math.abs(y - cy);
        dx = Math.min(dx, N - dx);
        dy = Math.min(dy, N - dy);
        const d = Math.hypot(dx, dy * 1.3);
        if (d < R) h[y * N + x] += Math.sin(d * f) * (1 - d / R) * 0.5;
      }
  }
  for (let k = 0; k < 60; k++) {
    const cx = rnd() * N, cy = rnd() * N, R = 3 + rnd() * 9;
    for (let y = -12; y <= 12; y++)
      for (let x = -12; x <= 12; x++) {
        const d = Math.hypot(x, y);
        if (d < R) h[(((Math.floor(cy) + y) % N + N) % N) * N + (((Math.floor(cx) + x) % N + N) % N)] -= (1 - d / R) * 0.8;
      }
  }
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const g = cv.getContext('2d')!;
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const hx = h[y * N + ((x + 1) % N)] - h[y * N + ((x - 1 + N) % N)];
      const hy = h[((y + 1) % N) * N + x] - h[((y - 1 + N) % N) * N + x];
      const n = new THREE.Vector3(-hx, -hy, 2).normalize();
      const i = (y * N + x) * 4;
      img.data[i] = (n.x * 0.5 + 0.5) * 255;
      img.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      img.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  printTex = t;
  return t;
}

const mats = new Map<string, THREE.Material>();
export function clayMaterial(color: string, sheen = 0.5): THREE.MeshStandardMaterial {
  const key = `${color}|${sheen}`;
  let m = mats.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.62 - sheen * 0.12, metalness: 0, normalMap: fingerprints(), normalScale: new THREE.Vector2(0.45, 0.45) });
    mats.set(key, m);
  }
  return m;
}
const shade = (c: string, k: number) => {
  const col = new THREE.Color(c);
  col.multiplyScalar(k);
  return '#' + col.getHexString();
};

type Mat = THREE.Material;
const M: React.FC<{ g: THREE.BufferGeometry; m: Mat; p?: [number, number, number]; r?: [number, number, number]; s?: number | [number, number, number]; shadow?: boolean }> = ({ g, m, p, r, s, shadow = true }) => (
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s as never} castShadow={shadow} />
);
const Bone: React.FC<{ m: THREE.Matrix4; children?: React.ReactNode }> = ({ m, children }) => {
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  m.decompose(p, q, s);
  return <group position={p} quaternion={q} scale={s}>{children}</group>;
};
/** A limb segment hanging down from its joint (bone-local -Y). */
const Seg: React.FC<{ len: number; r: number; m: Mat; from?: number; to?: number }> = ({ len, r, m, from = 0, to = 1 }) => {
  const l = len * (to - from);
  return <M g={cap(l, r)} m={m} p={[0, -len * from - l / 2, 0]} />;
};

/** The face: big googly eyes (blinks squash them), clay-worm brows, blob nose, sculpted mouth. */
const ClayFace: React.FC<{ s: ActorState; skin: string; hairCol: string }> = ({ s, skin, hairCol }) => {
  const r = DIM.headR, f = s.face;
  const open = Math.max(0.06, Math.min(1.3, f.eyes));
  const lx = (f.look?.[0] ?? 0) * 0.014, ly = (f.look?.[1] ?? 0) * 0.012;
  const brow = f.brow ?? 0, by = (f.browY ?? 0) * 0.02 + (open > 1.12 ? 0.02 : 0);
  const mo = Math.max(f.open ?? 0, s.mouthOpen);
  const smile = f.mouth ?? 0, w = f.width ?? 1;
  const lid = f.lid ?? 0;
  const ink = flat('#16131a');
  return (
    <group>
      {[-1, 1].map(side => (
        <group key={side} position={[side * 0.074, 0.035, r * 0.84]}>
          <group scale={[1, open, 1]}>
            <M g={SPH} m={flat('#fbf8f1')} s={[0.056, 0.064, 0.05]} shadow={false} />
            <M g={SPH} m={ink} p={[lx, ly - 0.004, 0.036]} s={[0.026, 0.03, 0.02]} shadow={false} />
            <M g={SPH} m={flat('#ffffff')} p={[lx - 0.009, ly + 0.01, 0.052]} s={0.008} shadow={false} />
          </group>
          {/* heavy lid (smug / sly): a skin cap over the top of the eye */}
          {lid > 0.05 && <M g={memo('lidCap', () => new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5))} m={clayMaterial(skin)} p={[0, 0.064 * open * (1 - lid * 1.4), 0.004]} r={[0.25, 0, 0]} s={[0.06, 0.04, 0.056]} shadow={false} />}
          {/* brow */}
          <M g={cap(0.05, 0.011)} m={clayMaterial(hairCol)} p={[0, 0.082 + by - side * 0, 0.03]} r={[0, 0, Math.PI / 2 + side * brow * 0.45]} shadow={false} />
        </group>
      ))}
      {/* nose */}
      <M g={SPH} m={clayMaterial(shade(skin, 0.92))} p={[0, -0.03, r * 0.98]} s={[0.034, 0.03, 0.03]} shadow={false} />
      {/* mouth */}
      {mo > 0.08 ? (
        <group position={[0, -0.095, r * 0.9]}>
          <M g={SPH} m={flat('#5b1d22')} s={[0.045 * w, 0.012 + 0.04 * mo, 0.02]} shadow={false} />
          <M g={SPH} m={flat('#e2797c')} p={[0, -0.006 - 0.02 * mo, 0.004]} s={[0.026 * w, 0.01 + 0.012 * mo, 0.016]} shadow={false} />
        </group>
      ) : (
        <M g={tor(0.042 * w, 0.009, Math.PI * 0.75)} m={clayMaterial('#7a2a2e')} p={[0, -0.085 + (smile > 0 ? 0.02 : -0.005), r * 0.92]}
          r={[0.15, 0, smile >= 0 ? Math.PI * 1.125 : Math.PI * 0.125]} s={[1, Math.max(0.25, Math.abs(smile)), 1]} shadow={false} />
      )}
      {f.blush && [-1, 1].map(k => <M key={k} g={SPH} m={flat('#f08f8f', 0.6)} p={[k * 0.12, -0.04, r * 0.82]} s={[0.03, 0.018, 0.01]} shadow={false} />)}
    </group>
  );
};

const ClayHair: React.FC<{ s: ActorState; m: Mat; hatM?: Mat }> = ({ s, m, hatM }) => {
  const c = s.cast, r = DIM.headR;
  const hair = c.hair && c.hair !== 'none' ? c.hair : c.hat && c.hat !== 'none' ? 'none' : 'short';
  const out: React.ReactNode[] = [];
  if (hair === 'bald') [-1, 1].forEach(k => out.push(<M key={'t' + k} g={SPH} m={m} p={[k * r * 0.92, r * 0.15, -r * 0.2]} s={[0.04, 0.07, 0.08]} />));
  const capGeo = (k: number) => memo(`hcap|${k}`, () => new THREE.SphereGeometry(r * 1.04, 36, 18, 0, Math.PI * 2, 0, Math.PI * k));
  if (hair === 'short' || hair === 'spiky' || hair === 'long' || hair === 'bob' || hair === 'ponytail' || hair === 'bun' || hair === 'curly')
    out.push(<M key="cap" g={capGeo(hair === 'short' ? 0.44 : 0.36)} m={m} r={[hair === 'short' ? -0.2 : -0.42, 0, 0]} />);
  if (hair === 'short')
    for (let i = 0; i < 6; i++) out.push(<M key={'f' + i} g={SPH} m={m} p={[(i - 2.5) * 0.05, r * 0.74 - Math.abs(i - 2.5) * 0.012, r * 0.62]} r={[0.5, 0, (i - 2.5) * 0.2]} s={[0.04, 0.05, 0.035]} />);
  if (hair === 'spiky')
    for (let i = 0; i < 7; i++) {
      const a = -0.9 + (i / 6) * 1.8;
      out.push(<M key={'s' + i} g={CONE} m={m} p={[Math.sin(a) * r * 0.6, r * 0.9, -0.02 + Math.cos(a) * 0.04]} r={[-0.35, 0, -a * 0.7]} s={[0.06, 0.16, 0.06]} />);
    }
  if (hair === 'curly' || hair === 'afro')
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      out.push(<M key={'c' + i} g={SPH} m={m} p={[Math.cos(a) * r * 0.8, r * 0.55 + Math.sin(a * 2) * 0.03, Math.sin(a) * r * 0.75 - 0.02]} s={hair === 'afro' ? 0.11 : 0.07} />);
    }
  if (hair === 'bun') out.push(<M key="bun" g={SPH} m={m} p={[0, r * 0.75, -r * 0.7]} s={0.1} />);
  if (hair === 'long' || hair === 'bob') {
    const len = hair === 'long' ? 0.36 : 0.16;
    out.push(<M key="hb" g={cap(len, r * 0.85)} m={m} p={[0, -len * 0.45, -r * 0.42]} s={[1.05, 1, 0.55]} />);
  }
  if (hair === 'ponytail') out.push(<M key="pt" g={cap(0.2, 0.05)} m={m} p={[0, r * 0.15, -r * 1.1]} r={[0.45, 0, 0]} />);
  if (c.hat === 'cap' && hatM) {
    out.push(<M key="hat" g={capGeo(0.44)} m={hatM} r={[-0.12, 0, 0]} s={1.03} />);
    out.push(<M key="brim" g={memo('ccyl', () => new THREE.CylinderGeometry(1, 1, 1, 24))} m={hatM} p={[0, r * 0.42, r * 0.86]} r={[0.25, 0, 0]} s={[r * 0.74, 0.02, r * 0.62]} />);
  }
  if ((c.hat === 'beanie' || c.hat === 'helmet') && hatM) out.push(<M key="bea" g={capGeo(0.48)} m={hatM} s={1.06} />);
  if (c.glasses) {
    const gm = clayMaterial(c.glassesColor || '#2b2d36');
    [-1, 1].forEach(k => out.push(<M key={'g' + k} g={tor(0.058, 0.009, Math.PI * 2)} m={gm} p={[k * 0.074, 0.035, r * 0.99]} shadow={false} />));
    out.push(<M key="gb" g={cap(0.02, 0.007)} m={gm} p={[0, 0.04, r * 1.0]} r={[0, 0, Math.PI / 2]} shadow={false} />);
  }
  if (c.mustache) out.push(<M key="mu" g={tor(0.05, 0.022, Math.PI * 0.9)} m={clayMaterial(c.mustache)} p={[0, -0.06, r * 0.95]} r={[0.1, 0, Math.PI * 1.05]} s={[1.1, 0.7, 1]} />);
  return <>{out}</>;
};

/** The whole clay character on the shared skeleton. `ghostMat` replaces every material (afterimages, the invisible you). */
export const ClayBody: React.FC<{ s: ActorState; ghostMat?: Mat; shadowBlob?: boolean }> = ({ s, ghostMat, shadowBlob = true }) => {
  const c = s.cast, b = s.bones, build = c.build ?? 1;
  const skinC = c.skin || '#e8b48c';
  const hairC = c.hairColor || '#3a2a22';
  const g = ghostMat;
  const skin = g || clayMaterial(skinC);
  const top = g || clayMaterial(c.topColor || '#6f8fb8');
  const trim = g || clayMaterial(c.accent || shade(c.topColor || '#6f8fb8', 1.3));
  const pants = g || clayMaterial(c.bottomColor || '#3a3f52');
  const shoe = g || clayMaterial(c.shoes || '#f4f1ea', 0.8);
  const sole = g || clayMaterial('#f6f2ea');
  const hairM = g || clayMaterial(hairC);
  const hatM = g || clayMaterial(c.hatColor || '#f2b632');
  const L = DIM.torso;
  const arm = (side: 'L' | 'R') => {
    const up = side === 'L' ? b.upperArmL : b.upperArmR, fo = side === 'L' ? b.forearmL : b.forearmR, ha = side === 'L' ? b.handL : b.handR;
    const held = s.spec.hold?.[side];
    const k = side === 'L' ? 1 : -1;
    return (
      <group key={side}>
        <Bone m={up}><Seg len={DIM.upperArm} r={0.056} m={top} from={-0.05} to={1.02} /></Bone>
        <Bone m={fo}>
          <Seg len={DIM.forearm} r={0.052} m={top} to={0.78} />
          <M g={tor(0.05, 0.02, Math.PI * 2)} m={trim} p={[0, -DIM.forearm * 0.8, 0]} r={[Math.PI / 2, 0, 0]} />
          <Seg len={DIM.forearm} r={0.036} m={skin} from={0.78} />
        </Bone>
        <Bone m={ha}>
          <M g={SPH} m={skin} p={[0, -0.045, 0]} s={[0.058, 0.064, 0.046]} />
          <M g={cap(0.035, 0.019)} m={skin} p={[k * -0.004, -0.03, 0.04]} r={[0.9, 0, k * 0.5]} />
          {held && !g && <HandProp type={held} />}
        </Bone>
      </group>
    );
  };
  const leg = (side: 'L' | 'R') => {
    const th = side === 'L' ? b.thighL : b.thighR, sh = side === 'L' ? b.shinL : b.shinR, ft = side === 'L' ? b.footL : b.footR;
    return (
      <group key={side}>
        <Bone m={th}><Seg len={DIM.thigh} r={0.068} m={pants} from={-0.05} to={1.04} /></Bone>
        <Bone m={sh}><Seg len={DIM.shin} r={0.06} m={pants} to={0.94} /></Bone>
        <Bone m={ft}>
          <M g={SPH} m={shoe} p={[0, 0.01, 0.055]} s={[0.075, 0.06, 0.125]} />
          <M g={SPH} m={sole} p={[0, -0.03, 0.055]} s={[0.078, 0.018, 0.128]} />
        </Bone>
      </group>
    );
  };
  return (
    <group>
      <Bone m={b.hips}>
        <M g={SPH} m={pants} s={[0.13 * build, 0.1, 0.1]} />
        {c.top && c.top !== 'tee' && c.top !== 'none' && <M g={tor(0.15 * build, 0.035, Math.PI * 2)} m={trim} p={[0, 0.0, 0]} r={[Math.PI / 2, 0, 0]} s={[1, 0.78, 1]} />}
        {(c.top === 'coat' || c.top === 'dress') && <M g={cap(0.3, 0.17 * build)} m={top} p={[0, -0.18, 0]} s={[1, 1, 0.8]} />}
      </Bone>
      <Bone m={b.spine}>
        {/* egg-shaped torso, wider at the chest */}
        <M g={cap(L * 0.5, 0.16 * build)} m={top} p={[0, L * 0.45, 0]} s={[1, 1, 0.8]} />
        {c.top === 'hoodie' && (
          <>
            <M g={tor(0.11, 0.05, Math.PI * 1.2)} m={top} p={[0, L * 0.9, -0.07]} r={[Math.PI / 2 + 0.25, 0, Math.PI * 1.1]} />
            <M g={SPH} m={g || clayMaterial(shade(c.topColor || '#6f8fb8', 0.85))} p={[0, L * 0.18, 0.12]} s={[0.1 * build, 0.06, 0.03]} />
            {[-1, 1].map(k => <M key={k} g={cap(0.1, 0.009)} m={g || clayMaterial('#f6f2ea')} p={[k * 0.04, L * 0.68, 0.135]} r={[0.12, 0, 0]} />)}
          </>
        )}
        {(c.top === 'jacket' || c.top === 'coat' || c.top === 'suit') && <M g={cap(L * 0.55, 0.012)} m={trim} p={[0, L * 0.48, 0.13]} />}
        {c.backpack && <M g={cap(0.14, 0.1)} m={g || clayMaterial(c.backpack)} p={[0, L * 0.55, -0.17]} s={[1.2, 1, 0.6]} />}
      </Bone>
      <Bone m={b.chest}><M g={cap(0.04, 0.05)} m={skin} p={[0, 0.04, 0]} /></Bone>
      <Bone m={b.head}>
        <M g={SPH} m={skin} s={[DIM.headR * 1.02, DIM.headR * 1.06, DIM.headR * 0.98]} />
        {/* ears */}
        {[-1, 1].map(k => <M key={k} g={SPH} m={skin} p={[k * DIM.headR * 1.0, 0.0, 0]} s={[0.03, 0.05, 0.04]} />)}
        {!g && <ClayFace s={s} skin={skinC} hairCol={hairC} />}
        <ClayHair s={s} m={hairM} hatM={hatM} />
      </Bone>
      {arm('L')}
      {arm('R')}
      {leg('L')}
      {leg('R')}
      {shadowBlob && !g && (
        <mesh position={[s.pos[0], s.pos[1] + 0.006, s.pos[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.34 * s.scale, 0.34 * s.scale, 1]} renderOrder={1}>
          <circleGeometry args={[1, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.25} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
