// Still cover for an episode (Shorts thumbnails, 1080×1920 for format "short"; YouTube thumbnails with `size`):
// one shot from the episode's world, re-staged in props, under big stacked words.
//   npx remotion still Cover out.png --props='{"slug":"…","shot":{…},"t":1,"lines":[{"text":"POURQUOI ?"}]}'
// YouTube extras (all coordinates are fractions of the frame, 0..1):
//   box       where the stacked words go: { x, y, w, align } (default: centred block at `top`)
//   layers    pre-rendered stills (in public/) drawn over the 3D shot, clipped to a polygon, e.g. a sepia "before" half
//   divider   a thick bright line along a polyline (the split between before / after)
//   stickers  arrow, circle, cross and tag graphics drawn on top
import React from 'react';
import { AbsoluteFill, Img, type CalculateMetadataFunction, staticFile } from 'remotion';
import { COND } from '../cards/kit';
import { FRAME, frameOf, setFrame } from '../engine/frame';
import { Grade } from '../overlays/Grade';
import type { Episode, Shot } from '../types';
import { castOf } from './resolve';
import { ShotView } from './ShotView';

type XY = [number, number];
type Line = { text: string; color?: string; size?: number; bg?: string; rot?: number };
type Layer = { src: string; clip?: XY[]; filter?: string };
type Sticker =
  | { type: 'arrow'; from: XY; to: XY; bend?: number; color?: string; width?: number }
  | { type: 'circle'; at: XY; r: XY; color?: string; width?: number; rot?: number }
  | { type: 'cross'; at: XY; size: number; color?: string; width?: number }
  | { type: 'tag'; at: XY; text: string; size?: number; color?: string; bg?: string; rot?: number; anchor?: 'left' | 'center' | 'right' };
export type CoverProps = {
  slug: string; shot: Shot; t?: number; lines: Line[]; top?: number; size?: [number, number]; ring?: string; episode?: Episode;
  box?: { x: number; y: number; w: number; align?: 'left' | 'center' | 'right' };
  layers?: Layer[]; divider?: { points: XY[]; color?: string; width?: number }; stickers?: Sticker[]; vignette?: number;
  shotFilter?: string; // CSS filter on the 3D shot only, e.g. 'saturate(1.25) contrast(1.1)'
};

export const calculateCoverMetadata: CalculateMetadataFunction<CoverProps> = async ({ props }) => {
  const episode: Episode = await fetch(staticFile(`episodes/${props.slug}/episode.json`)).then(r => r.json());
  const { W, H } = props.size ? { W: props.size[0], H: props.size[1] } : frameOf(episode);
  return { width: W, height: H, durationInFrames: 1, props: { ...props, episode } };
};

const OUTLINE = '#0b0b10';

/** Thick hand-made graphics (arrow, ring, cross) in one SVG over the frame, each with a dark outline for contrast. */
const Graphics: React.FC<{ stickers: Sticker[]; W: number; H: number; u: number }> = ({ stickers, W, H, u }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
    {stickers.map((s, i) => {
      if (s.type === 'arrow') {
        const [x1, y1] = [s.from[0] * W, s.from[1] * H], [x2, y2] = [s.to[0] * W, s.to[1] * H];
        const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len, b = (s.bend ?? 0.2) * len;
        const cx = (x1 + x2) / 2 + nx * b, cy = (y1 + y2) / 2 + ny * b;
        const w = (s.width ?? 26) * u, hl = w * 2.6, hw = w * 1.9;
        let dx = x2 - cx, dy = y2 - cy; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        const bx = x2 - dx * hl, by = y2 - dy * hl; // base of the head; the shaft stops there
        const head = `${x2},${y2} ${bx - dy * hw},${by + dx * hw} ${bx + dy * hw},${by - dx * hw}`;
        const shaft = `M ${x1} ${y1} Q ${cx} ${cy} ${bx + dx * w * 0.4} ${by + dy * w * 0.4}`;
        const col = s.color || '#ff2d2d';
        return (
          <g key={i}>
            <path d={shaft} stroke={OUTLINE} strokeWidth={w + 12 * u} fill="none" strokeLinecap="round" />
            <polygon points={head} fill={OUTLINE} stroke={OUTLINE} strokeWidth={12 * u} strokeLinejoin="round" />
            <path d={shaft} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" />
            <polygon points={head} fill={col} stroke={col} strokeWidth={2 * u} strokeLinejoin="round" />
          </g>
        );
      }
      if (s.type === 'circle') {
        const w = (s.width ?? 14) * u, col = s.color || '#ff2d2d';
        const tr = `rotate(${s.rot ?? -8} ${s.at[0] * W} ${s.at[1] * H})`;
        return (
          <g key={i} transform={tr}>
            <ellipse cx={s.at[0] * W} cy={s.at[1] * H} rx={s.r[0] * W} ry={s.r[1] * H} stroke={OUTLINE} strokeWidth={w + 10 * u} fill="none" />
            <ellipse cx={s.at[0] * W} cy={s.at[1] * H} rx={s.r[0] * W} ry={s.r[1] * H} stroke={col} strokeWidth={w} fill="none" />
          </g>
        );
      }
      if (s.type === 'cross') {
        const w = (s.width ?? 34) * u, col = s.color || '#ff2d2d', h = (s.size * H) / 2, [x, y] = [s.at[0] * W, s.at[1] * H];
        const d = `M ${x - h} ${y - h} L ${x + h} ${y + h} M ${x + h} ${y - h} L ${x - h} ${y + h}`;
        return (
          <g key={i}>
            <path d={d} stroke={OUTLINE} strokeWidth={w + 14 * u} strokeLinecap="round" />
            <path d={d} stroke={col} strokeWidth={w} strokeLinecap="round" />
          </g>
        );
      }
      return null;
    })}
  </svg>
);

const BigLine: React.FC<{ l: Line; u: number; align: string; nowrap: boolean }> = ({ l, u, align, nowrap }) =>
  l.bg ? (
    <div style={{ padding: `${10 * u}px ${34 * u}px ${6 * u}px`, borderRadius: 999, background: l.bg, color: l.color || '#fff3dc', fontFamily: COND, fontWeight: 800,
      fontSize: (l.size || 70) * u, lineHeight: 1.05, boxShadow: '0 10px 26px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', transform: l.rot ? `rotate(${l.rot}deg)` : undefined }}>{l.text}</div>
  ) : (
    <div style={{ color: l.color || '#ffffff', fontFamily: COND, fontWeight: 800, fontSize: (l.size || 150) * u, lineHeight: 0.95, textAlign: align as 'left',
      WebkitTextStroke: `${16 * u}px ${OUTLINE}`, paintOrder: 'stroke fill', textShadow: `0 ${10 * u}px ${24 * u}px rgba(0,0,0,0.6)`, textTransform: 'uppercase',
      whiteSpace: nowrap ? 'nowrap' : undefined, transform: l.rot ? `rotate(${l.rot}deg)` : undefined }}>{l.text}</div>
  );

export const Cover: React.FC<CoverProps> = ({ shot, t = 1, lines, top = 0.1, size, ring, episode, box, layers, divider, stickers, vignette = 0.6, shotFilter }) => {
  if (!episode) return null;
  setFrame(episode);
  if (size) Object.assign(FRAME, { W: size[0], H: size[1] }); // square avatars etc.
  const W = size ? size[0] : episode.format === 'short' ? 1080 : 1920;
  const H = size ? size[1] : episode.format === 'short' ? 1920 : 1080;
  const u = W / 1080;
  const poly = (pts: XY[]) => `polygon(${pts.map(([x, y]) => `${x * 100}% ${y * 100}%`).join(', ')})`;
  const align = box?.align || 'center';
  const items = align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ filter: shotFilter }}><ShotView shot={shot} t={t} dur={t + 1} cast={castOf(episode)} frame={0} /></AbsoluteFill>
      {(layers || []).map((ly, i) => (
        <AbsoluteFill key={i} style={{ clipPath: ly.clip ? poly(ly.clip) : undefined }}>
          <Img src={staticFile(ly.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: ly.filter }} />
        </AbsoluteFill>
      ))}
      <Grade vignette={vignette} grain={0.03} />
      {divider && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          <polyline points={divider.points.map(([x, y]) => `${x * W},${y * H}`).join(' ')} stroke={OUTLINE} strokeWidth={(divider.width ?? 16) * u + 10 * u} fill="none" />
          <polyline points={divider.points.map(([x, y]) => `${x * W},${y * H}`).join(' ')} stroke={divider.color || '#ffd23f'} strokeWidth={(divider.width ?? 16) * u} fill="none" />
        </svg>
      )}
      {stickers && <Graphics stickers={stickers} W={W} H={H} u={u} />}
      {ring && <AbsoluteFill style={{ borderRadius: '50%', boxShadow: `inset 0 0 0 ${W * 0.025}px ${ring}` }} />}
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={box
          ? { position: 'absolute', top: `${box.y * 100}%`, left: `${box.x * 100}%`, width: `${box.w * 100}%`, display: 'flex', flexDirection: 'column', alignItems: items, gap: 14 * u }
          : { position: 'absolute', top: `${top * 100}%`, left: 40 * u, right: 40 * u, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 * u }}>
          {lines.map((l, i) => <BigLine key={i} l={l} u={u} align={align} nowrap={!!box} />)}
        </div>
      </AbsoluteFill>
      {(stickers || []).filter(s => s.type === 'tag').map((s, i) => {
        const g = s as Extract<Sticker, { type: 'tag' }>;
        const tx = g.anchor === 'left' ? '0%' : g.anchor === 'right' ? '-100%' : '-50%';
        return (
          <div key={'tag' + i} style={{ position: 'absolute', left: `${g.at[0] * 100}%`, top: `${g.at[1] * 100}%`, transform: `translate(${tx}, -50%) rotate(${g.rot ?? -4}deg)`,
            background: g.bg || '#ff2d2d', color: g.color || '#ffffff', fontFamily: COND, fontWeight: 800, fontSize: (g.size || 64) * u, lineHeight: 1,
            padding: `${12 * u}px ${26 * u}px ${8 * u}px`, borderRadius: 14 * u, border: `${6 * u}px solid ${OUTLINE}`, boxShadow: `0 ${10 * u}px ${24 * u}px rgba(0,0,0,0.55)`,
            whiteSpace: 'nowrap', textTransform: 'uppercase' }}>{g.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};
