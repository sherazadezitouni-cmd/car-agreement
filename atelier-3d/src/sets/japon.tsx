// Décors et accessoires de « L'Heure des Légendes » — Japon (épisode de Teke Teke).
//   voie : une rue de banlieue japonaise, la nuit, sous la pluie, qui longe une voie ferrée. La rue suit l'axe x
//          (chaussée z∈[-2, 2.6]). Côté nord (z = -2.3) un grillage, puis deux voies (axes z = -4.2 et z = -6.6),
//          des poteaux caténaires, et au loin des immeubles aux fenêtres allumées. Lampadaires à x = -16, -8, 0, 8
//          (z = -1.9), distributeur de boissons lumineux à (-4.5, 0, -1.55) face à +z, poteaux électriques côté sud
//          (z = 3.1). Passage à niveau à x = 13 : feux rouges qui clignotent, barrières rayées, croix.
//          variant 1 = feux du passage éteints, lampadaire central (x = 0) qui grésille.
//   train (accessoire) : train de banlieue aux vitres allumées. À poser sur une voie (z = -4.2), il roule le long de x :
//          x = from + speed × (t − at). spec : from (m), speed (m/s, négatif = vers -x), at (s), cars (4).
//   teketeke (accessoire) : un buste de lycéenne (marinière sombre, longs cheveux noirs) qui avance sur les mains.
//          Regarde vers +z. spec : crawl (cadence, 0 = immobile), up (instant où elle lève la tête et où les cheveux
//          s'écartent), smileAt, size. Le déplacement se fait avec `path` (moteur).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Building, Cyl, rng } from './kit';

const k01 = (t: number, at: number | undefined, dur: number) => {
  if (at === undefined || Number.isNaN(at)) return 0;
  const x = Math.max(0, Math.min(1, (t - at) / dur));
  return x * x * (3 - 2 * x);
};

function softTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.35)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const ACIER = '#3a4252';
const BETON = '#4a4f5c';

// Flaque de lumière au sol (reflet sur la chaussée mouillée).
const Reflet: React.FC<{ p: Vec3; s: Vec3; c: string; o?: number; tex: THREE.Texture }> = ({ p, s, c, o = 0.5, tex }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={s}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={tex} color={c} transparent opacity={o} depthWrite={false} toneMapped={false} />
  </mesh>
);

const Lampadaire: React.FC<{ x: number; k: number; light?: boolean; tex: THREE.Texture }> = ({ x, k, light, tex }) => (
  <group>
    <Cyl p={[x, 2.6, -1.9]} s={[0.07, 5.2, 0.07]} c={ACIER} seg8 />
    <Box p={[x, 5.15, -1.2]} s={[0.07, 0.07, 1.5]} c={ACIER} />
    <Box p={[x, 5.08, -0.55]} s={[0.3, 0.08, 0.6]} c={k > 0.05 ? '#ffe2a8' : '#3a3f4a'} glow={k > 0.05} />
    <Reflet p={[x, 0.012, -0.3]} s={[5.5, 4.2, 1]} c="#ffcf8a" o={0.42 * k} tex={tex} />
    {light && <pointLight position={[x, 4.6, -0.4]} color="#ffc27a" intensity={38 * k} distance={11} decay={1.7} />}
  </group>
);

const Voie: React.FC<{ z: number }> = ({ z }) => (
  <group>
    <Box p={[0, 0.06, z]} s={[160, 0.12, 2.6]} c="#34343c" />
    {[-0.72, 0.72].map(d => <Box key={d} p={[0, 0.2, z + d]} s={[160, 0.1, 0.07]} c="#8c95a6" />)}
    {Array.from({ length: 90 }, (_, i) => <Box key={i} p={[-45 + i * 1.0, 0.13, z]} s={[0.22, 0.06, 2.1]} c="#2a2420" shadow={false} />)}
  </group>
);

const FeuPassage: React.FC<{ p: Vec3; t: number; on: boolean; flip?: boolean }> = ({ p, t, on, flip }) => {
  const a = on && Math.floor(t * 2.4) % 2 === 0;
  const b = on && !a;
  return (
    <At p={p}>
      {[0, 1, 2, 3, 4, 5, 6].map(i => <Cyl key={i} p={[0, 0.25 + i * 0.5, 0]} s={[0.08, 0.5, 0.08]} c={i % 2 ? '#15151a' : '#e8c21a'} seg8 />)}
      {/* croix */}
      <Box p={[0, 3.55, 0.06]} r={[0, 0, 0.6]} s={[1.5, 0.16, 0.04]} c="#e8c21a" />
      <Box p={[0, 3.55, 0.06]} r={[0, 0, -0.6]} s={[1.5, 0.16, 0.04]} c="#e8c21a" />
      {/* les deux feux rouges */}
      <Box p={[0, 2.7, 0.05]} s={[1.1, 0.42, 0.08]} c="#15151a" />
      <Ball p={[-0.32, 2.7, 0.11]} s={[0.15, 0.15, 0.05]} c={a ? '#ff3b30' : '#3a1210'} glow={a} />
      <Ball p={[0.32, 2.7, 0.11]} s={[0.15, 0.15, 0.05]} c={b ? '#ff3b30' : '#3a1210'} glow={b} />
      {/* barrière baissée */}
      <group position={[0, 1.0, 0]} rotation={[0, flip ? Math.PI : 0, 0]}>
        {[0, 1, 2, 3, 4, 5].map(i => <Box key={i} p={[0, 0, 0.35 + i * 0.6]} s={[0.07, 0.09, 0.6]} c={i % 2 ? '#15151a' : '#e8c21a'} />)}
      </group>
    </At>
  );
};

const Rue: React.FC<SetProps> = ({ t, variant }) => {
  const tex = useMemo(softTexture, []);
  const alt = variant === 1;
  const ville = useMemo(() => {
    const rand = rng(21);
    const out: { p: Vec3; w: number; h: number; d: number; c: string; seed: number }[] = [];
    for (let i = 0; i < 26; i++) {
      out.push({ p: [-78 + i * 6.2 + rand() * 2, 0, -15 - rand() * 9], w: 4.5 + rand() * 3, h: 6 + rand() * 13, d: 6, c: rand() < 0.5 ? '#232a44' : '#2a2f4c', seed: i + 2 });
    }
    for (let i = 0; i < 20; i++) {
      out.push({ p: [-70 + i * 7.5 + rand() * 2, 0, 12 + rand() * 6], w: 5 + rand() * 2, h: 5 + rand() * 6, d: 6, c: rand() < 0.5 ? '#20263e' : '#282c46', seed: i + 40 });
    }
    return out;
  }, []);
  const gresille = alt ? (Math.sin(t * 31) > 0.2 || Math.sin(t * 7.3) > 0.6 ? 1 : 0.12) : 1;
  const feux = !alt;
  const rouge = feux ? (Math.floor(t * 2.4) % 2 === 0 ? 1 : 0.55) : 0;
  return (
    <group>
      {/* sol : chaussée mouillée, trottoir de ballast */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#1c1f2a" />
      </mesh>
      <Box p={[0, 0.01, 0.3]} s={[160, 0.02, 4.8]} c="#262a36" />
      {Array.from({ length: 40 }, (_, i) => <Box key={i} p={[-58 + i * 3, 0.024, 2.2]} s={[1.6, 0.004, 0.1]} c="#c9cdd6" shadow={false} />)}
      <Box p={[0, 0.024, -1.75]} s={[160, 0.004, 0.09]} c="#c9cdd6" shadow={false} />
      {/* flaques */}
      {[[-11, 1.2, 2.4], [-2.6, 0.9, 1.6], [4.2, 1.5, 2.8], [9.5, 0.4, 1.9], [-6.5, -0.4, 1.3]].map(([x, z, s], k) => (
        <mesh key={k} position={[x, 0.026, z]} rotation={[-Math.PI / 2, 0, k]} scale={[s, s * 0.55, 1]}>
          <circleGeometry args={[0.5, 20]} />
          <meshBasicMaterial color="#5a78b8" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {/* grillage le long de la voie */}
      {Array.from({ length: 41 }, (_, i) => <Cyl key={i} p={[-60 + i * 3, 0.75, -2.3]} s={[0.04, 1.5, 0.04]} c={ACIER} seg8 />)}
      {[0.35, 0.75, 1.15, 1.48].map(y => <Box key={y} p={[0, y, -2.3]} s={[160, 0.03, 0.03]} c={ACIER} shadow={false} />)}
      {Array.from({ length: 160 }, (_, i) => <Box key={'g' + i} p={[-60 + i * 0.75, 0.75, -2.3]} s={[0.015, 1.5, 0.015]} c="#343a48" shadow={false} />)}
      {/* les deux voies, le ballast */}
      <Box p={[0, 0.03, -5.4]} s={[160, 0.06, 5.6]} c="#2c2c33" />
      <Voie z={-4.2} />
      <Voie z={-6.6} />
      {/* poteaux caténaires et fils */}
      {[-36, -24, -12, 0, 12, 24, 36].map(x => (
        <group key={x}>
          <Cyl p={[x + 4, 3.4, -8.3]} s={[0.1, 6.8, 0.1]} c={ACIER} seg8 />
          <Box p={[x + 4, 6.3, -5.6]} s={[0.1, 0.1, 5.4]} c={ACIER} />
          <Box p={[x + 4, 5.9, -4.2]} s={[0.06, 0.8, 0.06]} c={ACIER} />
          <Box p={[x + 4, 5.9, -6.6]} s={[0.06, 0.8, 0.06]} c={ACIER} />
        </group>
      ))}
      {[-4.2, -6.6].map(z => <Box key={z} p={[0, 5.5, z]} s={[160, 0.025, 0.025]} c="#11131a" shadow={false} />)}
      {/* lampadaires */}
      <Lampadaire x={-16} k={1} tex={tex} />
      <Lampadaire x={-8} k={1} light tex={tex} />
      <Lampadaire x={0} k={gresille} light tex={tex} />
      <Lampadaire x={8} k={1} light tex={tex} />
      {/* distributeur de boissons */}
      <At p={[-4.5, 0, -1.55]}>
        <Box p={[0, 0.95, 0]} s={[1.0, 1.9, 0.7]} c="#d8e4f2" />
        <Box p={[0, 1.25, 0.36]} s={[0.84, 1.0, 0.02]} c="#bfe6ff" glow />
        {[0, 1, 2].map(r => [0, 1, 2, 3, 4].map(k => <Cyl key={r + '-' + k} p={[-0.32 + k * 0.16, 0.95 + r * 0.3, 0.375]} s={[0.045, 0.18, 0.02]} c={['#ff5a4a', '#3ac27a', '#ffb02e', '#4a8cff', '#f2f2f2'][(k + r) % 5]} glow shadow={false} />))}
        <Box p={[0, 0.45, 0.36]} s={[0.84, 0.3, 0.02]} c="#2a3a5a" />
        <Box p={[0.3, 0.5, 0.375]} s={[0.12, 0.1, 0.02]} c="#ff5a4a" glow />
        <pointLight position={[0, 1.3, 1.3]} color="#a8dcff" intensity={16} distance={7} decay={1.8} />
        <Reflet p={[0, 0.014, 1.6]} s={[3.0, 3.4, 1]} c="#9fd8ff" o={0.45} tex={tex} />
      </At>
      {/* poteaux électriques côté sud, et leurs fils */}
      {[-21, -9, 3, 15, 27].map(x => (
        <group key={x}>
          <Cyl p={[x, 3.6, 3.1]} s={[0.11, 7.2, 0.11]} c="#3c3a40" seg8 />
          <Box p={[x, 6.6, 3.1]} s={[0.08, 0.08, 1.5]} c="#3c3a40" />
          <Box p={[x, 5.9, 3.1]} s={[0.08, 0.08, 1.1]} c="#3c3a40" />
          <Cyl p={[x, 5.2, 3.3]} s={[0.2, 0.5, 0.2]} c="#55585f" seg8 />
        </group>
      ))}
      {[[6.62, 2.45], [6.62, 3.75], [5.92, 2.7], [5.92, 3.5]].map(([y, z], k) => <Box key={k} p={[0, y - 0.12, z]} s={[160, 0.02, 0.02]} c="#0e1016" shadow={false} />)}
      {/* passage à niveau */}
      <Box p={[13, 0.13, -5.4]} s={[4.2, 0.26, 6.6]} c="#2a2e3a" />
      <FeuPassage p={[10.6, 0, -2.2]} t={t} on={feux} />
      <FeuPassage p={[15.4, 0, -8.6]} t={t + 0.2} on={feux} flip />
      {feux && <pointLight position={[11, 2.6, -0.8]} color="#ff3020" intensity={30 * rouge} distance={12} decay={1.7} />}
      <Reflet p={[11, 0.013, 0.2]} s={[5, 4, 1]} c="#ff3b30" o={0.4 * rouge} tex={tex} />
      {/* la ville */}
      {ville.map((b, k) => <Building key={k} p={b.p} w={b.w} d={b.d} h={b.h} c={b.c} lit seed={b.seed} windowColor={k % 3 ? '#ffd27a' : '#9fd0ff'} />)}
      {/* enseignes au néon, loin */}
      <Box p={[-14, 6.5, -13.6]} s={[0.5, 3.2, 0.1]} c="#ff3e8a" glow />
      <Box p={[20, 5.2, -13.6]} s={[2.6, 0.7, 0.1]} c="#36e0c8" glow />
      <Box p={[-30, 8, -13.6]} s={[0.5, 2.4, 0.1]} c="#5a8cff" glow />
      <Box p={[4, 8.5, -14.6]} s={[0.45, 2.6, 0.1]} c="#ffb02e" glow />
    </group>
  );
};

// Train de banlieue : il traverse le décor le long de x.
export const Train: BatchProp = ({ spec, t }) => {
  const from = Number(spec.from ?? -60);
  const speed = Number(spec.speed ?? 28);
  const at = Number(spec.at ?? 0);
  const cars = Number(spec.cars ?? 4);
  const dir = speed >= 0 ? 1 : -1;
  const x = from + speed * (t - at);
  const L = 9.6;
  return (
    <group position={[x, 0.3, 0]}>
      {Array.from({ length: cars }, (_, i) => {
        const cx = -dir * i * (L + 0.5);
        return (
          <group key={i} position={[cx, 0, 0]}>
            <Box p={[0, 1.75, 0]} s={[L, 2.7, 2.7]} c="#6f7786" />
            <Box p={[0, 0.72, 1.36]} s={[L, 0.22, 0.02]} c="#2f9a5a" shadow={false} />
            <Box p={[0, 3.15, 0]} s={[L - 0.3, 0.18, 2.3]} c="#8a909c" />
            {[-3.4, -1.15, 1.15, 3.4].map(wx => <Box key={wx} p={[wx, 2.15, 1.36]} s={[1.75, 0.95, 0.03]} c="#ffe9b4" glow />)}
            {[-2.28, 0, 2.28].map(dx => <Box key={dx} p={[dx, 1.5, 1.37]} s={[0.36, 1.9, 0.02]} c="#9aa2ae" shadow={false} />)}
            {[-3.2, 3.2].map(bx => <Box key={bx} p={[bx, 0.2, 0]} s={[2.0, 0.5, 2.2]} c="#1c1e26" />)}
            <pointLight position={[0, 2.0, 2.6]} color="#ffe2a0" intensity={7} distance={9} decay={1.8} />
          </group>
        );
      })}
      {/* phares */}
      {[-0.8, 0.8].map(z => <Ball key={z} p={[dir * (L / 2 + 0.02), 1.0, z]} s={[0.05, 0.16, 0.16]} c="#fff6d8" glow />)}
      <Box p={[dir * (L / 2 + 0.01), 2.2, 0]} s={[0.03, 1.0, 2.2]} c="#1a2434" />
    </group>
  );
};

const NAVY = '#1b2238';
const PEAU = '#a4acc0';
const CHEVEUX = '#050507';

// Teke Teke : un buste qui avance sur les mains.
export const TekeTeke: BatchProp = ({ spec, t }) => {
  const size = Number(spec.size ?? 1);
  const rate = Number(spec.crawl ?? 0);
  const up = k01(t, spec.up === undefined ? undefined : Number(spec.up), 0.9);
  const smile = spec.smileAt !== undefined ? k01(t, Number(spec.smileAt), 0.7) : 0;
  const ph = t * rate * Math.PI * 2;
  const bob = rate ? Math.abs(Math.sin(ph)) * 0.035 : Math.sin(t * 1.3) * 0.006;
  const roll = rate ? Math.sin(ph) * 0.12 : 0;
  const arm = (s: number) => {
    const a = rate ? Math.sin(ph + (s > 0 ? 0 : Math.PI)) : s * 0.2;
    const th = 0.55 + a * 0.45; // l'épaule : bras vers l'avant
    const lift = rate ? Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 0.25 : 0;
    return (
      <group position={[s * 0.2, 0.44, 0.16]} rotation={[-th - lift, 0, s * 0.3]}>
        <Cyl p={[0, -0.19, 0]} s={[0.05, 0.38, 0.05]} c={NAVY} seg8 />
        <group position={[0, -0.38, 0]} rotation={[-1.35 + th + lift * 0.6, 0, -s * 0.3]}>
          <Cyl p={[0, -0.17, 0]} s={[0.034, 0.34, 0.034]} c={PEAU} seg8 />
          <Ball p={[0, -0.36, 0]} s={[0.045, 0.05, 0.03]} c={PEAU} />
          {[-0.03, -0.01, 0.01, 0.03].map((x, i) => <Cyl key={i} p={[x, -0.43, 0.005]} r={[0.25, 0, x * 6]} s={[0.008, 0.1, 0.008]} c={PEAU} seg8 />)}
        </group>
      </group>
    );
  };
  const headDown = 0.75 * (1 - up) - up * 0.45;
  return (
    <At s={size}>
      <group position={[0, bob, 0]} rotation={[0, 0, roll]}>
        {/* le buste, relevé vers l'avant ; la jupe déchirée traîne derrière */}
        <group position={[0, 0.27, -0.05]} rotation={[-0.55, 0, 0]}>
          <Ball s={[0.2, 0.15, 0.3]} c={NAVY} />
        </group>
        <Box p={[0, 0.07, -0.34]} r={[0.12, 0, 0]} s={[0.34, 0.07, 0.3]} c="#141a2c" />
        {[-0.15, -0.05, 0.06, 0.16].map((x, i) => <Box key={i} p={[x, 0.03, -0.55 - (i % 2) * 0.09]} r={[0, x, 0]} s={[0.08, 0.02, 0.22 + (i % 3) * 0.08]} c="#141a2c" shadow={false} />)}
        {/* col marin */}
        <Box p={[0, 0.39, 0.27]} r={[0.5, 0, 0]} s={[0.08, 0.14, 0.02]} c="#b0202a" />
        {arm(1)}
        {arm(-1)}
        {/* tête */}
        <group position={[0, 0.5, 0.22]} rotation={[headDown, Math.sin(t * 0.8) * 0.06 * (1 - up), 0]}>
          <Cyl p={[0, 0.05, 0]} s={[0.035, 0.1, 0.035]} c={PEAU} seg8 />
          <group position={[0, 0.2, 0.02]}>
            <Ball s={[0.115, 0.14, 0.125]} c={PEAU} />
            {[-0.045, 0.045].map(x => (
              <group key={x} position={[x, 0.015, 0.105]}>
                <Ball s={[0.028, 0.034, 0.02]} c="#030304" />
                <Ball p={[0, 0, 0.015]} s={0.009 * up} c="#ffffff" glow shadow={false} />
              </group>
            ))}
            <Box p={[0, -0.07, 0.115]} s={[0.05 + smile * 0.06, 0.008 + smile * 0.008, 0.015]} c="#030304" />
            {smile > 0.01 && [-1, 1].map(s => <Box key={s} p={[s * (0.035 + smile * 0.04), -0.058 + smile * 0.014, 0.11]} r={[0, 0, s * 0.55 * smile]} s={[0.04 * smile, 0.009, 0.015]} c="#030304" />)}
            {/* cheveux : calotte, frange, nappe dans le dos, deux mèches de côté, et deux voiles arrondis devant le visage qui glissent sur les côtés */}
            <Ball p={[0, 0.045, -0.04]} s={[0.127, 0.147, 0.117]} c={CHEVEUX} />
            <Ball p={[0, 0.1, 0.075]} s={[0.105, 0.05, 0.06]} c={CHEVEUX} />
            <Ball p={[0, -0.2, -0.085]} s={[0.135, 0.34, 0.045]} c={CHEVEUX} />
            {[-1, 1].map(k => <Ball key={'c' + k} p={[k * 0.112, -0.17, 0.0]} r={[0, 0, k * 0.05]} s={[0.04, 0.3, 0.07]} c={CHEVEUX} />)}
            {[-1, 1].map(k => (
              <Ball key={'v' + k} p={[k * (0.042 + up * 0.066), -0.1 - up * 0.04, 0.112 - up * 0.045]} r={[0.03, 0, k * (0.04 + up * 0.08) + Math.sin(t * 0.7 + k) * 0.015]}
                s={[0.062 - up * 0.022, 0.27, 0.03]} c={CHEVEUX} />
            ))}
          </group>
        </group>
      </group>
    </At>
  );
};

export const JAPON_SETS: Record<string, SetDef> = {
  voie: {
    component: Rue,
    palette: 'voie',
    marks: { rue: [0, 0, 0], distributeur: [-4.5, 0, -0.4], passage: [10, 0, 0], lampadaire: [0, 0, -0.4] },
    shadowBox: 20,
    description:
      'Japanese suburban street at night in the rain, running along x beside a railway. Roadway z∈[-2,2.6]; chain fence at z=-2.3; two tracks (centres z=-4.2 and z=-6.6) with catenary; lit city blocks beyond. Street lamps at x=-16,-8,0,8 (z=-1.9); glowing drinks vending machine at (-4.5,0,-1.55) facing +z; utility poles on the south side (z=3.1); level crossing at x=13 with blinking red lights and striped barriers. variant 1 = crossing lights off, centre lamp flickering. Use fx.particles "rain".',
  },
};

export const JAPON_PROPS: Record<string, BatchProp> = { densha: Train, teketeke: TekeTeke };
