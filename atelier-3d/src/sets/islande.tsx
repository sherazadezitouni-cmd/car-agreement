// Décors et accessoires de « L'Heure des Légendes » — Islande (épisode du Chat de Noël).
//   village  : une cour de ferme enneigée au bord d'un fjord, la nuit. La ferme (deux niveaux, toit rouge, fenêtre de
//              la chambre à l'étage) est en (0, 0, -9), face à +z ; le village et son église au loin à gauche (-x),
//              le fjord derrière (z -40), des montagnes enneigées au fond (z -90). Sol : y = 0 partout.
//              Repères : cour [0,0,0] (devant la ferme), porte [1.2,0,-5.4], cote [7,0,-6] (à droite de la ferme),
//              chemin [-6,0,4], fenetreChambre [-1.4,4.6,-5.3] (centre de la fenêtre de l'étage).
//   chatgeant (accessoire) : le Chat de Noël, chat noir géant (≈ 7 m assis). spec : eyes (0 → 1, s'allument à `eyesAt`),
//              walk (vitesse de marche, 0 = assis), size.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { flat, toon } from '../engine/materials';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, rng, Tree, Window } from './kit';

const NEIGE = '#e7edf6';
const NEIGE_OMBRE = '#c3cde2';
const MUR = '#eef0f4';
const TOIT = '#b8322f';

// Montagne : un cône bas, et sa calotte de neige.
const Montagne: React.FC<{ p: Vec3; r: number; h: number }> = ({ p, r, h }) => (
  <At p={p}>
    <Cone p={[0, h / 2, 0]} s={[r, h, r]} c="#3c4a72" shadow={false} />
    <Cone p={[0, h * 0.82, 0]} s={[r * 0.38, h * 0.36, r * 0.38]} c="#f2f5fb" shadow={false} />
  </At>
);

// Maison du village : murs clairs, toit en pente, fenêtres allumées.
const Maison: React.FC<{ p: Vec3; r?: number; w?: number; d?: number; h?: number; toit?: string; lit?: boolean }> = ({ p, r = 0, w = 4, d = 4, h = 3, toit = TOIT, lit = true }) => (
  <At p={p} r={r}>
    <Box p={[0, h / 2, 0]} s={[w, h, d]} c={MUR} />
    <mesh position={[0, h + 0.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[w * 0.74, 1.8, d * 0.74]} castShadow receiveShadow>
      <coneGeometry args={[1, 1, 4]} />
      <meshStandardMaterial color={toit} flatShading />
    </mesh>
    <Window p={[-w * 0.22, 1.4, d / 2 + 0.01]} glass={lit ? '#ffcf7a' : '#1c2848'} lit={lit} frame="#ffffff" w={0.9} h={0.9} bars={2} />
    <Window p={[w * 0.22, 1.4, d / 2 + 0.01]} glass={lit ? '#ffcf7a' : '#1c2848'} lit={lit} frame="#ffffff" w={0.9} h={0.9} bars={2} />
  </At>
);

// La ferme du narrateur : deux niveaux, la chambre à l'étage (fenêtre de gauche).
const Ferme: React.FC<{ chambre: boolean }> = ({ chambre }) => (
  <At p={[0, 0, -9]}>
    <Box p={[0, 3, 0]} s={[8, 6, 7]} c={MUR} />
    <mesh position={[0, 7.4, 0]} rotation={[0, Math.PI / 4, 0]} scale={[6.2, 2.8, 5.4]} castShadow receiveShadow>
      <coneGeometry args={[1, 1, 4]} />
      <meshStandardMaterial color={TOIT} flatShading />
    </mesh>
    <Box p={[2.4, 8.2, -0.8]} s={[0.8, 2.2, 0.8]} c="#d9dde6" />
    {/* neige sur le toit */}
    <mesh position={[0, 7.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[3.4, 1.6, 3.0]}>
      <coneGeometry args={[1, 1, 4]} />
      <meshStandardMaterial color="#f6f8fc" flatShading />
    </mesh>
    {/* étage : la chambre (gauche) et une autre fenêtre */}
    <Window p={[-1.4, 4.6, 3.51]} glass={chambre ? '#ffcf7a' : '#18234a'} lit={chambre} frame="#ffffff" w={1.3} h={1.4} bars={2} />
    <Window p={[1.8, 4.6, 3.51]} glass="#18234a" lit={false} frame="#ffffff" w={1.3} h={1.4} bars={2} />
    {/* rez-de-chaussée */}
    <Window p={[-2.4, 1.6, 3.51]} glass="#ffcf7a" lit frame="#ffffff" w={1.6} h={1.3} bars={2} />
    <Box p={[1.2, 1.15, 3.52]} s={[1.2, 2.3, 0.08]} c="#7a3a2a" />
    <Ball p={[1.65, 1.15, 3.6]} s={0.07} c="#e0b84a" />
    {/* rebords de neige */}
    <Box p={[-1.4, 3.86, 3.62]} s={[1.5, 0.12, 0.3]} c="#ffffff" />
    <Box p={[-2.4, 0.92, 3.62]} s={[1.8, 0.12, 0.3]} c="#ffffff" />
  </At>
);

// Aurore boréale : de grands rubans lumineux, verts et violets, qui ondulent dans le ciel.
const Aurore: React.FC<{ t: number }> = ({ t }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 40, 1), []);
  return (
    <group>
      {[0, 1, 2].map(k => (
        <mesh key={k} geometry={geo} position={[-20 + k * 30, 46 + k * 5, -140]} rotation={[0.2, 0.15 * (k - 1), 0.04 * Math.sin(t * 0.3 + k)]} scale={[120, 22 + 6 * Math.sin(t * 0.5 + k), 1]}>
          <meshBasicMaterial color={k === 1 ? '#7a6aff' : '#46f0a8'} transparent opacity={0.28 + 0.08 * Math.sin(t * 0.7 + k)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
};

const Village: React.FC<SetProps> = ({ t, variant }) => {
  const sapins = useMemo(() => {
    const rand = rng(17);
    return Array.from({ length: 26 }, () => ({ p: [-40 + rand() * 90, 0, -18 - rand() * 18] as Vec3, s: 0.8 + rand() * 0.9 }));
  }, []);
  const bosses = useMemo(() => {
    const rand = rng(5);
    return Array.from({ length: 22 }, () => ({ p: [-30 + rand() * 60, 0, -14 + rand() * 12] as Vec3, s: 0.6 + rand() * 1.2 }));
  }, []);
  return (
    <group>
      {/* sol de neige, avec quelques bosses */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color={NEIGE} />
      </mesh>
      {bosses.map((b, k) => (
        <Ball key={k} p={b.p} s={[b.s * 1.6, b.s * 0.35, b.s]} c={k % 3 ? NEIGE : NEIGE_OMBRE} />
      ))}
      {/* sentier tassé jusqu'à la porte */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[2.2, 14]} />
        <meshStandardMaterial color={NEIGE_OMBRE} />
      </mesh>
      <Ferme chambre={variant !== 1} />
      {/* clôture de bois */}
      {Array.from({ length: 12 }, (_, k) => (
        <Box key={k} p={[-12 + k * 1.2, 0.5, 3]} s={[0.12, 1, 0.12]} c="#5b3b25" />
      ))}
      <Box p={[-5.4, 0.8, 3]} s={[13.2, 0.08, 0.06]} c="#5b3b25" />
      {/* le village, au bord du fjord */}
      {[
        [-30, -28], [-24, -31], [-18, -27], [-36, -33], [-12, -32], [-27, -36], [-6, -30],
      ].map(([x, z], k) => (
        <Maison key={k} p={[x, 0, z]} r={0.3 * Math.sin(k)} lit={variant === 1 ? false : true} toit={k % 3 ? TOIT : '#3d4f86'} />
      ))}
      {/* l'église */}
      <At p={[-20, 0, -40]}>
        <Box p={[0, 2, 0]} s={[4, 4, 7]} c={MUR} />
        <Box p={[0, 5.5, 3.2]} s={[1.6, 7, 1.6]} c={MUR} />
        <Cone p={[0, 10.2, 3.2]} s={[1.3, 2.6, 1.3]} c={TOIT} four />
      </At>
      {/* le fjord */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -56]}>
        <planeGeometry args={[400, 26]} />
        <meshStandardMaterial color="#12204a" />
      </mesh>
      {sapins.map((s, k) => (
        <Tree key={k} p={s.p} s={s.s} kind="pine" leaf="#1f3b4c" />
      ))}
      {/* montagnes enneigées au fond */}
      {[
        [-70, 22, 26], [-30, 30, 34], [10, 26, 30], [50, 34, 38], [90, 24, 28],
      ].map(([x, h, r], k) => (
        <Montagne key={k} p={[x, 0, -95]} r={r} h={h} />
      ))}
      <Aurore t={t} />
    </group>
  );
};

// Le Chat de Noël : chat noir géant, low-poly, yeux jaunes lumineux. Assis par défaut ; `walk` > 0 le fait marcher (+x).
const NOIR = '#262838'; // gris-noir bleuté : la silhouette se lit encore sur la nuit
export const ChatGeant: BatchProp = ({ spec, t }) => {
  const size = Number(spec.size ?? 1);
  const eyesAt = Number(spec.eyesAt ?? 0);
  const eyes = spec.eyes === false ? 0 : Math.max(0, Math.min(1, (t - eyesAt) / 0.35));
  const walk = Number(spec.walk ?? 0);
  const sw = Math.sin(t * 3) * (walk > 0 ? 1 : 0);
  const queue = Math.sin(t * 1.4) * 0.35;
  return (
    <At s={size}>
      {walk > 0 ? (
        <>
          <Ball p={[0, 2.6, 0]} s={[3.2, 1.6, 1.5]} c={NOIR} />
          {[-2, -1, 1.4, 2.3].map((x, k) => (
            <Cyl key={k} p={[x + (k % 2 ? sw : -sw) * 0.4, 1.1, k < 2 ? 0.6 : -0.6]} s={[0.38, 2.2, 0.38]} r={[0, 0, (k % 2 ? sw : -sw) * 0.25]} c={NOIR} />
          ))}
          <At p={[3.1, 3.6, 0]}>
            <Ball s={[1.25, 1.1, 1.25]} c={NOIR} />
            <Cone p={[-0.2, 1.05, 0.55]} s={[0.45, 0.9, 0.45]} c={NOIR} four />
            <Cone p={[-0.2, 1.05, -0.55]} s={[0.45, 0.9, 0.45]} c={NOIR} four />
            <Ball p={[1.16, 0.15, 0.42]} s={[0.12, 0.26 * Math.max(eyes, 0.05), 0.2]} c="#ffd23f" glow />
            <Ball p={[1.16, 0.15, -0.42]} s={[0.12, 0.26 * Math.max(eyes, 0.05), 0.2]} c="#ffd23f" glow />
          </At>
          <Cyl p={[-3.4, 3.4, 0]} s={[0.22, 2.4, 0.22]} r={[0, 0, 0.7 + queue]} c={NOIR} />
        </>
      ) : (
        <>
          {/* assis, face à +z */}
          <Ball p={[0, 2.6, 0]} s={[2.1, 2.7, 1.9]} c={NOIR} />
          <Cyl p={[-0.7, 1.4, 1.3]} s={[0.45, 2.8, 0.45]} c={NOIR} />
          <Cyl p={[0.7, 1.4, 1.3]} s={[0.45, 2.8, 0.45]} c={NOIR} />
          <Ball p={[-0.7, 0.2, 1.6]} s={[0.55, 0.3, 0.7]} c={NOIR} />
          <Ball p={[0.7, 0.2, 1.6]} s={[0.55, 0.3, 0.7]} c={NOIR} />
          <Cyl p={[-2.2, 1.2, -0.6]} s={[0.3, 3, 0.3]} r={[0.2, 0, 1.1 + queue]} c={NOIR} />
          <At p={[0, 5.6, 0.6]}>
            <Ball s={[1.75, 1.5, 1.55]} c={NOIR} />
            <Cone p={[-1.05, 1.35, 0]} s={[0.6, 1.3, 0.55]} r={[0, 0, 0.35]} c={NOIR} four />
            <Cone p={[1.05, 1.35, 0]} s={[0.6, 1.3, 0.55]} r={[0, 0, -0.35]} c={NOIR} four />
            {/* les yeux : un halo jaune, l'iris, la pupille en fente */}
            {[-0.62, 0.62].map(x => (
              <group key={x} position={[x, 0.15, 1.52]}>
                <mesh scale={[0.5, 0.42 * Math.max(eyes, 0.02), 0.1]}>
                  <sphereGeometry args={[1, 20, 14]} />
                  <meshBasicMaterial color="#ffd23f" toneMapped={false} />
                </mesh>
                <mesh position={[0, 0, 0.06]} scale={[0.09, 0.36 * Math.max(eyes, 0.02), 0.06]}>
                  <sphereGeometry args={[1, 12, 10]} />
                  <meshBasicMaterial color="#0a0a10" toneMapped={false} />
                </mesh>
                <mesh scale={[1.1 * eyes + 0.001, 0.9 * eyes + 0.001, 0.05]} position={[0, 0, -0.05]}>
                  <circleGeometry args={[1, 32]} />
                  <meshBasicMaterial color="#ffd23f" transparent opacity={0.25 * eyes} toneMapped={false} depthWrite={false} />
                </mesh>
              </group>
            ))}
            <Cone p={[0, -0.3, 1.5]} s={[0.12, 0.12, 0.12]} r={[Math.PI, 0, 0]} c="#3a2a3a" />
          </At>
        </>
      )}
    </At>
  );
};

export const ISLANDE_SETS: Record<string, SetDef> = {
  village: {
    component: Village,
    palette: 'night',
    marks: {
      cour: [0, 0, 0],
      porte: [1.2, 0, -5.4],
      cote: [7, 0, -6],
      chemin: [-6, 0, 4],
      fenetreChambre: [-1.4, 4.6, -5.3],
    },
    shadowBox: 30,
    description:
      "Icelandic snowy farmyard at night by a fjord: two-storey white farm with red roof at (0,0,-9) facing +z (bedroom window upstairs-left at (-1.4,4.6,-5.3), door at (1.2,0,-5.4)); village + church far left (-x, z -28..-40); fjord z -56; snowy mountains z -95; aurora in the sky. Ground y = 0. variant 1 = all village lights off and the bedroom dark.",
  },
};

export const ISLANDE_PROPS: Record<string, BatchProp> = { chatgeant: ChatGeant };
