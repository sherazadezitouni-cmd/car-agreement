// Burned-in word-by-word captions for vertical Shorts: chunks of up to 3 words, big condensed caps,
// white with a thick black outline, the word being spoken in yellow. Display words come from the
// shots' `vo` text (accents and punctuation kept) and take their times from timing.json, matched
// token by token the same way tools/episode.mjs tokenises the script.
// Per shot, `captions: "top" | "mid" | "off"` moves or hides them (default: lower third).
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { COND } from '../cards/kit';
import type { Episode, Timing } from '../types';

type Word = { text: string; t: number; shot: number; who: string };
type Chunk = { words: Word[]; t0: number; t1: number; place: string };

const spoken = (s: string) => s.replace(/\[[^\]]*\]/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const norm = (s: string) =>
  s.replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').trim();
const count = (tok: string) => norm(tok.replace(/-/g, ' ')).split(/\s+/).filter(Boolean).length;

function buildWords(ep: Episode, tm: Timing): Word[] {
  const out: Word[] = [];
  ep.shots.forEach((shot, i) => {
    const vo = (shot as { vo?: string }).vo;
    const sw = tm.shots[i]?.words;
    if (!vo || !sw || !sw.length) return;
    const who = (shot as { who?: string }).who || 'narrator';
    let k = 0;
    for (const tok of spoken(vo).split(' ')) {
      const n = count(tok);
      if (n === 0) {
        // bare punctuation ("…", ":", "?") sticks to the previous word; French puts a narrow no-break space before ? ! : ;
        if (out.length && out[out.length - 1].shot === i) out[out.length - 1].text += (ep.lang === 'fr' && /^[?!:;]/.test(tok) ? ' ' : '') + tok;
        continue;
      }
      const w = sw[Math.min(k, sw.length - 1)];
      out.push({ text: tok, t: tm.shots[i].start + w[1], shot: i, who });
      k += n;
    }
  });
  return out;
}

function buildChunks(ep: Episode, tm: Timing, words: Word[]): Chunk[] {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) chunks.push({ words: cur, t0: cur[0].t, t1: 0, place: String((ep.shots[cur[0].shot] as { captions?: string }).captions || 'low') });
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const chars = cur.reduce((a, x) => a + x.text.length + 1, 0);
    if (cur.length && (cur.length >= 3 || chars + w.text.length > 18 || w.shot !== prev.shot || /[.?!:…]$/.test(prev.text) || w.t - prev.t > 0.9)) flush();
    cur.push(w);
  });
  flush();
  chunks.forEach((c, i) => {
    const last = c.words[c.words.length - 1];
    const shotEnd = tm.shots[last.shot].start + tm.shots[last.shot].dur;
    c.t1 = Math.min(chunks[i + 1]?.t0 ?? Infinity, last.t + 0.9, shotEnd);
  });
  return chunks;
}

const cache = new WeakMap<Timing, Chunk[]>();

export const Captions: React.FC<{ episode: Episode; timing: Timing }> = ({ episode, timing }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  let chunks = cache.get(timing);
  if (!chunks) {
    chunks = buildChunks(episode, timing, buildWords(episode, timing));
    cache.set(timing, chunks);
  }
  const t = frame / fps;
  const c = chunks.find(x => t >= x.t0 - 0.04 && t < x.t1);
  if (!c || c.place === 'off') return null;
  const u = W / 1080;
  const top = c.place === 'top' ? 0.07 : c.place === 'mid' ? 0.5 : c.place === 'high' ? 0.17 : c.place === 'bottom' ? 0.76 : 0.66;
  const pop = Math.min(1, (t - c.t0 + 0.04) / 0.12);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{
        position: 'absolute', top: H * top, left: 50 * u, right: 50 * u, textAlign: 'center', transform: `scale(${0.86 + 0.14 * pop})`,
        fontFamily: COND, fontWeight: 800, fontSize: 104 * u, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: '0.01em',
      }}>
        {c.words.map((w, i) => {
          const on = t >= w.t - 0.04 && (i === c.words.length - 1 || t < c.words[i + 1].t - 0.04);
          return (
            <span key={i} style={{
              // 22 px each side: the 14 px outline plus the 8 % pop of the spoken word made neighbours touch at 12 px (13 Nov 2026)
              display: 'inline-block', margin: `0 ${22 * u}px`, color: on ? '#ffd23f' : '#ffffff',
              WebkitTextStroke: `${14 * u}px #0b0b10`, paintOrder: 'stroke fill', textShadow: `0 ${8 * u}px ${14 * u}px rgba(0,0,0,0.55)`,
              transform: on ? 'scale(1.08)' : undefined,
            }}>{w.text}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
