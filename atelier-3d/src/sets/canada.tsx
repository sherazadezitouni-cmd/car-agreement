// Décors et accessoires de « L'Heure des Légendes » — Canada (épisode du Wendigo). Ambiance horreur : nuit sans lune,
// brouillard serré (palette `horreur`), sapins immenses, une seule lumière chaude : la cabane.
//   foret   : clairière enneigée dans une forêt de grands sapins. La cabane en rondins est en (0, 0, -6), porte et
//             fenêtre tournées vers +z (fenêtre allumée à (-1.3, 1.5, -3.95), porte (1.1, 0, -3.95)). La lisière de la
//             forêt en face de la fenêtre est vers z +11. Un vieux camp de trappeur (tente, feu éteint) en (34, 0, 4).
//             Sol : y = 0. variant 1 = fenêtre de la cabane éteinte (le feu baisse) ; variant 2 = fenêtre très vive.
//   cabane  : l'intérieur de la cabane, une pièce x∈[-3,3], z∈[-2.6, 3] (mur du fond z=-2.6 avec la cheminée de
//             pierre au centre, fenêtre sur le mur gauche x=-3, porte sur le mur droit x=+3), plafond 2.8, 4e mur
//             ouvert vers +z. Le feu est réglé par `variant` : 0 normal, 1 braises (sombre), 2 énorme.
//   wendigo (accessoire) : la créature, géant maigre gris (≈ `size` mètres de haut, 7 par défaut), face à +z.
//             spec : size, walk (vitesse, 0 = immobile), eyesAt (s), lean (penché en avant, 0 → 1),
//             reach (bras tendus vers l'avant à partir de ce temps, en s), tilt (tête penchée, degrés), mouth (0 → 1).
import React, { useMemo } from 'react';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, rng } from './kit';

const NEIGE = '#aeb8cc';
const NEIGE_OMBRE = '#8d97ad';
const RONDIN = '#4a3324';
const RONDIN_CLAIR = '#5b4030';
const SAPIN = '#13251f';
const SAPIN_2 = '#182d27';

// Grand sapin enneigé : quatre étages de cônes, de la neige sur chaque étage.
const Sapin: React.FC<{ p: Vec3; h: number; c?: string; neige?: boolean }> = ({ p, h, c = SAPIN, neige = true }) => (
  <At p={p}>
    <Cyl p={[0, h * 0.12, 0]} s={[0.22 * h / 10, h * 0.24, 0.22 * h / 10]} c="#2b1d15" seg8 />
    {[0, 1, 2, 3].map(k => {
      const y = h * (0.28 + k * 0.17), r = h * (0.26 - k * 0.05);
      return (
        <group key={k}>
          <Cone p={[0, y, 0]} s={[r, h * 0.3, r]} c={c} />
          {neige && <Cone p={[0, y + h * 0.035, 0]} s={[r * 0.62, h * 0.18, r * 0.62]} c={k % 2 ? NEIGE : '#c3cbdb'} shadow={false} />}
        </group>
      );
    })}
  </At>
);

// Arbre mort : un tronc nu et quelques branches tordues.
const ArbreMort: React.FC<{ p: Vec3; h: number; r?: number }> = ({ p, h, r = 0 }) => (
  <At p={p} r={r}>
    <Cyl p={[0, h / 2, 0]} s={[0.16, h, 0.16]} c="#3a2c24" seg8 />
    <Cyl p={[0.5, h * 0.7, 0]} r={[0, 0, -0.9]} s={[0.06, h * 0.32, 0.06]} c="#3a2c24" seg8 />
    <Cyl p={[-0.45, h * 0.55, 0.1]} r={[0.2, 0, 1.0]} s={[0.05, h * 0.28, 0.05]} c="#3a2c24" seg8 />
    <Cyl p={[0.2, h * 0.88, -0.1]} r={[-0.3, 0, -0.5]} s={[0.04, h * 0.2, 0.04]} c="#3a2c24" seg8 />
  </At>
);

// La cabane de rondins, vue de dehors.
const Cabane: React.FC<{ feu: number }> = ({ feu }) => {
  const verre = feu === 1 ? '#5a2a12' : feu === 2 ? '#ffd27a' : '#ff9a3c';
  return (
    <At p={[0, 0, -6]}>
      {/* rondins empilés */}
      {Array.from({ length: 9 }, (_, k) => (
        <Cyl key={k} p={[0, 0.17 + k * 0.32, 2.05]} r={[0, 0, Math.PI / 2]} s={[0.17, 6.4, 0.17]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />
      ))}
      <Box p={[0, 1.45, 0]} s={[6, 2.9, 4]} c={RONDIN} />
      {/* toit à deux pans, couvert de neige */}
      <Box p={[-1.7, 3.55, 0]} r={[0, 0, 0.55]} s={[3.9, 0.22, 5]} c="#2f2119" />
      <Box p={[1.7, 3.55, 0]} r={[0, 0, -0.55]} s={[3.9, 0.22, 5]} c="#2f2119" />
      <Box p={[-1.7, 3.7, 0]} r={[0, 0, 0.55]} s={[3.7, 0.16, 4.9]} c={NEIGE} />
      <Box p={[1.7, 3.7, 0]} r={[0, 0, -0.55]} s={[3.7, 0.16, 4.9]} c={NEIGE} />
      {/* pignon */}
      <mesh position={[0, 2.9, 2.0]} scale={[3.1, 1.6, 0.1]} rotation={[0, 0, 0]}>
        <coneGeometry args={[1, 1, 3]} />
        <meshStandardMaterial color={RONDIN} flatShading />
      </mesh>
      {/* cheminée de pierre */}
      <Box p={[-2, 4.2, -0.8]} s={[0.8, 2.2, 0.8]} c="#5d5c63" />
      <Box p={[-2, 5.35, -0.8]} s={[0.95, 0.15, 0.95]} c={NEIGE} />
      {/* fenêtre allumée (gauche) */}
      <Box p={[-1.3, 1.5, 2.28]} s={[1.25, 1.05, 0.12]} c="#2a1c14" />
      <Box p={[-1.3, 1.5, 2.33]} s={[1.05, 0.85, 0.04]} c={verre} glow />
      <Box p={[-1.3, 1.5, 2.36]} s={[0.07, 0.85, 0.04]} c="#2a1c14" />
      <Box p={[-1.3, 1.5, 2.36]} s={[1.05, 0.07, 0.04]} c="#2a1c14" />
      <Box p={[-1.3, 0.92, 2.40]} s={[1.35, 0.1, 0.3]} c={NEIGE} />
      {/* halo de lumière sur la neige devant la fenêtre */}
      <mesh position={[-1.3, 0.02, 3.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 2.2, 1]}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial color={verre} transparent opacity={feu === 1 ? 0.06 : 0.22} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* porte (droite) */}
      <Box p={[1.4, 1.05, 2.30]} s={[1.0, 2.1, 0.1]} c="#2e2018" />
      {[0, 1, 2].map(k => <Box key={k} p={[1.4, 0.45 + k * 0.6, 2.36]} s={[1.0, 0.08, 0.04]} c="#1f150f" />)}
      <Ball p={[1.75, 1.05, 2.40]} s={0.05} c="#8a7a60" />
      {/* tas de bois contre le mur */}
      {Array.from({ length: 10 }, (_, k) => (
        <Cyl key={k} p={[3.4, 0.15 + Math.floor(k / 4) * 0.28, 1.4 - (k % 4) * 0.5 - (Math.floor(k / 4) % 2) * 0.25]} r={[Math.PI / 2, 0, 0]} s={[0.14, 0.9, 0.14]} c={k % 3 ? '#6b4a32' : '#7d5a3d'} seg8 />
      ))}
      {/* billot et hache */}
      <Cyl p={[2.6, 0.3, 3.4]} s={[0.35, 0.6, 0.35]} c="#5e4230" />
      <Cyl p={[2.6, 0.85, 3.4]} r={[0, 0, 0.5]} s={[0.035, 0.8, 0.035]} c="#6b4a32" />
      <Box p={[2.42, 1.16, 3.4]} r={[0, 0, 0.5]} s={[0.24, 0.16, 0.04]} c="#8d9099" />
    </At>
  );
};

// Vieux camp de trappeur : tente de toile, feu éteint, traîneau.
const Camp: React.FC = () => (
  <At p={[34, 0, 4]}>
    <mesh position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.8, 2.4, 1.8]} castShadow receiveShadow>
      <coneGeometry args={[1, 1, 4]} />
      <meshStandardMaterial color="#8a7f6a" flatShading />
    </mesh>
    <Box p={[0, 0.6, 1.27]} s={[0.7, 1.2, 0.05]} c="#1b1712" />
    {[0, 1, 2, 3, 4].map(k => <Cyl key={k} p={[Math.cos(k * 1.26) * 0.4 + 2.6, 0.08, Math.sin(k * 1.26) * 0.4 + 1.5]} r={[Math.PI / 2, k, 0]} s={[0.08, 0.7, 0.08]} c="#2a201a" seg8 />)}
    <Box p={[-2.4, 0.2, 1.2]} r={[0, 0.4, 0]} s={[0.8, 0.12, 2.2]} c="#5e4230" />
  </At>
);

const Foret: React.FC<SetProps> = ({ variant }) => {
  const arbres = useMemo(() => {
    const rand = rng(41);
    const out: { p: Vec3; h: number; c: string }[] = [];
    for (let i = 0; i < 170; i++) {
      const x = -60 + rand() * 120, z = -50 + rand() * 80;
      // la clairière : rien autour de la cabane, ni entre la cabane et la lisière (z +11), ni au camp
      if (Math.abs(x) < 9 && z > -14 && z < 10) continue;
      if (Math.abs(x - 32) < 9 && z > -4 && z < 24) continue;
      out.push({ p: [x, 0, z], h: 9 + rand() * 9, c: rand() < 0.5 ? SAPIN : SAPIN_2 });
    }
    return out;
  }, []);
  const morts = useMemo(() => {
    const rand = rng(7);
    return Array.from({ length: 14 }, () => ({ p: [-14 + rand() * 28, 0, 8 + rand() * 14] as Vec3, h: 4 + rand() * 4, r: rand() * 6 }))
      .filter(a => Math.abs(a.p[0]) > 2.5);
  }, []);
  const bosses = useMemo(() => {
    const rand = rng(3);
    return Array.from({ length: 30 }, () => ({ p: [-20 + rand() * 40, 0, -12 + rand() * 26] as Vec3, s: 0.5 + rand() * 1.3 }));
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color={NEIGE} />
      </mesh>
      {bosses.map((b, k) => <Ball key={k} p={b.p} s={[b.s * 1.5, b.s * 0.3, b.s]} c={k % 3 ? NEIGE : NEIGE_OMBRE} />)}
      {/* traces de pas qui mènent de la cabane vers la forêt */}
      {Array.from({ length: 12 }, (_, k) => (
        <Ball key={k} p={[1.6 + (k % 2 ? 0.25 : -0.25) + k * 0.12, 0.01, -3.2 + k * 1.1]} s={[0.14, 0.03, 0.26]} c="#6f7890" shadow={false} />
      ))}
      {/* vieille clôture à la lisière (repère de taille pour « l'ami ») */}
      {Array.from({ length: 9 }, (_, k) => (
        <Box key={k} p={[-4.6 + k * 1.1, 0.6, 8.3 + (k % 3) * 0.05]} r={[0, 0, (k % 2 ? 0.05 : -0.04)]} s={[0.12, 1.2, 0.12]} c="#3a2c24" />
      ))}
      <Box p={[-0.2, 0.95, 8.3]} s={[9.2, 0.08, 0.06]} c="#3a2c24" />
      <Box p={[-0.2, 0.5, 8.3]} r={[0, 0, 0.03]} s={[9.2, 0.07, 0.06]} c="#3a2c24" />
      <Cabane feu={variant} />
      <Camp />
      {arbres.map((a, k) => <Sapin key={k} p={a.p} h={a.h} c={a.c} />)}
      {morts.map((a, k) => <ArbreMort key={k} p={a.p} h={a.h} r={a.r} />)}
    </group>
  );
};

// Flammes de cheminée : quelques cônes orange qui vacillent (sans lumière propre, la lumière est une pointLight).
const Flammes: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <group>
    {[[-0.22, 0.9], [0, 1.25], [0.22, 0.95], [-0.1, 0.7], [0.12, 0.8]].map(([x, h], i) => {
      const f = 1 + 0.18 * Math.sin(t * (9 + i * 2.3) + i * 1.7) + 0.08 * Math.sin(t * 23 + i);
      const hh = h * k * f * 0.55;
      return (
        <group key={i}>
          <mesh position={[x, hh / 2, 0.02 * i]} scale={[0.17 * Math.sqrt(k), hh, 0.17 * Math.sqrt(k)]}>
            <coneGeometry args={[1, 1, 7]} />
            <meshBasicMaterial color={i % 2 ? '#ff7a1f' : '#ffb13b'} toneMapped={false} />
          </mesh>
          <mesh position={[x, hh * 0.3, 0.12]} scale={[0.08 * Math.sqrt(k), hh * 0.55, 0.08 * Math.sqrt(k)]}>
            <coneGeometry args={[1, 1, 7]} />
            <meshBasicMaterial color="#fff0b0" toneMapped={false} />
          </mesh>
        </group>
      );
    })}
  </group>
);

const X0 = -3, X1 = 3, Z0 = -2.6, HGT = 2.8;
const Interieur: React.FC<SetProps> = ({ t, variant }) => {
  const feu = variant === 1 ? 0.25 : variant === 2 ? 1.9 : 1;
  const flick = 1 + 0.12 * Math.sin(t * 11) + 0.07 * Math.sin(t * 27 + 1);
  const planches = useMemo(() => Array.from({ length: 10 }, (_, k) => k), []);
  return (
    <group>
      {/* plancher */}
      {planches.map(k => <Box key={k} p={[X0 + 0.3 + k * 0.6, -0.05, 0.2]} s={[0.58, 0.1, 7]} c={k % 2 ? '#3d2a1d' : '#45301f'} />)}
      {/* murs de rondins : fond, gauche, droite */}
      {Array.from({ length: 9 }, (_, k) => (
        <group key={k}>
          <Cyl p={[0, 0.16 + k * 0.31, Z0]} r={[0, 0, Math.PI / 2]} s={[0.16, 6.2, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />
          {(k < 3 || k > 6) && <Cyl p={[X0, 0.16 + k * 0.31, 0.2]} r={[Math.PI / 2, 0, 0]} s={[0.16, 5.8, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />}
          {(k > 6) && <Cyl p={[X1, 0.16 + k * 0.31, 0.2]} r={[Math.PI / 2, 0, 0]} s={[0.16, 5.8, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />}
        </group>
      ))}
      {/* mur gauche : morceaux autour de la fenêtre (fenêtre z∈[-0.6, 0.6], y∈[1.0, 2.0]) */}
      {[3, 4, 5, 6].map(k => (
        <group key={k}>
          <Cyl p={[X0, 0.16 + k * 0.31, -1.75]} r={[Math.PI / 2, 0, 0]} s={[0.16, 1.7, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />
          <Cyl p={[X0, 0.16 + k * 0.31, 1.95]} r={[Math.PI / 2, 0, 0]} s={[0.16, 2.7, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />
        </group>
      ))}
      {/* la fenêtre : nuit dehors, cadre, croisillon, neige au rebord */}
      <Box p={[X0 - 0.05, 1.5, 0]} s={[0.04, 1.2, 1.4]} c="#0b1020" glow />
      <Box p={[X0 + 0.02, 1.5, 0]} s={[0.06, 1.2, 0.08]} c="#2a1c14" />
      <Box p={[X0 + 0.02, 1.5, 0]} s={[0.06, 0.08, 1.4]} c="#2a1c14" />
      <Box p={[X0 + 0.05, 0.92, 0]} s={[0.25, 0.08, 1.6]} c="#2a1c14" />
      {/* mur droit : la porte (z∈[-0.5, 0.5]) entourée de rondins courts */}
      {[0, 1, 2, 3, 4, 5, 6].map(k => (
        <group key={k}>
          <Cyl p={[X1, 0.16 + k * 0.31, -1.6]} r={[Math.PI / 2, 0, 0]} s={[0.16, 2.0, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />
          <Cyl p={[X1, 0.16 + k * 0.31, 1.8]} r={[Math.PI / 2, 0, 0]} s={[0.16, 2.6, 0.16]} c={k % 2 ? RONDIN : RONDIN_CLAIR} seg8 />
        </group>
      ))}
      <Box p={[X1 - 0.04, 1.05, 0]} s={[0.1, 2.1, 1.0]} c="#2e2018" />
      {[0, 1, 2].map(k => <Box key={k} p={[X1 - 0.1, 0.45 + k * 0.6, 0]} s={[0.04, 0.08, 1.0]} c="#1f150f" />)}
      <Box p={[X1 - 0.12, 1.1, -0.42]} s={[0.06, 0.06, 0.18]} c="#8a7a60" />
      <Box p={[X1 - 0.14, 1.3, 0]} s={[0.08, 0.08, 1.3]} c="#5e4230" />
      {/* plafond et poutres */}
      <Box p={[0, HGT + 0.05, 0.2]} s={[6.2, 0.1, 5.8]} c="#2a1d14" />
      {[-1.4, 0.2, 1.8].map(z => <Box key={z} p={[0, HGT - 0.1, z]} s={[6, 0.2, 0.22]} c="#3a281b" />)}
      {/* cheminée de pierre au fond */}
      <At p={[0, 0, Z0 + 0.35]}>
        {Array.from({ length: 16 }, (_, k) => {
          const row = Math.floor(k / 4), col = k % 4;
          return <Box key={k} p={[-0.9 + col * 0.6 + (row % 2) * 0.1, 0.25 + row * 0.5, 0]} s={[0.56, 0.46, 0.5]} c={['#55545b', '#4a4950', '#5f5e66'][(k * 7) % 3]} />;
        })}
        <Box p={[0, 2.35, 0]} s={[1.4, 0.9, 0.4]} c="#4a4950" />
        <Box p={[0, 0.55, 0.15]} s={[1.05, 1.0, 0.45]} c="#0c0a0a" />
        <Box p={[0, 1.15, 0.3]} s={[1.8, 0.12, 0.3]} c="#3a281b" />
        {/* braises et bûches */}
        <Cyl p={[-0.15, 0.12, 0.3]} r={[0, 0.4, Math.PI / 2]} s={[0.08, 0.7, 0.08]} c="#2a1a10" seg8 />
        <Cyl p={[0.15, 0.12, 0.35]} r={[0, -0.4, Math.PI / 2]} s={[0.08, 0.7, 0.08]} c="#2a1a10" seg8 />
        <Ball p={[0, 0.08, 0.35]} s={[0.4, 0.05, 0.2]} c="#ff5a1a" glow />
        <At p={[0, 0.1, 0.35]}><Flammes t={t} k={feu} /></At>
        {/* objets sur le manteau */}
        <Cyl p={[-0.6, 1.32, 0.3]} s={[0.06, 0.22, 0.06]} c="#d8cfb8" />
        <Ball p={[-0.6, 1.47, 0.3]} s={0.035} c="#ffcf7a" glow />
        <Box p={[0.5, 1.3, 0.3]} s={[0.3, 0.2, 0.15]} c="#6b4a32" />
      </At>
      {/* lumière du feu */}
      <pointLight position={[0, 0.8, Z0 + 1.1]} color="#ff8a3a" intensity={18 * feu * flick} distance={9 * Math.sqrt(feu) + 2} decay={1.6} />
      <mesh position={[0, 0.6, Z0 + 0.9]} scale={[1.6 * feu, 1.2 * feu, 1]}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial color="#ff8a3a" transparent opacity={0.1 * Math.min(feu, 1.2)} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* table, tabouret, lanterne éteinte, couchette, fusil, peaux */}
      <Box p={[1.4, 0.75, -1.2]} s={[1.3, 0.08, 0.8]} c="#5e4230" />
      {[[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]].map(([x, z], i) => <Box key={i} p={[1.4 + x, 0.37, -1.2 + z]} s={[0.07, 0.74, 0.07]} c="#4a3324" />)}
      <Cyl p={[1.2, 0.84, -1.2]} s={[0.07, 0.1, 0.07]} c="#9a9aa3" />
      <Box p={[1.6, 0.8, -1.1]} s={[0.25, 0.03, 0.18]} c="#c8b58f" />
      <Cyl p={[1.4, 0.23, -0.4]} s={[0.2, 0.46, 0.2]} c="#4a3324" />
      <Box p={[-2.2, 0.35, -1.6]} s={[1.3, 0.12, 1.9]} c="#4a3324" />
      <Box p={[-2.2, 0.45, -1.6]} s={[1.15, 0.1, 1.75]} c="#7a6a55" />
      <Box p={[-2.2, 0.53, -2.2]} s={[0.9, 0.12, 0.4]} c="#a59680" />
      <Box p={[2.95, 1.9, -1.9]} r={[0, 0, 0.1]} s={[0.04, 0.08, 1.1]} c="#3a281b" />
      <Ball p={[-0.6, 0.02, 0.9]} s={[1.0, 0.02, 0.7]} c="#6d5a48" />
      {/* bûches de réserve près du feu */}
      {Array.from({ length: variant === 2 ? 0 : 6 }, (_, k) => (
        <Cyl key={k} p={[-1.25 - (k % 3) * 0.05, 0.1 + Math.floor(k / 3) * 0.18, Z0 + 0.6 + (k % 3) * 0.2]} r={[0, 0, Math.PI / 2]} s={[0.09, 0.6, 0.09]} c="#6b4a32" seg8 />
      ))}
    </group>
  );
};

// Le Wendigo : géant maigre, peau grise collée aux os, longs bras, bois sur la tête, yeux blancs.
const PEAU = '#8c8a86';
const PEAU_OMBRE = '#6f6c69';
const OS = '#d9d2c0';
export const Wendigo: BatchProp = ({ spec, t }) => {
  const size = Number(spec.size ?? 7);
  const k = size / 3.2; // le modèle fait 3,2 unités de haut
  const walk = Number(spec.walk ?? 0);
  const eyesAt = Number(spec.eyesAt ?? -1);
  const eyes = Math.max(0, Math.min(1, (t - eyesAt) / 0.3));
  const lean = Number(spec.lean ?? 0.15);
  const reachAt = spec.reach === undefined ? undefined : Number(spec.reach);
  const reach = reachAt === undefined ? 0 : Math.max(0, Math.min(1, (t - reachAt) / 0.8));
  const tilt = (Number(spec.tilt ?? 0) * Math.PI) / 180;
  const mouth = Number(spec.mouth ?? 0.35);
  const ph = t * (walk > 0 ? 2.2 * walk : 0);
  const sw = Math.sin(ph);
  const breathe = Math.sin(t * 1.7) * 0.02;
  const twitch = Math.sin(t * 13) * Math.max(0, Math.sin(t * 0.9 - 1)) * 0.06;
  const leg = (side: number) => {
    const a = side * sw * 0.45;
    return (
      <group position={[side * 0.17, 1.55, 0]} rotation={[a, 0, 0]}>
        <Cyl p={[0, -0.4, 0]} s={[0.07, 0.8, 0.07]} c={PEAU} seg8 />
        <Ball p={[0, -0.8, 0.02]} s={0.085} c={PEAU_OMBRE} />
        <group position={[0, -0.8, 0]} rotation={[Math.max(0, -a) * 1.2 + 0.05, 0, 0]}>
          <Cyl p={[0, -0.36, 0]} s={[0.055, 0.72, 0.055]} c={PEAU} seg8 />
          <Box p={[0, -0.74, 0.12]} s={[0.13, 0.05, 0.36]} c={PEAU_OMBRE} />
        </group>
      </group>
    );
  };
  const arm = (side: number) => {
    const swing = -side * sw * 0.35 * (1 - reach);
    const fwd = -0.15 - reach * 1.25 + swing;
    return (
      <group position={[side * 0.36, 2.55, 0]} rotation={[fwd, 0, side * (0.12 - reach * 0.05)]}>
        <Cyl p={[0, -0.42, 0]} s={[0.05, 0.84, 0.05]} c={PEAU} seg8 />
        <Ball p={[0, -0.84, 0]} s={0.065} c={PEAU_OMBRE} />
        <group position={[0, -0.84, 0]} rotation={[-0.2 - reach * 0.3, 0, 0]}>
          <Cyl p={[0, -0.42, 0]} s={[0.042, 0.84, 0.042]} c={PEAU} seg8 />
          {/* longs doigts crochus */}
          {[-0.05, -0.015, 0.02, 0.055].map((x, i) => (
            <group key={i} position={[x, -0.86, 0]} rotation={[0.35 + 0.1 * i, 0, x * 3]}>
              <Cyl p={[0, -0.17, 0]} s={[0.012, 0.34, 0.012]} c={OS} seg8 />
            </group>
          ))}
        </group>
      </group>
    );
  };
  return (
    <At s={k}>
      <group position={[0, Math.abs(Math.cos(ph)) * 0.04 * (walk > 0 ? 1 : 0), 0]}>
        {leg(1)}
        {leg(-1)}
        <group position={[0, 1.55, 0]} rotation={[lean * 0.5, 0, 0]}>
          {/* bassin, ventre creux, cage thoracique */}
          <Ball p={[0, 0.05, 0]} s={[0.24, 0.12, 0.14]} c={PEAU_OMBRE} />
          <Cyl p={[0, 0.35, 0]} s={[0.12, 0.55, 0.1]} c={PEAU_OMBRE} seg8 />
          <Ball p={[0, 0.78, 0]} s={[0.3, 0.36 + breathe, 0.2]} c={PEAU} />
          {[0, 1, 2, 3, 4].map(i => (
            <Box key={i} p={[0, 0.62 + i * 0.075, 0.17 - Math.abs(i - 2) * 0.01]} r={[0, 0, 0]} s={[0.46 - Math.abs(i - 2) * 0.05, 0.022, 0.06]} c={OS} />
          ))}
          <Box p={[0, 1.05, 0]} s={[0.78, 0.09, 0.14]} c={PEAU} />
          <group position={[0, -1.55, 0]}>
            {arm(1)}
            {arm(-1)}
          </group>
          {/* cou et tête, penchée */}
          <group position={[0, 1.12, 0.04]} rotation={[0.25 + lean * 0.4 + twitch, 0, tilt + twitch * 0.6]}>
            <Cyl p={[0, 0.12, 0]} s={[0.05, 0.26, 0.05]} c={PEAU_OMBRE} seg8 />
            <group position={[0, 0.38, 0.03]}>
              {/* crâne allongé */}
              <Ball s={[0.17, 0.25, 0.2]} c={OS} />
              <Ball p={[0, -0.14, 0.08]} s={[0.11, 0.12, 0.12]} c={OS} />
              {/* orbites creuses et yeux */}
              {[-0.07, 0.07].map(x => (
                <group key={x} position={[x, 0.03, 0.165]}>
                  <Ball s={[0.05, 0.045, 0.03]} c="#0a0a0c" />
                  <mesh position={[0, 0, 0.02]} scale={0.018 * Math.max(eyes, 0.001)}>
                    <sphereGeometry args={[1, 10, 8]} />
                    <meshBasicMaterial color="#e8f3ff" toneMapped={false} />
                  </mesh>
                  <mesh position={[0, 0, 0.01]} scale={[0.09 * eyes + 0.0001, 0.07 * eyes + 0.0001, 1]}>
                    <circleGeometry args={[1, 24]} />
                    <meshBasicMaterial color="#bfe0ff" transparent opacity={0.15 * eyes} toneMapped={false} depthWrite={false} />
                  </mesh>
                </group>
              ))}
              {/* bouche déchirée, dents */}
              <Box p={[0, -0.16, 0.17]} s={[0.13, 0.03 + 0.07 * mouth, 0.03]} c="#120608" />
              {[-0.045, -0.015, 0.015, 0.045].map(x => <Cone key={x} p={[x, -0.145, 0.185]} r={[Math.PI, 0, 0]} s={[0.012, 0.035, 0.012]} c="#efe7cf" />)}
              {/* bois de cerf */}
              {[-1, 1].map(s => (
                <group key={s} position={[s * 0.1, 0.18, -0.02]} rotation={[-0.2, 0, -s * 0.45]}>
                  <Cyl p={[0, 0.22, 0]} s={[0.022, 0.44, 0.022]} c="#3b3029" seg8 />
                  <group position={[0, 0.42, 0]} rotation={[0, 0, -s * 0.5]}>
                    <Cyl p={[0, 0.16, 0]} s={[0.016, 0.32, 0.016]} c="#3b3029" seg8 />
                  </group>
                  <group position={[0, 0.25, 0]} rotation={[0.5, 0, s * 0.7]}>
                    <Cyl p={[0, 0.12, 0]} s={[0.014, 0.24, 0.014]} c="#3b3029" seg8 />
                  </group>
                  <group position={[0, 0.44, 0]} rotation={[-0.4, 0, s * 0.4]}>
                    <Cyl p={[0, 0.13, 0]} s={[0.013, 0.26, 0.013]} c="#3b3029" seg8 />
                  </group>
                </group>
              ))}
            </group>
          </group>
        </group>
      </group>
    </At>
  );
};

export const CANADA_SETS: Record<string, SetDef> = {
  foret: {
    component: Foret,
    palette: 'horreur',
    marks: {
      clairiere: [0, 0, 3],
      porte: [1.4, 0, -3.3],
      fenetre: [-1.3, 0, -3.3],
      lisiere: [0, 0, 12],
      camp: [34, 0, 7],
    },
    shadowBox: 25,
    description:
      'Snowy night forest clearing (horror palette, thick fog): log cabin at (0,0,-6) facing +z, lit window at (-1.3,1.5,-3.95), door at (1.4,0,-3.95); tall snowy pines all around, clearing |x|<9 from z -14 to +10, dead trees at the tree line z 8..22; old trapper camp (tent) at (34,0,4). variant 1 = window dim (fire low), 2 = window blazing.',
  },
  cabane: {
    component: Interieur,
    palette: 'cabane',
    interior: true,
    marks: {
      feu: [0, 0, -1.2],
      fenetre: [-2.4, 0, 0],
      porte: [2.3, 0, 0],
      table: [1.4, 0, -0.3],
      centre: [0, 0, 0.6],
    },
    room: { min: [-2.85, 0.1, -2.4], max: [2.85, 2.65, 40] },
    shadowBox: 6,
    description:
      'Log cabin interior at night lit only by the stone fireplace on the back wall (z=-2.6, centre x=0): room x∈[-3,3], ceiling 2.8, open fourth wall toward +z. Window on the left wall (x=-3, centre y=1.5, z=0), door on the right wall (x=3, z=0), table at (1.4,0,-1.2), bunk at (-2.2,0,-1.6). variant 0 = normal fire, 1 = dying embers (dark), 2 = huge fire.',
  },
};

export const CANADA_PROPS: Record<string, BatchProp> = { wendigo: Wendigo };
