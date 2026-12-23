import { useCurrentFrame } from "remotion";
import type { Look } from "./Gens";

// Décors de l'épisode « Kuchisake-onna » (Japon, 1979) : la rue de nuit, le lampadaire, la femme au masque, l'école,
// les casiers, la maison. À placer dans le <svg> d'un `Cadre`. Le sol (trottoir) est à y = SOL.

export const SOL = 1400;

export const ECOLIERE: Look = {
  peau: "#f1d3b6",
  peauOmbre: "#d8b494",
  cheveux: "#14121a",
  coiffure: "chignon",
  haut: "#1f2a4a",
  hautOmbre: "#16203a",
  rayures: "#e9edf5",
  pantalon: "#1f2a4a",
};

export const OBAACHAN: Look = {
  peau: "#ecd0b4",
  peauOmbre: "#d2b192",
  cheveux: "#c9c9cf",
  coiffure: "chignon",
  haut: "#5b3b5e",
  hautOmbre: "#472c4a",
  pantalon: "#2f2333",
  chale: "#8a6a3a",
  rides: true,
};

export const PROF: Look = {
  peau: "#eccfb0",
  peauOmbre: "#d3b08f",
  cheveux: "#1b1b22",
  coiffure: "court",
  haut: "#6a7486",
  hautOmbre: "#545d6e",
  pantalon: "#2a2f3a",
  lunettes: true,
};

const C = {
  ciel: "#0b1030",
  cielBas: "#1c2350",
  mur: "#3a3f55",
  murJoint: "#2c3044",
  maison: "#2a2e44",
  toit: "#171a2b",
  route: "#1e2130",
  trottoir: "#4a4e5e",
  ligne: "#d9d2b4",
  poteau: "#2a2620",
  lumiere: "#ffe9a8",
};

// La rue : ciel, maisons, toits, poteaux électriques et câbles, mur de parpaings, trottoir et route.
// `lampe` = x du lampadaire (ou null), `allume` 0 → 1, `distributeur` = x d'un distributeur lumineux (ou null).
export const Rue: React.FC<{ readonly id: string; readonly lampe?: number | null; readonly allume?: number; readonly distributeur?: number | null; readonly jour?: boolean }> = ({
  id,
  lampe = 540,
  allume = 1,
  distributeur = 900,
  jour = false,
}) => {
  const frame = useCurrentFrame();
  const vacille = allume * (0.85 + 0.15 * Math.sin(frame * 1.3) * Math.sin(frame * 0.37));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-ciel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={jour ? "#e8a15c" : C.ciel} />
          <stop offset="1" stopColor={jour ? "#f6d19a" : C.cielBas} />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={C.lumiere} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.lumiere} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-900} y={-900} width={3000} height={2400} fill={`url(#${id}-ciel)`} />
      {/* maisons et toits japonais */}
      {[-260, 160, 600, 1040, 1480].map((mx, k) => (
        <g key={mx} transform={`translate(${mx} ${SOL - 330})`}>
          <rect x={-170} y={-260 - (k % 2) * 60} width={340} height={300 + (k % 2) * 60} fill={C.maison} />
          <path d={`M-220 ${-250 - (k % 2) * 60} L0 ${-380 - (k % 2) * 60} L220 ${-250 - (k % 2) * 60} Z`} fill={C.toit} />
          <path d={`M-236 ${-246 - (k % 2) * 60} Q0 ${-270 - (k % 2) * 60} 236 ${-246 - (k % 2) * 60}`} stroke={C.toit} strokeWidth={18} fill="none" />
          <rect x={-90} y={-170} width={70} height={60} fill={!jour && k % 2 === 0 ? "#ffcf6a" : "#141830"} opacity={0.9} />
        </g>
      ))}
      {/* poteaux électriques et câbles */}
      {[-120, 820].map((px) => (
        <g key={px}>
          <rect x={px - 12} y={SOL - 1080} width={24} height={1080} fill={C.poteau} />
          <rect x={px - 70} y={SOL - 1040} width={140} height={14} fill={C.poteau} />
          <rect x={px - 50} y={SOL - 980} width={100} height={12} fill={C.poteau} />
        </g>
      ))}
      <path d={`M-900 ${SOL - 1030} Q-510 ${SOL - 960} -120 ${SOL - 1030} Q350 ${SOL - 950} 820 ${SOL - 1030} Q1300 ${SOL - 960} 2100 ${SOL - 1030}`} stroke="#0a0c18" strokeWidth={5} fill="none" />
      <path d={`M-900 ${SOL - 975} Q-510 ${SOL - 910} -120 ${SOL - 975} Q350 ${SOL - 900} 820 ${SOL - 975} Q1300 ${SOL - 910} 2100 ${SOL - 975}`} stroke="#0a0c18" strokeWidth={4} fill="none" />
      {/* mur de parpaings le long du trottoir */}
      <rect x={-900} y={SOL - 300} width={3000} height={300} fill={C.mur} />
      {Array.from({ length: 6 }, (_, r) => (
        <path key={r} d={`M-900 ${SOL - 300 + r * 50} H2100`} stroke={C.murJoint} strokeWidth={4} />
      ))}
      {Array.from({ length: 60 }, (_, k) => (
        <path key={k} d={`M${-900 + k * 100 + ((k * 7) % 2) * 50} ${SOL - 300} v300`} stroke={C.murJoint} strokeWidth={3} opacity={0.6} strokeDasharray="50 50" />
      ))}
      <rect x={-900} y={SOL - 310} width={3000} height={16} fill="#4d5268" />
      {/* trottoir, route, ligne blanche */}
      <rect x={-900} y={SOL} width={3000} height={120} fill={C.trottoir} />
      <rect x={-900} y={SOL + 120} width={3000} height={1400} fill={C.route} />
      <path d={`M-900 ${SOL + 150} H2100`} stroke={C.ligne} strokeWidth={10} opacity={0.7} />
      {/* distributeur de boissons */}
      {distributeur !== null ? (
        <g transform={`translate(${distributeur} ${SOL})`}>
          <rect x={-90} y={-420} width={180} height={420} rx={10} fill="#d8dce6" stroke="#0a0c18" strokeWidth={6} />
          <rect x={-74} y={-400} width={148} height={200} fill={jour ? "#9fb4d0" : "#e9f4ff"} />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={-66 + c * 36} y={-390 + r * 64} width={24} height={50} rx={6} fill={["#e23b3b", "#3b8ae2", "#e2c23b", "#3be28a"][(r + c) % 4]} />))}
          <rect x={-60} y={-150} width={120} height={36} fill="#1a1d28" />
          {!jour ? <ellipse cx={0} cy={10} rx={260} ry={40} fill="#e9f4ff" opacity={0.18} /> : null}
        </g>
      ) : null}
      {/* lampadaire */}
      {lampe !== null ? (
        <g>
          {!jour ? <path d={`M${lampe + 70} ${SOL - 760} L${lampe - 160} ${SOL + 60} L${lampe + 360} ${SOL + 60} Z`} fill={C.lumiere} opacity={0.16 * vacille} /> : null}
          {!jour ? <ellipse cx={lampe + 100} cy={SOL + 30} rx={300} ry={60} fill={`url(#${id}-halo)`} opacity={vacille} /> : null}
          <rect x={lampe - 12} y={SOL - 800} width={24} height={800} fill="#3a3a44" />
          <path d={`M${lampe} ${SOL - 790} Q${lampe + 20} ${SOL - 840} ${lampe + 90} ${SOL - 800}`} stroke="#3a3a44" strokeWidth={18} fill="none" />
          <rect x={lampe + 50} y={SOL - 806} width={70} height={22} rx={6} fill={jour ? "#888" : C.lumiere} opacity={jour ? 1 : vacille} />
          {!jour ? <circle cx={lampe + 85} cy={SOL - 790} r={70} fill={`url(#${id}-halo)`} opacity={vacille} /> : null}
        </g>
      ) : null}
    </g>
  );
};

// Voile de nuit à poser par-dessus le décor et les personnages.
export const Nuit: React.FC<{ readonly force?: number }> = ({ force = 1 }) => <rect x={-3000} y={-3000} width={8000} height={8000} fill="#060a2a" opacity={0.42 * force} />;

// La femme au masque, en pied, de face (origine : ses pieds). Très grande, long manteau beige, longs cheveux noirs,
// masque blanc. `penche` en degrés, `main` 0 → 1 : la main monte vers le masque. `fente` 0 → 1 : deux fines lignes rouges
// dépassent du masque vers les oreilles (jamais la bouche entière).
export const Masquee: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly penche?: number; readonly main?: number; readonly fente?: number; readonly regard?: readonly [number, number] }> = ({
  x,
  y,
  e = 1,
  penche = 0,
  main = 0,
  fente = 0,
  regard = [0, 0],
}) => {
  const frame = useCurrentFrame();
  const souffle = Math.sin(frame / 18) * 3;
  const cligne = frame % 120 < 3 ? 0.1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <ellipse cx={0} cy={6} rx={120} ry={16} fill="#000" opacity={0.4} />
      <g transform={`rotate(${penche} 0 -560)`}>
        {/* jambes et chaussures */}
        <rect x={-46} y={-140} width={30} height={140} fill="#1b1a20" />
        <rect x={16} y={-140} width={30} height={140} fill="#1b1a20" />
        <ellipse cx={-34} cy={-4} rx={34} ry={12} fill="#0c0b10" />
        <ellipse cx={34} cy={-4} rx={34} ry={12} fill="#0c0b10" />
        {/* manteau */}
        <path d={`M-120 -130 L-96 ${-620 + souffle} Q0 ${-660 + souffle} 96 ${-620 + souffle} L120 -130 Q0 -110 -120 -130 Z`} fill="#b9a27a" stroke="#2a2216" strokeWidth={6} />
        <path d={`M0 ${-640 + souffle} V-125`} stroke="#8f7a56" strokeWidth={6} />
        <path d={`M-100 -380 H100`} stroke="#8f7a56" strokeWidth={14} />
        {/* bras */}
        <path d={`M-96 ${-600 + souffle} Q-140 -420 -120 -300`} stroke="#b9a27a" strokeWidth={46} strokeLinecap="round" fill="none" />
        <circle cx={-120} cy={-296} r={22} fill="#f2e2d2" />
        <path d={`M96 ${-600 + souffle} Q${140 - main * 120} ${-420 - main * 260} ${120 - main * 150} ${-300 - main * 450}`} stroke="#b9a27a" strokeWidth={46} strokeLinecap="round" fill="none" />
        <circle cx={120 - main * 150} cy={-296 - main * 450} r={22} fill="#f2e2d2" />
        {/* cheveux longs derrière */}
        <path d={`M-92 ${-790 + souffle} Q-120 -560 -100 ${-470 + souffle} L100 ${-470 + souffle} Q120 -560 92 ${-790 + souffle} Z`} fill="#07070b" />
        {/* tête */}
        <rect x={-18} y={-690 + souffle} width={36} height={50} fill="#e6d2c0" />
        <ellipse cx={0} cy={-760 + souffle} rx={66} ry={80} fill="#f2e2d2" />
        <path d={`M-70 ${-770 + souffle} Q-74 ${-860 + souffle} 0 ${-862 + souffle} Q74 ${-860 + souffle} 70 ${-770 + souffle} Q40 ${-830 + souffle} -10 ${-812 + souffle} Q-50 ${-800 + souffle} -70 ${-770 + souffle} Z`} fill="#07070b" />
        {/* yeux */}
        {[-26, 26].map((ex) => (
          <g key={ex} transform={`translate(${ex} ${-778 + souffle})`}>
            <ellipse rx={13} ry={9 * cligne} fill="#f6f1e6" />
            <circle cx={regard[0]} cy={regard[1]} r={5} fill="#0b0b12" opacity={cligne < 1 ? 0 : 1} />
          </g>
        ))}
        <path d={`M-42 ${-796 + souffle} L-12 ${-790 + souffle} M42 ${-796 + souffle} L12 ${-790 + souffle}`} stroke="#07070b" strokeWidth={5} strokeLinecap="round" />
        {/* la fente qui dépasse du masque */}
        {fente > 0 ? (
          <path d={`M-52 ${-730 + souffle} l${-14 * fente} ${-22 * fente} M52 ${-730 + souffle} l${14 * fente} ${-22 * fente}`} stroke="#b01515" strokeWidth={5} strokeLinecap="round" />
        ) : null}
        {/* masque */}
        <path d={`M-54 ${-752 + souffle} Q0 ${-760 + souffle} 54 ${-752 + souffle} L50 ${-706 + souffle} Q0 ${-684 + souffle} -50 ${-706 + souffle} Z`} fill="#fbfbf6" stroke="#c9c9c0" strokeWidth={3} />
        <path d={`M-46 ${-738 + souffle} Q0 ${-744 + souffle} 46 ${-738 + souffle} M-46 ${-724 + souffle} Q0 ${-730 + souffle} 46 ${-724 + souffle}`} stroke="#d8d8cf" strokeWidth={3} fill="none" />
        <path d={`M-54 ${-748 + souffle} L-66 ${-760 + souffle} M54 ${-748 + souffle} L66 ${-760 + souffle}`} stroke="#e8e8e0" strokeWidth={3} />
      </g>
    </g>
  );
};

// Un cartable (randoseru) rouge. `ouvert` 0 → 1. `vide` : rien dedans.
export const Cartable: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly ouvert?: number; readonly vide?: boolean }> = ({ x, y, e = 1, ouvert = 0, vide = true }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <rect x={-150} y={-260} width={300} height={260} rx={40} fill="#b8232a" stroke="#3a0a0c" strokeWidth={8} />
    <rect x={-120} y={-230} width={240} height={200} rx={24} fill="#3a0a0c" opacity={ouvert} />
    {!vide && ouvert > 0.5 ? [-60, 0, 60].map((bx) => <Bonbon key={bx} x={bx} y={-120} e={0.8} />) : null}
    <g transform={`translate(0 -260) rotate(${-ouvert * 95} -150 0)`} opacity={ouvert > 0.35 ? 0 : 1}>
      <path d="M-150 0 Q-150 -40 -110 -40 H110 Q150 -40 150 0 V160 Q150 190 120 190 H-120 Q-150 190 -150 160 Z" fill="#cf2a32" stroke="#3a0a0c" strokeWidth={8} />
      <rect x={-20} y={140} width={40} height={30} rx={6} fill="#e9c94a" />
    </g>
  </g>
);

// Un bonbon ambré emballé (bekko ame).
export const Bonbon: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly r?: number }> = ({ x, y, e = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${e})`}>
    <path d="M-60 -20 L-30 0 L-60 20 Z M60 -20 L30 0 L60 20 Z" fill="#f3efe2" stroke="#6a5a3a" strokeWidth={4} />
    <circle r={32} fill="#e8a52a" stroke="#6a3a0a" strokeWidth={5} />
    <circle cx={-10} cy={-10} r={9} fill="#ffe3a0" opacity={0.8} />
  </g>
);

// Le portail de l'école (de jour ou de nuit).
export const Ecole: React.FC<{ readonly id: string; readonly soir?: number }> = ({ id, soir = 0 }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-ciel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={soir > 0.5 ? "#2a2350" : "#e9925a"} />
        <stop offset="1" stopColor={soir > 0.5 ? "#5a3a5a" : "#f7d49a"} />
      </linearGradient>
    </defs>
    <rect x={-900} y={-900} width={3000} height={2400} fill={`url(#${id}-ciel)`} />
    <rect x={-100} y={SOL - 760} width={1280} height={760} fill="#d9d2c2" stroke="#2a2620" strokeWidth={6} />
    {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((c) => <rect key={`${r}${c}`} x={-40 + c * 200} y={SOL - 720 + r * 170} width={130} height={110} fill={soir > 0.5 ? (c % 3 === 0 ? "#ffd27a" : "#2a2c44") : "#9ec2d8"} stroke="#2a2620" strokeWidth={5} />))}
    <g transform={`translate(540 ${SOL - 830})`}>
      <circle r={60} fill="#fbf4dc" stroke="#2a2620" strokeWidth={8} />
      <path d="M0 0 V-38 M0 0 L28 10" stroke="#2a2620" strokeWidth={8} strokeLinecap="round" />
    </g>
    <rect x={-900} y={SOL} width={3000} height={1400} fill="#6b6658" />
    <rect x={180} y={SOL - 260} width={40} height={260} fill="#4a4a52" />
    <rect x={860} y={SOL - 260} width={40} height={260} fill="#4a4a52" />
    {[0, 1, 2, 3, 4, 5, 6].map((k) => (
      <rect key={k} x={-200 + k * 60} y={SOL - 200} width={10} height={200} fill="#4a4a52" />
    ))}
    <rect x={-200} y={SOL - 210} width={400} height={14} fill="#4a4a52" />
  </g>
);

// Le couloir de l'école avec les casiers à chaussures. `ouvert` 0 → 1 : la porte du casier du milieu s'ouvre.
export const Casiers: React.FC<{ readonly ouvert?: number; readonly bonbons?: number; readonly mot?: number }> = ({ ouvert = 0, bonbons = 0, mot = 0 }) => (
  <g>
    <rect x={-900} y={-900} width={3000} height={2400} fill="#cfc6b0" />
    <rect x={-900} y={SOL} width={3000} height={1400} fill="#8a7a5a" />
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2, 3, 4, 5].map((c) => {
        const milieu = r === 2 && c === 2;
        const x = -10 + c * 190;
        const y = SOL - 860 + r * 210;
        return (
          <g key={`${r}${c}`}>
            <rect x={x} y={y} width={180} height={200} fill={milieu ? "#3a3428" : "#a8a090"} stroke="#4a4436" strokeWidth={6} />
            {milieu ? (
              <g>
                {Array.from({ length: Math.floor(bonbons) }, (_, k) => (
                  <Bonbon key={k} x={x + 40 + (k % 3) * 50} y={y + 150 - Math.floor(k / 3) * 50} e={0.55} />
                ))}
                {mot > 0 ? <rect x={x + 30} y={y + 20} width={120} height={70} fill="#fbf8ee" stroke="#4a4436" strokeWidth={3} opacity={mot} transform={`rotate(-4 ${x + 90} ${y + 55})`} /> : null}
                {mot > 0 ? <path d={`M${x + 44} ${y + 44} h80 M${x + 44} ${y + 60} h64`} stroke="#b01515" strokeWidth={4} opacity={mot} transform={`rotate(-4 ${x + 90} ${y + 55})`} /> : null}
              </g>
            ) : null}
            {milieu ? (
              <rect x={x} y={y} width={180 * (1 - ouvert)} height={200} fill="#b8b0a0" stroke="#4a4436" strokeWidth={6} />
            ) : null}
            <rect x={x + 60} y={y + 14} width={60} height={22} fill="#fbf8ee" opacity={0.9} />
          </g>
        );
      }),
    )}
  </g>
);

// La maison de la narratrice vue de la rue : façade, porte coulissante éclairée.
export const Maison: React.FC<{ readonly porte?: number; readonly secousse?: number }> = ({ porte = 0, secousse = 0 }) => (
  <g>
    <rect x={-900} y={-900} width={3000} height={2400} fill="#0b1030" />
    <rect x={60} y={SOL - 700} width={960} height={700} fill="#3a3346" />
    <path d={`M0 ${SOL - 690} L540 ${SOL - 980} L1080 ${SOL - 690} Z`} fill="#171a2b" />
    <rect x={380} y={SOL - 460 + secousse} width={320} height={460} fill="#ffd27a" />
    <rect x={380 + 320 * (1 - porte) * 0} y={SOL - 460 + secousse} width={320 * (1 - porte) + 4} height={460} fill="#6b4a32" stroke="#2a1a10" strokeWidth={6} />
    {[0, 1, 2, 3].map((k) => (
      <path key={k} d={`M380 ${SOL - 400 + k * 110 + secousse} h${320 * (1 - porte)}`} stroke="#2a1a10" strokeWidth={5} />
    ))}
    <rect x={-900} y={SOL} width={3000} height={1400} fill="#3a3c48" />
    <rect x={150} y={SOL - 560} width={140} height={120} fill="#ffd27a" opacity={0.7} />
    <rect x={790} y={SOL - 560} width={140} height={120} fill="#141830" />
  </g>
);
