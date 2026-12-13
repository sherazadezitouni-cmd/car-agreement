import { useCurrentFrame } from "remotion";
import type { Look } from "./Gens";

// Décors de l'épisode « Tokoloshe » (Afrique du Sud) : la chambre au lit posé sur des briques, la maison vue de dehors,
// et la petite silhouette. À placer dans le <svg> d'un `Cadre`. Le sol de la chambre est à y = SOL.

export const SOL = 1400;
const H_BRIQUE = 44;

export const FILLE: Look = {
  peau: "#8a5a3c",
  peauOmbre: "#6f452c",
  cheveux: "#15101a",
  coiffure: "chignon",
  haut: "#e9b23c",
  hautOmbre: "#c48f24",
  pantalon: "#2a3350",
};

export const MAMIE: Look = {
  peau: "#7d5036",
  peauOmbre: "#643d27",
  cheveux: "#c9c9cf",
  coiffure: "chignon",
  haut: "#2f6f6a",
  hautOmbre: "#235652",
  pantalon: "#3a2a3a",
  lunettes: true,
  chale: "#b8452f",
  rides: true,
};

const C = {
  mur: "#d9a878",
  murBas: "#b98558",
  sol: "#7a5238",
  solLigne: "#5f3d28",
  bois: "#4a3020",
  boisClair: "#6b4630",
  brique: "#b4553a",
  briqueOmbre: "#8a3c28",
  joint: "#e2c8a8",
  matelas: "#ece4d2",
  couverture: "#2f6f8a",
  couvertureMotif: "#e9b23c",
};

// Une brique (origine : son coin bas gauche).
export const Brique: React.FC<{ readonly x: number; readonly y: number; readonly l?: number; readonly rouge?: boolean }> = ({ x, y, l = 124, rouge = false }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-H_BRIQUE} width={l} height={H_BRIQUE} rx={5} fill={rouge ? "#e23b3b" : C.brique} stroke="#3a1c14" strokeWidth={5} />
    <rect x={8} y={-H_BRIQUE + 26} width={l - 16} height={10} rx={4} fill={C.briqueOmbre} opacity={rouge ? 0.3 : 0.8} />
    <circle cx={l * 0.3} cy={-H_BRIQUE + 14} r={5} fill={C.briqueOmbre} opacity={0.7} />
    <circle cx={l * 0.7} cy={-H_BRIQUE + 14} r={5} fill={C.briqueOmbre} opacity={0.7} />
  </g>
);

// Une pile de briques centrée en x, posée sur le sol. `rouge` = numéro (1 = en bas) de la brique en rouge.
export const Pile: React.FC<{ readonly x: number; readonly n: number; readonly rouge?: number }> = ({ x, n, rouge }) => (
  <g>
    {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, k) => (
      <Brique key={k} x={x - 62 + (k % 2 === 0 ? -5 : 5)} y={SOL - k * H_BRIQUE} rouge={rouge === k + 1} />
    ))}
  </g>
);

// Le lit, vu de côté. `x` = son centre. `briques` = nombre de briques sous le pied gauche et le pied droit.
// `glisse` 0 → 1 : la couverture glisse jusqu'au sol. `saut` = petit décalage (secousse). `occupante` = dessinée entre le
// matelas et la couverture (origine : dessus du matelas, au centre du lit).
export const Lit: React.FC<{
  readonly x: number;
  readonly briques?: readonly [number, number];
  readonly glisse?: number;
  readonly saut?: readonly [number, number];
  readonly couverture?: boolean;
  readonly rouge?: readonly [number | undefined, number | undefined];
  readonly occupante?: React.ReactNode;
}> = ({ x, briques = [4, 4], glisse = 0, saut = [0, 0], couverture = true, rouge = [undefined, undefined], occupante }) => {
  const hG = Math.floor(briques[0]) * H_BRIQUE;
  const hD = Math.floor(briques[1]) * H_BRIQUE;
  const h = (hG + hD) / 2;
  const angle = (Math.atan2(hG - hD, 540) * 180) / Math.PI;
  const yB = -(h + 70);
  const top = yB - 100;
  const g = Math.min(1, Math.max(0, glisse));
  const tas = Math.min(1, Math.max(0, (g - 0.3) / 0.7));
  const drapHaut = top - 50 + g * (-top + 10);
  const drapBas = Math.min(-h * 0 - 0, drapHaut + 230);
  return (
    <g>
      {/* l'ombre sous le lit */}
      <rect x={x - 320} y={SOL - h - 80} width={640} height={h + 80} fill="#000" opacity={0.5} />
      <Pile x={x - 270} n={briques[0]} rouge={rouge[0]} />
      <Pile x={x + 270} n={briques[1]} rouge={rouge[1]} />
      <g transform={`translate(${x + saut[0]} ${SOL + saut[1]}) rotate(${angle})`}>
        {/* pieds, cadre, tête de lit */}
        <rect x={-286} y={yB} width={32} height={70} fill={C.bois} />
        <rect x={254} y={yB} width={32} height={70} fill={C.bois} />
        <rect x={-350} y={yB - 270} width={36} height={270} rx={10} fill={C.bois} />
        <rect x={314} y={yB - 150} width={30} height={150} rx={10} fill={C.bois} />
        <rect x={-330} y={yB - 34} width={660} height={38} rx={8} fill={C.boisClair} stroke="#2a1a10" strokeWidth={5} />
        <rect x={-314} y={top} width={628} height={72} rx={22} fill={C.matelas} stroke="#2a1a10" strokeWidth={5} />
        <ellipse cx={-214} cy={top - 14} rx={96} ry={32} fill="#fbf6ea" stroke="#2a1a10" strokeWidth={5} />
        <g transform={`translate(0 ${top})`}>{occupante}</g>
        {couverture ? (
          <g>
            {/* la partie posée sur le lit */}
            {g < 0.98 ? (
              <path
                d={`M${-250 + g * 560} ${top + 4} Q${-250 + g * 560} ${top - 64} ${-170 + g * 480} ${top - 60} L290 ${top - 44} Q316 ${top - 40} 316 ${top + 4} Z`}
                fill={C.couverture}
                stroke="#12202a"
                strokeWidth={5}
              />
            ) : null}
            {/* le pan qui pend, puis qui descend */}
            <path d={`M20 ${drapHaut + 40} L316 ${drapHaut + 40} L310 ${drapBas} Q168 ${drapBas + 14} 26 ${drapBas} Z`} fill={C.couverture} stroke="#12202a" strokeWidth={5} opacity={g > 0.96 ? 0 : 1} />
            {g < 0.96 ? <path d={`M34 ${Math.min(drapBas - 26, drapHaut + 110)} H302 M34 ${Math.min(drapBas - 10, drapHaut + 150)} H302`} stroke={C.couvertureMotif} strokeWidth={10} strokeDasharray="26 16" /> : null}
          </g>
        ) : null}
      </g>
      {/* le tas par terre */}
      {couverture && tas > 0 ? (
        <g transform={`translate(${x + 170} ${SOL})`}>
          <path d={`M${-200 * tas} 0 Q${-190 * tas} ${-70 * tas} ${-60 * tas} ${-58 * tas} Q${20 * tas} ${-96 * tas} ${90 * tas} ${-56 * tas} Q${200 * tas} ${-60 * tas} ${206 * tas} 0 Z`} fill={C.couverture} stroke="#12202a" strokeWidth={5} />
          <path d={`M${-150 * tas} ${-22 * tas} Q0 ${-50 * tas} ${150 * tas} ${-22 * tas}`} stroke={C.couvertureMotif} strokeWidth={10} strokeDasharray="26 16" fill="none" />
        </g>
      ) : null}
    </g>
  );
};

// Hauteur (y monde) du dessus du matelas pour un nombre de briques donné.
export const dessusLit = (n: number) => SOL - (n * H_BRIQUE + 170);

// Une chaise en bois, vue de côté (origine : ses pieds, au centre).
export const Chaise: React.FC<{ readonly x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${SOL})`} stroke="#2a1a10" strokeWidth={5}>
    <rect x={-62} y={-150} width={18} height={150} fill={C.bois} />
    <rect x={44} y={-150} width={18} height={150} fill={C.bois} />
    <rect x={44} y={-330} width={18} height={190} fill={C.bois} />
    <rect x={-70} y={-166} width={140} height={22} rx={6} fill={C.boisClair} />
    <rect x={40} y={-320} width={26} height={60} rx={6} fill={C.boisClair} />
  </g>
);

// La chambre : mur, plancher, fenêtre, porte, tenture. `nuit` 0 → 1 se règle avec <Nuit/> posé par-dessus.
// `aube` 0 → 1 : le ciel de la fenêtre passe de la nuit au petit matin. `jour` : plein jour.
export const Chambre: React.FC<{ readonly id: string; readonly aube?: number; readonly jour?: boolean; readonly porteOuverte?: number }> = ({ id, aube = 0, jour = false, porteOuverte = 0.25 }) => {
  const ciel = jour ? "#bfe3f5" : aube > 0 ? `rgb(${Math.round(26 + aube * 220)}, ${Math.round(38 + aube * 150)}, ${Math.round(110 + aube * 40)})` : "#1a266e";
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-mur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.mur} />
          <stop offset="1" stopColor={C.murBas} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-600} width={3000} height={SOL + 600} fill={`url(#${id}-mur)`} />
      <rect x={-900} y={SOL} width={3000} height={1400} fill={C.sol} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path key={k} d={`M-900 ${SOL + 60 + k * 110} H2100`} stroke={C.solLigne} strokeWidth={6} opacity={0.7} />
      ))}
      <rect x={-900} y={SOL - 26} width={3000} height={26} fill={C.bois} />
      {/* la fenêtre */}
      <g transform="translate(620 600)">
        <rect x={-130} y={-150} width={260} height={300} rx={8} fill={ciel} stroke={C.bois} strokeWidth={18} />
        {!jour && aube < 0.5 ? <circle cx={50} cy={-60} r={44} fill="#f1e9cf" opacity={1 - aube * 2} /> : null}
        {jour || aube > 0.5 ? <circle cx={-30} cy={90} r={60} fill="#fff3c0" opacity={jour ? 0.9 : (aube - 0.5) * 2} /> : null}
        <path d="M0 -150 V150 M-130 0 H130" stroke={C.bois} strokeWidth={12} />
      </g>
      {/* une tenture à motifs */}
      <g transform="translate(250 560)">
        <rect x={-90} y={-110} width={180} height={220} fill="#b8452f" stroke="#2a1a10" strokeWidth={5} />
        <path d="M-90 -50 L-45 -90 L0 -50 L45 -90 L90 -50 M-90 30 L-45 -10 L0 30 L45 -10 L90 30 M-90 100 L-45 60 L0 100 L45 60 L90 100" stroke="#e9b23c" strokeWidth={10} fill="none" />
      </g>
      {/* la porte de la chambre d'à côté */}
      <g transform="translate(1180 0)">
        <rect x={-120} y={SOL - 620} width={240} height={620} fill="#120c0a" stroke={C.bois} strokeWidth={18} />
        <rect x={-120} y={SOL - 620} width={240 * (1 - porteOuverte)} height={620} fill={C.boisClair} stroke="#2a1a10" strokeWidth={5} />
        <circle cx={-120 + 240 * (1 - porteOuverte) - 26} cy={SOL - 300} r={10} fill="#e9b23c" />
      </g>
    </g>
  );
};

// Voile de nuit, à poser par-dessus le décor et les personnages (les yeux qui brillent se dessinent après).
export const Nuit: React.FC<{ readonly force?: number }> = ({ force = 1 }) => <rect x={-3000} y={-3000} width={8000} height={8000} fill="#081250" opacity={0.5 * force} />;

// Deux yeux qui brillent dans le noir. `ouvert` 0 → 1.
export const Yeux: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly ouvert?: number; readonly regard?: number }> = ({ x, y, e = 1, ouvert = 1, regard = 0 }) => {
  const frame = useCurrentFrame();
  const cligne = frame % 70 < 3 ? 0.1 : 1;
  const o = ouvert * cligne;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      {[-34, 34].map((cx) => (
        <g key={cx} transform={`translate(${cx} 0)`}>
          <ellipse cx={0} cy={0} rx={30} ry={30 * o} fill="#ffd23c" opacity={0.25} />
          <ellipse cx={0} cy={0} rx={22} ry={20 * o} fill="#ffdf5a" />
          <ellipse cx={regard} cy={0} rx={5} ry={15 * o} fill="#1a0a05" />
        </g>
      ))}
    </g>
  );
};

// La petite silhouette (origine : ses pieds). Toute noire, grosse tête, longues oreilles, longs bras.
export const Tok: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly bras?: number; readonly yeux?: number; readonly miroir?: boolean }> = ({ x, y, e = 1, bras = 0, yeux = 1, miroir = false }) => {
  const frame = useCurrentFrame();
  const souffle = Math.sin(frame / 9) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${miroir ? -e : e} ${e})`}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.45} />
      <g fill="#05060c" stroke="#05060c" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-26 0 L-22 -70 M26 0 L22 -70" strokeWidth={22} fill="none" />
        <path d={`M-44 -70 Q-56 ${-150 + souffle} 0 ${-160 + souffle} Q56 ${-150 + souffle} 44 -70 Z`} />
        <path d={`M-40 -140 Q${-90 - bras * 10} ${-110 - bras * 120} ${-70 + bras * 30} ${-40 - bras * 250}`} strokeWidth={16} fill="none" />
        <path d={`M40 -140 Q${90 + bras * 10} ${-110 - bras * 120} ${70 - bras * 30} ${-40 - bras * 250}`} strokeWidth={16} fill="none" />
        <ellipse cx={0} cy={-214 + souffle} rx={74} ry={66} />
        <path d={`M-60 ${-240 + souffle} L-128 ${-300 + souffle} L-40 ${-268 + souffle} Z M60 ${-240 + souffle} L128 ${-300 + souffle} L40 ${-268 + souffle} Z`} />
      </g>
      {yeux > 0 ? <Yeux x={0} y={-214 + souffle} e={0.72} ouvert={yeux} /> : null}
    </g>
  );
};

// Une petite main noire aux doigts longs (origine : le poignet, doigts vers la droite).
export const Main: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly miroir?: boolean }> = ({ x, y, e = 1, miroir = false }) => (
  <g transform={`translate(${x} ${y}) scale(${miroir ? -e : e} ${e})`} stroke="#05060c" strokeLinecap="round" fill="none">
    <path d="M-160 10 L0 0" strokeWidth={26} />
    <path d="M0 0 L64 -26 M0 0 L74 -4 M0 0 L66 20 M0 0 L40 38" strokeWidth={12} />
  </g>
);

// La maison vue de dehors, dans la campagne. `aube` 0 → 1. `coq` : un coq sur le toit.
export const Dehors: React.FC<{ readonly id: string; readonly aube?: number; readonly coq?: number; readonly fenetre?: boolean }> = ({ id, aube = 0, coq = 0, fenetre = true }) => {
  const frame = useCurrentFrame();
  const m = (a: number, b: number) => Math.round(a + (b - a) * aube);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-ciel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${m(8, 70)},${m(12, 110)},${m(40, 190)})`} />
          <stop offset="1" stopColor={`rgb(${m(40, 255)},${m(50, 190)},${m(110, 110)})`} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-900} width={3000} height={2200} fill={`url(#${id}-ciel)`} />
      {aube < 0.5 ? (
        <g opacity={1 - aube * 2}>
          <circle cx={820} cy={420} r={90} fill="#f1e9cf" />
          {[
            [120, 300],
            [300, 520],
            [520, 240],
            [660, 620],
            [960, 760],
            [80, 760],
            [420, 380],
          ].map(([sx, sy], k) => (
            <circle key={k} cx={sx} cy={sy} r={5 + (k % 2) * 2} fill="#fff" opacity={0.5 + Math.sin(frame / 8 + k) * 0.4} />
          ))}
        </g>
      ) : null}
      {aube > 0 ? <circle cx={240} cy={1230 - aube * 150} r={130} fill="#fff0b0" opacity={aube} /> : null}
      {/* collines */}
      <path d="M-900 1220 Q-200 1040 300 1180 Q760 1060 1300 1150 Q1700 1100 2100 1200 V1400 H-900 Z" fill={`rgb(${m(14, 120)},${m(20, 80)},${m(46, 60)})`} />
      <rect x={-900} y={1300} width={3000} height={1500} fill={`rgb(${m(18, 160)},${m(22, 110)},${m(40, 60)})`} />
      {/* un acacia */}
      <g fill="#05070f">
        <path d="M150 1320 Q160 1200 140 1080 L170 1080 Q190 1200 190 1320 Z" />
        <path d="M-60 1080 Q150 960 380 1080 Q150 1040 -60 1080 Z" />
        <ellipse cx={160} cy={1050} rx={230} ry={50} />
      </g>
      {/* la maison */}
      <g transform="translate(660 1340)">
        <rect x={-230} y={-260} width={460} height={260} fill={`rgb(${m(60, 222)},${m(50, 170)},${m(60, 120)})`} stroke="#0a0810" strokeWidth={6} />
        <path d="M-270 -250 L-200 -340 L250 -340 L280 -250 Z" fill={`rgb(${m(40, 150)},${m(46, 160)},${m(70, 170)})`} stroke="#0a0810" strokeWidth={6} />
        {[-180, -120, -60, 0, 60, 120, 180].map((tx) => (
          <path key={tx} d={`M${tx} -338 L${tx * 1.12} -252`} stroke="#0a0810" strokeWidth={4} opacity={0.6} />
        ))}
        <rect x={-180} y={-190} width={110} height={190} fill="#1a100c" stroke="#0a0810" strokeWidth={6} />
        <rect x={40} y={-200} width={130} height={110} fill={fenetre ? "#ffcf5a" : "#141a3a"} stroke="#0a0810" strokeWidth={8} />
        <path d="M105 -200 V-90 M40 -145 H170" stroke="#0a0810" strokeWidth={6} />
        {coq > 0 ? (
          <g transform={`translate(60 -340) scale(${coq})`}>
            <g transform={`rotate(${-12 - Math.abs(Math.sin(frame / 5)) * 10})`} fill="#0a0810">
              <path d="M-40 0 Q-50 -60 0 -70 Q30 -74 36 -110 Q60 -112 58 -84 L80 -78 L58 -68 Q50 -20 10 0 Z" />
              <path d="M-40 -10 Q-100 -40 -96 -110 Q-70 -70 -44 -60 Z" />
              <path d="M36 -110 q6 -24 14 -8 q10 -18 12 4 q12 -8 2 14 Z" fill="#e23b3b" />
              <path d="M-10 0 V26 M10 0 V26" stroke="#0a0810" strokeWidth={6} />
            </g>
          </g>
        ) : null}
      </g>
    </g>
  );
};
