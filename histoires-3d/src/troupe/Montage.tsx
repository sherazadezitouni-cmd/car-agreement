import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Bruit } from "../front/Fx";
import { NEON, SOMBRE } from "../front/style";
import { SERRE } from "../theme";
import { Camera } from "./Acteurs";
import { policeAnton } from "./Kit";

// Montage nerveux pour les Shorts de la troupe : plans à coupes « fouettées », coups de zoom,
// fonds de choc, autocollants, mots-choc et « +1 » qui s'envolent.

export type Plan = {
  readonly a: number; // image de début dans la scène
  readonly c: React.ReactNode; // ce qui est filmé (décor + acteurs)
  readonly z?: number; // zoom de départ (1 = cadre normal)
  readonly cx?: number;
  readonly cy?: number;
  readonly gris?: boolean;
  readonly sombre?: boolean;
  readonly secousse?: boolean;
  readonly punchs?: readonly number[]; // images de coups de zoom rapides (répliques fortes)
  readonly fouet?: "gauche" | "droite" | "non"; // transition d'arrivée (par défaut : alternée)
};

export const Plans: React.FC<{ readonly plans: readonly Plan[]; readonly son?: boolean }> = ({ plans, son = true }) => {
  const frame = useCurrentFrame();
  const i = plans.reduce((dernier, p, k) => (frame >= p.a ? k : dernier), 0);
  const p = plans[i];
  const fin = i + 1 < plans.length ? plans[i + 1].a : p.a + 90;
  const z = p.z ?? 1;
  const cx = p.cx ?? 540;
  const cy = p.cy ?? 960;
  // Poussée continue + coups de zoom brefs sur les répliques fortes.
  const punch = (p.punchs ?? []).reduce((acc, a) => acc * interpolate(frame - a, [0, 3, 10], [1, 1.16, 1.08], SERRE) / (frame >= a ? 1.08 : 1), 1);
  const sens = p.fouet ?? (i % 2 === 0 ? "gauche" : "droite");
  const t = frame - p.a;
  const fouet = i === 0 || sens === "non" ? 0 : interpolate(t, [0, 6], [sens === "gauche" ? -260 : 260, 0], { ...SERRE, easing: Easing.out(Easing.cubic) });
  const flou = i === 0 || sens === "non" ? 0 : interpolate(t, [0, 6], [14, 0], SERRE);
  return (
    <AbsoluteFill style={{ filter: [p.gris ? "grayscale(1) contrast(1.1)" : "", flou > 0.3 ? `blur(${flou}px)` : ""].join(" ") || undefined, translate: `${fouet}px 0px` }}>
      <AbsoluteFill style={{ scale: String(punch) }}>
        <Camera cles={[[p.a, cx, cy, z], [Math.max(p.a + 1, fin), cx, cy, z * 1.07]]} secousses={p.secousse ? [p.a] : []}>
          {p.c}
        </Camera>
      </AbsoluteFill>
      {p.sombre ? <AbsoluteFill style={{ backgroundColor: "rgba(10,10,20,0.55)" }} /> : null}
      {son ? plans.map((q, k) => (k > 0 ? <Bruit key={k} nom="whoosh" a={q.a} volume={0.14} /> : null)) : null}
      {son ? plans.flatMap((q, k) => (q.punchs ?? []).map((a, j) => <Bruit key={`${k}-${j}`} nom="whip" a={a} volume={0.18} />)) : null}
    </AbsoluteFill>
  );
};

// Fond de choc : rayons colorés qui tournent et lignes de vitesse (pour les réactions).
export const FondChoc: React.FC<{ readonly clair?: string; readonly fonce?: string }> = ({ clair = "#ffd23f", fonce = "#ff8a3d" }) => {
  const frame = useCurrentFrame();
  const nb = 18;
  return (
    <AbsoluteFill style={{ backgroundColor: fonce }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(540 760) rotate(${frame * 1.2})`}>
          {Array.from({ length: nb }).map((_, i) => {
            const a1 = (i / nb) * Math.PI * 2;
            const a2 = a1 + Math.PI / nb;
            return <path key={i} d={`M0 0 L${Math.cos(a1) * 2400} ${Math.sin(a1) * 2400} L${Math.cos(a2) * 2400} ${Math.sin(a2) * 2400} Z`} fill={clair} opacity={0.85} />;
          })}
        </g>
        {Array.from({ length: 26 }).map((_, i) => {
          const ang = random(`v${i}`) * Math.PI * 2;
          const r0 = 520 + ((frame * 38 + random(`d${i}`) * 900) % 900);
          return (
            <line key={`l${i}`} x1={540 + Math.cos(ang) * r0} y1={760 + Math.sin(ang) * r0} x2={540 + Math.cos(ang) * (r0 + 160)} y2={760 + Math.sin(ang) * (r0 + 160)} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// Autocollant (émoji) qui pope et vibre près d'une tête.
export const Autocollant: React.FC<{ readonly a: number; readonly x: number; readonly y: number; readonly emoji: string; readonly taille?: number; readonly d?: number }> = ({ a, x, y, emoji, taille = 150, d = 45 }) => {
  const frame = useCurrentFrame();
  const t = frame - a;
  if (t < 0 || t > d) {
    return null;
  }
  const s = interpolate(t, [0, 4, 8], [0.2, 1.25, 1], SERRE) * interpolate(t, [d - 5, d], [1, 0], SERRE);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)", fontSize: taille, scale: String(s), rotate: `${Math.sin(t / 2.5) * 10}deg`, filter: "drop-shadow(0 6px 0 rgba(0,0,0,0.35))" }}>{emoji}</div>
      <Bruit nom="switch" a={a} volume={0.2} />
    </>
  );
};

// Mot-choc façon BD, tamponné en travers de l'écran.
export const MotChoc: React.FC<{ readonly a: number; readonly texte: string; readonly couleur?: string; readonly y?: number; readonly rotation?: number; readonly d?: number; readonly taille?: number }> = ({
  a,
  texte,
  couleur = NEON.jaune,
  y = 820,
  rotation = -8,
  d = 36,
  taille = 150,
}) => {
  const frame = useCurrentFrame();
  const t = frame - a;
  if (t < 0 || t > d) {
    return null;
  }
  const s = interpolate(t, [0, 3, 7], [2.6, 0.9, 1], SERRE) * interpolate(t, [d - 4, d], [1, 0.6], SERRE);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", scale: String(s), rotate: `${rotation}deg`, opacity: interpolate(t, [d - 4, d], [1, 0], SERRE) }}>
        <div style={{ fontFamily: policeAnton, fontSize: taille, lineHeight: 1, color: couleur, WebkitTextStroke: `16px ${SOMBRE}`, paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,0.4)", textTransform: "uppercase", whiteSpace: "nowrap" }}>{texte}</div>
      </div>
      <Bruit nom="vine-boom" a={a} volume={0.3} />
    </>
  );
};

// « +1 » (ou tout autre texte) qui jaillit d'un front et s'envole.
export const Envolee: React.FC<{ readonly a: number; readonly x: number; readonly y: number; readonly texte: string; readonly couleur?: string }> = ({ a, x, y, texte, couleur = NEON.rouge }) => {
  const frame = useCurrentFrame();
  const t = frame - a;
  if (t < 0 || t > 26) {
    return null;
  }
  return (
    <div style={{ position: "absolute", left: x, top: y - t * 9, transform: "translate(-50%, -50%)", scale: String(interpolate(t, [0, 4], [0.4, 1.2], SERRE)), opacity: interpolate(t, [16, 26], [1, 0], SERRE), fontFamily: policeAnton, fontSize: 110, color: couleur, WebkitTextStroke: `12px ${SOMBRE}`, paintOrder: "stroke fill" }}>
      {texte}
    </div>
  );
};

// Flash d'impact (blanc ou coloré) sur 2-3 images.
export const Impact: React.FC<{ readonly a: number; readonly couleur?: string }> = ({ a, couleur = "#fff" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - a, [0, 1, 5], [0, 0.9, 0], SERRE);
  return o > 0 ? <AbsoluteFill style={{ backgroundColor: couleur, opacity: o }} /> : null;
};
