// Décors et accessoires de « L'Heure des Légendes » — Irlande (épisode de la Banshee).
//   chemin    : un chemin de campagne irlandais, la nuit, pleine lune. Le chemin suit l'axe x (terre battue z∈[-1.2, 1.2]),
//               entre deux murets de pierres sèches (z = -1.7, haut de 0,9 m ; z = 2.0). Aubépine tordue à (-5, 0, -3.6),
//               pierre levée à (3.5, 0, -4.2), chaumière blanche au toit de chaume à (10, 0, -7) (fenêtre allumée,
//               face à +z), collines et brume. Lune vers -z. variant 1 = fenêtre de la chaumière éteinte.
//   chaumiere : l'intérieur, une pièce blanchie à la chaux x∈[-3, 3], z∈[-2.6, 3], plafond 2.6, 4e mur ouvert vers +z.
//               Fenêtre dans le mur du fond (centre (-0.6, 1.5, -2.6), 1,1 × 1,1) par laquelle on voit dehors ;
//               lit à droite contre le mur du fond (tête à x = 2.4, matelas y = 0.5, z = -1.9) ; table de nuit à
//               (0.75, 0, -2.2) ; âtre dans le mur gauche (x = -3, z = 0.4) ; tapis. variant 0 = feu vif, fenêtre
//               fermée ; 1 = nuit, braises, fenêtre fermée ; 2 = nuit, fenêtre ouverte. (nuit : time 'chaumiereNuit')
//   banshee (accessoire) : grande femme pâle, très longs cheveux d'argent qui flottent, robe gris-vert, châle. Regarde +z.
//               spec : size (1.9), comb (true = elle se coiffe), sit (assise sur un muret), scream (instant du cri),
//               reach (0..1 ou instant : elle tend le bras), knock (true = elle frappe du doigt), wind (0..1), look (-1..1 tête).
//   peigne (accessoire) : peigne d'argent posé à plat, avec un éclat. spec : scale, glint (false pour l'éteindre).
//   pince (accessoire) : pince à feu en fer, tenue à l'horizontale le long de -z (les mâchoires vers -z).
//               spec : twisted (true = tordue, écrasée), comb (true = le peigne est dans les mâchoires).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, rng } from './kit';

const k01 = (t: number, at: number | undefined, dur: number) => {
  if (at === undefined || Number.isNaN(at)) return 0;
  const x = Math.max(0, Math.min(1, (t - at) / dur));
  return x * x * (3 - 2 * x);
};
const num = (v: unknown): number | undefined => (v === undefined || v === null || v === false ? undefined : Number(v));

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

const Brume: React.FC<{ t: number; n?: number; box: [number, number, number, number]; c?: string; o?: number }> = ({ t, n = 14, box, c = '#bcd0e6', o = 0.13 }) => {
  const tex = useMemo(softTexture, []);
  const puffs = useMemo(() => {
    const rand = rng(n * 7 + 3);
    return Array.from({ length: n }, () => ({ x: box[0] + rand() * (box[1] - box[0]), z: box[2] + rand() * (box[3] - box[2]), y: 0.12 + rand() * 0.45, s: 3.5 + rand() * 5, v: 0.06 + rand() * 0.14 }));
  }, [n, box[0], box[1], box[2], box[3]]);
  return (
    <group>
      {puffs.map((m, k) => (
        <mesh key={k} position={[m.x + t * m.v, m.y, m.z]} rotation={[-Math.PI / 2, 0, k]} scale={[m.s, m.s * 0.55, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={tex} color={c} transparent opacity={o} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Halo lumineux (faux « bloom ») : un disque doux, additif, toujours face à la caméra. */
const Halo: React.FC<{ p?: Vec3; s?: number; c?: string; o?: number }> = ({ p = [0, 0, 0], s = 1, c = '#ffffff', o = 0.5 }) => {
  const tex = useMemo(softTexture, []);
  return (
    <sprite position={p} scale={[s, s, 1]}>
      <spriteMaterial map={tex} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
    </sprite>
  );
};

// ---------------------------------------------------------------------------------------------
// La banshee
const ROBE = '#44605a';
const ROBE_2 = '#2f4541';
const CHALE = '#7c918c';
const PEAU = '#f3f5f9';
const ARGENT = '#c6d2e6';
const ARGENT_2 = '#a3b4d0';

// Une mèche : trois segments qui s'enchaînent et ondulent.
const Meche: React.FC<{ p: Vec3; len: number; w: number; out: number; back?: number; ph: number; t: number; wind: number; c?: string }> = ({ p, len, w, out, back = 0, ph, t, wind, c = ARGENT }) => {
  const seg = len / 3;
  const a = (i: number) => out * (0.5 + i * 0.35) * (1 + wind * 0.5) + Math.sin(t * 1.3 + ph + i * 0.9) * 0.025 * (1 + wind * 2);
  const b = (i: number) => back * (0.4 + i * 0.3) + Math.sin(t * 1.1 + ph * 1.7 + i) * 0.03 + wind * 0.42 * (0.5 + i * 0.5);
  const part = (i: number): React.ReactElement => (
    <group rotation={[b(i), 0, a(i)]}>
      <Ball p={[0, -seg / 2, 0]} s={[w * (1 - i * 0.22), seg * 0.62, w * 0.6 * (1 - i * 0.2)]} c={i === 1 ? ARGENT_2 : c} />
      {i < 2 && <group position={[0, -seg * 0.92, 0]}>{part(i + 1)}</group>}
    </group>
  );
  return <group position={p}>{part(0)}</group>;
};

export const Banshee: BatchProp = ({ spec, t }) => {
  const size = Number(spec.size ?? 1.9);
  const k = size / 1.9;
  const sit = !!spec.sit;
  const comb = !!spec.comb;
  const knock = !!spec.knock;
  const scream = k01(t, num(spec.scream), 0.35);
  const reachV = typeof spec.reach === 'number' && spec.reach <= 1 ? Number(spec.reach) : k01(t, num(spec.reach), 0.8);
  const wind = Number(spec.wind ?? 0.15) + scream * 0.85;
  const look = Number(spec.look ?? 0);
  const float = sit ? 0 : 0.06 + Math.sin(t * 1.5) * 0.035;
  const sway = Math.sin(t * 0.9) * 0.02;
  const hip = sit ? 0.0 : 0.95;
  const sh = hip + 0.52; // épaules
  const tremble = scream * Math.sin(t * 38) * 0.008;
  const combY = Math.sin(t * 2.2) * 0.5 + 0.5; // 0..1 : le peigne descend le long de la mèche
  const knockA = knock ? Math.max(0, Math.sin(t * 9)) : 0;

  const main = (fwd: number) => (
    <group>
      <Ball p={[0, -0.03, 0]} s={[0.03, 0.045, 0.018]} c={PEAU} />
      {[-0.022, -0.008, 0.008, 0.022].map((x, i) => (
        <Cyl key={i} p={[x, -0.105, 0.004]} r={[0.12 + fwd * 0.25, 0, x * 5]} s={[0.006, 0.1 + (i === 1 || i === 2 ? 0.015 : 0), 0.006]} c={PEAU} seg8 />
      ))}
      <Cyl p={[0.03, -0.06, 0.008]} r={[0.2, 0, -0.7]} s={[0.006, 0.06, 0.006]} c={PEAU} seg8 />
    </group>
  );
  // bras : manche large qui s'évase, avant-bras fin, longue main
  const bras = (s: number) => {
    let up = 0.12, out = 0.14, el = 0.25; // au repos : le long du corps
    if (s > 0 && comb) { up = 1.5; out = -0.5; el = 2.0 - combY * 0.5; }
    if (s > 0 && knock) { up = 1.55 - knockA * 0.12; out = 0.0; el = 0.9 - knockA * 0.35; }
    if (s > 0 && reachV > 0) { up = 0.12 + reachV * 1.35; out = 0.05; el = 0.25 - reachV * 0.2; }
    if (scream > 0) { up = up * (1 - scream) + 0.45 * scream; out = out * (1 - scream) + 0.5 * scream; el = el * (1 - scream) + 0.7 * scream; }
    return (
      <group position={[s * 0.19, sh, 0]} rotation={[-up, 0, s * out]}>
        <Ball p={[0, -0.16, 0]} s={[0.052, 0.2, 0.052]} c={ROBE} />
        <Cone p={[0, -0.3, 0]} s={[0.08, 0.2, 0.08]} c={ROBE_2} />
        <group position={[0, -0.33, 0]} rotation={[-el, 0, 0]}>
          <Cyl p={[0, -0.14, 0]} s={[0.024, 0.3, 0.024]} c={PEAU} seg8 />
          <group position={[0, -0.29, 0]}>
            {main(reachV + scream)}
            {s > 0 && comb && <group position={[0, -0.07, 0.03]} rotation={[0, 0, 1.57]}><PeigneMesh s={0.5} /></group>}
          </group>
        </group>
      </group>
    );
  };
  const headTilt = -scream * 0.12 - look * 0.3 + (comb ? 0.1 : 0);
  return (
    <At s={k}>
      <Halo p={[0, 1.25, -0.35]} s={3.4} c="#4f8fe0" o={0.13 + scream * 0.1} />
      
      <pointLight position={[0, 1.7, 0.9]} color="#9fd0ff" intensity={0.5 + scream * 0.5} distance={4.5} decay={1.6} />
      <pointLight position={[0, 0.3, 0.6]} color="#6fb4ff" intensity={0.9} distance={3} decay={1.8} />
      <group position={[tremble, float, 0]} rotation={[0, 0, sway]}>
        {/* la robe : longue, évasée, l'ourlet en lambeaux qui flotte */}
        {sit ? (
          <group>
            <Box p={[0, 0.06, 0.16]} s={[0.4, 0.14, 0.5]} c={ROBE} />
            <Cone p={[0, -0.42, 0.36]} s={[0.3, 0.95, 0.24]} c={ROBE} />
            {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[-0.2 + i * 0.066, -0.86 + Math.sin(t * 1.4 + i) * 0.03, 0.4]} r={[0, 0, (i - 3) * 0.05]} s={[0.05, 0.2 + (i % 3) * 0.07, 0.02]} c={ROBE_2} />)}
          </group>
        ) : (
          <group>
            <Cone p={[0, 0.5, 0]} s={[0.4, 1.02, 0.36]} c={ROBE} />
            <Cone p={[0, 0.2, 0]} s={[0.46, 0.44, 0.42]} c={ROBE_2} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <Box key={i} p={[Math.sin(a) * 0.42, 0.02 + Math.sin(t * 1.5 + i * 1.7) * 0.05, Math.cos(a) * 0.38]} r={[0, a, 0.12]} s={[0.11, 0.2 + (i % 3) * 0.08, 0.02]} c={ROBE_2} />;
            })}
          </group>
        )}
        {/* la taille et le buste, fins */}
        <Ball p={[0, hip + 0.25, 0]} s={[0.15, 0.3, 0.11]} c={ROBE} />
        {/* le châle sur les épaules */}
        <Ball p={[0, sh - 0.02, 0]} s={[0.2, 0.075, 0.12]} c={ROBE} />
        <Box p={[0, hip + 0.06, 0]} s={[0.25, 0.035, 0.2]} c={ARGENT_2} />
        <Ball p={[0, sh + 0.0, 0.085]} s={[0.035, 0.035, 0.015]} c="#8fd0c0" />
        {bras(1)}
        {bras(-1)}
        {/* le cou et la tête */}
        <Cyl p={[0, sh + 0.09, 0]} s={[0.03, 0.14, 0.03]} c={PEAU} seg8 />
        <group position={[0, sh + 0.3, 0.01]} rotation={[headTilt, look * 0.5, comb ? -0.12 : 0]} scale={1.3}>
          {/* visage : ovale pâle, menton fin */}
          <Ball s={[0.098, 0.125, 0.105]} c={PEAU} />
          <Ball p={[0, -0.058 - scream * 0.03, 0.004]} s={[0.062, 0.072 + scream * 0.03, 0.086]} c={PEAU} />
          {/* les yeux : grandes orbites sombres en amande, cernées de rouge, un point de lumière */}
          {[-1, 1].map(s => (
            <group key={s} position={[s * 0.043, 0.012, 0.089]} rotation={[0, s * 0.25, -s * 0.28]}>
              <Ball s={[0.031, 0.02 + scream * 0.008, 0.011]} c="#6a2030" />
              <Ball p={[0, 0, 0.004]} s={[0.0285, 0.0178 + scream * 0.008, 0.011]} c="#07080c" />
              <Ball p={[s * -0.004, 0.001, 0.014]} s={0.0065} c="#cfe6ff" glow shadow={false} />
            </group>
          ))}
          {/* sourcils fins, tristes */}
          {[-1, 1].map(s => <Box key={s} p={[s * 0.045, 0.05, 0.092]} r={[0, 0, s * 0.38]} s={[0.036, 0.005, 0.006]} c="#9aa6b8" shadow={false} />)}
          {/* les larmes */}
          {[-1, 1].map(s => <Box key={s} p={[s * 0.047, -0.035, 0.094]} s={[0.005, 0.07, 0.004]} c="#9cc4f2" glow shadow={false} />)}
          {[-1, 1].map(s => <Ball key={s} p={[s * 0.047, -0.075 - ((t * 0.5 + (s > 0 ? 0.4 : 0)) % 1) * 0.05, 0.094]} s={0.007} c="#bfe0ff" glow shadow={false} />)}
          {/* la bouche : petite, sombre ; grande ouverte quand elle crie */}
          <Ball p={[0, -0.07 - scream * 0.035, 0.092]} s={[0.018 + scream * 0.014, 0.006 + scream * 0.05, 0.01]} c="#12060a" />
          {/* les cheveux : calotte, raie au milieu, longues nappes d'argent */}
          <Ball p={[0, 0.042, -0.014]} s={[0.113, 0.118, 0.117]} c={ARGENT} />
          {/* la grande nappe du dos */}
          <Meche p={[0, 0.02, -0.085]} len={1.35} w={0.17} out={0} back={0.08} ph={0} t={t} wind={wind * 0.5} />
          <Meche p={[-0.075, 0.0, -0.07]} len={1.2} w={0.085} out={-0.035} back={0.09} ph={1.1} t={t} wind={wind} c={ARGENT_2} />
          <Meche p={[0.075, 0.0, -0.07]} len={1.25} w={0.085} out={0.035} back={0.09} ph={2.3} t={t} wind={wind} c={ARGENT_2} />
          {/* deux longues mèches qui encadrent le visage et tombent devant les épaules */}
          <Meche p={[-0.1, 0.02, 0.03]} len={1.0} w={0.045} out={-0.03} back={-0.05} ph={3.1} t={t} wind={wind} />
          <Meche p={[0.1, 0.02, 0.03]} len={1.05} w={0.045} out={0.03} back={-0.05} ph={4.2} t={t} wind={wind} />
          <Meche p={[-0.112, 0.01, -0.02]} len={1.1} w={0.055} out={-0.05} back={0.03} ph={5.0} t={t} wind={wind} c={ARGENT_2} />
          <Meche p={[0.112, 0.01, -0.02]} len={1.15} w={0.055} out={0.05} back={0.03} ph={0.6} t={t} wind={wind} c={ARGENT_2} />
        </group>
      </group>
    </At>
  );
};

// ---------------------------------------------------------------------------------------------
// Le peigne d'argent
const PeigneMesh: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <group scale={s}>
    <Box p={[0, 0, 0]} s={[0.16, 0.035, 0.012]} c="#f2f6fb" />
    <Ball p={[-0.08, 0, 0]} s={[0.018, 0.018, 0.008]} c="#f2f6fb" />
    <Ball p={[0.08, 0, 0]} s={[0.018, 0.018, 0.008]} c="#f2f6fb" />
    <Ball p={[0, 0.006, 0.007]} s={[0.014, 0.01, 0.004]} c="#8fd0c0" />
    {Array.from({ length: 11 }, (_, i) => <Box key={i} p={[-0.07 + i * 0.014, -0.05, 0]} s={[0.006, 0.07, 0.008]} c="#dfe6ef" shadow={false} />)}
  </group>
);

const Eclat: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => {
  const k = (Math.sin(t * 3.2) * 0.5 + 0.5) * 0.7 + 0.3;
  return (
    <group scale={s * k} rotation={[0, 0, t * 0.6]}>
      <Box s={[0.22, 0.012, 0.004]} c="#ffffff" glow shadow={false} />
      <Box s={[0.012, 0.22, 0.004]} c="#ffffff" glow shadow={false} />
      <Box r={[0, 0, 0.785]} s={[0.1, 0.008, 0.004]} c="#dff2ff" glow shadow={false} />
      <Box r={[0, 0, -0.785]} s={[0.1, 0.008, 0.004]} c="#dff2ff" glow shadow={false} />
    </group>
  );
};

export const Peigne: BatchProp = ({ spec, t }) => (
  <group>
    <group position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <PeigneMesh />
    </group>
    {spec.glint !== false && (
      <group position={[0.05, 0.05, 0]}>
        <Eclat t={t} />
        <Halo s={0.6} c="#bfe0ff" o={0.2} />
        <pointLight position={[0, 0.25, 0]} color="#cfe6ff" intensity={0.35} distance={1.6} decay={2} />
      </group>
    )}
  </group>
);

// La pince à feu : deux longues branches de fer réunies par un arc. Mâchoires vers -z.
export const Pince: BatchProp = ({ spec, t }) => {
  const twisted = !!spec.twisted;
  const FER = '#565d6c';
  if (!twisted) {
    return (
      <group>
        <Ball p={[0, 0, 0.36]} s={[0.035, 0.02, 0.035]} c={FER} />
        {[-1, 1].map(s => (
          <group key={s} position={[s * 0.025, 0, 0.34]} rotation={[0, s * 0.04, 0]}>
            <Box p={[0, 0, -0.34]} s={[0.014, 0.014, 0.68]} c={FER} />
            <Box p={[-s * 0.012, 0, -0.69]} s={[0.03, 0.016, 0.05]} c={FER} />
          </group>
        ))}
        {!!spec.comb && <group position={[0, 0.0, -0.72]} rotation={[-Math.PI / 2, 0, 0.3]}><PeigneMesh s={0.9} /><group position={[0.04, 0, 0.03]}><Eclat t={t} s={0.6} /></group></group>}
      </group>
    );
  }
  const FER_T = '#8a93a6';
  // tordue : les branches sont pliées, vrillées, écrasées l'une sur l'autre
  const bouts: [Vec3, Vec3, number][] = [
    [[0.02, 0, 0.2], [0, 0.1, 0], 0.3], [[0.05, 0.03, -0.02], [0.5, 0.7, 0.3], 0.2], [[-0.02, 0.07, -0.16], [-0.6, -0.5, 0.9], 0.18], [[-0.07, 0.02, -0.27], [0.2, 1.3, -0.4], 0.14],
    [[-0.02, 0, 0.2], [0, -0.12, 0], 0.3], [[-0.06, -0.02, 0.0], [-0.4, -0.8, 0.2], 0.2], [[0.0, 0.03, -0.14], [0.7, 0.4, -0.8], 0.17], [[0.07, 0.08, -0.22], [-0.3, 1.9, 0.5], 0.13],
  ];
  return (
    <group>
      <Ball p={[0, 0, 0.36]} s={[0.035, 0.02, 0.035]} c={FER_T} />
      {bouts.map(([p, r, l], i) => <Box key={i} p={p} r={r} s={[0.014, 0.014, l]} c={i % 4 === 3 ? '#6a7284' : FER_T} />)}
      <Ball p={[0.0, 0.04, -0.2]} s={[0.045, 0.03, 0.05]} c={FER_T} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// Le chemin
const PIERRES = ['#59627a', '#4a5268', '#667089', '#414860'];

const Muret: React.FC<{ z: number; x0: number; x1: number; h?: number; seed: number }> = ({ z, x0, x1, h = 0.9, seed }) => {
  const stones = useMemo(() => {
    const rand = rng(seed);
    const out: { p: Vec3; s: Vec3; r: number; c: string }[] = [];
    const rows = Math.round(h / 0.22);
    for (let row = 0; row < rows; row++) {
      let x = x0 + rand() * 0.3;
      while (x < x1) {
        const w = 0.32 + rand() * 0.34;
        out.push({ p: [x + w / 2, 0.11 + row * 0.22, z + (rand() - 0.5) * 0.06], s: [w * 0.96, 0.2 + rand() * 0.04, 0.42 + rand() * 0.1], r: (rand() - 0.5) * 0.08, c: PIERRES[Math.floor(rand() * 4)] });
        x += w;
      }
    }
    // pierres de couronnement, posées de chant
    for (let x = x0; x < x1; x += 0.19) out.push({ p: [x, h + 0.1, z], s: [0.14, 0.26 + rand() * 0.08, 0.36], r: (rand() - 0.5) * 0.3, c: PIERRES[Math.floor(rand() * 4)] });
    return out;
  }, [z, x0, x1, h, seed]);
  return <group>{stones.map((s, k) => <Box key={k} p={s.p} r={[0, 0, s.r]} s={s.s} c={s.c} shadow={k % 3 === 0} />)}</group>;
};

const Aubepine: React.FC<{ p: Vec3; t: number }> = ({ p, t }) => (
  <At p={p}>
    <Cyl p={[0.1, 0.8, 0]} r={[0, 0, -0.18]} s={[0.16, 1.7, 0.16]} c="#2a2420" seg8 />
    {[[0.35, 1.6, 0, 0.9, -0.9], [-0.1, 1.7, 0.1, 0.8, 0.5], [0.5, 2.1, -0.1, 1.2, -1.25], [0.9, 2.5, 0, 0.9, -1.45], [0.2, 2.2, 0.2, 0.7, 0.2]].map(([x, y, z, l, a], k) => (
      <group key={k} position={[x, y, z]} rotation={[0, k * 1.3, a]}>
        <Cyl p={[0, l / 2, 0]} s={[0.05, l, 0.05]} c="#2a2420" seg8 />
        <Ball p={[0, l, 0]} s={[0.55, 0.3, 0.5]} c={k % 2 ? '#1f3a30' : '#28463a'} ico />
      </group>
    ))}
    <group rotation={[0, 0, Math.sin(t * 0.8) * 0.01]}>
      <Ball p={[1.2, 2.75, 0]} s={[1.0, 0.42, 0.8]} c="#233f34" ico />
      <Ball p={[1.9, 2.55, 0.2]} s={[0.7, 0.3, 0.6]} c="#1f3a30" ico />
    </group>
  </At>
);

const Chaumiere: React.FC<{ p: Vec3; lit: boolean }> = ({ p, lit }) => (
  <At p={p}>
    <Box p={[0, 1.2, 0]} s={[6.4, 2.4, 4.2]} c="#dcdfe2" />
    {/* toit de chaume, arrondi */}
    <mesh position={[0, 3.1, 0]} rotation={[0, Math.PI / 4, 0]} scale={[4.9, 1.9, 3.5]} castShadow>
      <coneGeometry args={[1, 1, 4]} />
      <meshStandardMaterial color="#8a7a4e" flatShading />
    </mesh>
    <Box p={[0, 2.45, 0]} s={[6.9, 0.22, 4.7]} c="#7a6c44" />
    <Box p={[2.2, 3.4, 0]} s={[0.7, 1.5, 0.7]} c="#c9ccd0" />
    {/* porte verte, fenêtres */}
    <Box p={[0.4, 0.95, 2.11]} s={[0.95, 1.9, 0.06]} c="#2f6b4a" />
    <Ball p={[0.72, 0.95, 2.16]} s={0.04} c="#c9a24a" />
    {[-1.9, 2.2].map(x => (
      <group key={x}>
        <Box p={[x, 1.35, 2.11]} s={[1.0, 0.95, 0.05]} c={lit ? '#ffb964' : '#101626'} glow={lit} />
        <Box p={[x, 1.35, 2.14]} s={[0.06, 0.95, 0.03]} c="#f2f2ee" />
        <Box p={[x, 1.35, 2.14]} s={[1.0, 0.06, 0.03]} c="#f2f2ee" />
        <Box p={[x, 0.84, 2.16]} s={[1.14, 0.07, 0.14]} c="#b9bcc0" />
      </group>
    ))}
    {lit && <pointLight position={[-1.9, 1.4, 3.0]} color="#ffa850" intensity={6} distance={9} decay={1.8} />}
    {lit && <pointLight position={[2.2, 1.4, 3.0]} color="#ffa850" intensity={4.5} distance={8} decay={1.8} />}
    {lit && [-1.9, 2.2].map(x => <Halo key={x} p={[x, 1.35, 2.3]} s={3.2} c="#ff9a3c" o={0.26} />)}
    {/* fumée de la cheminée */}
    {[0, 1, 2].map(k => <Halo key={k} p={[2.2 + k * 0.35, 4.5 + k * 0.7, 0]} s={1.1 + k * 0.5} c="#8fa4c8" o={0.1} />)}
  </At>
);

const Chemin: React.FC<SetProps> = ({ t, variant }) => {
  const touffes = useMemo(() => {
    const rand = rng(5);
    return Array.from({ length: 140 }, () => ({ x: -30 + rand() * 60, z: -14 + rand() * 26, s: 0.18 + rand() * 0.3 })).filter(h => Math.abs(h.z - 0.1) > 2.4);
  }, []);
  const herbes = useMemo(() => {
    const rand = rng(77);
    return Array.from({ length: 260 }, () => {
      const side = rand();
      const z = side < 0.4 ? -1.35 + rand() * 0.25 : side < 0.8 ? 1.5 + rand() * 0.25 : side < 0.9 ? -2.1 - rand() * 0.4 : 2.35 + rand() * 0.4;
      return { x: -16 + rand() * 32, z, s: 0.25 + rand() * 0.45, a: (rand() - 0.5) * 0.5 };
    });
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color="#173a2c" />
      </mesh>
      {/* le chemin de terre, deux ornières, de l'herbe au milieu */}
      <Box p={[0, 0.01, 0.1]} s={[140, 0.02, 2.6]} c="#4a443c" />
      <Box p={[0, 0.022, 0.1]} s={[140, 0.006, 0.5]} c="#2c4a3a" shadow={false} />
      {[-0.75, 0.95].map(z => <Box key={z} p={[0, 0.021, z]} s={[140, 0.004, 0.34]} c="#3a352e" shadow={false} />)}
      <Muret z={-1.7} x0={-34} x1={34} seed={11} />
      <Muret z={2.0} x0={-34} x1={-9} seed={23} />
      <Muret z={2.0} x0={-5.5} x1={34} seed={29} />
      {/* barrière de bois dans la brèche du muret sud */}
      {[-8.9, -5.6].map(x => <Cyl key={x} p={[x, 0.6, 2.0]} s={[0.07, 1.2, 0.07]} c="#3a2e26" seg8 />)}
      {[0.4, 0.75, 1.05].map(y => <Box key={y} p={[-7.25, y, 2.0]} s={[3.3, 0.07, 0.05]} c="#4a3a2e" />)}
      <Aubepine p={[-5, 0, -3.6]} t={t} />
      {/* pierre levée */}
      <Box p={[3.5, 0.9, -4.2]} r={[0.05, 0.3, -0.07]} s={[0.55, 1.9, 0.32]} c="#666c76" />
      <Chaumiere p={[10, 0, -7]} lit={variant !== 1} />
      {/* touffes d'herbe, joncs */}
      {touffes.map((h, k) => <Cone key={k} p={[h.x, h.s / 2, h.z]} s={[h.s * 0.5, h.s, h.s * 0.5]} c={k % 2 ? '#24463a' : '#2c5244'} shadow={false} />)}
      {/* collines */}
      <Ball p={[-40, -6, -70]} s={[60, 16, 30]} c="#182e2a" ico />
      <Ball p={[35, -8, -85]} s={[70, 22, 30]} c="#14282a" ico />
      <Ball p={[0, -10, -110]} s={[90, 24, 30]} c="#10222a" ico />
      {/* flaques qui renvoient la lune */}
      {[[-3.4, -0.7, 0.9], [1.9, 0.95, 0.7], [5.2, -0.6, 1.1], [-8.5, 0.9, 0.8]].map(([x, z, r], k) => (
        <mesh key={k} rotation={[-Math.PI / 2, 0, k]} position={[x, 0.026, z]} scale={[r, r * 0.42, 1]}>
          <circleGeometry args={[0.5, 20]} />
          <meshBasicMaterial color="#5f86c4" transparent opacity={0.55} />
        </mesh>
      ))}
      {/* hautes herbes au pied des murets */}
      {herbes.map((h, k) => <Cone key={'h' + k} p={[h.x, h.s / 2, h.z]} r={[0, 0, h.a]} s={[0.035, h.s, 0.035]} c={k % 3 ? '#2f5a48' : '#3d6c56'} shadow={false} />)}
      {/* arbre mort, piquets : des silhouettes au premier plan */}
      <At p={[6.5, 0, 3.6]}>
        <Cyl p={[0, 1.3, 0]} r={[0, 0, 0.1]} s={[0.2, 2.7, 0.2]} c="#14100e" seg8 />
        {[[0.2, 2.4, 0.9, -0.8], [-0.3, 2.2, 1.1, 0.9], [0.1, 2.9, 1.0, -0.2], [-0.1, 2.7, 0.8, 0.5]].map(([x, y, l, a], k) => (
          <group key={k} position={[x, y, 0]} rotation={[0, k * 1.1, a]}><Cyl p={[0, l / 2, 0]} s={[0.06, l, 0.06]} c="#14100e" seg8 /><Cyl p={[0.1, l, 0]} r={[0, 0, -0.9]} s={[0.03, l * 0.6, 0.03]} c="#14100e" seg8 /></group>
        ))}
      </At>
      <Halo p={[-60, 100, -200]} s={150} c="#8fb0e8" o={0.22} />
      <Brume t={t} n={30} box={[-18, 18, -9, 6]} o={0.2} />
      <Brume t={t} n={10} box={[-14, 14, -0.9, 1.1]} c="#9fc0ee" o={0.12} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------
// L'intérieur de la chaumière
const X0 = -3, X1 = 3, Z0 = -2.6, HGT = 2.6;
const WX = -0.6, WY = 1.5, WW = 1.1, WH = 1.1; // la fenêtre du fond
const MUR = '#8f8776';

const Interieur: React.FC<SetProps> = ({ t, variant }) => {
  const feu = variant === 0 || variant === undefined ? 1 : 0.22;
  const open = variant === 2;
  const fl = 1 + Math.sin(t * 9) * 0.07 + Math.sin(t * 23) * 0.04;
  return (
    <group>
      {/* plancher */}
      <Box p={[0, -0.05, 0.2]} s={[X1 - X0, 0.1, 5.6]} c="#5a4636" />
      {Array.from({ length: 8 }, (_, k) => <Box key={k} p={[X0 + 0.4 + k * 0.75, 0.003, 0.2]} s={[0.02, 0.005, 5.6]} c="#3e3024" shadow={false} />)}
      {/* mur du fond, percé de la fenêtre */}
      <Box p={[(X0 + WX - WW / 2) / 2, HGT / 2, Z0 - 0.15]} s={[WX - WW / 2 - X0, HGT, 0.3]} c={MUR} />
      <Box p={[(X1 + WX + WW / 2) / 2, HGT / 2, Z0 - 0.15]} s={[X1 - WX - WW / 2, HGT, 0.3]} c={MUR} />
      <Box p={[WX, (WY - WH / 2) / 2, Z0 - 0.15]} s={[WW, WY - WH / 2, 0.3]} c={MUR} />
      <Box p={[WX, (HGT + WY + WH / 2) / 2, Z0 - 0.15]} s={[WW, HGT - WY - WH / 2, 0.3]} c={MUR} />
      {/* cadre, appui, croisillons ou battants ouverts */}
      <Box p={[WX, WY - WH / 2 - 0.03, Z0 + 0.04]} s={[WW + 0.2, 0.06, 0.2]} c="#6a503a" />
      {[-1, 1].map(s => <Box key={s} p={[WX + s * (WW / 2 + 0.03), WY, Z0 + 0.01]} s={[0.07, WH + 0.1, 0.08]} c="#6a503a" />)}
      <Box p={[WX, WY + WH / 2 + 0.03, Z0 + 0.01]} s={[WW + 0.2, 0.07, 0.08]} c="#6a503a" />
      {!open ? (
        <group>
          <Box p={[WX, WY, Z0 - 0.02]} s={[0.05, WH, 0.04]} c="#6a503a" />
          <Box p={[WX, WY, Z0 - 0.02]} s={[WW, 0.05, 0.04]} c="#6a503a" />
        </group>
      ) : (
        [-1, 1].map(s => (
          <group key={s} position={[WX + s * WW / 2, WY, Z0 + 0.02]} rotation={[0, -s * 1.25, 0]}>
            <Box p={[-s * WW / 4, 0, 0]} s={[WW / 2, WH, 0.03]} c="#6a503a" opacity={1} />
            <Box p={[-s * WW / 4, 0, 0.005]} s={[WW / 2 - 0.1, WH - 0.1, 0.03]} c="#26344e" />
          </group>
        ))
      )}
      {/* dehors : herbe, muret, ciel de nuit et lune */}
      <Box p={[0, -0.02, -9]} s={[40, 0.04, 12.5]} c="#1f3a30" />
      <Box p={[0, 4, -16]} s={[44, 14, 0.2]} c="#16284a" glow />
      <Ball p={[1.2, 3.6, -15.6]} s={[1.1, 1.1, 0.05]} c="#eef2f8" glow />
      <Ball p={[-9, -1.5, -14]} s={[9, 3.4, 2]} c="#122430" ico />
      <Ball p={[8, -1.5, -14]} s={[10, 3.0, 2]} c="#102028" ico />
      <Muret z={-7.5} x0={-9} x1={9} seed={41} h={0.7} />
      {/* murs latéraux, plafond, poutres */}
      <Box p={[X0 - 0.15, HGT / 2, 0.2]} s={[0.3, HGT, 5.6]} c="#857d6c" />
      <Box p={[X1 + 0.15, HGT / 2, 0.2]} s={[0.3, HGT, 5.6]} c="#857d6c" />
      <Box p={[0, HGT + 0.1, 0.2]} s={[X1 - X0 + 0.6, 0.2, 5.6]} c="#3a2c22" />
      {[-1.6, 0.2, 2.0].map(z => <Box key={z} p={[0, HGT - 0.1, z]} s={[X1 - X0, 0.18, 0.16]} c="#33261c" />)}
      {/* l'âtre dans le mur gauche */}
      <At p={[X0, 0, 0.4]}>
        <Box p={[0.2, 0.8, 0]} s={[0.4, 1.6, 2.0]} c="#7a7f88" />
        <Box p={[0.3, 0.55, 0]} s={[0.3, 1.1, 1.2]} c="#141012" />
        <Box p={[0.3, 1.68, 0]} s={[0.6, 0.12, 2.3]} c="#4a3a2c" />
        {[-0.25, 0, 0.25].map((z, k) => <Cyl key={k} p={[0.42, 0.1, z]} r={[Math.PI / 2, 0, 0.4 * (k - 1)]} s={[0.06, 0.5, 0.06]} c="#2a1c14" seg8 />)}
        {[0, 1, 2, 3].map(k => {
          const h = (0.22 + Math.abs(Math.sin(t * 6 + k * 1.9)) * 0.22) * (0.25 + feu * 0.75);
          return <Cone key={k} p={[0.44, 0.14 + h / 2, -0.24 + k * 0.16]} s={[0.07, h, 0.07]} c={k % 2 ? '#ffb23a' : '#ff7a2a'} glow shadow={false} />;
        })}
        <pointLight position={[0.9, 0.5, 0]} color="#ff9440" intensity={(feu > 0.5 ? 22 : 4) * fl} distance={9} decay={1.6} />
        {/* bouilloire, chandelier sur le manteau */}
        <Ball p={[0.3, 1.85, -0.6]} s={[0.12, 0.1, 0.12]} c="#3a3e46" />
        <Cyl p={[0.3, 1.86, 0.5]} s={[0.03, 0.24, 0.03]} c="#e8e2d0" />
      </At>
      {/* le lit contre le mur du fond, à droite */}
      <At p={[1.75, 0, -1.9]}>
        <Box p={[0, 0.22, 0]} s={[2.1, 0.3, 1.0]} c="#4a3626" />
        <Box p={[0, 0.42, 0]} s={[2.0, 0.14, 0.94]} c="#e6e0d2" />
        <Box p={[-0.25, 0.5, 0]} s={[1.45, 0.1, 0.98]} c="#7a2f36" />
        <Box p={[-0.25, 0.555, 0]} s={[1.45, 0.012, 0.3]} c="#c9a24a" shadow={false} />
        <Box p={[0.75, 0.53, 0]} s={[0.42, 0.11, 0.62]} c="#f2eee4" />
        <Box p={[1.06, 0.62, 0]} s={[0.07, 1.1, 1.04]} c="#4a3626" />
        <Box p={[-1.06, 0.4, 0]} s={[0.07, 0.66, 1.04]} c="#4a3626" />
      </At>
      {/* table de nuit */}
      <At p={[0.42, 0, -2.2]}>
        <Box p={[0, 0.3, 0]} s={[0.44, 0.6, 0.4]} c="#5a4230" />
        <Box p={[0, 0.61, 0]} s={[0.5, 0.03, 0.46]} c="#6a503a" />
        <Ball p={[0, 0.38, 0.21]} s={0.025} c="#c9a24a" />
      </At>
      {/* tapis tressé, tabouret, croix de jonc au mur */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, 0.012, 0.3]} receiveShadow>
        <circleGeometry args={[1.15, 28]} />
        <meshStandardMaterial color="#6f3f38" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.4, 0.014, 0.3]}>
        <ringGeometry args={[0.72, 0.84, 28]} />
        <meshStandardMaterial color="#c9a24a" />
      </mesh>
      <Cyl p={[-1.7, 0.2, 1.2]} s={[0.2, 0.4, 0.2]} c="#5a4230" seg8 />
      <Box p={[1.6, 1.9, Z0 + 0.02]} s={[0.4, 0.05, 0.02]} c="#b89a52" />
      <Box p={[1.6, 1.9, Z0 + 0.02]} s={[0.05, 0.4, 0.02]} c="#b89a52" />
      {/* la lune entre par la fenêtre : un carré de lumière au sol */}
      {/* la lune entre par la fenêtre : un rayon dans la poussière */}
      {feu < 0.5 && (
        <group position={[WX, WY, Z0]} rotation={[0.464, 0.11, 0]}>
          {[0.92, 0.6].map((w, k) => (
            <mesh key={k} position={[0, 0, 1.85]} scale={[w, w, 3.7]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color="#7fa4ec" transparent opacity={0.055} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
      {feu < 0.5 && <Halo p={[WX, WY, Z0 - 0.3]} s={2.4} c="#6f9cf0" o={0.1} />}
      {feu < 0.5 && <pointLight position={[WX, 1.6, -1.4]} color="#9db8f0" intensity={1.0} distance={5} decay={1.8} />}
      {/* braises / feu : halo chaud */}
      <Halo p={[X0 + 0.5, 0.35, 0.4]} s={feu > 0.5 ? 3.2 : 1.6} c="#ff7a2a" o={feu > 0.5 ? 0.35 : 0.2} />
      {/* étagère, pots, manteau accroché, seau : de la vie sur les murs */}
      <Box p={[2.0, 1.75, Z0 + 0.1]} s={[1.2, 0.04, 0.2]} c="#4a3626" />
      {[1.55, 1.85, 2.15, 2.4].map((x, k) => <Cyl key={x} p={[x, 1.86 + (k % 2) * 0.02, Z0 + 0.1]} s={[0.07, 0.18 + (k % 2) * 0.05, 0.07]} c={['#7a5a3a', '#4a6a7a', '#8a4a3a', '#6a6a5a'][k]} seg8 />)}
      <Box p={[X1 - 0.03, 1.35, -1.2]} s={[0.06, 0.7, 0.5]} c="#3a4a3a" />
      <Ball p={[X1 - 0.05, 1.75, -1.2]} s={0.035} c="#2a1c14" />
      <Cyl p={[2.5, 0.16, 1.3]} s={[0.17, 0.32, 0.17]} c="#4a4038" seg8 />
      {/* taches et fissures sur la chaux */}
      {[[-2.2, 1.9, 0.5, 0.3], [-1.9, 0.5, 0.8, 0.5], [2.4, 0.9, 0.6, 0.7], [0.9, 2.2, 0.7, 0.25], [-2.6, 1.1, 0.35, 0.6]].map(([x, y, w, h], k) => (
        <Box key={k} p={[x, y, Z0 + 0.004]} s={[w, h, 0.01]} c={k % 2 ? '#827a69' : '#9a917f'} shadow={false} />
      ))}
      <Brume t={t} n={8} box={[-8, 8, -8, -3.4]} o={0.16} />
    </group>
  );
};

export const IRLANDE_SETS: Record<string, SetDef> = {
  chemin: {
    component: Chemin,
    palette: 'lande',
    marks: { chemin: [0, 0, 0], muret: [0, 0.9, -1.7], aubepine: [-5, 0, -3.6], chaumiere: [10, 0, -4.4] },
    shadowBox: 18,
    description:
      'Irish country lane at night under a full moon, running along x (dirt track z∈[-1.2,1.2]) between dry-stone walls (z=-1.7, 0.9 m high, and z=2.0 with a wooden gate at x≈-7). Twisted hawthorn at (-5,0,-3.6), standing stone at (3.5,0,-4.2), whitewashed thatched cottage at (10,0,-7) facing +z with lit windows (variant 1 = dark). Hills, ground mist. Moon toward -z.',
  },
  chaumiere: {
    component: Interieur,
    palette: 'chaumiere',
    interior: true,
    marks: { fenetre: [-0.6, 0, -1.9], lit: [1.75, 0.5, -1.9], atre: [-2.2, 0, 0.4], centre: [0, 0, 0.4] },
    room: { min: [-2.8, 0.1, -2.4], max: [2.8, 2.4, 40] },
    shadowBox: 7,
    description:
      'Inside the cottage: limewashed room x∈[-3,3], z∈[-2.6,3], ceiling 2.6, open toward +z. Real window in the back wall (centre (-0.6,1.5,-2.6), 1.1×1.1) looking onto moonlit grass (place props outside at z≈-3.6). Bed against the back wall on the right (head at x=2.4, mattress top y=0.5, z=-1.9), bedside table at (0.42,0,-2.2) (top y=0.63), hearth in the left wall (x=-3, z=0.4), braided rug. variant 0 = fire bright, window shut; 1 = night, embers, window shut; 2 = night, window open (use time "chaumiereNuit" for 1 and 2).',
  },
};

export const IRLANDE_PROPS: Record<string, BatchProp> = { banshee: Banshee, peigne: Peigne, pince: Pince };
