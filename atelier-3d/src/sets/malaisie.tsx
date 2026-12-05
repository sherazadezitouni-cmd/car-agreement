// Décors et accessoires de « L'Heure des Légendes » — Malaisie (épisode de la Pontianak).
//   kampung : la cour d'une maison de bois sur pilotis, la nuit, au bord de la jungle. La maison est en (0, 0, -6),
//             plancher à y = 1.3, façade vers +z (z = -3.5) : porte à x = 1.5 avec un escalier qui descend jusqu'à
//             (1.5, 0, -1.4), fenêtre à volets à x = -1.6 (centre y 2.5). variant 0 = fenêtre allumée, 1 = éteinte.
//             Cour de terre battue |x| < 8, z -2..9 ; frangipanier en fleurs à (5, 0, 1.5) ; bananiers à (-5.5, 0, 0.5) ;
//             niche et gamelle à (-3.2, 0, 2.5) ; jungle (palmiers, grands arbres) tout autour. Lune vers -z.
//             Repères : cour [0,0,3], escalier [1.5,0,-1.2], bananiers [-5.5,0,1.2], frangipanier [5,0,2.4].
//   rumah   : l'intérieur, une pièce de planches x∈[-3,3], z∈[-2.6,3], plafond 2.8, 4e mur ouvert vers +z.
//             Porte sur le mur droit (x = 3, z = 0 ; poignée (2.9, 1.05, -0.4), verrou au-dessus), fenêtre à
//             volets fermés au fond (centre (-1.2, 1.5, -2.6)), natte et oreiller à (-1.5, 0, -1.3), petite table
//             et lampe à pétrole à (0.6, 0, -1.9). variant 0 = lampe allumée, 1 = lampe éteinte (lune entre les lattes).
//   chien (accessoire) : chien de village. spec : mood 'howl' (assis, museau levé) | 'whine' (aplati, tête basse) | autre = debout.
//   parfum (accessoire) : volutes pâles et pétales qui glissent au ras du sol depuis `pos` vers -x (sous une porte).
//   pontianak : la même silhouette que `llorona` (robe blanche, longs cheveux noirs) : voir mexique.tsx pour les réglages.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, rng } from './kit';
import { Llorona } from './mexique';

const TERRE = '#2a2622';
const BOIS = '#5a3d2a';
const BOIS_2 = '#4a3122';
const BOIS_CLAIR = '#6e4c34';
const FEUILLE = '#1c3a2a';
const FEUILLE_2 = '#234632';

function softTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.4)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const Palmier: React.FC<{ p: Vec3; h: number; lean?: number; t: number; k: number }> = ({ p, h, lean = 0.08, t, k }) => (
  <At p={p} r={[0, k * 1.3, lean]}>
    <Cyl p={[0, h / 2, 0]} s={[0.16, h, 0.16]} c="#3a2e26" seg8 />
    <group position={[0, h, 0]} rotation={[0, 0, Math.sin(t * 0.7 + k) * 0.03]}>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 8, 0]}>
          <Box p={[0, -0.25, 1.2]} r={[0.5, 0, 0]} s={[0.5, 0.05, 2.6]} c={i % 2 ? FEUILLE : FEUILLE_2} />
        </group>
      ))}
      <Ball p={[0, -0.2, 0]} s={0.28} c="#3a2e1c" />
    </group>
  </At>
);

const Bananier: React.FC<{ p: Vec3; s?: number; t: number; k: number }> = ({ p, s = 1, t, k }) => (
  <At p={p} s={s} r={k}>
    <Cyl p={[0, 1.1, 0]} s={[0.14, 2.2, 0.14]} c="#4a6a3c" seg8 />
    {Array.from({ length: 6 }, (_, i) => (
      <group key={i} rotation={[0, i * 1.05, 0]}>
        <group position={[0, 2.1, 0]} rotation={[0.9 + (i % 2) * 0.35 + Math.sin(t * 0.9 + i + k) * 0.03, 0, 0]}>
          <Ball p={[0, 0.95, 0]} s={[0.36, 1.0, 0.03]} c={i % 2 ? '#2f5a3a' : '#386844'} />
        </group>
      </group>
    ))}
  </At>
);

const GrandArbre: React.FC<{ p: Vec3; s: number; c: string }> = ({ p, s, c }) => (
  <At p={p} s={s}>
    <Cyl p={[0, 3, 0]} s={[0.4, 6, 0.4]} c="#2a2019" seg8 />
    <Ball p={[0, 7, 0]} s={[3.2, 2.6, 3.2]} c={c} ico />
    <Ball p={[1.8, 5.6, 0.6]} s={[2.0, 1.6, 2.0]} c={c} ico />
    <Ball p={[-1.6, 5.9, -0.5]} s={[2.1, 1.7, 2.1]} c={c} ico />
  </At>
);

// Frangipanier : branches tordues, bouquets de fleurs blanches au cœur jaune.
const Frangipanier: React.FC<{ p: Vec3 }> = ({ p }) => {
  const fleurs = useMemo(() => {
    const rand = rng(13);
    return Array.from({ length: 60 }, () => ({ p: [(rand() - 0.5) * 3.4, 2.4 + rand() * 1.6, (rand() - 0.5) * 3.0] as Vec3, s: 0.045 + rand() * 0.03 }));
  }, []);
  return (
    <At p={p}>
      <Cyl p={[0, 0.9, 0]} r={[0, 0, 0.1]} s={[0.16, 1.8, 0.16]} c="#6a6258" seg8 />
      {[[0.7, 0.6, 0], [-0.7, -0.7, 0.3], [0.2, 0.5, 1.8], [-0.1, -0.5, -1.9], [0.9, 0.9, 3.4]].map(([x, a, ry], k) => (
        <group key={k} position={[0, 1.7, 0]} rotation={[0, ry, a]}>
          <Cyl p={[0, 0.7, 0]} s={[0.09, 1.5, 0.09]} c="#6a6258" seg8 />
          <Ball p={[0, 1.5, 0]} s={[0.7, 0.35, 0.7]} c="#2a4a34" ico />
        </group>
      ))}
      {fleurs.map((f, k) => (
        <group key={k} position={f.p}>
          <Ball s={[f.s, f.s * 0.5, f.s]} c="#f6f2e6" glow shadow={false} />
          <Ball p={[0, f.s * 0.2, 0]} s={f.s * 0.4} c="#f2c84a" glow shadow={false} />
        </group>
      ))}
      {/* fleurs tombées */}
      {[[0.8, 0.9], [-0.6, 1.2], [1.3, -0.3], [-1.1, -0.6], [0.2, 1.6]].map(([x, z], k) => <Ball key={k} p={[x, 0.03, z]} s={[0.08, 0.03, 0.08]} c="#f6f2e6" glow shadow={false} />)}
    </At>
  );
};

// La maison sur pilotis, vue de dehors.
const Maison: React.FC<{ lit: boolean }> = ({ lit }) => {
  const F = 1.3; // plancher
  return (
    <At p={[0, 0, -6]}>
      {[[-3.2, -2.2], [3.2, -2.2], [-3.2, 2.2], [3.2, 2.2], [0, 2.2], [0, -2.2]].map(([x, z], k) => <Cyl key={k} p={[x, F / 2, z]} s={[0.13, F, 0.13]} c={BOIS_2} seg8 />)}
      <Box p={[0, F, 0]} s={[7.4, 0.16, 5.4]} c={BOIS_2} />
      <Box p={[0, F + 1.25, 0]} s={[7, 2.5, 5]} c={BOIS} />
      {Array.from({ length: 9 }, (_, k) => <Box key={k} p={[-3.2 + k * 0.8, F + 1.25, 2.51]} s={[0.04, 2.5, 0.02]} c={BOIS_2} />)}
      {/* toit à forte pente, larges débords */}
      <mesh position={[0, F + 3.6, 0]} rotation={[0, Math.PI / 4, 0]} scale={[6.2, 2.4, 4.6]} castShadow receiveShadow>
        <coneGeometry args={[1, 1, 4]} />
        <meshStandardMaterial color="#3a2a24" flatShading />
      </mesh>
      <Box p={[0, F + 2.55, 0]} s={[8.2, 0.12, 6.2]} c="#30221c" />
      {/* véranda et escalier */}
      <Box p={[0, F, 3.1]} s={[7.4, 0.12, 1.2]} c={BOIS_CLAIR} />
      {[-3.6, -1.2, 0.6, 2.4, 3.6].map((x, k) => <Box key={k} p={[x, F + 0.45, 3.65]} s={[0.08, 0.9, 0.08]} c={BOIS_2} />)}
      <Box p={[-1.5, F + 0.9, 3.65]} s={[4.3, 0.07, 0.07]} c={BOIS_2} />
      <Box p={[3.0, F + 0.9, 3.65]} s={[1.3, 0.07, 0.07]} c={BOIS_2} />
      {[0, 1, 2, 3, 4].map(k => <Box key={k} p={[1.5, F - 0.13 - k * 0.26, 3.9 + k * 0.3]} s={[1.3, 0.1, 0.32]} c={BOIS_CLAIR} />)}
      {/* porte et fenêtre à volets */}
      <Box p={[1.5, F + 1.0, 2.52]} s={[0.95, 2.0, 0.06]} c="#3a241a" />
      <Ball p={[1.85, F + 1.0, 2.58]} s={0.05} c="#c9a24a" />
      <Box p={[-1.6, F + 1.2, 2.52]} s={[1.3, 1.1, 0.05]} c={lit ? '#ffb055' : '#0e1220'} glow={lit} />
      {[0, 1, 2, 3, 4, 5].map(k => <Box key={k} p={[-1.6, F + 0.75 + k * 0.18, 2.56]} s={[1.3, 0.05, 0.03]} c={BOIS_2} />)}
      <Box p={[-1.6, F + 1.2, 2.56]} s={[0.06, 1.1, 0.04]} c={BOIS_2} />
      {lit && <pointLight position={[-1.6, F + 1.2, 3.4]} color="#ffa64a" intensity={10} distance={9} decay={2} />}
    </At>
  );
};

const Kampung: React.FC<SetProps> = ({ t, variant }) => {
  const tex = useMemo(softTexture, []);
  const jungle = useMemo(() => {
    const rand = rng(37);
    const out: { p: Vec3; s: number; kind: number; c: string }[] = [];
    for (let i = 0; i < 150; i++) {
      const x = -60 + rand() * 120, z = -55 + rand() * 80;
      if (Math.abs(x) < 9.5 && z > -11 && z < 14) continue;
      out.push({ p: [x, 0, z], s: 0.8 + rand() * 1.1, kind: rand(), c: rand() < 0.5 ? '#16302a' : '#1b382c' });
    }
    return out;
  }, []);
  const herbes = useMemo(() => {
    const rand = rng(3);
    return Array.from({ length: 50 }, () => ({ p: [-9 + rand() * 18, 0, -2 + rand() * 13] as Vec3, s: 0.2 + rand() * 0.35 })).filter(h => Math.abs(h.p[0]) > 3.2 || h.p[2] > 6);
  }, []);
  const brume = useMemo(() => {
    const rand = rng(8);
    return Array.from({ length: 16 }, () => ({ x: -14 + rand() * 28, z: -2 + rand() * 14, y: 0.15 + rand() * 0.5, s: 4 + rand() * 6, v: 0.08 + rand() * 0.15 }));
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color={TERRE} />
      </mesh>
      {/* cour de terre battue, plus claire */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 3]} receiveShadow>
        <circleGeometry args={[8.5, 28]} />
        <meshStandardMaterial color="#3a332c" />
      </mesh>
      <Maison lit={variant !== 1} />
      <Frangipanier p={[5, 0, 1.5]} />
      {[[-5.5, 0.5, 1], [-6.6, 1.4, 0.8], [-4.8, -0.6, 0.9], [-6.2, -0.4, 1.1]].map(([x, z, s], k) => <Bananier key={k} p={[x, 0, z]} s={s} t={t} k={k} />)}
      {/* niche et gamelle */}
      <At p={[-3.2, 0, 2.5]} r={0.5}>
        <Box p={[0, 0.35, 0]} s={[0.9, 0.7, 1.0]} c={BOIS_CLAIR} />
        <mesh position={[0, 0.85, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.8, 0.4, 0.86]} castShadow>
          <coneGeometry args={[1, 1, 4]} />
          <meshStandardMaterial color="#3a2a24" flatShading />
        </mesh>
        <Box p={[0, 0.28, 0.51]} s={[0.42, 0.5, 0.02]} c="#120c08" />
        <Cyl p={[0.8, 0.05, 0.7]} s={[0.14, 0.08, 0.14]} c="#8a8f96" />
      </At>
      {/* jarre et fagot près de l'escalier */}
      <Ball p={[3.4, 0.35, -1.8]} s={[0.32, 0.38, 0.32]} c="#7a4a34" />
      {herbes.map((h, k) => <Cone key={k} p={[h.p[0], h.s / 2, h.p[2]]} s={[h.s * 0.5, h.s, h.s * 0.5]} c={k % 2 ? '#22382a' : '#2a4230'} shadow={false} />)}
      {jungle.map((j, k) => (j.kind < 0.45 ? <Palmier key={k} p={j.p} h={6 + j.s * 4} t={t} k={k} /> : <GrandArbre key={k} p={j.p} s={j.s * 1.2} c={j.c} />))}
      {brume.map((m, k) => (
        <mesh key={k} position={[m.x + t * m.v, m.y, m.z]} rotation={[-Math.PI / 2, 0, k]} scale={[m.s, m.s * 0.55, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={tex} color="#b5c8d8" transparent opacity={0.14} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// L'intérieur.
const X0 = -3, X1 = 3, Z0 = -2.6, HGT = 2.8;
const Rumah: React.FC<SetProps> = ({ t, variant }) => {
  const on = variant !== 1;
  const fl = 1 + Math.sin(t * 8) * 0.05 + Math.sin(t * 21) * 0.03;
  return (
    <group>
      {/* plancher de lattes */}
      <Box p={[0, -0.05, 0.2]} s={[X1 - X0, 0.1, 5.6]} c="#5e4230" />
      {Array.from({ length: 8 }, (_, k) => <Box key={k} p={[X0 + 0.4 + k * 0.75, 0.003, 0.2]} s={[0.02, 0.005, 5.6]} c="#3e2a1e" />)}
      {/* murs de planches */}
      <Box p={[0, HGT / 2, Z0 - 0.1]} s={[X1 - X0, HGT, 0.2]} c={BOIS} />
      <Box p={[X0 - 0.1, HGT / 2, 0.2]} s={[0.2, HGT, 5.6]} c={BOIS_2} />
      <Box p={[X1 + 0.1, HGT / 2, 0.2]} s={[0.2, HGT, 5.6]} c={BOIS_2} />
      {Array.from({ length: 10 }, (_, k) => <Box key={k} p={[X0 + 0.3 + k * 0.6, HGT / 2, Z0 + 0.005]} s={[0.025, HGT, 0.01]} c={BOIS_2} />)}
      <Box p={[0, HGT + 0.1, 0.2]} s={[X1 - X0, 0.2, 5.6]} c="#2e2018" />
      {[-1.8, 0, 1.8].map(x => <Box key={x} p={[x, HGT - 0.1, 0.2]} s={[0.16, 0.18, 5.6]} c="#241812" />)}
      {/* fenêtre du fond : volets fermés, la lune passe entre les lattes */}
      <Box p={[-1.2, 1.5, Z0 + 0.01]} s={[1.2, 1.1, 0.02]} c="#9fb8e8" glow />
      {[0, 1, 2, 3, 4, 5, 6].map(k => <Box key={k} p={[-1.2, 1.02 + k * 0.16, Z0 + 0.03]} s={[1.24, 0.12, 0.03]} c={BOIS_2} />)}
      <Box p={[-1.2, 1.5, Z0 + 0.04]} s={[0.07, 1.16, 0.04]} c="#2e2018" />
      {/* porte sur le mur droit, poignée et verrou */}
      <Box p={[X1 - 0.02, 1.02, 0]} s={[0.06, 2.04, 1.0]} c="#3a241a" />
      <Box p={[X1 - 0.06, 1.02, 0]} s={[0.02, 1.9, 0.04]} c="#2a1810" />
      <Ball p={[X1 - 0.1, 1.05, -0.4]} s={0.05} c="#c9a24a" />
      <Box p={[X1 - 0.08, 1.35, -0.38]} s={[0.04, 0.06, 0.22]} c="#8a8f96" />
      <Box p={[X1 - 0.02, 0.02, 0]} s={[0.1, 0.04, 0.96]} c="#9fb8e8" glow />
      {/* natte, oreiller, couverture */}
      <Box p={[-1.5, 0.03, -1.3]} s={[1.0, 0.05, 2.0]} c="#b89a62" />
      <Box p={[-1.5, 0.1, -2.05]} s={[0.6, 0.12, 0.35]} c="#e6dcc6" />
      <Box p={[-1.5, 0.08, -0.9]} r={[0, 0.1, 0]} s={[0.95, 0.07, 1.1]} c="#7a3a3a" />
      {/* table basse et lampe à pétrole */}
      <At p={[0.6, 0, -1.9]}>
        <Box p={[0, 0.36, 0]} s={[0.7, 0.05, 0.5]} c={BOIS_CLAIR} />
        {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z], k) => <Box key={k} p={[x, 0.18, z]} s={[0.05, 0.36, 0.05]} c={BOIS_2} />)}
        <Cyl p={[0, 0.44, 0]} s={[0.08, 0.1, 0.08]} c="#6a5a3a" />
        <Cyl p={[0, 0.58, 0]} s={[0.055, 0.2, 0.055]} c={on ? '#ffd9a0' : '#3a4250'} glow={on} />
        <Cyl p={[0, 0.7, 0]} s={[0.03, 0.04, 0.03]} c="#3a3a3a" />
        {on && <pointLight position={[0, 0.75, 0.1]} color="#ffa24a" intensity={7 * fl} distance={8} decay={1.6} />}
        <Cyl p={[0.24, 0.42, 0.1]} s={[0.05, 0.08, 0.05]} c="#d9d2c0" />
      </At>
      {/* étoffe accrochée, panier */}
      <Box p={[1.8, 1.7, Z0 + 0.03]} s={[0.9, 1.1, 0.02]} c="#7a4a5a" />
      <Box p={[1.8, 1.7, Z0 + 0.04]} s={[0.9, 0.12, 0.02]} c="#d9b45a" />
      <Cyl p={[-2.4, 0.2, 0.9]} s={[0.3, 0.4, 0.3]} c="#9a7a4a" seg8 />
      {/* la lune qui passe entre les lattes : des raies au sol quand la lampe est éteinte */}
      {!on && [0, 1, 2, 3].map(k => (
        <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[-1.2, 0.012, -1.6 + k * 0.42]}>
          <planeGeometry args={[1.3, 0.09]} />
          <meshBasicMaterial color="#8fa8d8" transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// Chien de village.
export const Chien: BatchProp = ({ spec, t }) => {
  const mood = String(spec.mood ?? '');
  const c = String(spec.color ?? '#a8875a');
  const howl = mood === 'howl', whine = mood === 'whine';
  const bodyY = whine ? 0.2 : 0.42;
  const tremble = whine ? Math.sin(t * 22) * 0.008 : 0;
  return (
    <group position={[tremble, 0, 0]}>
      {/* corps : assis (hurle), aplati (gémit) ou debout */}
      <group position={[0, bodyY, 0]} rotation={[howl ? -0.7 : 0, 0, 0]}>
        <Ball s={[0.16, 0.16, 0.34]} c={c} />
        {/* pattes */}
        {[[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]].map(([x, z], k) => (
          <Cyl key={k} p={[x, whine ? -0.1 : -0.24, z + (whine ? (z > 0 ? 0.16 : -0.1) : 0)]} r={[whine ? (z > 0 ? -1.3 : 1.2) : howl && z < 0 ? 1.2 : 0, 0, 0]} s={[0.035, whine ? 0.3 : 0.36, 0.035]} c={c} seg8 />
        ))}
        {/* queue : entre les pattes quand il gémit */}
        <Cyl p={[0, whine ? -0.06 : 0.1, -0.38]} r={[whine ? 2.2 : 0.7, 0, 0]} s={[0.022, 0.26, 0.022]} c={c} seg8 />
        {/* cou et tête */}
        <group position={[0, 0.1, 0.3]} rotation={[howl ? -0.5 + Math.sin(t * 1.4) * 0.05 : whine ? 0.75 : 0, 0, 0]}>
          <Ball p={[0, 0.12, 0.06]} s={[0.12, 0.12, 0.13]} c={c} />
          <Box p={[0, 0.09, 0.2]} s={[0.08, 0.07, 0.16]} c={c} />
          <Ball p={[0, 0.1, 0.285]} s={0.022} c="#0a0a0a" />
          {howl && <Box p={[0, 0.045, 0.2]} r={[0.4, 0, 0]} s={[0.06, 0.02, 0.13]} c="#2a1414" />}
          {[-1, 1].map(s => <Cone key={s} p={[s * 0.08, whine ? 0.16 : 0.24, 0.02]} r={[whine ? -1.1 : 0, 0, s * (whine ? 0.9 : 0.2)]} s={[0.04, 0.1, 0.03]} c="#6e5638" />)}
          {[-1, 1].map(s => <Ball key={'e' + s} p={[s * 0.055, 0.15, 0.16]} s={0.016} c="#0a0a0a" />)}
        </group>
      </group>
    </group>
  );
};

// Le parfum : volutes pâles au ras du sol et quelques pétales.
export const Parfum: BatchProp = ({ spec, t }) => {
  const tex = useMemo(softTexture, []);
  const at = Number(spec.at ?? 0);
  const k = Math.max(0, Math.min(1, (t - at) / 1.5));
  return (
    <group>
      {[0, 1, 2, 3, 4, 5].map(i => {
        const f = ((t - at) * 0.22 + i / 6) % 1;
        return (
          <mesh key={i} position={[-f * 2.2, 0.12 + f * 0.5 + Math.sin(t * 1.3 + i) * 0.05, (i % 3 - 1) * 0.22 + Math.sin(t + i) * 0.06]} rotation={[0, Math.PI / 2 + 0.5, 0]} scale={0.5 + f * 0.9}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={tex} color="#fff3d6" transparent opacity={0.7 * k * (1 - f)} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
      {[0, 1, 2].map(i => {
        const f = Math.max(0, Math.min(1, (t - at - 0.4 - i * 0.5) / 1.6));
        return <Ball key={i} p={[-f * (0.5 + i * 0.3), 0.025, (i - 1) * 0.25]} s={[0.05 * (f > 0 ? 1 : 0.001), 0.012, 0.05 * (f > 0 ? 1 : 0.001)]} c="#f6f2e6" glow shadow={false} />;
      })}
    </group>
  );
};

export const MALAISIE_SETS: Record<string, SetDef> = {
  kampung: {
    component: Kampung,
    palette: 'jungle',
    marks: { cour: [0, 0, 3], escalier: [1.5, 0, -1.2], bananiers: [-5.5, 0, 1.2], frangipanier: [5, 0, 2.4] },
    shadowBox: 18,
    description:
      'Malay kampung yard at night at the jungle edge: wooden stilt house at (0,0,-6), floor y=1.3, front wall z=-3.5 facing +z with a door at x=1.5 (stairs down to (1.5,0,-1.4)) and a shuttered window at x=-1.6 (centre y 2.5; variant 1 = dark). Packed-earth yard |x|<8, z -2..9; flowering frangipani at (5,0,1.5); banana trees around (-5.5,0,0.5); kennel at (-3.2,0,2.5); palms and tall trees all around. Moon toward -z.',
  },
  rumah: {
    component: Rumah,
    palette: 'rumah',
    interior: true,
    marks: { porte: [2.35, 0, 0], natte: [-1.5, 0, -1.0], centre: [0, 0, 0.4] },
    room: { min: [-2.85, 0.1, -2.4], max: [2.85, 2.65, 40] },
    shadowBox: 6,
    description:
      'Inside the stilt house: plank room x∈[-3,3], z∈[-2.6,3], ceiling 2.8, open toward +z. Door on the right wall (x=3, z=0; handle (2.9,1.05,-0.4), bolt above), shuttered window on the back wall (-1.2,1.5,-2.6), sleeping mat at (-1.5,0,-1.3), low table with an oil lamp at (0.6,0,-1.9). variant 1 = lamp out (use time "rumahNuit").',
  },
};

export const MALAISIE_PROPS: Record<string, BatchProp> = { chien: Chien, parfum: Parfum, pontianak: Llorona };
