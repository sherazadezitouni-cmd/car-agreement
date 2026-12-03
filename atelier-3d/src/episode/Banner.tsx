// Fixed premise banner for Shorts: two dark pills at the top of the frame that state the promise and
// the open question from the very first frame ("L'INVISIBILITÉ À 9,99 €" / "RAPPORTÉE 7 FOIS · POURQUOI ???").
// `episode.banner.changes` swaps a line from a given shot on, with a little bump (7 → 8 times).
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COND } from '../cards/kit';
import type { Episode, Timing } from '../types';
import { isPortrait, SAFE } from './safe';

export type BannerSpec = { top: string; bottom?: string; changes?: { shot: number; top?: string; bottom?: string }[]; hideOn?: number[] };

const Pill: React.FC<{ text: string; size: number; color: string; bg: string; u: number; scale?: number }> = ({ text, size, color, bg, u, scale = 1 }) => (
  <div style={{
    display: 'inline-block', padding: `${10 * u}px ${30 * u}px ${8 * u}px`, borderRadius: 999, background: bg, color,
    fontFamily: COND, fontWeight: 800, fontSize: size * u, letterSpacing: '0.04em', lineHeight: 1.05, whiteSpace: 'nowrap',
    boxShadow: `0 ${6 * u}px ${16 * u}px rgba(0,0,0,0.45), inset 0 0 0 ${3 * u}px rgba(255,214,107,0.35)`, transform: `scale(${scale})`,
  }}>{text}</div>
);

export const Banner: React.FC<{ episode: Episode; timing: Timing; spec: BannerSpec }> = ({ episode, timing, spec }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame / fps;
  const shot = Math.max(0, timing.shots.findIndex((s, i) => t >= s.start && (i === timing.shots.length - 1 || t < timing.shots[i + 1].start)));
  if (spec.hideOn?.includes(shot)) return null;
  if (isPortrait(W, H) && episode.shots[shot]?.kind === 'card') return null; // full-frame cards carry their own title
  let top = spec.top, bottom = spec.bottom, changedAt = -1;
  for (const c of spec.changes || [])
    if (shot >= c.shot) {
      top = c.top ?? top;
      bottom = c.bottom ?? bottom;
      changedAt = timing.shots[c.shot]?.start ?? -1;
    }
  const u = W / 1080;
  const intro = Math.min(1, t / 0.25);
  const bump = changedAt >= 0 ? 1 + 0.18 * Math.exp(-Math.pow((t - changedAt - 0.15) / 0.12, 2)) : 1;
  return (
    <AbsoluteFill style={{ alignItems: 'center', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: isPortrait(W, H) ? H * SAFE.bannerTop : 58 * u, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 * u, opacity: intro, transform: `translateY(${(1 - intro) * -30}px)` }}>
        <Pill text={top} size={62} color="#ffd56b" bg="rgba(38,22,14,0.92)" u={u} />
        {bottom && <Pill text={bottom} size={46} color="#fff3dc" bg="rgba(150,32,30,0.95)" u={u} scale={bump} />}
      </div>
    </AbsoluteFill>
  );
};

/** A slammed rubber stamp ("PLAN 1/4"), used as an overlay under the banner. */
export const Stamp: React.FC<{ t: number; text: string; W: number; H: number; color?: string }> = ({ t, text, W, H, color = '#ffd23f' }) => {
  if (t < 0) return null;
  const u = W / 1080;
  const k = Math.min(1, t / 0.16);
  const s = 1.9 - 0.9 * k;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 60 * u, top: isPortrait(W, H) ? H * SAFE.belowBanner : H * 0.165, transform: `rotate(-7deg) scale(${s})`, transformOrigin: '0% 50%', opacity: k,
        border: `${8 * u}px solid ${color}`, borderRadius: 18 * u, padding: `${6 * u}px ${26 * u}px`, color, fontFamily: COND, fontWeight: 800, fontSize: 72 * u,
        letterSpacing: '0.06em', textShadow: '0 4px 10px rgba(0,0,0,0.6)', boxShadow: '0 4px 14px rgba(0,0,0,0.35)', background: 'rgba(20,14,10,0.35)' }}>{text}</div>
    </AbsoluteFill>
  );
};
