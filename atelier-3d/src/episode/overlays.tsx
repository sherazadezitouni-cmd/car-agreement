// Dispatches episode overlay specs (labels, titles, stats, bubbles…) onto overlay components.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Flash } from '../overlays/Energy';
import { StatCallout } from '../overlays/Stat';
import { TitleOverlay } from '../overlays/TitleOverlay';
import { Label } from '../overlays/Label';
import { Stopwatch } from '../overlays/Stopwatch';
import { Bubble } from '../overlays/Bubble';
import { NewsBar } from '../overlays/NewsBar';
import type { Overlay } from '../types';
import { FRAME } from '../engine/frame';
import { Stamp } from './Banner';
import { isPortrait, SAFE } from './safe';

export type Projector = (actorId: string) => { x: number; y: number; visible: boolean; scale: number } | null;

const fmt = (v: number, decimals = 0) => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const OverlayLayer: React.FC<{ overlays: Overlay[]; t: number; dur: number; project: Projector }> = ({ overlays, t, dur, project }) => (
  <>
    {overlays.map((o, i) => {
      const at = (o as { at?: number }).at ?? 0;
      const until = (o as { until?: number }).until ?? dur;
      const lt = t - at;
      if (lt < 0 || t > until) return null;
      switch (o.type) {
        case 'stat': {
          const num = typeof o.value === 'number' ? o.value : null;
          return (
            <StatCallout key={i} t={lt}
              big={k => `${o.prefix ?? ''}${num !== null ? fmt(num * k, o.decimals ?? 0) : o.value}${o.unit && o.unit.length <= 2 ? o.unit : ''}`}
              small={o.label || (o.unit && o.unit.length > 2) ? () => [o.unit && o.unit.length > 2 ? o.unit : '', o.label || ''].filter(Boolean).join(' · ').toUpperCase() : undefined}
              x={o.pos === 'center' ? FRAME.W / 2 : o.pos === 'right' ? FRAME.W - 110 : 110}
              y={isPortrait(FRAME.W, FRAME.H) ? FRAME.H * (o.pos === 'center' ? SAFE.statTop : SAFE.belowBanner) : o.pos === 'center' ? 380 : 90}
              align={o.pos === 'center' ? 'center' : o.pos === 'right' ? 'right' : 'left'} />
          );
        }
        case 'flash':
          return <Flash key={i} t={t} at={at} color={o.color} />;
        case 'focus' as string: {
          // the label goes under the ring, or above it when that would land in the captions band
          const labelY = (cy: number, rad: number) => {
            const below = cy + rad + 70;
            return isPortrait(FRAME.W, FRAME.H) && below > FRAME.H * SAFE.captionsTop - 20 && below < FRAME.H * SAFE.captionsBottom + 60 ? cy - rad - 40 : below;
          };
          // white focus reticle locking onto the subject: an outer ring shrinks onto a steady inner ring
          // (x, y as fractions of the frame; the camera's look point is the centre)
          const f = o as unknown as { x?: number; y?: number; size?: number; label?: string };
          const x = (f.x ?? 0.5) * FRAME.W, y = (f.y ?? 0.5) * FRAME.H, r = (f.size ?? 0.09) * Math.min(FRAME.W, FRAME.H);
          const k = Math.min(1, lt / 0.28), e = 1 - Math.pow(1 - k, 3);
          const out = Math.max(0, 1 - (t - (until - 0.15)) / 0.15);
          const rr = r * (1.9 - 0.9 * e);
          return (
            <svg key={i} width={FRAME.W} height={FRAME.H} style={{ position: 'absolute', inset: 0, opacity: Math.min(1, lt / 0.08) * out }}>
              <circle cx={x} cy={y} r={rr} fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.95} />
              <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={0.7 * e} />
              {[0, 90, 180, 270].map(d => {
                const a = (d * Math.PI) / 180;
                return <line key={d} x1={x + Math.cos(a) * (rr + 6)} y1={y + Math.sin(a) * (rr + 6)} x2={x + Math.cos(a) * (rr + 26)} y2={y + Math.sin(a) * (rr + 26)} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />;
              })}
              {f.label && <text x={x} y={labelY(y, rr)} textAnchor="middle" fontFamily="Barlow Condensed, Arial" fontWeight={800} fontSize={54} fill="#ffffff" stroke="#000" strokeWidth={2} paintOrder="stroke" opacity={e}>{f.label}</text>}
            </svg>
          );
        }
        case 'caption':
          return (
            <AbsoluteFill key={i} style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 90 }}>
              <div style={{ fontFamily: 'Arial', fontWeight: 700, fontSize: 46, color: '#fff', textShadow: '0 3px 8px rgba(0,0,0,0.8)', opacity: Math.min(1, lt / 0.15) }}>{o.text}</div>
            </AbsoluteFill>
          );
        default:
          return <OverlayExt key={i} o={o} t={lt} project={project} />;
      }
    })}
  </>
);

// Title / label / stopwatch / bubble overlays live in src/overlays.
const OverlayExt: React.FC<{ o: Overlay; t: number; project: Projector }> = ({ o, t, project }) => {
  const dur = (o as { until?: number; at?: number }).until !== undefined ? (o as { until: number }).until - ((o as { at?: number }).at ?? 0) : undefined;
  switch (o.type) {
    case 'title':
      return <TitleOverlay t={t} big={o.big} small={o.small} dur={dur} W={FRAME.W} H={FRAME.H} />;
    case 'label':
      return <Label t={t} text={o.text} corner={o.corner} dur={dur} W={FRAME.W} H={FRAME.H} size={(o as { size?: number }).size} />;
    case 'stopwatch':
      return <Stopwatch t={t} from={o.from || '0.00 s'} to={o.to} switchAt={(o as { switchAt?: number }).switchAt} dur={dur} persist={(o as { persist?: boolean }).persist} W={FRAME.W} H={FRAME.H} />;
    case 'stamp' as string:
      return <Stamp t={t} text={(o as { text: string }).text} W={FRAME.W} H={FRAME.H} />;
    case 'news':
      return <NewsBar t={t} headline={o.headline} ticker={o.ticker} tag={(o as { tag?: string }).tag} dur={dur} />;
    case 'bubble':
    case 'thought': {
      const p = project(o.actor);
      if (!p || !p.visible) return null;
      return <Bubble t={t} text={o.text} x={p.x} y={p.y} kind={o.type === 'thought' ? 'thought' : 'speech'} gap={Math.max(30, 0.12 * p.scale)} dur={dur} W={FRAME.W} H={FRAME.H} />;
    }
    default:
      return null;
  }
};
