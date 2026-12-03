// A cramped little shop. Dark teal walls over a wood wainscot,
// a full-width back shelf of glowing jars (each a sold-back power), a wooden counter with a till and
// a bell, two pendant lamps, a "RETOURS" crate of returned jars on the right, the door on the left.
// Shell: x∈[-4,4], back wall z=-3.5, ceiling 3, one-sided fourth wall z=5.
// Counter along x at z=-1.2 (top y=1.0); the shopkeeper stands behind it, the customer in front.
import React from 'react';
import type { SetProps } from './index';
import type { Vec3 } from '../types';
import { Glow } from '../engine/fx';
import { Door } from './kit';
import { Batch, Batched, BOLD_FONT, Painted, plankFloor, rng, Shell } from './roomkit';

const X0 = -4, X1 = 4, Z0 = -3.5, Z1 = 5, HGT = 3;
// glow colours of the powers on sale (no pink: fuchsia belongs to the hero)
export const POWER_GLOWS = ['#5fd7ff', '#ffcf4a', '#9b7bff', '#6fe08a', '#ff9a3c', '#bfe9ff', '#4fe0c4'];
const SHELF_Y = [0.42, 0.9, 1.38, 1.86, 2.34];
const WOOD = '#6b4529', WOOD_DK = '#4a2f1d';

/** One jar of power: glass body, glowing core, cork, little white price tag. */
export function powerJar(b: Batch, p: Vec3, s: number, glow: string, rand: () => number) {
  b.at(p, (rand() - 0.5) * 0.6, () => {
    b.add('cyl', glow, [0, 0.105, 0], [0.072, 0.19, 0.072], 0, { kind: 'glow' });
    b.add('cyl', '#e9f6f8', [0, 0.008, 0], [0.078, 0.016, 0.078]);
    b.add('cyl', '#e9f6f8', [0, 0.205, 0], [0.066, 0.022, 0.066]);
    b.add('cyl', '#a8784c', [0, 0.235, 0], [0.05, 0.035, 0.05]);
    b.box([0.07, 0.07, 0.03], [0.05, 0.035, 0.004], '#f6f2e8', [0, 0.5, 0.25], { cast: false });
  }, s);
}

function buildShelves(b: Batch) {
  const rand = rng(77);
  const x0 = -3.6, x1 = 3.6, z = Z0 + 0.25;
  // uprights, back board, boards
  b.span([x0, 0, Z0 + 0.02], [x1, 2.62, Z0 + 0.05], WOOD_DK, { cast: false });
  for (const x of [x0, -1.2, 1.2, x1]) b.span([x - 0.05, 0, Z0 + 0.02], [x + 0.05, 2.62, Z0 + 0.48], WOOD);
  for (const y of SHELF_Y) b.span([x0, y - 0.03, Z0 + 0.02], [x1, y, Z0 + 0.48], WOOD);
  b.span([x0 - 0.06, 2.62, Z0 + 0.02], [x1 + 0.06, 2.7, Z0 + 0.52], WOOD_DK);
  // jars on every shelf (a few gaps: sold ones)
  for (const y of SHELF_Y)
    for (let x = x0 + 0.22; x < x1 - 0.15; x += 0.28 + rand() * 0.08) {
      if (Math.abs(x + 1.2) < 0.12 || Math.abs(x - 1.2) < 0.12 || rand() < 0.14) continue;
      powerJar(b, [x, y, z + (rand() - 0.5) * 0.1], 0.85 + rand() * 0.45, POWER_GLOWS[Math.floor(rand() * POWER_GLOWS.length)], rand);
    }
}

function buildCounter(b: Batch) {
  const zc = -1.2;
  b.span([-1.8, 0, zc - 0.35], [1.8, 0.95, zc + 0.35], WOOD);
  b.span([-1.86, 0.95, zc - 0.4], [1.86, 1.0, zc + 0.4], '#8a5a36');
  // front panels
  for (const x of [-1.2, 0, 1.2]) b.span([x - 0.5, 0.15, zc + 0.351], [x + 0.5, 0.8, zc + 0.37], WOOD_DK, { cast: false });
  b.span([-1.8, 0, zc + 0.33], [1.8, 0.1, zc + 0.4], '#2c1d13');
  // till (left end) and bell (right end)
  b.box([-1.35, 1.12, zc - 0.05], [0.42, 0.24, 0.36], '#3b3f4a');
  b.box([-1.35, 1.3, zc - 0.14], [0.36, 0.16, 0.05], '#d9b25a', [0.35, 0, 0]);
  b.box([-1.35, 1.03, zc + 0.12], [0.44, 0.06, 0.16], '#2b2e36');
  b.add('cyl', '#d9b25a', [1.35, 1.01, zc + 0.05], [0.07, 0.02, 0.07]);
  b.add('sphere', '#e8c66a', [1.35, 1.04, zc + 0.05], [0.06, 0.05, 0.06]);
  b.add('cyl', '#c9a24a', [1.35, 1.1, zc + 0.05], [0.008, 0.03, 0.008]);
}

function buildReturns(b: Batch) {
  const rand = rng(19);
  // "RETOURS" crate on the right wall with dull, half-dead jars piled in it
  const p: Vec3 = [X1 - 0.6, 0, -0.2];
  b.at(p, -0.25, () => {
    b.box([0, 0.3, 0], [0.9, 0.6, 0.6], '#9b7650');
    for (const y of [0.15, 0.45]) b.box([0, y, 0.305], [0.92, 0.07, 0.02], '#7a5a3c', 0, { cast: false });
    for (let i = 0; i < 6; i++) powerJar(b, [-0.3 + (i % 3) * 0.3, 0.6, -0.12 + Math.floor(i / 3) * 0.22], 0.9, ['#7d8a8f', '#8f8a7a', '#6f7f8a'][i % 3], rand);
  });
}

function buildRoom(b: Batch) {
  plankFloor(b, X0, X1, Z0, Z1, 0.32, ['#5a3b26', '#634129', '#523522', '#6a462c'], 31);
  // a worn runner in front of the counter
  b.add('plane', '#7a2f2a', [0, 0.004, 0.6], [1.6, 2.6, 1], [-Math.PI / 2, 0, 0], { cast: false });
  b.add('plane', '#d9b25a', [0, 0.003, 0.6], [1.72, 2.72, 1], [-Math.PI / 2, 0, 0], { cast: false });
}

const drawSign = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = '#2a1a10';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d9b25a';
  g.lineWidth = H * 0.06;
  g.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H - H * 0.16);
  g.fillStyle = '#ffd36b';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${H * 0.52}px ${BOLD_FONT}`;
  g.fillText("BOUTIQUE", W / 2, H * 0.54);
};

const drawReturns = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = '#f2ead8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#b8322a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${H * 0.62}px ${BOLD_FONT}`;
  g.fillText('RETOURS', W / 2, H * 0.55);
};

const drawPoster = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = '#efe4c8';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#2b2d36';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${H * 0.14}px ${BOLD_FONT}`;
  g.fillText('SATISFAIT', W / 2, H * 0.24);
  g.fillText('OU', W / 2, H * 0.4);
  g.fillText('REMBOURSÉ*', W / 2, H * 0.56);
  g.font = `600 ${H * 0.065}px ${BOLD_FONT}`;
  g.fillStyle = '#7a5a3c';
  g.fillText('*sauf effets secondaires', W / 2, H * 0.82);
};

const drawOpen = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = '#1d2333';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#6fe08a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${H * 0.6}px ${BOLD_FONT}`;
  g.fillText('OUVERT', W / 2, H * 0.55);
};

const Pendant: React.FC<{ p: Vec3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.3, 0]} scale={[0.008, 0.6, 0.008]}><cylinderGeometry args={[1, 1, 1, 6]} /><meshBasicMaterial color="#1b1b20" /></mesh>
    <mesh scale={[0.22, 0.14, 0.22]}><coneGeometry args={[1, 1, 16, 1, true]} /><meshBasicMaterial color="#2f5d57" side={2} /></mesh>
    <mesh position={[0, -0.06, 0]} scale={0.07}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#fff2c9" toneMapped={false} /></mesh>
    <Glow p={[0, -0.12, 0]} size={0.9} color="#ffd27e" opacity={0.45} />
  </group>
);

export const Shop: React.FC<SetProps> = () => (
  <group>
    <Shell x0={X0} x1={X1} z0={Z0} z1={Z1} h={HGT} wall="#24433f" lower="#3a2a22" railY={0.95} rail="#d9b25a" base="#2c1d13" ceiling="#1d2a28" fourth />
    <Batched id="shop-room" build={buildRoom} />
    <Batched id="shop-shelves" build={buildShelves} />
    <Batched id="shop-counter" build={buildCounter} />
    <Batched id="shop-returns" build={buildReturns} />
    {/* shelf glow: a few soft halos so the wall of jars reads as magic */}
    {[-2.8, -1.6, -0.4, 0.6, 1.8, 2.9].map((x, i) => (
      <Glow key={i} p={[x, 0.9 + (i % 3) * 0.75, Z0 + 0.4]} size={1.3} color={POWER_GLOWS[i % POWER_GLOWS.length]} opacity={0.22} />
    ))}
    <Painted id="shop-sign" p={[0, 2.86, Z0 + 0.06]} w={3.6} h={0.42} draw={drawSign} />
    <Painted id="shop-returns-label" p={[X1 - 0.6 - 0.09, 0.42, -0.2 + 0.32]} r={-0.25} w={0.7} h={0.17} draw={drawReturns} />
    <Painted id="shop-poster" p={[X1 - 0.01, 1.75, -1.9]} r={-Math.PI / 2} w={0.7} h={0.95} draw={drawPoster} />
    <Door p={[X0, 0, 1.6]} r={Math.PI / 2} c="#2f5d57" frame="#d9b25a" />
    <Painted id="shop-open" p={[X0 + 0.02, 1.62, 1.6]} r={Math.PI / 2} w={0.5} h={0.16} draw={drawOpen} lit={false} />
    <Pendant p={[-1.0, 2.4, -1.1]} />
    <Pendant p={[1.0, 2.4, -1.1]} />
  </group>
);

export const SHOP_MARKS: Record<string, Vec3> = {
  vendeur: [0.25, 0, -1.95], // behind the counter, facing the customer (+z, rot 0)
  client: [0, 0, -0.35], // in front of the counter, facing it (rot 180)
  comptoir: [-0.35, 1.0, -1.1], // counter top, where the jar of the episode sits
  porte: [-3.4, 0, 1.6],
  retours: [3.4, 0, -0.2],
  center: [0, 0, 1.5],
};
