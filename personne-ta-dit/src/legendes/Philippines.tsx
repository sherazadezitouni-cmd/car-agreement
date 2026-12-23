import { useCurrentFrame } from "remotion";
import type { Look } from "./Gens";

// Décors de l'épisode « Aswang » (Philippines) : la maison sur pilotis du village, vue de dehors et de dedans (murs
// en bambou, toit de tôle et de palmes avec des jours entre les planches), la sœur couchée, l'ail, le sel, le fil noir.
// Le plancher de la pièce est à y = SOL.

export const SOL = 1400;

export const NARRATRICE: Look = {
  peau: "#b98560",
  peauOmbre: "#9c6b48",
  cheveux: "#120d0c",
  coiffure: "chignon",
  haut: "#e05a6a",
  hautOmbre: "#bf4655",
  pantalon: "#2a3350",
};

export const SOEUR: Look = {
  peau: "#b07c58",
  peauOmbre: "#946342",
  cheveux: "#120d0c",
  coiffure: "chignon",
  haut: "#f0e2b8",
  hautOmbre: "#d4c49a",
  pantalon: "#3a5a7a",
};

export const LOLA: Look = {
  peau: "#a87552",
  peauOmbre: "#8c5d3e",
  cheveux: "#d0d0d6",
  coiffure: "chignon",
  haut: "#3f6f5a",
  hautOmbre: "#305846",
  pantalon: "#2f2a33",
  chale: "#c9a24a",
  rides: true,
};

export const VOISINE: Look = {
  peau: "#c08c66",
  peauOmbre: "#a2724e",
  cheveux: "#1a1210",
  coiffure: "chignon",
  haut: "#f2b8c6",
  hautOmbre: "#d89aa9",
  pantalon: "#4a3a5a",
};

const C = {
  bambou: "#c9a865",
  bambouOmbre: "#a7864a",
  bambouNoeud: "#8a6a34",
  plancher: "#8a6038",
  plancherLigne: "#6a4626",
  poutre: "#4a3220",
  toit: "#2e2a26",
};

// L'intérieur : murs de bambou, plancher, poutres et toit avec des jours. `fenetre` : la fenêtre (x) avec l'ail.
// `jour` : lumière du jour par la fenêtre ; `aube` 0 → 1 : le ciel de la fenêtre s'éclaire.
export const Interieur: React.FC<{ readonly id: string; readonly fenetre?: number | null; readonly jour?: boolean; readonly aube?: number; readonly craque?: number }> = ({
  id,
  fenetre = 820,
  jour = false,
  aube = 0,
  craque = 0,
}) => {
  const ciel = jour ? "#9fd3ee" : `rgb(${Math.round(16 + aube * 230)}, ${Math.round(24 + aube * 150)}, ${Math.round(70 + aube * 60)})`;
  return (
    <g>
      <defs>
        <pattern id={`${id}-bambou`} width={56} height={400} patternUnits="userSpaceOnUse">
          <rect width={56} height={400} fill={C.bambou} />
          <rect x={46} width={10} height={400} fill={C.bambouOmbre} />
          <rect y={140} width={56} height={10} fill={C.bambouNoeud} />
          <rect y={330} width={56} height={10} fill={C.bambouNoeud} />
        </pattern>
      </defs>
      <rect x={-900} y={-900} width={3000} height={SOL + 900} fill={`url(#${id}-bambou)`} />
      {/* toit vu de dedans : poutres et planches avec des jours */}
      <rect x={-900} y={-900} width={3000} height={1300} fill={C.toit} />
      {Array.from({ length: 14 }, (_, k) => (
        <rect key={k} x={-900 + k * 230} y={-900} width={200} height={1300} fill="#3a342e" />
      ))}
      <rect x={-900} y={360} width={3000} height={50} fill={C.poutre} transform={`translate(0 ${craque})`} />
      <rect x={-900} y={120} width={3000} height={36} fill={C.poutre} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect key={k} x={-200 + k * 300} y={-900} width={30} height={1310} fill={C.poutre} />
      ))}
      {/* fenêtre */}
      {fenetre !== null ? (
        <g transform={`translate(${fenetre} 760)`}>
          <rect x={-150} y={-160} width={300} height={320} fill={ciel} stroke={C.poutre} strokeWidth={20} />
          {!jour && aube < 0.4 ? <circle cx={60} cy={-70} r={40} fill="#f1e9cf" opacity={1 - aube * 2.5} /> : null}
          <path d="M0 -160 V160" stroke={C.poutre} strokeWidth={12} />
          <Ail x={-90} y={-150} />
          <Ail x={90} y={-150} />
        </g>
      ) : null}
      {/* plancher en lattes sur pilotis */}
      <rect x={-900} y={SOL} width={3000} height={1400} fill={C.plancher} />
      {Array.from({ length: 8 }, (_, k) => (
        <path key={k} d={`M-900 ${SOL + 40 + k * 80} H2100`} stroke={C.plancherLigne} strokeWidth={6} />
      ))}
      <rect x={-900} y={SOL - 20} width={3000} height={24} fill={C.poutre} />
    </g>
  );
};

// Une tresse d'ail suspendue (origine : le clou).
export const Ail: React.FC<{ readonly x: number; readonly y: number; readonly e?: number }> = ({ x, y, e = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <path d="M0 0 V170" stroke="#c9b27a" strokeWidth={8} />
    {[40, 80, 120, 160].map((gy, k) => (
      <g key={gy} transform={`translate(${k % 2 === 0 ? -16 : 16} ${gy})`}>
        <path d="M0 -30 Q-32 -6 -24 18 Q0 34 24 18 Q32 -6 0 -30 Z" fill="#f4efe0" stroke="#8a7a5a" strokeWidth={4} />
        <path d="M0 -26 V26 M-12 -14 Q-6 10 -10 22 M12 -14 Q6 10 10 22" stroke="#cfc4a6" strokeWidth={3} fill="none" />
      </g>
    ))}
  </g>
);

// Le bol de sel (origine : sous le bol).
export const BolSel: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly plein?: number }> = ({ x, y, e = 1, plein = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    {plein > 0 ? <ellipse cx={0} cy={-96} rx={120 * plein} ry={34 * plein} fill="#fbfbf6" /> : null}
    <path d="M-150 -100 Q-140 0 0 0 Q140 0 150 -100 Z" fill="#6b8ab0" stroke="#24344a" strokeWidth={8} />
    <ellipse cx={0} cy={-100} rx={150} ry={26} fill="none" stroke="#24344a" strokeWidth={8} />
    <path d="M-110 -60 Q0 -40 110 -60" stroke="#e9eef6" strokeWidth={8} fill="none" />
  </g>
);

// La sœur couchée sur la natte, de profil, tête à gauche ; le ventre rond sous le drap. `dort` : yeux fermés.
export const Couchee: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly dort?: boolean; readonly bebe?: number }> = ({ x, y, e = 1, dort = true, bebe = 0 }) => {
  const frame = useCurrentFrame();
  const souffle = Math.sin(frame / 16) * 4;
  const coup = bebe > 0 ? Math.max(0, Math.sin(frame / 3)) * 8 * bebe : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <rect x={-420} y={-30} width={860} height={30} rx={10} fill="#c9a24a" stroke="#5a4020" strokeWidth={5} />
      <ellipse cx={-330} cy={-62} rx={90} ry={34} fill="#f3ece0" stroke="#5a4020" strokeWidth={5} />
      <circle cx={-320} cy={-120} r={62} fill={SOEUR.peau} />
      <path d="M-380 -130 Q-370 -190 -300 -184 Q-262 -170 -262 -136 Q-300 -160 -340 -150 Q-370 -120 -380 -130 Z" fill={SOEUR.cheveux} />
      <circle cx={-404} cy={-150} r={30} fill={SOEUR.cheveux} />
      {dort ? <path d="M-300 -118 q12 8 24 0" stroke="#3a2418" strokeWidth={6} fill="none" strokeLinecap="round" /> : <circle cx={-288} cy={-120} r={8} fill="#0b0d16" />}
      {/* le drap et le ventre */}
      <path d={`M-260 -30 Q-250 ${-130 + souffle} -120 ${-140 + souffle} Q-30 ${-150 + souffle} 0 ${-170 - coup + souffle} Q60 ${-260 - coup + souffle} 140 ${-170 - coup + souffle} Q200 ${-120 + souffle} 400 -110 Q430 -60 420 -30 Z`} fill="#3a7aa0" stroke="#1a3a50" strokeWidth={6} />
      <path d={`M-200 -60 Q100 ${-90 + souffle} 400 -60`} stroke="#f0d37a" strokeWidth={10} strokeDasharray="24 16" fill="none" />
    </g>
  );
};

// Le fil noir (la langue) qui descend d'entre deux planches du toit. `de` = point du toit, `vers` = cible, `t` 0 → 1.
export const Fil: React.FC<{ readonly de: readonly [number, number]; readonly vers: readonly [number, number]; readonly t: number; readonly recule?: number }> = ({ de, vers, t, recule = 0 }) => {
  const frame = useCurrentFrame();
  const k = Math.max(0, Math.min(1, t)) * (1 - recule);
  if (k <= 0) {
    return null;
  }
  const ex = de[0] + (vers[0] - de[0]) * k;
  const ey = de[1] + (vers[1] - de[1]) * k;
  const ondule = Math.sin(frame / 4) * 30;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={`M${de[0]} ${de[1]} Q${(de[0] + ex) / 2 + ondule} ${(de[1] + ey) / 2} ${ex} ${ey}`} stroke="#05040a" strokeWidth={14} />
      <path d={`M${de[0]} ${de[1]} Q${(de[0] + ex) / 2 + ondule} ${(de[1] + ey) / 2} ${ex} ${ey}`} stroke="#3a1020" strokeWidth={4} />
      <circle cx={ex} cy={ey} r={10} fill="#05040a" />
    </g>
  );
};

// La maison sur pilotis, vue de dehors, au milieu des palmiers. `nuit` : de nuit (sinon de jour). `aube` 0 → 1.
export const Dehors: React.FC<{ readonly id: string; readonly nuit?: boolean; readonly aube?: number; readonly coq?: boolean; readonly oiseau?: number | null; readonly oiseauE?: number }> = ({
  id,
  nuit = true,
  aube = 0,
  coq = false,
  oiseau = null,
  oiseauE = 1,
}) => {
  const frame = useCurrentFrame();
  const m = (a: number, b: number) => Math.round(a + (b - a) * (nuit ? aube : 1));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-ciel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${m(8, 120)},${m(12, 190)},${m(40, 235)})`} />
          <stop offset="1" stopColor={`rgb(${m(30, 250)},${m(40, 210)},${m(90, 160)})`} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-900} width={3000} height={2400} fill={`url(#${id}-ciel)`} />
      {nuit && aube < 0.5 ? <circle cx={240} cy={420} r={70} fill="#f1e9cf" opacity={1 - aube * 2} /> : null}
      {/* palmiers */}
      {[-60, 980, 1180].map((px, k) => (
        <g key={px} fill={nuit ? "#05070f" : "#2f5a2a"}>
          <path d={`M${px} 1460 Q${px + 30} 1100 ${px + 80} ${760 + k * 60} L${px + 100} ${770 + k * 60} Q${px + 60} 1100 ${px + 40} 1460 Z`} />
          {[0, 1, 2, 3, 4].map((f) => (
            <path key={f} d={`M${px + 90} ${760 + k * 60} q${-160 + f * 80} ${-60 + Math.abs(f - 2) * 40} ${-260 + f * 130} ${60 + Math.abs(f - 2) * 50}`} stroke={nuit ? "#05070f" : "#2f5a2a"} strokeWidth={30} fill="none" strokeLinecap="round" />
          ))}
        </g>
      ))}
      <rect x={-900} y={1460} width={3000} height={1400} fill={`rgb(${m(14, 120)},${m(20, 100)},${m(20, 60)})`} />
      {/* la maison sur pilotis */}
      <g transform="translate(540 1460)">
        {[-280, -100, 100, 280].map((sx) => (
          <rect key={sx} x={sx - 14} y={-200} width={28} height={200} fill={nuit ? "#1a140e" : "#5a3a1e"} />
        ))}
        <rect x={-320} y={-520} width={640} height={330} fill={nuit ? "#3a2e1e" : C.bambou} stroke="#120c06" strokeWidth={6} />
        <path d="M-400 -500 L0 -760 L400 -500 Z" fill={nuit ? "#1a1612" : "#8a6a3a"} stroke="#120c06" strokeWidth={6} />
        <rect x={60} y={-460} width={160} height={150} fill={nuit ? "#ffcf6a" : "#2a1e12"} stroke="#120c06" strokeWidth={6} opacity={nuit ? 0.7 + aube * 0 : 1} />
        <rect x={-220} y={-420} width={140} height={230} fill="#1a100a" stroke="#120c06" strokeWidth={6} />
        <path d="M-260 -190 L-150 0" stroke={nuit ? "#1a140e" : "#5a3a1e"} strokeWidth={20} />
      </g>
      {coq ? (
        <g transform={`translate(860 1460) scale(1.3)`}>
          <g transform={`rotate(${-12 - Math.abs(Math.sin(frame / 5)) * 10})`} fill={nuit ? "#0a0810" : "#8a3a1a"}>
            <path d="M-40 0 Q-50 -60 0 -70 Q30 -74 36 -110 Q60 -112 58 -84 L80 -78 L58 -68 Q50 -20 10 0 Z" />
            <path d="M-40 -10 Q-100 -40 -96 -110 Q-70 -70 -44 -60 Z" />
            <path d="M36 -110 q6 -24 14 -8 q10 -18 12 4 q12 -8 2 14 Z" fill="#e23b3b" />
            <path d="M-10 0 V26 M10 0 V26" stroke="#0a0810" strokeWidth={6} />
          </g>
        </g>
      ) : null}
      {oiseau !== null ? <Oiseau x={oiseau} y={520} e={oiseauE} /> : null}
    </g>
  );
};

// Un oiseau de nuit noir aux ailes battantes (le « tik-tik »).
export const Oiseau: React.FC<{ readonly x: number; readonly y: number; readonly e?: number }> = ({ x, y, e = 1 }) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame / 2.5) * 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`} fill="#05040a">
      <ellipse rx={36} ry={20} />
      <path d={`M-10 -4 Q-80 ${-40 - a} -140 ${-a * 0.5} Q-80 -10 -10 10 Z`} />
      <path d={`M10 -4 Q80 ${-40 - a} 140 ${-a * 0.5} Q80 -10 10 10 Z`} />
      <circle cx={-10} cy={-6} r={4} fill="#ffdf5a" />
      <circle cx={10} cy={-6} r={4} fill="#ffdf5a" />
    </g>
  );
};

// Des grains de sel qui volent vers un point. `t` 0 → 1.
export const Sel: React.FC<{ readonly de: readonly [number, number]; readonly vers: readonly [number, number]; readonly t: number }> = ({ de, vers, t }) => (
  <g fill="#fbfbf6">
    {Array.from({ length: 40 }, (_, k) => {
      const d = Math.min(1, Math.max(0, t * 1.4 - (k % 10) * 0.04));
      const sx = de[0] + (vers[0] - de[0]) * d + Math.sin(k * 12.9) * 120 * d;
      const sy = de[1] + (vers[1] - de[1]) * d + Math.cos(k * 7.3) * 90 * d - Math.sin(d * Math.PI) * 120;
      return d > 0 ? <circle key={k} cx={sx} cy={sy} r={6 + (k % 3) * 3} opacity={1 - d * 0.3} /> : null;
    })}
  </g>
);

// Voile de nuit, à poser par-dessus le décor et les personnages.
export const Nuit: React.FC<{ readonly force?: number }> = ({ force = 1 }) => <rect x={-3000} y={-3000} width={8000} height={8000} fill="#060a2a" opacity={0.5 * force} />;
