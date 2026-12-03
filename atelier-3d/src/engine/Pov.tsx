// First-person view: the camera is the hero's eyes, and his clay forearms and hands sit in the bottom of
// the frame (fuchsia sleeves, pink cuffs). Hand poses are keyed per shot (`pov.hands: [{t, pose}]`);
// `vanish` fades them out (the invisibility power), `jar` puts a glowing jar between the hands.
import React from 'react';
import * as THREE from 'three';
import type { CamState } from './cam';
import type { CastMember } from '../types';
import { clayMaterial } from './Clay';
import { HandProp } from '../sets/props';
import { Glow } from './fx';

type V = [number, number, number];
// wrist positions in camera space (x right, y up, -z forward) for the right hand; the left mirrors x
export const POV_POSES: Record<string, { R: V; L: V; fistR?: boolean; fistL?: boolean }> = {
  rest: { R: [0.12, -0.38, -0.5], L: [-0.12, -0.38, -0.5] },
  money: { R: [0.06, -0.19, -0.52], L: [-0.16, -0.46, -0.45], fistR: true },
  reach: { R: [0.04, -0.14, -0.62], L: [-0.15, -0.44, -0.45] },
  hold: { R: [0.07, -0.2, -0.5], L: [-0.07, -0.2, -0.5] },
  open: { R: [0.07, -0.17, -0.5], L: [-0.07, -0.24, -0.5] },
  snap: { R: [0.11, -0.08, -0.5], L: [-0.16, -0.46, -0.45], fistR: true },
  write: { R: [0.03, -0.21, -0.52], L: [-0.11, -0.28, -0.55], fistR: true },
  wave: { R: [0.08, -0.05, -0.5], L: [-0.16, -0.46, -0.45] },
  hidden: { R: [0.22, -0.7, -0.35], L: [-0.22, -0.7, -0.35] },
};
const ELBOW: V = [0.19, -0.55, -0.2];

const tmp = new THREE.Vector3();
function ease(k: number) {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
}

/** Interpolated pose at time t from keys [{t, pose}] (each change eases over 0.25 s). */
function poseAt(keys: { t: number; pose: string }[], t: number) {
  const get = (n: string) => POV_POSES[n] || POV_POSES.rest;
  if (!keys.length) return get('rest');
  let cur = get(keys[0].pose);
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i].t) break;
    const k = ease((t - keys[i].t) / 0.25);
    const nx = get(keys[i].pose);
    cur = {
      R: cur.R.map((v, j) => v + (nx.R[j] - v) * k) as V,
      L: cur.L.map((v, j) => v + (nx.L[j] - v) * k) as V,
      fistR: k > 0.5 ? nx.fistR : cur.fistR,
      fistL: k > 0.5 ? nx.fistL : cur.fistL,
    };
  }
  return cur;
}

const ghostMats = new Map<string, THREE.Material>();
function fade(color: string, op: number) {
  const key = `${color}|${op.toFixed(2)}`;
  let m = ghostMats.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: '#9fdcff', transparent: true, opacity: op, depthWrite: false, toneMapped: false });
    ghostMats.set(key, m);
  }
  return m;
}

const capGeo = new THREE.CapsuleGeometry(1, 1, 8, 16);
const sph = new THREE.SphereGeometry(1, 28, 18);
const torGeo = new THREE.TorusGeometry(1, 0.35, 10, 24);

/** One forearm from the (off-screen) elbow to the wrist, with sleeve, cuff and a clay hand with fingers.
 *  The hand's basis: +Y along the forearm, +Z turned toward the camera (we see the back of the hand). */
const Arm: React.FC<{ wrist: V; side: 1 | -1; cast: CastMember; op: number; fist?: boolean; hold?: string }> = ({ wrist, side, cast, op, fist, hold }) => {
  const e = new THREE.Vector3(ELBOW[0] * side, ELBOW[1], ELBOW[2]);
  const w = new THREE.Vector3(...wrist);
  const d = w.clone().sub(e);
  const len = d.length();
  const Y = d.clone().normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), Y);
  const Z = new THREE.Vector3(0, 0, 1).addScaledVector(Y, -Y.z).normalize();
  const X = new THREE.Vector3().crossVectors(Y, Z).normalize();
  const hq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const sleeve = op < 1 ? fade(cast.topColor || '#e0287d', op * 0.6) : clayMaterial(cast.topColor || '#e0287d');
  const cuff = op < 1 ? fade(cast.accent || '#ffc2df', op * 0.6) : clayMaterial(cast.accent || '#ffc2df');
  const skin = op < 1 ? fade(cast.skin || '#e8b48c', op * 0.6) : clayMaterial(cast.skin || '#e8b48c');
  const sl = len * 0.82;
  const mid = e.clone().add(d.clone().multiplyScalar(0.41));
  const cuffP = e.clone().add(d.clone().multiplyScalar(0.84));
  const fingers = [-0.027, -0.009, 0.009, 0.027];
  return (
    <group>
      <mesh geometry={capGeo} material={sleeve} position={mid} quaternion={q} scale={[0.05, sl / 2, 0.05]} />
      <mesh geometry={torGeo} material={cuff} position={cuffP} quaternion={q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2))} scale={0.043} />
      <group position={w} quaternion={hq}>
        <mesh geometry={capGeo} material={skin} position={[0, -0.01, 0]} scale={[0.024, 0.02, 0.022]} />
        <mesh geometry={sph} material={skin} position={[0, 0.035, 0]} scale={[0.04, 0.042, 0.02]} />
        {fingers.map((x, i) => fist ? (
          <mesh key={i} geometry={capGeo} material={skin} position={[x * 0.95, 0.07, 0.008]} rotation={[-1.35, 0, 0]} scale={[0.0105, 0.012, 0.0105]} />
        ) : (
          <mesh key={i} geometry={capGeo} material={skin} position={[x, 0.088 + (i === 1 || i === 2 ? 0.006 : 0), 0]} rotation={[0, 0, -x * 2.5]} scale={[0.0105, 0.02 - (i === 3 || i === 0 ? 0.004 : 0), 0.0105]} />
        ))}
        <mesh geometry={capGeo} material={skin} position={[side * 0.045, 0.035, 0.008]} rotation={[0, 0, side * 0.9]} scale={[0.011, 0.016, 0.011]} />
        {hold && op >= 1 && <group position={[0, 0.07, -0.01]} rotation={[-Math.PI / 2, 0, 0]} scale={0.6}><HandProp type={hold} /></group>}
      </group>
    </group>
  );
};

export const PovHands: React.FC<{
  cam: CamState; t: number; cast: CastMember; keys: { t: number; pose: string }[]; vanish?: number; jar?: string; hold?: string;
}> = ({ cam, t, cast, keys, vanish, jar, hold }) => {
  const look = cam.look.clone();
  const m = new THREE.Matrix4().lookAt(cam.pos, look, new THREE.Vector3(0, 1, 0));
  const quat = new THREE.Quaternion().setFromRotationMatrix(m);
  const p = poseAt(keys, t);
  const vt = vanish === undefined ? -1 : t - vanish;
  const op = vt < 0 ? 1 : Math.max(0, 1 - vt / 0.6);
  if (op <= 0.01) return null;
  // a gentle walk-free sway so the view never feels locked off
  const sway: V = [Math.sin(t * 1.3) * 0.004, Math.sin(t * 2.1) * 0.003, 0];
  tmp.set(0, 0, 0);
  return (
    <group position={cam.pos} quaternion={quat}>
      <group position={sway}>
        <Arm wrist={p.R} side={1} cast={cast} op={op} fist={p.fistR} hold={hold} />
        <Arm wrist={p.L} side={-1} cast={cast} op={op} fist={p.fistL} />
        {jar && op >= 1 && (
          <group position={[(p.R[0] + p.L[0]) / 2, (p.R[1] + p.L[1]) / 2 + 0.06, (p.R[2] + p.L[2]) / 2 - 0.03]}>
            <mesh scale={[0.06, 0.08, 0.06]}><cylinderGeometry args={[1, 1, 1, 24]} /><meshBasicMaterial color={jar} toneMapped={false} /></mesh>
            <mesh position={[0, 0.05, 0]} scale={[0.045, 0.025, 0.045]}><cylinderGeometry args={[1, 1, 1, 16]} /><meshStandardMaterial color="#a8784c" /></mesh>
            <Glow p={[0, 0, 0]} size={0.35} color={jar} opacity={0.5} />
          </group>
        )}
      </group>
    </group>
  );
};
