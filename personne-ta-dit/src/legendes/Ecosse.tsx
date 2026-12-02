import { random, useCurrentFrame } from "remotion";
import { type Tenue } from "./Style2";

// Décor et créature de l'épisode « le Kelpie » (Écosse), dans le style 2 : un grand décor large (0 → 3200) et détaillé,
// que la caméra parcourt en glissant. Sol des personnages : y ≈ 1330. L'eau du loch : derrière (y 900 → 1210) et à droite (x > 2550).

type Heure = "soir" | "nuit" | "jour";

const PAL: Record<Heure, { cielHaut: string; cielBas: string; loin: string; pres: string; brume: string; eauHaut: string; eauBas: string; herbe: string; herbeOmbre: string; pierre: string; pierreOmbre: string; toit: string; astre: string }> = {
  soir: { cielHaut: "#2f3560", cielBas: "#e89a6c", loin: "#5d5a86", pres: "#3e4668", brume: "#f0c4a0", eauHaut: "#8f8fc0", eauBas: "#2c3558", herbe: "#4d6248", herbeOmbre: "#3a4c3a", pierre: "#8a8690", pierreOmbre: "#6a6672", toit: "#3a3a4e", astre: "#ffe2b0" },
  nuit: { cielHaut: "#070b1e", cielBas: "#1d2a56", loin: "#151d42", pres: "#0f1634", brume: "#3a4a7a", eauHaut: "#1c2a58", eauBas: "#070b1e", herbe: "#16233a", herbeOmbre: "#0f1a2c", pierre: "#39406a", pierreOmbre: "#2a3056", toit: "#0e1330", astre: "#f1e9cf" },
  jour: { cielHaut: "#8fb4d8", cielBas: "#e8eef2", loin: "#8a9bb8", pres: "#6c8298", brume: "#f2f5f7", eauHaut: "#a9c2d6", eauBas: "#4f6f8c", herbe: "#6d8f5a", herbeOmbre: "#577548", pierre: "#b0aca6", pierreOmbre: "#8f8b86", toit: "#4c5368", astre: "#fff7d6" },
};

// Le rivage : le sol s'arrête en pente douce vers la droite, où l'eau vient au premier plan.
const SOL = "M-600 1215 Q900 1150 2200 1196 Q2470 1208 2600 1330 Q2740 1500 2690 2400 L-600 2400 Z";

export const Loch: React.FC<{ readonly id: string; readonly heure: Heure; readonly fenetre?: boolean; readonly barque?: boolean }> = ({ id, heure, fenetre = true, barque = true }) => {
  const frame = useCurrentFrame();
  const p = PAL[heure];
  const nuit = heure === "nuit";
  return (
    <>
      <defs>
        <linearGradient id={`l-ciel-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.cielHaut} />
          <stop offset="1" stopColor={p.cielBas} />
        </linearGradient>
        <linearGradient id={`l-eau-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.eauHaut} />
          <stop offset="1" stopColor={p.eauBas} />
        </linearGradient>
        <linearGradient id={`l-brume-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.brume} stopOpacity="0" />
          <stop offset="1" stopColor={p.brume} stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {/* ciel */}
      <rect x={-800} y={-900} width={4800} height={1820} fill={`url(#l-ciel-${id})`} />
      {nuit
        ? Array.from({ length: 46 }, (_, k) => (
            <circle key={k} cx={-600 + random(`sx${k}`) * 4200} cy={-700 + random(`sy${k}`) * 1300} r={2 + random(`sr${k}`) * 2.5} fill="#dfe6ff" opacity={0.45 + Math.sin(frame / 13 + k) * 0.3} />
          ))
        : null}
      <circle cx={heure === "jour" ? 900 : 2360} cy={heure === "soir" ? 760 : 300} r={heure === "nuit" ? 70 : 92} fill={p.astre} opacity={0.95} />
      {/* nuages */}
      {[0, 1, 2, 3, 4].map((k) => {
        const x = ((k * 900 + frame * (0.25 + k * 0.05)) % 4400) - 700;
        const y = 60 + (k % 3) * 170;
        return (
          <g key={k} fill={heure === "soir" ? "#f3b08c" : nuit ? "#1d2a56" : "#ffffff"} opacity={nuit ? 0.7 : 0.6}>
            <ellipse cx={x} cy={y} rx={190} ry={34} />
            <ellipse cx={x + 110} cy={y - 26} rx={120} ry={30} />
            <ellipse cx={x - 120} cy={y + 14} rx={130} ry={24} />
          </g>
        );
      })}
      {/* montagnes des Highlands, deux plans */}
      <path d="M-800 910 L-500 640 L-260 760 L40 520 L300 700 L560 580 L860 760 L1160 470 L1420 690 L1700 560 L1980 740 L2260 500 L2560 700 L2860 590 L3200 760 L3600 600 L4000 910 Z" fill={p.loin} />
      <path d="M40 520 L130 600 L60 640 Z M1160 470 L1250 570 L1170 610 Z M2260 500 L2340 590 L2270 630 Z" fill="#ffffff" opacity={nuit ? 0.12 : 0.3} />
      <path d="M-800 910 L-400 760 L-100 840 L260 690 L620 830 L1000 720 L1400 850 L1820 700 L2200 840 L2640 730 L3080 850 L3500 760 L4000 910 Z" fill={p.pres} />
      <rect x={-800} y={760} width={4800} height={160} fill={`url(#l-brume-${id})`} />
      {/* le loch */}
      <rect x={-800} y={900} width={4800} height={1600} fill={`url(#l-eau-${id})`} />
      <path d="M-800 900 L-400 990 L-100 942 L260 1030 L620 948 L1000 1012 L1400 936 L1820 1024 L2200 942 L2640 1006 L3080 936 L3500 990 L4000 900 Z" fill={p.pres} opacity={0.28} />
      {Array.from({ length: 26 }, (_, k) => {
        const y = 930 + (k % 9) * 32 + (k > 17 ? 300 + (k - 18) * 90 : 0);
        const x = ((k * 397 + Math.sin(frame / 30 + k) * 40) % 4200) - 600;
        const l = 90 + random(`r${k}`) * 160;
        return <rect key={k} x={x} y={y} width={l} height={6} rx={3} fill="#ffffff" opacity={(nuit ? 0.1 : 0.22) + Math.sin(frame / 17 + k) * 0.06} />;
      })}
      {barque ? (
        <g transform={`translate(1380 ${1016 + Math.sin(frame / 22) * 4}) rotate(${Math.sin(frame / 26) * 2})`}>
          <path d="M-90 0 Q0 46 90 0 L70 -14 L-70 -14 Z" fill="#5b3b25" stroke="#1c1a22" strokeWidth={4} />
          <path d="M-60 -14 H60" stroke="#1c1a22" strokeWidth={4} />
        </g>
      ) : null}
      {/* la rive d'en face : sapins */}
      {Array.from({ length: 22 }, (_, k) => {
        const x = -500 + k * 190 + random(`t${k}`) * 80;
        const h = 60 + random(`th${k}`) * 50;
        return <path key={k} d={`M${x - 24} 906 L${x} ${906 - h} L${x + 24} 906 Z`} fill={p.pres} />;
      })}
      {/* le sol */}
      <path d={SOL} fill={p.herbe} />
      <path d="M-600 1300 Q900 1250 2200 1290 Q2440 1300 2560 1400 Q2660 1520 2640 2400 L-600 2400 Z" fill={p.herbeOmbre} opacity={0.55} />
      {/* le sentier */}
      <path d="M-600 1350 Q900 1310 2250 1345 Q2420 1352 2520 1420" stroke={heure === "nuit" ? "#27304f" : "#a8926c"} strokeWidth={70} fill="none" strokeLinecap="round" opacity={0.55} />
      {/* touffes d'herbe, bruyère, pierres */}
      {Array.from({ length: 90 }, (_, k) => {
        const x = -500 + random(`gx${k}`) * 3000;
        const y = 1230 + random(`gy${k}`) * 560;
        const penche = Math.sin(frame / 14 + k) * 4;
        return <path key={k} d={`M${x - 8} ${y} l${-4 + penche} -22 M${x} ${y} l${penche} -30 M${x + 8} ${y} l${4 + penche} -22`} stroke={p.herbeOmbre} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
      })}
      {Array.from({ length: 16 }, (_, k) => {
        const x = -400 + random(`bx${k}`) * 2800;
        const y = 1250 + random(`by${k}`) * 480;
        return (
          <g key={k} fill={nuit ? "#3a2f5c" : "#a05a9a"} opacity={0.9}>
            <ellipse cx={x} cy={y} rx={44} ry={18} />
            <ellipse cx={x + 26} cy={y - 12} rx={26} ry={14} fill={nuit ? "#4a3a70" : "#c078b8"} />
          </g>
        );
      })}
      {[[980, 1260, 40], [1700, 1420, 54], [2380, 1250, 34], [140, 1470, 60], [2120, 1560, 46]].map(([x, y, r], k) => (
        <g key={k}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill={p.pierre} />
          <ellipse cx={x + r * 0.3} cy={y + r * 0.1} rx={r * 0.6} ry={r * 0.4} fill={p.pierreOmbre} />
        </g>
      ))}
      {/* la maison de pierre du grand-père */}
      <g>
        <rect x={380} y={960} width={470} height={260} fill={p.pierre} />
        <rect x={720} y={960} width={130} height={260} fill={p.pierreOmbre} />
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 6 }, (_, c) => <rect key={`${r}-${c}`} x={392 + c * 76 + (r % 2) * 28} y={974 + r * 48} width={48} height={20} rx={6} fill={p.pierreOmbre} opacity={0.5} />),
        )}
        <path d="M350 968 L615 800 L880 968 Z" fill={p.toit} />
        <rect x={730} y={806} width={52} height={110} fill={p.pierreOmbre} />
        {[0, 1, 2].map((k) => {
          const t = ((frame + k * 40) % 120) / 120;
          return <circle key={k} cx={756 + Math.sin(t * 6 + k) * 16} cy={796 - t * 170} r={16 + t * 24} fill="#e6e1dc" opacity={(1 - t) * 0.45} />;
        })}
        <path d="M560 1220 L560 1080 Q605 1040 650 1080 L650 1220 Z" fill="#4a2f1e" stroke="#1c1a22" strokeWidth={4} />
        <rect x={430} y={1040} width={84} height={90} fill={fenetre ? "#f6c96a" : "#12182e"} stroke="#1c1a22" strokeWidth={5} />
        <path d="M472 1040 v90 M430 1085 h84" stroke="#1c1a22" strokeWidth={5} />
        {/* le banc devant la maison */}
        <rect x={690} y={1190} width={150} height={14} rx={6} fill="#5b3b25" />
        <path d="M704 1204 v30 M826 1204 v30" stroke="#5b3b25" strokeWidth={10} />
      </g>
      {/* muret et clôture */}
      {Array.from({ length: 12 }, (_, k) => (
        <ellipse key={k} cx={-520 + k * 74} cy={1236 + (k % 2) * 6} rx={42} ry={24} fill={k % 2 ? p.pierre : p.pierreOmbre} />
      ))}
      {Array.from({ length: 9 }, (_, k) => (
        <rect key={k} x={960 + k * 150} y={1196} width={12} height={74} rx={5} fill="#4a3a2c" />
      ))}
      <path d="M960 1216 H2172 M960 1242 H2172" stroke="#4a3a2c" strokeWidth={4} />
      {/* les roseaux, au bord de l'eau */}
      {Array.from({ length: 26 }, (_, k) => {
        const t = k / 25;
        const x = 2300 + t * 380 + random(`rx${k}`) * 30;
        const y = 1215 + t * t * 330;
        const h = 90 + random(`rh${k}`) * 70;
        const penche = Math.sin(frame / 16 + k) * 10;
        return (
          <g key={k}>
            <path d={`M${x} ${y} Q${x + penche * 0.5} ${y - h / 2} ${x + penche} ${y - h}`} stroke={p.herbeOmbre} strokeWidth={6} fill="none" strokeLinecap="round" />
            <ellipse cx={x + penche} cy={y - h - 10} rx={7} ry={20} fill="#5b3b25" />
          </g>
        );
      })}
    </>
  );
};

// L'eau du premier plan, à redessiner PAR-DESSUS ce qui s'y enfonce (à droite du rivage).
export const EauDevant: React.FC<{ readonly id: string; readonly heure: Heure }> = ({ id, heure }) => {
  const frame = useCurrentFrame();
  const p = PAL[heure];
  return (
    <>
      <path d="M2600 1330 Q2740 1500 2690 2400 L4000 2400 L4000 1330 Z" fill={p.eauBas} opacity={0.96} />
      {Array.from({ length: 7 }, (_, k) => (
        <rect key={k} x={2760 + ((k * 211 + Math.sin(frame / 20 + k) * 30) % 900)} y={1370 + k * 80} width={120} height={6} rx={3} fill="#ffffff" opacity={0.16} />
      ))}
      <path d={`M2600 1330 Q2740 1500 2690 2400`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.25 + Math.sin(frame / 12) * 0.1} />
      <rect x={0} y={0} width={0} height={0} id={id} />
    </>
  );
};

// Position (x, y) du k-ième cavalier sur le dos du Kelpie, selon l'allongement du dos.
export const placeSurLeDos = (long: number, k: number) => {
  const L = 250 + long * 330;
  return [L / 2 - 70 - k * 96, -268] as const;
};

// Le Kelpie : un cheval gris pâle, trempé, des algues dans la crinière. Tourné vers la droite, origine entre ses sabots.
// `long` 0 → 1 : son dos s'allonge. `tete` : il relève la tête (degrés). `marche` 0 → 1. `yeux` 0 → 1 : ses yeux s'allument.
export const Kelpie: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly long?: number;
  readonly tete?: number;
  readonly marche?: number;
  readonly yeux?: number;
  readonly couleur?: string;
  readonly gouttes?: boolean;
  readonly miroir?: boolean;
}> = ({ x, y, echelle = 1, long = 0, tete = 0, marche = 0, yeux = 0, couleur = "#c9cdd6", gouttes = true, miroir = false }) => {
  const frame = useCurrentFrame();
  const L = 250 + long * 330;
  const a = -L / 2;
  const b = L / 2;
  const s = Math.sin(frame / 6) * marche;
  const C = "#1c1a22";
  const ombre = "#9aa0ae";
  const algue = "#1f3a34";
  const pattes = [a + 30, a + 74, b - 74, b - 30];
  // quand le dos s'allonge, des pattes poussent au milieu
  const milieu = long > 0.35 ? [a + (L * 1) / 3, a + (L * 2) / 3] : [];
  return (
    <g transform={`translate(${x} ${y}) scale(${miroir ? -echelle : echelle} ${echelle})`}>
      <ellipse cx={0} cy={6} rx={L / 2 + 60} ry={14} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${-Math.abs(s) * 5})`}>
        {/* queue d'algues */}
        <path d={`M${a + 6} -230 Q${a - 70} -200 ${a - 60 + s * 10} -60`} stroke={algue} strokeWidth={26} strokeLinecap="round" fill="none" />
        <path d={`M${a + 6} -226 Q${a - 40} -180 ${a - 30 + s * 10} -80`} stroke="#2f5a4e" strokeWidth={10} strokeLinecap="round" fill="none" />
        {/* pattes */}
        {[...pattes, ...milieu].map((px, k) => (
          <g key={k}>
            <path d={`M${px} -170 L${px + (k % 2 === 0 ? s : -s) * 34} -12`} stroke={k % 2 === 0 ? couleur : ombre} strokeWidth={24} strokeLinecap="round" />
            <ellipse cx={px + (k % 2 === 0 ? s : -s) * 34} cy={-6} rx={18} ry={11} fill={C} />
          </g>
        ))}
        {/* corps */}
        <path d={`M${a} -250 Q${a - 30} -200 ${a + 6} -160 L${b - 6} -160 Q${b + 30} -200 ${b} -250 Q0 -276 ${a} -250 Z`} fill={couleur} stroke={C} strokeWidth={5} />
        <path d={`M${a + 6} -160 L${b - 6} -160 Q${b + 16} -180 ${b + 8} -200 Q0 -176 ${a - 8} -200 Q${a - 16} -180 ${a + 6} -160 Z`} fill={ombre} opacity={0.7} />
        {/* encolure et tête */}
        <g transform={`rotate(${-tete} ${b - 10} -230)`}>
          <path d={`M${b - 50} -250 Q${b + 10} -330 ${b + 60} -400 L${b + 118} -372 Q${b + 70} -300 ${b + 16} -200 Z`} fill={couleur} stroke={C} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M${b + 50} -410 Q${b + 110} -440 ${b + 176} -372 Q${b + 190} -344 ${b + 168} -330 L${b + 100} -350 Q${b + 70} -360 ${b + 50} -410 Z`} fill={couleur} stroke={C} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M${b + 64} -424 L${b + 60} -462 L${b + 88} -430 Z`} fill={couleur} stroke={C} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={b + 172} cy={-346} r={4} fill={C} />
          <circle cx={b + 112} cy={-392} r={9 + yeux * 5} fill={yeux > 0.3 ? "#9be8ff" : C} />
          {yeux > 0.3 ? <circle cx={b + 112} cy={-392} r={26} fill="#9be8ff" opacity={0.3 * yeux} /> : null}
          {/* crinière d'algues, qui dégouline */}
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const mx = b + 60 - k * 22;
            const my = -398 + k * 30;
            return <path key={k} d={`M${mx} ${my} Q${mx - 34} ${my + 40} ${mx - 20 + Math.sin(frame / 12 + k) * 6} ${my + 96 + (k % 2) * 20}`} stroke={k % 2 ? "#2f5a4e" : algue} strokeWidth={14} strokeLinecap="round" fill="none" />;
          })}
        </g>
        {/* l'eau qui goutte de son ventre */}
        {gouttes
          ? [0, 1, 2, 3, 4].map((k) => {
              const t = ((frame + k * 11) % 34) / 34;
              const gx = a + 40 + ((k * 0.23) % 1) * (L - 80);
              return <ellipse key={k} cx={gx} cy={-150 + t * 140} rx={4} ry={9} fill="#bfe6ff" opacity={1 - t} />;
            })
          : null}
      </g>
    </g>
  );
};

// Les tenues des personnages de l'épisode.
export const NARRATEUR: Tenue = { peau: "#f0c9a4", haut: "#d9a441", bas: "#3a4664", cheveux: "#6b4526", coiffe: "casquette", couleurCoiffe: "#4d7a52" };
export const COUSIN: Tenue = { peau: "#e8bd96", haut: "#4a6fa8", bas: "#3d3a44", cheveux: "#2a1d16", coiffe: "bonnet", couleurCoiffe: "#2f4f86" };
export const COUSINE: Tenue = { peau: "#f3d2b4", haut: "#b8433a", bas: "#4a3a52", cheveux: "#c8642a", coiffe: "nattes" };
export const PETIT_COUSIN: Tenue = { peau: "#f0c9a4", haut: "#6aa07a", bas: "#3d3a44", cheveux: "#c99a4a", coiffe: "bonnet", couleurCoiffe: "#e2b93a" };
export const GRAND_PERE: Tenue = { peau: "#e3bd9c", haut: "#6b5340", bas: "#3d3a44", cheveux: "#d9d9df", coiffe: "casquette", couleurCoiffe: "#7a6a52", barbe: "#e9e9ee", lunettes: true };
export const VIEIL_HOMME: Tenue = { peau: "#e3bd9c", haut: "#d9a441", bas: "#3a4664", cheveux: "#d9d9df", coiffe: "casquette", couleurCoiffe: "#4d7a52", barbe: "#e9e9ee" };
