// Décors et accessoires de « L'Heure des Légendes » — Mexique (épisode de la Llorona).
//   riviere : une rivière la nuit au bord d'un village mexicain. La rivière coule le long de x, entre z = -4 et z = +4
//             (eau à y = -0.55, berges en pente). Vieux pont de pierre en x = 0 : tablier plat à y = 1.4 de z -4.6 à
//             +4.6, rampes jusqu'au sol (z ±8), parapets de 0.8 m. Rive sud (z > 4) : le village (maisons d'adobe,
//             fenêtres allumées, église au clocher à (-16, 0, 20)), un réverbère au bout du pont (1.6, 0, 8.6).
//             Rive nord (z < -4) : sauvage, roseaux, agaves, un grand ahuehuete (cyprès) à (7, 0, -7) ; le rocher où
//             elle s'assoit à (-5, 0, -5). La lune est vers -z. Repères : pont [0,1.4,0], berge [-5,0,-5],
//             rue [3,0,11], rive_sud [-5,0,4.6].
//   couvent : la cellule d'un moine au XVIe siècle : pièce de pierre x∈[-2.5,2.5], z∈[-2,3], plafond 3, 4e mur ouvert
//             vers +z. Table d'écriture à (0, 0, -0.9) avec bougie, livre ouvert et plume ; fenêtre en arc au fond
//             (centre (1.4, 1.7, -2)) qui donne sur la nuit. Repère : table [0,0,-0.2] (assis face au fond = rot 180).
//   tenochtitlan : la ville sur le lac, la nuit, au XVIe siècle : un canal le long de x (eau y = -0.3, z -2.5..2.5),
//             des maisons blanches à toit plat de chaque côté, des torches ; le grand temple double (pyramide à
//             degrés) au fond à (0, 0, -46) ; volcans enneigés derrière. Repères : quai [-3,0,4], canal [0,-0.3,0].
//   llorona (accessoire) : la pleureuse, robe blanche trempée, longs cheveux noirs, ≈ `size` m (1.8). Face à +z.
//             spec : float (flotte au-dessus du sol), walk (balancement), cry (épaules qui tremblent 0 → 1),
//             up (tête relevée et cheveux écartés à partir de ce temps, en s ; visage blême, yeux noirs),
//             scream (tête renversée, bouche ouverte, bras levés à partir de ce temps), reach (bras tendus à partir
//             de ce temps), sit (assise par terre), lookUp (tête levée en plus quand up, en rad), smileAt (sourire).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, rng } from './kit';

const TERRE = '#2e2a2a';
const TERRE_2 = '#38302c';
const PIERRE = '#5b5660';
const PIERRE_2 = '#4a4650';
const EAU = '#0a1424';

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
  gr.addColorStop(0.5, 'rgba(255,255,255,0.4)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Brume basse sur l'eau.
const Brume: React.FC<{ t: number; zone: [number, number, number, number]; n?: number; y?: number; color?: string; o?: number }> = ({ t, zone, n = 18, y = 0.2, color = '#b5c4e2', o = 0.22 }) => {
  const tex = useMemo(softTexture, []);
  const nappes = useMemo(() => {
    const rand = rng(91);
    return Array.from({ length: n }, () => ({ x: zone[0] + rand() * (zone[1] - zone[0]), z: zone[2] + rand() * (zone[3] - zone[2]), h: y + rand() * 0.8, s: 4 + rand() * 7, v: 0.1 + rand() * 0.25 }));
  }, [n, y, zone]);
  return (
    <group>
      {nappes.map((m, k) => (
        <mesh key={k} position={[m.x + t * m.v, m.h, m.z]} rotation={[-Math.PI / 2, 0, k]} scale={[m.s, m.s * 0.55, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={tex} color={color} transparent opacity={o} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// Reflet de lune qui scintille sur l'eau (bande vers -z).
const Eclats: React.FC<{ t: number; x0: number; x1: number; z0: number; z1: number; y: number; n?: number; seed?: number }> = ({ t, x0, x1, z0, z1, y, n = 90, seed = 5 }) => {
  const g = useMemo(() => {
    const rand = rng(seed);
    return Array.from({ length: n }, () => ({ p: [x0 + rand() * (x1 - x0), y + 0.01, z0 + rand() * (z1 - z0)] as Vec3, l: 0.25 + rand() * 0.6, ph: rand() * 6.3, sp: 1.5 + rand() * 2.5 }));
  }, [n, seed, x0, x1, y, z0, z1]);
  return (
    <group>
      {g.map((e, k) => {
        const o = Math.max(0, Math.sin(t * e.sp + e.ph));
        return (
          <mesh key={k} position={e.p} rotation={[-Math.PI / 2, 0, 0]} scale={[e.l, 0.05, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#e6edff" transparent opacity={0.7 * o} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

const Roseaux: React.FC<{ p: Vec3; t: number; seed: number; n?: number }> = ({ p, t, seed, n = 8 }) => {
  const tiges = useMemo(() => {
    const rand = rng(seed);
    return Array.from({ length: n }, () => ({ x: (rand() - 0.5) * 1.2, z: (rand() - 0.5) * 0.7, h: 0.7 + rand() * 0.9, ph: rand() * 6 }));
  }, [seed, n]);
  return (
    <At p={p}>
      {tiges.map((g, k) => (
        <group key={k} position={[g.x, 0, g.z]} rotation={[0, 0, Math.sin(t * 1.1 + g.ph) * 0.06]}>
          <Cyl p={[0, g.h / 2, 0]} s={[0.012, g.h, 0.012]} c="#3f4a38" seg8 shadow={false} />
          {k % 3 === 0 && <Cyl p={[0, g.h, 0]} s={[0.028, 0.16, 0.028]} c="#3a2a20" seg8 shadow={false} />}
        </group>
      ))}
    </At>
  );
};

// Agave : une rosette de feuilles pointues.
const Agave: React.FC<{ p: Vec3; s?: number }> = ({ p, s = 1 }) => (
  <At p={p} s={s}>
    {Array.from({ length: 9 }, (_, k) => (
      <group key={k} rotation={[0, (k * Math.PI * 2) / 9, 0]}>
        <Cone p={[0, 0.35, 0.22]} r={[0.55 + (k % 3) * 0.12, 0, 0]} s={[0.07, 0.8, 0.03]} c={k % 2 ? '#3d5a52' : '#47665c'} />
      </group>
    ))}
  </At>
);

// Nopal : raquettes de cactus.
const Nopal: React.FC<{ p: Vec3; r?: number }> = ({ p, r = 0 }) => (
  <At p={p} r={r}>
    <Ball p={[0, 0.35, 0]} s={[0.22, 0.35, 0.06]} c="#3f5e45" />
    <Ball p={[0.22, 0.78, 0]} r={[0, 0, -0.5]} s={[0.18, 0.28, 0.05]} c="#456a4b" />
    <Ball p={[-0.2, 0.74, 0.02]} r={[0, 0, 0.6]} s={[0.17, 0.26, 0.05]} c="#3c5a42" />
  </At>
);

// Ahuehuete : énorme tronc, branches basses, mousse qui pend.
const Ahuehuete: React.FC<{ p: Vec3; t: number }> = ({ p, t }) => (
  <At p={p}>
    <Cyl p={[0, 2.4, 0]} s={[0.9, 4.8, 0.9]} c="#2b2320" seg8 />
    <Cyl p={[0, 0.4, 0]} s={[1.3, 0.8, 1.3]} c="#2b2320" seg8 />
    {[0, 1, 2, 3, 4].map(k => (
      <group key={k} rotation={[0, k * 1.26, 0]}>
        <Cyl p={[1.6, 4.6 + (k % 2) * 0.6, 0]} r={[0, 0, -1.1]} s={[0.22, 3.6, 0.22]} c="#2b2320" seg8 />
        <Ball p={[3.0, 5.6 + (k % 2) * 0.6, 0]} s={[2.4, 1.3, 2.0]} c={k % 2 ? '#1f3328' : '#243a2e'} ico />
        {/* mousse qui pend */}
        {[0, 1, 2].map(j => (
          <Cyl key={j} p={[2.2 + j * 0.6, 4.4 + (k % 2) * 0.6, (j - 1) * 0.5]} r={[Math.sin(t * 0.8 + k + j) * 0.05, 0, 0]} s={[0.05, 1.6 - j * 0.3, 0.05]} c="#6c7a6a" seg8 shadow={false} />
        ))}
      </group>
    ))}
    <Ball p={[0, 6.6, 0]} s={[3.2, 1.8, 3.0]} c="#21362b" ico />
  </At>
);

// Maison d'adobe : murs colorés passés, toit plat, fenêtre allumée ou non.
const Adobe: React.FC<{ p: Vec3; r?: number; w?: number; d?: number; h?: number; c: string; lit?: boolean }> = ({ p, r = 0, w = 4, d = 3.4, h = 2.8, c, lit }) => (
  <At p={p} r={r}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} c={c} />
    <Box p={[0, h + 0.08, 0]} s={[w + 0.15, 0.16, d + 0.15]} c="#4a3a30" />
    {/* poutres qui dépassent */}
    {[-1, 0, 1].map(k => <Cyl key={k} p={[k * w * 0.3, h - 0.3, d / 2 + 0.2]} r={[Math.PI / 2, 0, 0]} s={[0.06, 0.4, 0.06]} c="#3a2a20" seg8 />)}
    <Box p={[-w * 0.22, 1.5, d / 2 + 0.02]} s={[0.7, 0.8, 0.05]} c={lit ? '#ffb45a' : '#121726'} glow={lit} />
    <Box p={[w * 0.2, 0.95, d / 2 + 0.02]} s={[0.85, 1.9, 0.05]} c="#3a2620" />
  </At>
);

const Eglise: React.FC<{ p: Vec3 }> = ({ p }) => (
  <At p={p}>
    <Box p={[0, 3, 0]} s={[7, 6, 12]} c="#b9a58c" />
    <Box p={[-4.2, 6, 5]} s={[2.4, 12, 2.4]} c="#c2ae94" />
    <Box p={[-4.2, 12.6, 5]} s={[1.8, 1.4, 1.8]} c="#c2ae94" />
    <Box p={[-4.2, 12.6, 5.91]} s={[0.7, 0.9, 0.05]} c="#0c0f18" />
    <Ball p={[-4.2, 13.8, 5]} s={[0.9, 0.7, 0.9]} c="#c2ae94" />
    <Box p={[-4.2, 14.9, 5]} s={[0.08, 0.7, 0.08]} c="#d9c9a8" />
    <Box p={[-4.2, 15.05, 5]} s={[0.4, 0.08, 0.08]} c="#d9c9a8" />
    <Box p={[0, 2.2, 6.02]} s={[1.6, 3.2, 0.05]} c="#3a2620" />
    <Ball p={[0, 4.8, 6.02]} s={[0.5, 0.5, 0.05]} c="#ffc070" glow />
  </At>
);

const Lampadaire: React.FC<{ p: Vec3 }> = ({ p }) => (
  <At p={p}>
    <Cyl p={[0, 1.6, 0]} s={[0.06, 3.2, 0.06]} c="#1b1b20" seg8 />
    <Box p={[0, 3.3, 0]} s={[0.3, 0.38, 0.3]} c="#1b1b20" />
    <Box p={[0, 3.28, 0]} s={[0.22, 0.28, 0.22]} c="#ffd08a" glow />
    <pointLight position={[0, 3.1, 0]} color="#ffb46a" intensity={14} distance={10} decay={2} />
  </At>
);

// Le vieux pont de pierre, le long de z, en x = 0.
const Pont: React.FC = () => {
  const deck = 1.4;
  return (
    <group>
      {/* tablier */}
      <Box p={[0, deck - 0.2, 0]} s={[2.4, 0.4, 9.2]} c={PIERRE} />
      {/* rampes */}
      {[-1, 1].map(s => (
        <group key={s}>
          <mesh position={[0, deck / 2 - 0.2, s * 6.3]} rotation={[s * Math.atan2(deck, 3.4), 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 0.4, 3.75]} />
            <meshStandardMaterial color={PIERRE} />
          </mesh>
          <Box p={[0, deck / 2 - 0.5, s * 6.2]} s={[2.2, deck - 0.2, 3.0]} c={PIERRE_2} />
        </group>
      ))}
      {/* parapets */}
      {[-1, 1].map(s => (
        <group key={s}>
          <Box p={[s * 1.12, deck + 0.4, 0]} s={[0.18, 0.8, 9.2]} c="#6a6470" />
          <Box p={[s * 1.12, deck + 0.82, 0]} s={[0.26, 0.06, 9.3]} c="#7a7480" />
        </group>
      ))}
      {/* piles et arche */}
      {[-1, 1].map(s => <Box key={s} p={[0, -0.2, s * 3.9]} s={[2.4, 2.8, 1.2]} c={PIERRE_2} />)}
      {Array.from({ length: 9 }, (_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 8;
        return <Box key={k} p={[0, 0.95 + Math.cos(a) * -0.1 - Math.abs(Math.sin(a)) * 0.0 + (1 - Math.abs(Math.sin(a))) * -0.0, Math.sin(a) * 3.2]} r={[a, 0, 0]} s={[2.2, 0.35, 1.3]} c="#544f5a" />;
      })}
      {/* bornes aux extrémités */}
      {[[-1.2, 8.2], [1.2, 8.2], [-1.2, -8.2], [1.2, -8.2]].map(([x, z], k) => <Box key={k} p={[x, 0.5, z]} s={[0.4, 1, 0.4]} c="#6a6470" />)}
    </group>
  );
};

const Riviere: React.FC<SetProps> = ({ t }) => {
  const maisons = useMemo(() => {
    const cols = ['#8e6a55', '#6e7d8e', '#9a7a4e', '#7a5a62', '#5f7766', '#8a6448'];
    const rand = rng(19);
    const out: { p: Vec3; r: number; c: string; lit: boolean; w: number }[] = [];
    for (let i = 0; i < 9; i++) out.push({ p: [-28 + i * 6.2 + (i > 4 ? 4 : 0), 0, 12 + rand() * 2], r: (rand() - 0.5) * 0.15, c: cols[i % cols.length], lit: rand() < 0.6, w: 3.6 + rand() * 1.4 });
    for (let i = 0; i < 7; i++) out.push({ p: [-24 + i * 7, 0, 22 + rand() * 4], r: (rand() - 0.5) * 0.2, c: cols[(i + 3) % cols.length], lit: rand() < 0.5, w: 4 + rand() });
    return out.filter(m => Math.abs(m.p[0] - 0) > 3.2 || m.p[2] > 16);
  }, []);
  const arbres = useMemo(() => {
    const rand = rng(53);
    return Array.from({ length: 40 }, () => ({ p: [-50 + rand() * 100, 0, -9 - rand() * 30] as Vec3, s: 0.8 + rand() * 1.0, c: rand() < 0.5 ? '#1a2a24' : '#1e3029' }))
      .filter(a => !(Math.abs(a.p[0] - 7) < 5 && a.p[2] > -12));
  }, []);
  const vegetation = useMemo(() => {
    const rand = rng(7);
    return Array.from({ length: 26 }, (_, k) => ({ p: [-30 + rand() * 60, 0, k % 2 ? 4.8 + rand() * 4 : -4.8 - rand() * 3.5] as Vec3, kind: rand() }))
      .filter(v => Math.abs(v.p[0]) > 2.2 && !(Math.abs(v.p[0] + 5) < 1.6 && v.p[2] < -4));
  }, []);
  return (
    <group>
      {/* sol des deux rives */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 104.3]} receiveShadow>
        <planeGeometry args={[400, 200]} />
        <meshStandardMaterial color={TERRE} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -104.3]} receiveShadow>
        <planeGeometry args={[400, 200]} />
        <meshStandardMaterial color={TERRE_2} />
      </mesh>
      {/* berges en pente */}
      {[-1, 1].map(s => (
        <mesh key={s} rotation={[-Math.PI / 2 + s * -0.62, 0, 0]} position={[0, -0.28, s * 3.95]} receiveShadow>
          <planeGeometry args={[400, 1.0]} />
          <meshStandardMaterial color="#26222a" />
        </mesh>
      ))}
      {/* l'eau */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.55, 0]} receiveShadow>
        <planeGeometry args={[400, 8]} />
        <meshStandardMaterial color={EAU} roughness={0.15} metalness={0.35} />
      </mesh>
      <Eclats t={t} x0={-14} x1={14} z0={-3.6} z1={3.6} y={-0.55} n={110} />
      {/* le rocher de la berge nord */}
      <Ball p={[-5, 0.22, -5.1]} s={[0.75, 0.42, 0.6]} c="#4a4652" ico />
      <Ball p={[-6.1, 0.12, -4.6]} s={[0.4, 0.25, 0.35]} c="#3e3a46" ico />
      <Pont />
      <Lampadaire p={[1.7, 0, 8.6]} />
      {/* rue du village */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 10.5]} receiveShadow>
        <planeGeometry args={[60, 3.2]} />
        <meshStandardMaterial color="#3d3530" />
      </mesh>
      {maisons.map((m, k) => <Adobe key={k} p={m.p} r={m.r} c={m.c} lit={m.lit} w={m.w} />)}
      <Eglise p={[-16, 0, 26]} />
      <Ahuehuete p={[7, 0, -7.5]} t={t} />
      {arbres.map((a, k) => (
        <At key={k} p={a.p} s={a.s}>
          <Cyl p={[0, 1.4, 0]} s={[0.18, 2.8, 0.18]} c="#241c18" seg8 />
          <Ball p={[0, 3.4, 0]} s={[1.6, 1.8, 1.6]} c={a.c} ico />
        </At>
      ))}
      {vegetation.map((v, k) => (v.kind < 0.4 ? <Agave key={k} p={v.p} s={0.8 + v.kind} /> : v.kind < 0.65 ? <Nopal key={k} p={v.p} r={v.kind * 6} /> : <Roseaux key={k} p={v.p} t={t} seed={k} />))}
      {[[-3, -3.7], [3.2, -3.8], [-8, 3.8], [5, 3.75], [-11, -3.8], [10, 3.8]].map(([x, z], k) => (
        <Roseaux key={'b' + k} p={[x, -0.45, z]} t={t} seed={k + 40} n={10} />
      ))}
      {/* collines au loin */}
      {[-60, -25, 15, 50].map((x, k) => <Cone key={k} p={[x, 6, -70 - k * 6]} s={[30, 14, 20]} c="#141a2a" shadow={false} />)}
      <Brume t={t} zone={[-20, 20, -3.5, 3.5]} y={-0.45} n={20} />
    </group>
  );
};

// La cellule du moine.
const CX0 = -2.5, CX1 = 2.5, CZ0 = -2, CH = 3;
const Couvent: React.FC<SetProps> = ({ t }) => {
  const fl = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.04;
  return (
    <group>
      <Box p={[0, -0.05, 0.5]} s={[CX1 - CX0, 0.1, 5]} c="#5a4a3c" />
      <Box p={[0, CH / 2, CZ0 - 0.1]} s={[CX1 - CX0, CH, 0.2]} c="#8a7c6a" />
      <Box p={[CX0 - 0.1, CH / 2, 0.5]} s={[0.2, CH, 5]} c="#7e7060" />
      <Box p={[CX1 + 0.1, CH / 2, 0.5]} s={[0.2, CH, 5]} c="#7e7060" />
      <Box p={[0, CH + 0.1, 0.5]} s={[CX1 - CX0, 0.2, 5]} c="#4a3c30" />
      {[-1.6, 0, 1.6].map(x => <Box key={x} p={[x, CH - 0.12, 0.5]} s={[0.18, 0.2, 5]} c="#3a2c22" />)}
      {/* fenêtre en arc sur la nuit */}
      <Box p={[1.4, 1.55, CZ0 + 0.005]} s={[0.8, 1.1, 0.02]} c="#18264a" glow />
      <mesh position={[1.4, 2.1, CZ0 + 0.006]}>
        <circleGeometry args={[0.4, 20, 0, Math.PI]} />
        <meshBasicMaterial color="#18264a" toneMapped={false} />
      </mesh>
      <Ball p={[1.55, 2.0, CZ0 + 0.01]} s={0.08} c="#eef2ff" glow />
      <Box p={[1.4, 1.55, CZ0 + 0.02]} s={[0.05, 1.1, 0.02]} c="#3a2c22" />
      <Box p={[1.4, 1.0, CZ0 + 0.12]} s={[1.0, 0.08, 0.25]} c="#6a5c4c" />
      {/* croix de bois simple au mur */}
      <Box p={[-1.3, 2.1, CZ0 + 0.03]} s={[0.06, 0.5, 0.03]} c="#3a2a1e" />
      <Box p={[-1.3, 2.2, CZ0 + 0.03]} s={[0.3, 0.06, 0.03]} c="#3a2a1e" />
      {/* table, livre, plume, bougie */}
      <At p={[0, 0, -0.9]}>
        <Box p={[0, 0.76, 0]} s={[1.5, 0.06, 0.8]} c="#5a3c28" />
        {[[-0.68, -0.34], [0.68, -0.34], [-0.68, 0.34], [0.68, 0.34]].map(([x, z], k) => <Box key={k} p={[x, 0.38, z]} s={[0.07, 0.76, 0.07]} c="#4a3020" />)}
        <Box p={[-0.15, 0.81, 0.08]} r={[0, 0.1, 0]} s={[0.36, 0.03, 0.3]} c="#e9dfc6" />
        <Box p={[0.21, 0.81, 0.08]} r={[0, 0.1, 0]} s={[0.36, 0.03, 0.3]} c="#efe6cf" />
        {[0, 1, 2, 3, 4].map(k => <Box key={k} p={[-0.15, 0.828, 0.0 + k * 0.045]} r={[0, 0.1, 0]} s={[0.26, 0.004, 0.008]} c="#5a4a3a" />)}
        <Cyl p={[0.5, 0.86, -0.1]} s={[0.05, 0.12, 0.05]} c="#2a2420" />
        <Cyl p={[0.42, 0.9, 0.1]} r={[0.3, 0, -0.7]} s={[0.006, 0.28, 0.006]} c="#e8e2d4" seg8 />
        <Cyl p={[-0.55, 0.9, -0.15]} s={[0.04, 0.2, 0.04]} c="#efe7d2" />
        <Cone p={[-0.55, 1.05 + 0.01 * fl, -0.15]} s={[0.025, 0.08 * fl, 0.025]} c="#ffd27a" glow />
        <pointLight position={[-0.55, 1.15, -0.15]} color="#ffad5c" intensity={5 * fl} distance={7} decay={1.6} />
        {/* tabouret */}
        <Cyl p={[0, 0.23, 0.75]} s={[0.25, 0.46, 0.25]} c="#4a3020" seg8 />
      </At>
      {/* étagère avec des livres */}
      <Box p={[-2.25, 1.6, -0.6]} s={[0.35, 0.05, 1.4]} c="#4a3020" />
      {[0, 1, 2, 3, 4, 5].map(k => <Box key={k} p={[-2.25, 1.78, -1.15 + k * 0.2]} s={[0.25, 0.32, 0.12]} c={['#6a2a22', '#3a4a6a', '#5a4a2a'][k % 3]} />)}
    </group>
  );
};

// Tenochtitlan la nuit.
const Tenochtitlan: React.FC<SetProps> = ({ t }) => {
  const maisons = useMemo(() => {
    const rand = rng(29);
    const out: { p: Vec3; w: number; h: number; d: number }[] = [];
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) out.push({ p: [-36 + i * 5.4 + rand(), 0, s * (5.5 + rand() * 1.2)], w: 3.6 + rand() * 1.4, h: 2.2 + rand() * 1.2, d: 4 });
    for (let i = 0; i < 30; i++) out.push({ p: [-50 + rand() * 100, 0, -12 - rand() * 26], w: 3 + rand() * 3, h: 2 + rand() * 2, d: 3 + rand() * 3 });
    return out;
  }, []);
  const torche = (p: Vec3, k: number) => {
    const f = 1 + Math.sin(t * 11 + k) * 0.12;
    return (
      <At key={k} p={p}>
        <Cyl p={[0, 0.7, 0]} s={[0.05, 1.4, 0.05]} c="#2a1e16" seg8 />
        <Cone p={[0, 1.55, 0]} s={[0.12, 0.35 * f, 0.12]} c="#ffa040" glow />
        <Cone p={[0, 1.5, 0]} s={[0.07, 0.2 * f, 0.07]} c="#fff0b0" glow />
      </At>
    );
  };
  // pyramide à degrés, deux sanctuaires
  const temple = (
    <At p={[0, 0, -46]}>
      {[0, 1, 2, 3, 4].map(k => <Box key={k} p={[0, 1.6 + k * 3.2, 0]} s={[34 - k * 5.6, 3.2, 30 - k * 5]} c={k % 2 ? '#8e8470' : '#9a907a'} />)}
      <Box p={[-4.2, 8, 13]} r={[0.5, 0, 0]} s={[3.4, 0.4, 19]} c="#6a6050" />
      <Box p={[4.2, 8, 13]} r={[0.5, 0, 0]} s={[3.4, 0.4, 19]} c="#6a6050" />
      <Box p={[-3.6, 18.6, 0]} s={[5, 3.4, 5]} c="#7a2a24" />
      <Box p={[3.6, 18.6, 0]} s={[5, 3.4, 5]} c="#2f4a7a" />
      <Box p={[-3.6, 20.7, 0]} s={[5.6, 0.8, 5.6]} c="#d9cfb6" />
      <Box p={[3.6, 20.7, 0]} s={[5.6, 0.8, 5.6]} c="#d9cfb6" />
      <Box p={[-3.6, 18.2, 2.52]} s={[1.4, 2, 0.05]} c="#ff9a40" glow />
      <Box p={[3.6, 18.2, 2.52]} s={[1.4, 2, 0.05]} c="#ff9a40" glow />
      <pointLight position={[0, 19, 6]} color="#ff9a40" intensity={60} distance={30} decay={2} />
    </At>
  );
  return (
    <group>
      {/* le lac autour de la ville, et le canal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} receiveShadow>
        <planeGeometry args={[500, 500]} />
        <meshStandardMaterial color={EAU} roughness={0.15} metalness={0.35} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, s * 24]} receiveShadow>
          <planeGeometry args={[120, 43]} />
          <meshStandardMaterial color="#5a5248" />
        </mesh>
      ))}
      {[-1, 1].map(s => <Box key={'q' + s} p={[0, -0.15, s * 2.65]} s={[120, 0.3, 0.3]} c="#6a6254" />)}
      <Eclats t={t} x0={-20} x1={20} z0={-2.3} z1={2.3} y={-0.3} n={80} seed={9} />
      {maisons.map((m, k) => (
        <At key={k} p={m.p}>
          <Box p={[0, m.h / 2, 0]} s={[m.w, m.h, m.d]} c={k % 3 ? '#cfc6b4' : '#bfb5a2'} />
          <Box p={[0, m.h + 0.1, 0]} s={[m.w + 0.1, 0.2, m.d + 0.1]} c="#a89e8a" />
          <Box p={[0, 0.9, m.p[2] > 0 ? -m.d / 2 - 0.01 : m.d / 2 + 0.01]} s={[0.8, 1.8, 0.04]} c={k % 4 === 0 ? '#ff9a48' : '#1a1610'} glow={k % 4 === 0} />
        </At>
      ))}
      {/* barques (canoës) */}
      {[[-8, 1], [6, -1.2], [15, 0.8]].map(([x, z], k) => (
        <At key={k} p={[x, -0.25, z]} r={0.1 * k}>
          <Box s={[2.6, 0.25, 0.6]} c="#4a3424" />
        </At>
      ))}
      {[-30, -18, -6, 6, 18, 30].map((x, k) => torche([x, 0, 3.0], k))}
      {[-24, -12, 0, 12, 24].map((x, k) => torche([x, 0, -3.0], k + 10))}
      {temple}
      {/* volcans enneigés */}
      {[[-70, -160, 48], [-20, -175, 60]].map(([x, z, h], k) => (
        <At key={k} p={[x, -1, z]}>
          <Cone p={[0, h / 2, 0]} s={[46, h, 40]} c="#1a2236" shadow={false} />
          <Cone p={[0, h * 0.86, 0]} s={[14, h * 0.28, 12]} c="#c9d3e8" shadow={false} />
        </At>
      ))}
      <Brume t={t} zone={[-40, 40, -30, 2]} y={0.2} n={22} o={0.16} />
    </group>
  );
};

// La Llorona.
const ROBE = '#e9ecf2';
const ROBE_MOUILLEE = '#b9c0cc';
const PEAU = '#d4d9e0';
const CHEVEUX = '#08080b';
export const Llorona: BatchProp = ({ spec, t }) => {
  const size = Number(spec.size ?? 1.8);
  const k = size / 1.8;
  const float = spec.float ? 0.12 + Math.sin(t * 1.6) * 0.05 : 0;
  const walk = Number(spec.walk ?? 0);
  const cry = Number(spec.cry ?? 0);
  const up = k01(t, spec.up === undefined ? undefined : Number(spec.up), 1.4);
  const scream = k01(t, spec.scream === undefined ? undefined : Number(spec.scream), 0.5);
  const reach = k01(t, spec.reach === undefined ? undefined : Number(spec.reach), 0.9);
  const sit = !!spec.sit;
  const smile = spec.smileAt !== undefined ? k01(t, Number(spec.smileAt), 0.9) : Number(spec.smile ?? 0) * up;
  const shake = cry * (1 - up) * Math.sin(t * 17) * 0.025 * Math.max(0, Math.sin(t * 2.3));
  const sway = walk ? Math.sin(t * 2.4) * 0.05 : Math.sin(t * 0.9) * 0.015;
  const hem = (i: number) => Math.sin(t * 1.4 + i * 1.7) * 0.04;
  const torsoY = sit ? 0.7 : 1.25;
  const headDown = (sit ? 0.55 : 0.4) * (1 - up) - scream * 0.6 - up * Number(spec.lookUp ?? 0.05);
  const arm = (s: number) => {
    const fwd = sit ? 0.9 : 0.15 + reach * 1.3 + scream * 2.3;
    const out = 0.12 + scream * 0.25;
    return (
      <group position={[s * 0.2, torsoY + 0.38, 0]} rotation={[-fwd, 0, s * out]}>
        <Cyl p={[0, -0.28, 0]} s={[0.06, 0.56, 0.06]} c={ROBE} seg8 />
        <group position={[0, -0.56, 0]} rotation={[-(sit ? 0.9 : 0.15) * (1 - scream), 0, 0]}>
          <Cyl p={[0, -0.24, 0]} s={[0.035, 0.5, 0.035]} c={PEAU} seg8 />
          {[-0.02, 0, 0.02].map((x, i) => <Cyl key={i} p={[x, -0.55, 0.01]} r={[0.2 + reach * 0.3, 0, 0]} s={[0.008, 0.13, 0.008]} c={PEAU} seg8 />)}
        </group>
      </group>
    );
  };
  return (
    <At s={k}>
      <group position={[0, float, 0]} rotation={[0, 0, sway * 0.3]}>
        {/* robe longue, évasée, ourlet déchiré et mouillé */}
        {sit ? (
          <group>
            <Cone p={[0, 0.42, 0]} s={[0.44, 0.84, 0.42]} c={ROBE} />
            <Box p={[0, 0.4, 0.3]} s={[0.42, 0.16, 0.6]} c={ROBE} />
            <Box p={[0, 0.2, 0.62]} r={[0.9, 0, 0]} s={[0.44, 0.06, 0.42]} c={ROBE_MOUILLEE} />
          </group>
        ) : (
          <group>
            <Cone p={[0, 0.82, 0]} s={[0.42, 1.25, 0.4]} c={ROBE} />
            <Cone p={[0, 0.22, 0]} s={[0.46, 0.4, 0.44]} c={ROBE_MOUILLEE} />
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return <Box key={i} p={[Math.sin(a) * 0.42, 0.05 + hem(i), Math.cos(a) * 0.4]} r={[0, a, 0.1]} s={[0.12, 0.18 + (i % 3) * 0.06, 0.02]} c={ROBE_MOUILLEE} />;
            })}
          </group>
        )}
        {/* buste, épaules qui tremblent */}
        <group position={[0, shake, 0]}>
          <Ball p={[0, torsoY + 0.2, 0]} s={[0.21, 0.32, 0.15]} c={ROBE} />
          <Box p={[0, torsoY + 0.42, 0]} s={[0.46, 0.08, 0.14]} c={ROBE} />
          {arm(1)}
          {arm(-1)}
          {/* tête */}
          <group position={[0, torsoY + 0.52, 0.0]} rotation={[headDown, 0, 0]}>
            <Cyl p={[0, 0.06, 0]} s={[0.04, 0.12, 0.04]} c={PEAU} seg8 />
            <group position={[0, 0.24, 0.02]}>
              <Ball s={[0.115, 0.15, 0.13]} c={PEAU} />
              {/* yeux : deux trous noirs, un point blanc */}
              {[-0.045, 0.045].map(x => (
                <group key={x} position={[x, 0.015, 0.11]}>
                  <Ball s={[0.026, 0.032 + scream * 0.01, 0.02]} c="#030304" />
                  <Ball p={[0, 0, 0.014]} s={0.008 * up} c="#ffffff" glow shadow={false} />
                </group>
              ))}
              {/* bouche : fermée, cri (ouverte), ou sourire */}
              <Box p={[0, -0.07, 0.12]} s={[0.05 + smile * 0.05, 0.008 + scream * 0.06 + smile * 0.012, 0.015]} c="#030304" />
              {smile > 0.01 && [-1, 1].map(s => <Box key={s} p={[s * (0.03 + smile * 0.035), -0.06 + smile * 0.012, 0.115]} r={[0, 0, s * 0.5 * smile]} s={[0.035 * smile, 0.009, 0.015]} c="#030304" />)}
              {/* cheveux : calotte, longues mèches dans le dos, et le rideau devant le visage qui s'écarte */}
              <Ball p={[0, 0.045, -0.045]} s={[0.125, 0.15, 0.115]} c={CHEVEUX} />
              <Box p={[0, -0.35, -0.08]} s={[0.26, 0.75, 0.06]} c={CHEVEUX} />
              {[-0.085, -0.045, -0.008, 0.03, 0.07, 0.1].map((x, i) => {
                const side = x < 0.01 ? -1 : 1;
                const open = up * (0.13 + Math.abs(x) * 0.5);
                return <Box key={i} p={[x + side * open, -0.17 - (i % 2) * 0.04, 0.125 - up * 0.03]} r={[0.04, 0, side * up * 0.35 + Math.sin(t * 0.7 + i) * 0.03]} s={[0.034, 0.44 + (i % 3) * 0.06, 0.025]} c={CHEVEUX} />;
              })}
            </group>
          </group>
        </group>
        {/* gouttes qui tombent de l'ourlet */}
        {[0, 1, 2, 3].map(i => {
          const f = (t * 0.8 + i * 0.25) % 1;
          return <Ball key={i} p={[Math.sin(i * 2) * 0.35, 0.3 - f * 0.3, Math.cos(i * 2) * 0.33]} s={0.012} c="#bcd6ff" glow shadow={false} />;
        })}
      </group>
    </At>
  );
};

// Ronds dans l'eau (à `at` s), à poser à la surface.
export const Ronds: BatchProp = ({ spec, t }) => {
  const at = Number(spec.at ?? 0);
  return (
    <group>
      {[0, 0.6, 1.3, 2.1].map((d, k) => {
        const f = (t - at - d) / 3;
        if (f <= 0 || f >= 1) return null;
        const r = 0.2 + f * 2.6;
        return (
          <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[r, r + 0.05, 48]} />
            <meshBasicMaterial color="#c9d6f2" transparent opacity={0.55 * (1 - f)} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const MEXIQUE_SETS: Record<string, SetDef> = {
  riviere: {
    component: Riviere,
    palette: 'riviere',
    marks: { pont: [0, 1.4, 0], berge: [-5, 0, -5], rue: [3, 0, 11], rive_sud: [-5, 0, 4.6] },
    shadowBox: 18,
    description:
      'Mexican village river at night under the moon: river along x between z=-4 and z=+4 (water y=-0.55, sloped banks), old stone bridge at x=0 (flat deck y=1.4 from z -4.6 to 4.6, ramps to the ground at z ±8, 0.8 m parapets at x=±1.12). South bank z>4: adobe village street (z 10.5), lit windows, church tower at (-16,0,26), street lamp (1.7,0,8.6). North bank z<-4: reeds, agaves, nopal, big ahuehuete at (7,0,-7.5), her rock at (-5,0,-5). Moon toward -z.',
  },
  couvent: {
    component: Couvent,
    palette: 'cellule',
    interior: true,
    marks: { table: [0, 0, -0.2] },
    room: { min: [-2.4, 0.1, -1.9], max: [2.4, 2.9, 40] },
    shadowBox: 5,
    description:
      '16th-century monk cell: stone room x∈[-2.5,2.5], z∈[-2,3], ceiling 3, open toward +z. Writing table at (0,0,-0.9) with open book, quill and a candle; arched night window on the back wall at (1.4,1.7,-2); stool at (0,0,-0.15) (sit facing the back wall: rot 180).',
  },
  tenochtitlan: {
    component: Tenochtitlan,
    palette: 'tenoch',
    marks: { quai: [-3, 0, 4], canal: [0, -0.3, 0] },
    shadowBox: 20,
    description:
      'Tenochtitlan at night, 16th century: canal along x (water y=-0.3, z -2.5..2.5) with canoes, white flat-roofed houses on both sides (z ±5.5), torches along the quays; the great twin temple (stepped pyramid, red and blue shrines lit) at (0,0,-46); snowy volcanoes behind.',
  },
};

export const MEXIQUE_PROPS: Record<string, BatchProp> = { llorona: Llorona, ronds: Ronds };
