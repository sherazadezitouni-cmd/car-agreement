// Décors et accessoires de « L'Heure des Légendes » — Écosse (épisode du Kelpie). Ambiance : loch au clair de lune,
// brume sur l'eau, montagnes noires, une tour en ruine sur l'autre rive.
//   loch   : la rive est la ligne z = 0 (terre ferme pour z > 0, l'eau du loch pour z < 0, surface y = -0.05).
//            Plage de galets z 0..3, puis lande de bruyère. La lune est en face (vers -z, un peu à droite), son reflet
//            scintille sur l'eau. Tour en ruine sur un cap à (-26, 0, -48). Montagnes tout autour du loch.
//            Repères : rive [0,0,1.2] (le cheval, de profil, face à +x), lande [-2,0,9] (là d'où viennent les enfants),
//            rocher [5.5,0,3.5]. variant 1 = le matin : des traces de sabots qui entrent dans l'eau en x≈0.
//   kelpie (accessoire) : cheval noir, crinière mouillée pleine d'algues, yeux vert pâle. Face à +z (rot 90 = de
//            profil vers +x). spec : stretch (longueur du dos, 1 = normal), grow (longueur visée) à growAt sur
//            growDur s, eyesAt (s), headDown (0 → 1, tête baissée pour inviter ; à partir de downAt si donné), turn (degrés : tête tournée,
//            + = vers sa droite) à turnAt, walk (vitesse des jambes). Le dessus du dos est à y = 1.58.
//   remous (accessoire) : des ronds dans l'eau qui s'agrandissent à partir de `at` (s).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from '../types';
import type { BatchProp } from './batch';
import type { SetDef, SetProps } from './index';
import { At, Ball, Box, Cone, Cyl, rng } from './kit';

const GALET = '#4d5466';
const BRUYERE = '#2b2f3c';
const BRUYERE_2 = '#3a2f42';
const ROC = '#3e4456';
const EAU = '#0b1428';

// Texture ronde et floue (brume, halos).
function softTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.45)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  return t;
}

const Montagne: React.FC<{ p: Vec3; r: number; h: number; c?: string }> = ({ p, r, h, c = '#151b2e' }) => (
  <At p={p}>
    <Cone p={[0, h / 2, 0]} s={[r, h, r * 0.8]} c={c} shadow={false} />
  </At>
);

// Tour écossaise en ruine : tour ronde ébréchée, un pan de mur, une fenêtre vide.
const Tour: React.FC = () => (
  <At p={[-26, 0, -48]}>
    <Box p={[0, -0.6, 0]} s={[16, 2.2, 12]} c="#1d2232" />
    <Cyl p={[0, 4.5, 0]} s={[2.4, 9, 2.4]} c="#3b4052" />
    {[0, 1, 2, 3, 4, 5].map(k => (k === 2 ? null : <Box key={k} p={[Math.cos(k * 1.05) * 2.2, 9.4 + (k % 2) * 0.3, Math.sin(k * 1.05) * 2.2]} s={[0.9, 0.9 + (k % 2) * 0.6, 0.9]} c="#3b4052" />))}
    <Box p={[0, 6, 2.38]} s={[0.6, 1.1, 0.1]} c="#05070d" />
    <Box p={[4.6, 2.2, 0.6]} r={[0, 0.15, 0]} s={[6, 4.4, 0.8]} c="#343a4b" />
    <Box p={[7.2, 3.6, 0.9]} s={[1.0, 1.6, 0.8]} c="#343a4b" />
  </At>
);

// Reflet de lune : des éclats qui scintillent sur une bande qui part de l'horizon vers la rive.
const Reflet: React.FC<{ t: number }> = ({ t }) => {
  const glints = useMemo(() => {
    const rand = rng(23);
    return Array.from({ length: 220 }, () => {
      const z = -4 - Math.pow(rand(), 1.6) * 150;
      const w = 0.6 + -z * 0.09;
      return { p: [-z * 0.18 + (rand() - 0.5) * w, -0.03, z] as Vec3, l: 0.4 + rand() * (0.8 - z * 0.03), ph: rand() * 6.3, sp: 1.5 + rand() * 2.5 };
    });
  }, []);
  return (
    <group>
      {glints.map((g, k) => {
        const o = Math.max(0, Math.sin(t * g.sp + g.ph));
        return (
          <mesh key={k} position={g.p} rotation={[-Math.PI / 2, 0, 0]} scale={[g.l, 0.06 + g.l * 0.02, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#e3ebff" transparent opacity={0.85 * o} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// Nappes de brume : de grands disques flous, couchés sur l'eau, qui dérivent lentement.
const Brume: React.FC<{ t: number; dense?: boolean }> = ({ t, dense }) => {
  const tex = useMemo(softTexture, []);
  const nappes = useMemo(() => {
    const rand = rng(61);
    return Array.from({ length: dense ? 40 : 26 }, () => ({ p: [-50 + rand() * 100, 0.2 + rand() * 1.6, -2 - rand() * 70] as Vec3, s: 8 + rand() * 16, v: 0.15 + rand() * 0.3 }));
  }, [dense]);
  return (
    <group>
      {nappes.map((n, k) => (
        <mesh key={k} position={[n.p[0] + t * n.v, n.p[1], n.p[2]]} rotation={[-Math.PI / 2, 0, k]} scale={[n.s, n.s * 0.6, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={tex} color="#b9c7e6" transparent opacity={dense ? 0.32 : 0.2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// Roseaux au bord de l'eau.
const Roseaux: React.FC<{ p: Vec3; t: number; seed: number }> = ({ p, t, seed }) => {
  const tiges = useMemo(() => {
    const rand = rng(seed);
    return Array.from({ length: 9 }, () => ({ x: (rand() - 0.5) * 1.2, z: (rand() - 0.5) * 0.8, h: 0.7 + rand() * 0.8, ph: rand() * 6 }));
  }, [seed]);
  return (
    <At p={p}>
      {tiges.map((g, k) => (
        <group key={k} position={[g.x, 0, g.z]} rotation={[0, 0, Math.sin(t * 1.2 + g.ph) * 0.06]}>
          <Cyl p={[0, g.h / 2, 0]} s={[0.012, g.h, 0.012]} c="#4a5240" seg8 shadow={false} />
          {k % 3 === 0 && <Cyl p={[0, g.h, 0]} s={[0.03, 0.16, 0.03]} c="#3a2a20" seg8 shadow={false} />}
        </group>
      ))}
    </At>
  );
};

const Loch: React.FC<SetProps> = ({ t, variant }) => {
  const galets = useMemo(() => {
    const rand = rng(11);
    return Array.from({ length: 70 }, () => ({ p: [-16 + rand() * 32, 0, 0.2 + rand() * 3] as Vec3, s: 0.06 + rand() * 0.16, c: rand() < 0.5 ? '#5d6476' : '#444b5c' }));
  }, []);
  const touffes = useMemo(() => {
    const rand = rng(31);
    return Array.from({ length: 60 }, () => ({ p: [-30 + rand() * 60, 0, 3.5 + rand() * 25] as Vec3, s: 0.3 + rand() * 0.6, c: rand() < 0.5 ? BRUYERE_2 : '#2f3a33' }))
      .filter(o => !(Math.abs(o.p[0] + 1) < 3.5 && o.p[2] < 12));
  }, []);
  const montagnes = useMemo(() => {
    const rand = rng(77);
    const out: { p: Vec3; r: number; h: number; c: string }[] = [];
    for (let i = 0; i < 9; i++) out.push({ p: [-120 + i * 30 + rand() * 10, -1, -150 - rand() * 40], r: 30 + rand() * 25, h: 34 + rand() * 30, c: '#121829' });
    for (let i = 0; i < 6; i++) out.push({ p: [-70 - rand() * 20, -1, -20 - i * 22], r: 18 + rand() * 12, h: 18 + rand() * 18, c: '#161d31' });
    for (let i = 0; i < 6; i++) out.push({ p: [70 + rand() * 20, -1, -20 - i * 22], r: 18 + rand() * 12, h: 18 + rand() * 18, c: '#161d31' });
    for (let i = 0; i < 5; i++) out.push({ p: [-60 + i * 30 + rand() * 8, -1, 60 + rand() * 20], r: 26, h: 20 + rand() * 12, c: '#121829' });
    return out;
  }, []);
  return (
    <group>
      {/* l'eau du loch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -150]} receiveShadow>
        <planeGeometry args={[600, 300]} />
        <meshStandardMaterial color={EAU} roughness={0.2} metalness={0.3} />
      </mesh>
      {/* la rive : galets puis lande */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.6]} receiveShadow>
        <planeGeometry args={[600, 3.2]} />
        <meshStandardMaterial color={GALET} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 103.2]} receiveShadow>
        <planeGeometry args={[600, 200]} />
        <meshStandardMaterial color={BRUYERE} />
      </mesh>
      {/* bord mouillé, plus sombre */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.25]}>
        <planeGeometry args={[600, 0.5]} />
        <meshStandardMaterial color="#2a3042" />
      </mesh>
      {galets.map((g, k) => <Ball key={k} p={g.p} s={[g.s * 1.4, g.s * 0.6, g.s]} c={g.c} />)}
      {touffes.map((o, k) => <Ball key={k} p={o.p} s={[o.s * 1.3, o.s * 0.5, o.s]} c={o.c} />)}
      {/* rochers */}
      <Ball p={[5.5, 0.3, 3.5]} s={[1.2, 0.8, 0.9]} c={ROC} ico />
      <Ball p={[6.4, 0.15, 2.8]} s={[0.6, 0.4, 0.5]} c={ROC} ico />
      <Ball p={[-9, 0.2, 0.4]} s={[1.4, 0.6, 1.0]} c={ROC} ico />
      <Ball p={[3, -0.02, -6]} s={[0.9, 0.35, 0.7]} c={ROC} ico />
      {/* pierre levée sur la lande */}
      <Box p={[-7.5, 1.3, 11]} r={[0.05, 0.3, 0.06]} s={[0.8, 2.6, 0.45]} c="#454b5e" />
      {/* arbre tordu */}
      <At p={[9, 0, 7]}>
        <Cyl p={[0, 1.6, 0]} r={[0, 0, 0.15]} s={[0.14, 3.2, 0.14]} c="#2a2220" seg8 />
        <Cyl p={[-0.6, 3.1, 0]} r={[0, 0, 1.0]} s={[0.07, 1.6, 0.07]} c="#2a2220" seg8 />
        <Cyl p={[0.4, 3.4, 0.2]} r={[0.3, 0, -0.7]} s={[0.05, 1.2, 0.05]} c="#2a2220" seg8 />
      </At>
      {[[-4.5, 0.1], [3.8, -0.2], [-12, 0.2], [11, 0], [-2.8, -0.3]].map(([x, z], k) => (
        <Roseaux key={k} p={[x, -0.05, z]} t={t} seed={k + 3} />
      ))}
      <Tour />
      {montagnes.map((m, k) => <Montagne key={k} p={m.p} r={m.r} h={m.h} c={m.c} />)}
      <Reflet t={t} />
      <Brume t={t} dense={variant === 1} />
      {/* le matin : traces de sabots qui entrent dans l'eau, aucune qui en sort */}
      {variant === 1 && Array.from({ length: 14 }, (_, k) => (
        <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[(k % 2 ? 0.22 : -0.22) + Math.sin(k) * 0.05, 0.012, 5.4 - k * 0.42]}>
          <ringGeometry args={[0.05, 0.11, 14, 1, 0, Math.PI * 1.6]} />
          <meshBasicMaterial color="#1b202c" />
        </mesh>
      ))}
    </group>
  );
};

// Le Kelpie.
const POIL = '#151a22';
const POIL_2 = '#1c2330';
const CRIN = '#0d2226';
const ALGUE = '#2d4a2a';
export const Kelpie: BatchProp = ({ spec, t }) => {
  const base = Number(spec.stretch ?? 1);
  const goal = spec.grow === undefined ? base : Number(spec.grow);
  const growAt = Number(spec.growAt ?? 0);
  const growDur = Number(spec.growDur ?? 1.5);
  const g = Math.max(0, Math.min(1, (t - growAt) / growDur));
  const st = base + (goal - base) * (g * g * (3 - 2 * g));
  const L = 1.5 * st; // longueur du dos
  const eyesAt = Number(spec.eyesAt ?? -1);
  const eyes = Math.max(0, Math.min(1, (t - eyesAt) / 0.4));
  const downAt = spec.downAt === undefined ? undefined : Number(spec.downAt);
  const dk = downAt === undefined ? 1 : Math.max(0, Math.min(1, (t - downAt) / 1.2));
  const down = Number(spec.headDown ?? 0) * (dk * dk * (3 - 2 * dk));
  const turnAt = Number(spec.turnAt ?? 0);
  const turnK = Math.max(0, Math.min(1, (t - turnAt) / 0.8));
  const turn = ((Number(spec.turn ?? 0) * Math.PI) / 180) * (turnK * turnK * (3 - 2 * turnK));
  const walk = Number(spec.walk ?? 0);
  const ph = t * 3.4 * walk;
  const breathe = Math.sin(t * 1.4) * 0.012;
  const nPairs = Math.max(2, Math.round(L / 0.75));
  const legs = Array.from({ length: nPairs }, (_, i) => -L / 2 + 0.12 + (i * (L - 0.24)) / (nPairs - 1));
  const leg = (z: number, side: number, i: number) => {
    const a = walk ? Math.sin(ph + i * 1.7 + (side > 0 ? Math.PI : 0)) * 0.35 : 0;
    return (
      <group key={`${z}${side}`} position={[side * 0.2, 1.15, z]} rotation={[a, 0, 0]}>
        <Cyl p={[0, -0.25, 0]} s={[0.09, 0.5, 0.11]} c={POIL} seg8 />
        <group position={[0, -0.5, 0]} rotation={[Math.max(0, a) * 0.8, 0, 0]}>
          <Cyl p={[0, -0.28, 0]} s={[0.045, 0.56, 0.05]} c={POIL} seg8 />
          <Cyl p={[0, -0.6, 0.02]} s={[0.07, 0.1, 0.08]} c="#07090c" seg8 />
        </group>
      </group>
    );
  };
  // gouttes qui tombent du ventre
  const drops = [-0.5, -0.1, 0.3, 0.6].map((z, k) => {
    const f = (t * 0.9 + k * 0.27) % 1;
    return <Ball key={k} p={[0.05 * (k - 1.5), 1.0 - f * 1.0, z * st]} s={0.018} c="#9fc4e8" glow shadow={false} />;
  });
  return (
    <group>
      {legs.map((z, i) => [leg(z, 1, i), leg(z, -1, i)])}
      {/* corps : un long tonneau, poitrail et croupe arrondis */}
      <group position={[0, 1.27 + breathe, 0]}>
        <Cyl r={[Math.PI / 2, 0, 0]} s={[0.3, L, 0.34]} c={POIL} />
        <Ball p={[0, 0.02, L / 2]} s={[0.3, 0.33, 0.3]} c={POIL} />
        <Ball p={[0, 0.04, -L / 2]} s={[0.32, 0.34, 0.32]} c={POIL_2} />
        {/* reflets mouillés sur le dos */}
        <Box p={[0, 0.315, 0]} s={[0.12, 0.01, L * 0.9]} c="#3b4a66" shadow={false} />
        {/* queue trempée */}
        <group position={[0, 0.12, -L / 2 - 0.25]} rotation={[0.35 + Math.sin(t * 1.1) * 0.05, 0, 0]}>
          <Cyl p={[0, -0.35, 0]} s={[0.07, 0.75, 0.05]} c={CRIN} seg8 />
          <Cyl p={[0.04, -0.4, 0.02]} s={[0.025, 0.8, 0.025]} c={ALGUE} seg8 />
        </group>
      </group>
      {drops}
      {/* encolure et tête */}
      <group position={[0, 1.4, L / 2 + 0.05]} rotation={[0, turn, 0]}>
        <group rotation={[-0.75 + down * 1.05, 0, 0]}>
          <Cyl p={[0, 0.0, 0.32]} r={[Math.PI / 2, 0, 0]} s={[0.15, 0.72, 0.2]} c={POIL} />
          {/* crinière : mèches mouillées et algues */}
          {[0, 1, 2, 3, 4, 5].map(k => (
            <group key={k} position={[0.03 * (k % 2 ? 1 : -1), 0.17, 0.02 + k * 0.12]} rotation={[0.2 + Math.sin(t * 1.3 + k) * 0.06, 0, (k % 2 ? 1 : -1) * 0.5]}>
              <Box p={[0, 0, 0]} s={[0.03, 0.22, 0.1]} c={k === 2 || k === 4 ? ALGUE : CRIN} />
            </group>
          ))}
          <group position={[0, 0, 0.7]} rotation={[1.25 - down * 0.4, 0, 0]}>
            {/* tête longue */}
            <Box p={[0, 0.0, 0.0]} s={[0.2, 0.24, 0.3]} c={POIL} />
            <Box p={[0, -0.03, 0.28]} s={[0.15, 0.17, 0.34]} c={POIL} />
            <Box p={[0, -0.05, 0.46]} s={[0.15, 0.15, 0.04]} c="#0a0c10" />
            {/* oreilles */}
            {[-1, 1].map(s => <Cone key={s} p={[s * 0.07, 0.17, -0.08]} s={[0.035, 0.12, 0.03]} c={POIL} />)}
            {/* toupet */}
            <Box p={[0, 0.13, 0.05]} r={[0.6, 0, 0]} s={[0.08, 0.03, 0.16]} c={CRIN} />
            {/* yeux vert pâle */}
            {[-1, 1].map(s => (
              <group key={s} position={[s * 0.102, 0.03, 0.04]}>
                <Ball s={[0.01, 0.03, 0.035]} c="#030405" />
                <mesh position={[s * 0.006, 0, 0]} scale={0.022 * Math.max(eyes, 0.001)}>
                  <sphereGeometry args={[1, 10, 8]} />
                  <meshBasicMaterial color="#d8ffe6" toneMapped={false} />
                </mesh>
                <mesh position={[s * 0.012, 0, 0]} rotation={[0, (s * Math.PI) / 2, 0]} scale={[0.08 * eyes + 0.0001, 0.06 * eyes + 0.0001, 1]}>
                  <circleGeometry args={[1, 20]} />
                  <meshBasicMaterial color="#9dffc4" transparent opacity={0.22 * eyes} toneMapped={false} depthWrite={false} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
};

// Ronds dans l'eau qui s'élargissent puis s'effacent.
export const Remous: BatchProp = ({ spec, t }) => {
  const at = Number(spec.at ?? 0);
  return (
    <group>
      {[0, 0.6, 1.2, 1.9].map((d, k) => {
        const f = (t - at - d) / 3.2;
        if (f <= 0 || f >= 1) return null;
        const r = 0.3 + f * 3.5;
        return (
          <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}>
            <ringGeometry args={[r, r + 0.06, 48]} />
            <meshBasicMaterial color="#c9d6f2" transparent opacity={0.5 * (1 - f)} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

export const ECOSSE_SETS: Record<string, SetDef> = {
  loch: {
    component: Loch,
    palette: 'loch',
    marks: {
      rive: [0, 0, 1.2],
      lande: [-2, 0, 9],
      rocher: [5.5, 0, 3.5],
    },
    shadowBox: 18,
    description:
      'Scottish loch at night under a full moon (palette loch): shoreline at z=0 (land z>0: pebble beach z 0..3 then dark heather moor; water z<0 at y=-0.05), moonlight glitter on the water toward -z, drifting mist, ruined round tower on a far headland (-26,0,-48), dark mountains around. Marks: rive (horse on the shore), lande (moor), rocher. variant 1 = morning hoof prints leading into the water at x≈0.',
  },
};

export const ECOSSE_PROPS: Record<string, BatchProp> = { kelpie: Kelpie, remous: Remous };
