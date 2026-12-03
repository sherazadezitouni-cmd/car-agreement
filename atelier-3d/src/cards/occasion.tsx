// Extra cards, laid out for any frame (built for the vertical 1080×1920 Shorts):
//   tag   – a glowing power jar with its hanging price tag (name, price, times returned, return reason
//           that can be scribbled out, then revealed; the count can tick up)
//   eye   – eye cross-section: light rays stop on the retina (cells light up), then the eye turns
//           transparent and the rays go straight through
//   punch – two or three stacked words that slam in ("INVISIBLE / = / AVEUGLE")
//   vote  – two jars side by side, "which one next?", comment call to action
//   black – a plain black frame (the blind beat)
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { CardProps } from './index';
import { backOut, C, clamp01, COND, easeOut, HAND, lerp, rng, SERIF, seg, sNum, sStr } from './kit';

type Spec = Record<string, unknown>;
const TEAL_C = '#1d3d39', TEAL_E = '#06100f';
const sv = (s: Spec, k: string) => (typeof s[k] === 'number' ? (s[k] as number) : undefined);

/** Dark shop-teal background with drifting glowing motes in the power colour. */
const ShopBg: React.FC<{ t: number; W: number; H: number; glow?: string; seed?: number }> = ({ t, W, H, glow = '#5fd7ff', seed = 3 }) => {
  const r = rng(seed);
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const x0 = r() * W, y0 = r() * H, vy = -(10 + r() * 22), size = 1.5 + r() * r() * 4.5, ph = r() * 6.28;
    const y = ((y0 + vy * t) % H + H) % H, x = x0 + Math.sin(ph + t * 0.8) * 12;
    dots.push(<circle key={i} cx={x} cy={y} r={size} fill={i % 3 ? glow : '#ffe6b0'} opacity={0.15 + 0.25 * (0.5 + 0.5 * Math.sin(ph + t * 1.7))} />);
  }
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 42%, ${TEAL_C} 0%, #11262a 50%, ${TEAL_E} 100%)` }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>{dots}</svg>
    </AbsoluteFill>
  );
};

/** A big glass jar of glowing power (SVG), centred at (cx, cy) with height h. */
const Jar: React.FC<{ t: number; cx: number; cy: number; h: number; glow: string; id: string; dim?: boolean }> = ({ t, cx, cy, h, glow, id, dim }) => {
  const w = h * 0.62, top = cy - h / 2, bot = cy + h / 2, neck = w * 0.62;
  const body = `M${cx - neck / 2},${top + h * 0.1} C${cx - neck / 2},${top + h * 0.18} ${cx - w / 2},${top + h * 0.2} ${cx - w / 2},${top + h * 0.32}
    L${cx - w / 2},${bot - h * 0.08} Q${cx - w / 2},${bot} ${cx - w / 2 + h * 0.08},${bot} L${cx + w / 2 - h * 0.08},${bot} Q${cx + w / 2},${bot} ${cx + w / 2},${bot - h * 0.08}
    L${cx + w / 2},${top + h * 0.32} C${cx + w / 2},${top + h * 0.2} ${cx + neck / 2},${top + h * 0.18} ${cx + neck / 2},${top + h * 0.1} Z`;
  const pulse = dim ? 0.25 : 0.75 + 0.25 * Math.sin(t * 3.1);
  const wisps = [0, 1, 2, 3].map(i => {
    const ph = t * (0.9 + i * 0.23) + i * 1.7;
    const y0 = bot - h * 0.12 - ((t * 0.18 * h + i * h * 0.21) % (h * 0.55));
    return <ellipse key={i} cx={cx + Math.sin(ph) * w * 0.18} cy={y0} rx={w * (0.16 + 0.05 * Math.sin(ph * 1.3))} ry={h * 0.05} fill="#ffffff" opacity={dim ? 0.06 : 0.22} />;
  });
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-core`} cx="50%" cy="62%" r="60%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.7 * pulse} />
          <stop offset="0.22" stopColor={glow} stopOpacity={1} />
          <stop offset="1" stopColor={glow} stopOpacity={0.35} />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={glow} stopOpacity={0.55 * pulse} />
          <stop offset="1" stopColor={glow} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}-clip`}><path d={body} /></clipPath>
      </defs>
      <ellipse cx={cx} cy={cy + h * 0.05} rx={w * 1.25} ry={h * 0.75} fill={`url(#${id}-halo)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={cx - w} y={top + h * 0.26} width={w * 2} height={h} fill={`url(#${id}-core)`} opacity={dim ? 0.35 : 1} />
        {wisps}
      </g>
      <path d={body} fill="rgba(220,240,245,0.12)" stroke="#e9f6f8" strokeWidth={h * 0.018} />
      <path d={`M${cx - w * 0.36},${top + h * 0.38} L${cx - w * 0.36},${bot - h * 0.14}`} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={h * 0.025} strokeLinecap="round" />
      {/* cork */}
      <rect x={cx - neck * 0.55} y={top - h * 0.02} width={neck * 1.1} height={h * 0.13} rx={h * 0.03} fill="#b98654" stroke="#5a3b22" strokeWidth={h * 0.012} />
      <rect x={cx - neck * 0.55} y={top + h * 0.035} width={neck * 1.1} height={h * 0.02} fill="#8a5f38" />
    </g>
  );
};

/** Rough marker scribble over a box (p: 0..1 draw progress). */
const Scribble: React.FC<{ x: number; y: number; w: number; h: number; p: number; seed?: number }> = ({ x, y, w, h, p, seed = 5 }) => {
  if (p <= 0) return null;
  const r = rng(seed);
  let d = `M${x},${y + h * 0.5}`;
  const n = 9;
  for (let i = 1; i <= n; i++) d += ` L${x + (w * i) / n + (r() - 0.5) * 10},${y + (i % 2 ? h * 0.1 : h * 0.9) + (r() - 0.5) * h * 0.2}`;
  for (let i = n - 1; i >= 0; i--) d += ` L${x + (w * i) / n + (r() - 0.5) * 10},${y + (i % 2 ? h * 0.25 : h * 0.75)}`;
  return <path d={d} fill="none" stroke="#141418" strokeWidth={h * 0.32} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(p)} />;
};

export const TagCard: React.FC<CardProps> = ({ t, dur, spec, W, H }) => {
  const u = Math.min(W, H) / 1080;
  const glow = sStr(spec, 'glow', '#5fd7ff');
  const name = sStr(spec, 'name', 'INVISIBILITÉ');
  const price = sStr(spec, 'price', '9,99 €');
  const count = sNum(spec, 'count', 7), countTo = sv(spec, 'countTo'), countAt = sv(spec, 'countAt') ?? 1e9;
  const motif = sStr(spec, 'motif', '');
  const scribbleAt = sv(spec, 'scribbleAt'), revealAt = sv(spec, 'revealAt');
  const portrait = H > W;
  // jar above, tag below (portrait) or jar left, tag right (landscape)
  const jarH = (portrait ? 430 : 620) * u;
  const jcx = portrait ? W / 2 : W * 0.3, jcy = portrait ? H * 0.29 : H * 0.5;
  const tw = (portrait ? 900 : 760) * u, th = 560 * u;
  const tx = portrait ? W / 2 - tw / 2 : W * 0.5, ty = portrait ? H * 0.425 : H / 2 - th / 2;
  const header = sStr(spec, 'header', "D'OCCASION");
  const showCount = spec.showCount !== false;
  const sway = Math.sin(t * 1.6) * 1.6 * Math.exp(-t * 0.15) + (1 - backOut(seg(t, 0, 0.5), 2)) * -10;
  const zoom = 1 + 0.04 * easeOut(clamp01(t / Math.max(1, dur)));
  const shownCount = countTo !== undefined && t >= countAt ? countTo : count;
  const bump = countTo !== undefined ? Math.exp(-Math.pow((t - countAt - 0.12) / 0.12, 2)) : 0;
  const scribP = scribbleAt === undefined ? 0 : seg(t, scribbleAt, scribbleAt + 0.55);
  const revP = revealAt === undefined ? (scribbleAt === undefined ? 1 : 0) : seg(t, revealAt, revealAt + 0.6);
  const hookX = tx + tw * 0.5, hookY = ty;
  const L = (k: number) => ty + th * k;
  return (
    <AbsoluteFill>
      <ShopBg t={t} W={W} H={H} glow={glow} />
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 45%' }}>
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <Jar t={t} cx={jcx} cy={jcy} h={jarH} glow={glow} id="tagjar" />
          {/* string from the jar neck to the tag */}
          <path d={`M${jcx + jarH * 0.12},${jcy - jarH * 0.42} Q${(jcx + hookX) / 2 + 60 * u},${(jcy + hookY) / 2} ${hookX},${hookY + 26 * u}`} fill="none" stroke="#e8d9b8" strokeWidth={5 * u} />
        </svg>
        <div style={{
          position: 'absolute', left: tx, top: ty, width: tw, height: th, transform: `rotate(${sway}deg)`, transformOrigin: '50% 0%',
          background: '#f6efdc', borderRadius: 26 * u, boxShadow: `0 ${18 * u}px ${40 * u}px rgba(0,0,0,0.55), inset 0 0 0 ${8 * u}px #d9c9a3`,
          clipPath: `polygon(0 ${12}%, ${10}% 0, ${90}% 0, 100% ${12}%, 100% 100%, 0 100%)`,
        }}>
          <div style={{ position: 'absolute', left: tw / 2 - 18 * u, top: 18 * u, width: 36 * u, height: 36 * u, borderRadius: '50%', background: TEAL_E, boxShadow: `inset 0 0 0 ${6 * u}px #c9b78f` }} />
          <div style={{ position: 'absolute', top: L(0.11) - ty, width: '100%', textAlign: 'center', fontFamily: COND, fontWeight: 800, fontSize: 46 * u, letterSpacing: '0.18em', color: '#b8322a' }}>{header}</div>
          <div style={{ position: 'absolute', top: L(0.2) - ty, width: '100%', textAlign: 'center', fontFamily: COND, fontWeight: 800, fontSize: 118 * u, color: '#1b1d26', lineHeight: 1 }}>{name}</div>
          <div style={{ position: 'absolute', top: L(0.4) - ty, width: '100%', textAlign: 'center', fontFamily: SERIF, fontSize: 104 * u, color: '#c27a12', lineHeight: 1 }}>{price}</div>
          <div style={{ position: 'absolute', top: L(0.6) - ty, width: '100%', textAlign: 'center', fontFamily: COND, fontWeight: 800, fontSize: 64 * u, color: '#1b1d26', letterSpacing: '0.04em', opacity: showCount ? 1 : 0 }}>
            RAPPORTÉE <span style={{ display: 'inline-block', color: '#b8322a', transform: `scale(${1 + bump * 0.45})` }}>{shownCount}</span> FOIS
          </div>
          <div style={{ position: 'absolute', top: L(0.75) - ty, left: 50 * u, fontFamily: COND, fontWeight: 700, fontSize: 40 * u, color: '#6b5a3c' }}>Raison :</div>
          <div style={{ position: 'absolute', top: L(0.82) - ty, left: 50 * u, right: 50 * u, height: 86 * u, fontFamily: HAND, fontSize: 64 * u, color: '#1f3b8f', whiteSpace: 'nowrap', overflow: 'hidden' }}>
            <span style={{ display: 'inline-block', clipPath: `inset(0 ${100 - revP * 100}% 0 0)` }}>{motif}</span>
          </div>
          <svg width={tw} height={th} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            <Scribble x={50 * u} y={L(0.84) - ty} w={tw - 100 * u} h={60 * u} p={scribP * (revealAt !== undefined && t >= revealAt ? 0 : 1)} />
          </svg>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EyeCard: React.FC<CardProps> = ({ t, spec, W, H }) => {
  const u = Math.min(W, H) / 1080;
  const clearAt = sv(spec, 'clearAt') ?? 1e9;
  const count = sStr(spec, 'count', '100 000 000+');
  const label = sStr(spec, 'label', 'CELLULES QUI ATTRAPENT LA LUMIÈRE');
  const label2 = sStr(spec, 'label2', 'LA LUMIÈRE TE TRAVERSE');
  const k = easeOut(seg(t, clearAt, clearAt + 0.7)); // 0 = normal eye, 1 = transparent eye
  const cx = W * 0.5, cy = H * 0.47, R = 330 * u;
  const lensX = cx - R * 0.62, focusX = cx + R * 0.97;
  const draw = easeOut(seg(t, 0.1, 0.8));
  const rays = [-0.34, 0, 0.34].map((dy, i) => {
    const y0 = cy + dy * R * 1.1;
    const flow = (t * 1.4 + i * 0.3) % 1;
    // normal: bend at the lens toward the focus on the retina; transparent: straight through and out
    const bentX = lerp(focusX, W + 40, k), bentY = lerp(cy, y0, k);
    const d = `M0,${y0} L${lensX},${y0} L${bentX},${bentY}`;
    return (
      <g key={i}>
        <path d={d} fill="none" stroke="#ffe7a3" strokeWidth={10 * u} strokeOpacity={0.35} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        <path d={d} fill="none" stroke="#fff6d6" strokeWidth={4 * u} strokeLinecap="round" pathLength={1} strokeDasharray="0.08 0.12" strokeDashoffset={-flow} opacity={draw} />
      </g>
    );
  });
  const hit = clamp01(draw * 1.2 - 0.2) * (1 - k);
  const cells = Array.from({ length: 22 }, (_, i) => {
    const a = ((-55 + (110 * i) / 21) * Math.PI) / 180;
    return <circle key={i} cx={cx + Math.cos(a) * R * 0.9} cy={cy + Math.sin(a) * R * 0.9} r={9 * u} fill="#ffd56b" opacity={hit * (0.55 + 0.45 * Math.sin(t * 6 + i))} />;
  });
  const eyeOp = lerp(1, 0.22, k);
  const countAt = sv(spec, 'countAt') ?? 0.35;
  const countPop = backOut(seg(t, countAt, countAt + 0.4), 1.8);
  return (
    <AbsoluteFill>
      <ShopBg t={t} W={W} H={H} glow="#ffd56b" seed={9} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="eye-ret"><stop offset="0" stopColor="#ffd56b" stopOpacity={0.6 * hit} /><stop offset="1" stopColor="#ffd56b" stopOpacity={0} /></radialGradient>
        </defs>
        <g opacity={eyeOp} strokeDasharray={k > 0.5 ? `${18 * u} ${14 * u}` : undefined}>
          <circle cx={cx} cy={cy} r={R} fill="rgba(245,243,238,0.06)" stroke={C.line} strokeWidth={8 * u} />
          {/* cornea bulge, iris, lens */}
          <path d={`M${cx - R * 0.82},${cy - R * 0.55} Q${cx - R * 1.22},${cy} ${cx - R * 0.82},${cy + R * 0.55}`} fill="none" stroke={C.line} strokeWidth={7 * u} />
          <line x1={cx - R * 0.72} y1={cy - R * 0.42} x2={cx - R * 0.72} y2={cy - R * 0.18} stroke="#6fb3e8" strokeWidth={14 * u} />
          <line x1={cx - R * 0.72} y1={cy + R * 0.18} x2={cx - R * 0.72} y2={cy + R * 0.42} stroke="#6fb3e8" strokeWidth={14 * u} />
          <ellipse cx={lensX} cy={cy} rx={R * 0.1} ry={R * 0.3} fill="rgba(200,230,255,0.25)" stroke={C.line} strokeWidth={6 * u} opacity={1 - k} />
          {/* retina */}
          <path d={`M${cx + R * 0.52},${cy - R * 0.74} A${R * 0.9},${R * 0.9} 0 0 1 ${cx + R * 0.52},${cy + R * 0.74}`} fill="none" stroke="#ffb35c" strokeWidth={16 * u} strokeOpacity={1 - 0.7 * k} />
          {/* optic nerve */}
          <path d={`M${cx + R * 0.96},${cy + R * 0.12} L${cx + R * 1.3},${cy + R * 0.32}`} stroke={C.line} strokeWidth={22 * u} strokeLinecap="round" />
        </g>
        <ellipse cx={cx + R * 0.9} cy={cy} rx={R * 0.35} ry={R * 0.7} fill="url(#eye-ret)" />
        {cells}
        {rays}
      </svg>
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ position: 'absolute', top: cy - R - 330 * u, width: '100%', textAlign: 'center', opacity: (1 - k) * clamp01(countPop * 3), transform: `scale(${0.6 + 0.4 * countPop})` }}>
          <div style={{ fontFamily: SERIF, fontSize: 120 * u, color: '#ffd56b', textShadow: `0 ${6 * u}px 0 ${C.shadow}` }}>{count}</div>
          <div style={{ fontFamily: COND, fontWeight: 800, fontSize: 50 * u, color: C.cream, letterSpacing: '0.06em', marginTop: 10 * u, padding: `0 ${60 * u}px` }}>{label}</div>
        </div>
        <div style={{ position: 'absolute', top: cy + R + 120 * u, width: '100%', textAlign: 'center', opacity: k, fontFamily: COND, fontWeight: 800, fontSize: 70 * u, color: '#ff7a6b', letterSpacing: '0.04em', transform: `translateY(${(1 - k) * 30}px)` }}>
          {label2}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PunchCard: React.FC<CardProps> = ({ t, spec, W, H }) => {
  const u = Math.min(W, H) / 1080;
  const lines = (Array.isArray(spec.lines) ? spec.lines : []) as { text: string; color?: string; at?: number }[];
  const step = sNum(spec, 'step', 0.28);
  const shake = Math.exp(-Math.max(0, t - step * (lines.length - 1)) * 9);
  return (
    <AbsoluteFill>
      <ShopBg t={t} W={W} H={H} glow="#ff7a6b" seed={4} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 10 * u, transform: `translate(${Math.sin(t * 70) * 10 * shake}px, ${Math.cos(t * 55) * 8 * shake}px)` }}>
        {lines.map((l, i) => {
          const at = typeof l.at === 'number' ? l.at : i * step;
          const k = seg(t, at, at + 0.22);
          if (k <= 0) return <div key={i} style={{ height: 190 * u }} />;
          const s = 1.8 - 0.8 * backOut(k, 2.4);
          return (
            <div key={i} style={{ fontFamily: COND, fontWeight: 800, fontSize: (l.text.length <= 2 ? 150 : 190) * u, lineHeight: 1, color: l.color || '#fff3dc', opacity: clamp01(k * 3),
              transform: `scale(${s})`, textShadow: `0 ${8 * u}px 0 rgba(0,0,0,0.6), 0 0 ${40 * u}px ${l.color || '#fff3dc'}55` }}>
              {l.text}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const VoteCard: React.FC<CardProps> = ({ t, spec, W, H }) => {
  const u = Math.min(W, H) / 1080;
  const left = (spec.left || {}) as { name?: string; glow?: string; at?: number };
  const right = (spec.right || {}) as { name?: string; glow?: string; at?: number };
  const title = sStr(spec, 'title', 'LE PROCHAIN POUVOIR ?');
  const footer = sStr(spec, 'footer', 'VOTE EN COMMENTAIRE');
  const portrait = H > W;
  const jy = portrait ? H * 0.47 : H * 0.5, jh = (portrait ? 560 : 470) * u;
  const xs = [W * 0.27, W * 0.73];
  const at = [typeof left.at === 'number' ? left.at : 0.15, typeof right.at === 'number' ? right.at : 0.4];
  const pop = (i: number) => backOut(seg(t, at[i], at[i] + 0.4), 1.8);
  const vs = backOut(seg(t, at[1] - 0.25, at[1] + 0.05), 2.5);
  const foot = easeOut(seg(t, at[1] + 0.3, at[1] + 0.7));
  return (
    <AbsoluteFill>
      <ShopBg t={t} W={W} H={H} glow="#ffd56b" seed={12} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[left, right].map((j, i) => (
          <g key={i} transform={`translate(${xs[i]},${jy}) scale(${pop(i)}) translate(${-xs[i]},${-jy})`}>
            <Jar t={t + i * 0.7} cx={xs[i]} cy={jy} h={jh} glow={j.glow || (i ? '#ffcf4a' : '#5fd7ff')} id={`vote${i}`} />
          </g>
        ))}
      </svg>
      <AbsoluteFill>
        <div style={{ position: 'absolute', top: jy - jh * 0.5 - 260 * u, width: '100%', textAlign: 'center', fontFamily: COND, fontWeight: 800, fontSize: 92 * u, color: C.cream, textShadow: `0 ${6 * u}px 0 ${C.navyShadow}`, opacity: clamp01(t / 0.3) }}>{title}</div>
        {[left, right].map((j, i) => (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 225 * u, width: 450 * u, top: jy + jh * 0.5 + 40 * u, textAlign: 'center', opacity: clamp01(pop(i)),
            fontFamily: COND, fontWeight: 800, fontSize: 58 * u, lineHeight: 1.05, color: '#1b1d26', background: '#f6efdc', borderRadius: 18 * u, padding: `${16 * u}px ${10 * u}px`, boxShadow: '0 10px 24px rgba(0,0,0,0.5)' }}>
            {j.name}
          </div>
        ))}
        <div style={{ position: 'absolute', left: W / 2 - 90 * u, top: jy - 90 * u, width: 180 * u, height: 180 * u, borderRadius: '50%', background: '#b8322a', color: '#fff3dc',
          fontFamily: COND, fontWeight: 800, fontSize: 84 * u, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${vs})`, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>OU</div>
        <div style={{ position: 'absolute', top: H * (portrait ? 0.855 : 0.86), width: '100%', textAlign: 'center', fontFamily: COND, fontWeight: 800, fontSize: 64 * u, color: '#ffd56b',
          opacity: foot, transform: `translateY(${(1 - foot) * 40}px) scale(${1 + 0.04 * Math.sin(t * 5)})`, textShadow: `0 ${5 * u}px 0 ${C.navyShadow}` }}>{footer}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const BlackCard: React.FC<CardProps> = () => <AbsoluteFill style={{ background: '#000' }} />;
