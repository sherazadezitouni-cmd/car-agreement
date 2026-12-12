import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Petit, type Tenue } from "./Style2";

// Décors des « threads horreur » : un vieil immeuble français, la nuit.
// Tout est dessiné dans un cadre 1080×1920 (sol du palier à y = SOL). Style plus sombre que les légendes :
// une seule applique allumée, le reste du palier dans le noir.

export const SOL = 1340;
const C = "#14121a";

export const MOI: Tenue = { peau: "#f0c9a4", haut: "#c9463c", bas: "#2c3550", cheveux: "#3a2a20", coiffe: "aucune" };
export const GARDIEN: Tenue = { peau: "#e3bd9c", haut: "#3f5a78", bas: "#2a2f3a", cheveux: "#b9b9c2", coiffe: "casquette", couleurCoiffe: "#2f4560", barbe: "#d9d9df" };

// Le bol de soupe (origine : le dessous du bol). `plein` : la soupe fume. `mot` : un papier plié posé contre le bol.
export const Bol: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly plein?: boolean; readonly mot?: boolean }> = ({ x, y, e = 1, plein = false, mot = false }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <ellipse cx={0} cy={2} rx={60} ry={8} fill="#000" opacity={0.35} />
      <path d="M-52 -44 Q-50 0 -22 0 H22 Q50 0 52 -44 Z" fill="#f1ede2" stroke={C} strokeWidth={4} />
      <ellipse cx={0} cy={-44} rx={52} ry={12} fill={plein ? "#d98a3a" : "#d9d4c6"} stroke={C} strokeWidth={4} />
      <path d="M-40 -22 H40" stroke="#4d6fa8" strokeWidth={6} />
      {plein
        ? [0, 1, 2].map((k) => {
            const t = ((frame + k * 22) % 66) / 66;
            return <path key={k} d={`M${-20 + k * 20} ${-56 - t * 70} q10 -14 0 -28 q-10 -14 0 -28`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5 * (1 - t)} />;
          })
        : null}
      {mot ? (
        <g transform="translate(70 0) rotate(-8)">
          <rect x={0} y={-62} width={70} height={62} fill="#fbf6e4" stroke={C} strokeWidth={3} />
          <path d="M10 -46 H58 M10 -32 H58 M10 -18 H40" stroke="#5a4a3a" strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

// La vieille dame qui descend : une forme noire, haute et voûtée, dont on ne voit que les yeux. Origine aux pieds.
export const Ombre: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly opacite?: number }> = ({ x, y, e = 1, opacite = 1 }) => {
  const frame = useCurrentFrame();
  const b = Math.sin(frame / 14) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`} opacity={opacite}>
      <path d={`M-58 0 Q-66 -220 -44 -330 Q-56 -400 -6 ${-420 + b} Q44 ${-418 + b} 40 -350 Q70 -240 62 0 Z`} fill="#020306" />
      <path d={`M-44 -330 Q-56 -400 -6 ${-420 + b} Q44 ${-418 + b} 40 -350`} stroke="#3d5688" strokeWidth={4} fill="none" opacity={0.7} />
      <circle cx={-14} cy={-432 + b} r={22} fill="#020306" stroke="#3d5688" strokeWidth={3} strokeOpacity={0.6} />
      {/* la main sur la rampe : de longs doigts */}
      <path d="M50 -250 Q100 -236 118 -190" stroke="#020306" strokeWidth={18} strokeLinecap="round" fill="none" />
      <path d="M118 -190 l22 16 M116 -186 l14 26 M112 -184 l2 30" stroke="#8fa3c8" strokeWidth={6} strokeLinecap="round" />
      <circle cx={-18} cy={-372 + b} r={20} fill="#bcd2ff" opacity={0.2} />
      <circle cx={16} cy={-372 + b} r={20} fill="#bcd2ff" opacity={0.2} />
      <circle cx={-18} cy={-372 + b} r={7} fill="#f4f8ff" />
      <circle cx={16} cy={-372 + b} r={7} fill="#f4f8ff" />
    </g>
  );
};

// Un palier d'immeuble. `etage` : le chiffre peint au mur et sur la porte. `ouverte` 0 → 1 : la porte s'entrouvre
// (0 = fermée). `lampe` 0 → 1 : force de l'applique (elle grésille toute seule). `noirEscalier` : l'escalier est dans le noir.
export const Palier: React.FC<{
  readonly id: string;
  readonly etage: number;
  readonly porte?: string;
  readonly ouverte?: number;
  readonly lampe?: number;
  readonly lumiereDedans?: boolean;
  readonly devant?: React.ReactNode;
  readonly jour?: boolean;
  readonly children?: React.ReactNode;
}> = ({ id, etage, porte = "#2c4a40", ouverte = 0, lampe = 1, lumiereDedans = false, devant, jour = false, children }) => {
  const frame = useCurrentFrame();
  const gresille = lampe * (0.9 + Math.sin(frame * 0.9) * 0.04 + (frame % 47 < 2 ? -0.35 : 0));
  const marches = Array.from({ length: 9 }, (_, k) => k);
  return (
    <>
      <defs>
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe2a0" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#ffb85a" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffb85a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-nuit`} cx="0.44" cy="0.47" r="0.5">
          <stop offset="0" stopColor="#04050a" stopOpacity={(1 - gresille) * 0.55} />
          <stop offset="0.5" stopColor="#04050a" stopOpacity={0.3 + (1 - gresille) * 0.4} />
          <stop offset="1" stopColor="#04050a" stopOpacity="0.93" />
        </radialGradient>
        <linearGradient id={`${id}-cage`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#04050a" stopOpacity="0" />
          <stop offset="0.7" stopColor="#04050a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#04050a" stopOpacity="0.98" />
        </linearGradient>
      </defs>
      {/* mur : papier peint en haut, soubassement en bas */}
      <rect x={-400} y={-200} width={1900} height={SOL + 200} fill="#4a5a70" />
      {Array.from({ length: 24 }, (_, k) => (
        <path key={k} d={`M${-380 + k * 80} -200 V1010`} stroke="#42516a" strokeWidth={26} />
      ))}
      <rect x={-400} y={1010} width={1900} height={SOL - 1010} fill="#2f3b4e" />
      <rect x={-400} y={1000} width={1900} height={20} fill="#1c2330" />
      {/* taches d'humidité, fissure */}
      <path d="M760 120 q40 60 -10 130 q60 40 20 120" stroke="#2b3544" strokeWidth={5} fill="none" />
      <ellipse cx={880} cy={300} rx={120} ry={70} fill="#313c4c" />
      {/* le numéro de l'étage peint au mur */}
      <text x={640} y={930} fontFamily="Georgia, serif" fontWeight={700} fontSize={150} fill="#647590" textAnchor="middle">
        {etage}
        <tspan fontSize={80} dy={-56}>
          e
        </tspan>
      </text>
      {/* l'escalier qui monte vers la droite, et sa rampe */}
      {marches.map((k) => (
        <g key={k}>
          <rect x={760 + k * 82} y={SOL - (k + 1) * 74} width={900} height={74} fill={k % 2 ? "#4a3b30" : "#54443a"} />
          <rect x={760 + k * 82} y={SOL - (k + 1) * 74} width={900} height={12} fill="#6b574a" />
        </g>
      ))}
      <path d={`M770 ${SOL - 250} L${770 + 9 * 82} ${SOL - 250 - 9 * 74}`} stroke="#1a1410" strokeWidth={22} strokeLinecap="round" />
      {marches.map((k) => (
        <path key={k} d={`M${800 + k * 82} ${SOL - (k + 1) * 74} V${SOL - 250 - k * 74 - 26}`} stroke="#1a1410" strokeWidth={9} />
      ))}
      <rect x={748} y={SOL - 290} width={34} height={290} fill="#1a1410" />
      <circle cx={765} cy={SOL - 300} r={26} fill="#1a1410" />
      {/* le haut de l'escalier se perd dans le noir */}
      <rect x={700} y={-200} width={800} height={SOL + 200} fill={`url(#${id}-cage)`} />
      {/* la porte */}
      <rect x={128} y={690} width={364} height={SOL - 690} fill="#161b24" />
      {lumiereDedans ? <rect x={150} y={712} width={320} height={SOL - 712} fill="#f3c877" /> : <rect x={150} y={712} width={320} height={SOL - 712} fill="#05060a" />}
      <g transform={`translate(150 0) scale(${1 - ouverte * 0.72} 1)`}>
        <rect x={0} y={712} width={320} height={SOL - 712} fill={porte} stroke={C} strokeWidth={5} />
        <rect x={34} y={752} width={252} height={230} fill="none" stroke="#00000055" strokeWidth={8} />
        <rect x={34} y={1030} width={252} height={260} fill="none" stroke="#00000055" strokeWidth={8} />
        <circle cx={160} cy={860} r={12} fill="#0a0c10" stroke="#b9974a" strokeWidth={5} />
        <circle cx={278} cy={1012} r={16} fill="#c9a24e" stroke={C} strokeWidth={4} />
        <rect x={120} y={770} width={80} height={46} rx={6} fill="#c9a24e" stroke={C} strokeWidth={4} />
        <text x={160} y={806} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill={C}>
          {etage}
        </text>
      </g>
      {/* sol : vieux parquet */}
      <rect x={-400} y={SOL} width={1900} height={700} fill="#3b2f2a" />
      {Array.from({ length: 7 }, (_, r) => (
        <path key={r} d={`M-400 ${SOL + 40 + r * 70 + r * r * 6} H1500`} stroke="#2a211d" strokeWidth={5} />
      ))}
      {Array.from({ length: 12 }, (_, k) => (
        <path key={k} d={`M${-300 + k * 160} ${SOL + (k % 2 ? 40 : 0)} v${k % 2 ? 76 : 40}`} stroke="#2a211d" strokeWidth={5} />
      ))}
      <rect x={-400} y={SOL} width={1900} height={10} fill="#1c1512" />
      {lumiereDedans && ouverte > 0.5 ? <path d="M150 1340 H470 L760 1700 H-60 Z" fill="#f3c877" opacity={0.22} /> : null}
      {/* le paillasson */}
      <path d="M150 1352 H470 L500 1410 H120 Z" fill="#6b4a2e" stroke={C} strokeWidth={4} />
      <path d="M170 1368 H452 M160 1388 H470" stroke="#52371f" strokeWidth={5} />
      {children}
      {/* la nuit par-dessus : seul le rond de l'applique reste éclairé */}
      <rect x={-400} y={-200} width={1900} height={2400} fill={jour ? "#8fb0d8" : `url(#${id}-nuit)`} opacity={jour ? 0.1 : 1} />
      {/* l'applique */}
      <rect x={598} y={520} width={44} height={20} fill="#1a1410" />
      <path d="M580 540 H660 L640 610 H600 Z" fill="#ffe2a0" opacity={0.25 + gresille * 0.75} stroke="#1a1410" strokeWidth={5} />
      <circle cx={620} cy={640} r={620} fill={`url(#${id}-halo)`} opacity={gresille} />
      {devant}
    </>
  );
};

export const COLETTE: Tenue = { peau: "#e8c7ab", haut: "#6a5a86", bas: "#3a3346", cheveux: "#e4e4ea", coiffe: "chignon", lunettes: true, chale: "#b9a6d6" };

// Le salon de Madame Colette (souvenir, lumière chaude du soir). Elle est dans son fauteuil, sa canne à côté.
export const Salon: React.FC<{ readonly id: string }> = ({ id }) => (
  <>
    <defs>
      <radialGradient id={`${id}-abat`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffdf9a" stopOpacity="0.8" />
        <stop offset="1" stopColor="#ffdf9a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-400} y={-200} width={1900} height={SOL + 200} fill="#8a5f52" />
    {Array.from({ length: 22 }, (_, k) => (
      <path key={k} d={`M${-360 + k * 84} -200 V${SOL}`} stroke="#7d5448" strokeWidth={10} />
    ))}
    {/* fenêtre : le soir tombe */}
    <rect x={90} y={560} width={300} height={400} fill="#2a2f52" stroke="#3b2619" strokeWidth={16} />
    <path d="M240 560 V960 M90 760 H390" stroke="#3b2619" strokeWidth={10} />
    <path d="M70 540 Q130 760 80 980 M410 540 Q350 760 400 980" stroke="#c9a67a" strokeWidth={40} strokeLinecap="round" fill="none" />
    {/* cadre : une vieille photo */}
    <rect x={520} y={600} width={150} height={190} fill="#e8dcc0" stroke="#3b2619" strokeWidth={12} />
    <circle cx={595} cy={670} r={30} fill="#9a8a70" />
    <path d="M550 770 Q595 700 640 770 Z" fill="#9a8a70" />
    {/* lampadaire */}
    <path d="M880 1340 V820" stroke="#3b2619" strokeWidth={12} />
    <path d="M820 820 H940 L910 700 H850 Z" fill="#ffe2a0" stroke="#3b2619" strokeWidth={6} />
    <circle cx={880} cy={800} r={420} fill={`url(#${id}-abat)`} />
    <rect x={-400} y={SOL} width={1900} height={700} fill="#4a3228" />
    <ellipse cx={540} cy={1440} rx={420} ry={70} fill="#7a3b3b" />
    {/* fauteuil */}
    <path d="M440 1340 V1010 Q440 960 500 960 H700 Q760 960 760 1010 V1340 Z" fill="#3f6a5a" stroke={C} strokeWidth={6} />
    <rect x={410} y={1150} width={70} height={190} rx={24} fill="#4a7a68" stroke={C} strokeWidth={6} />
    <rect x={720} y={1150} width={70} height={190} rx={24} fill="#4a7a68" stroke={C} strokeWidth={6} />
    <Petit tenue={COLETTE} x={590} y={1338} echelle={1.05} assis />
    {/* la canne */}
    <path d="M830 1340 V1090 q0 -40 -36 -40" stroke="#5a3a22" strokeWidth={14} fill="none" strokeLinecap="round" />
    <rect x={-400} y={-200} width={1900} height={2400} fill="#2a1408" opacity={0.28} />
  </>
);

// Le hall de l'immeuble, le matin : boîtes aux lettres, calendrier des Postes, la porte vitrée.
export const Hall: React.FC<{ readonly id: string; readonly entoure?: number }> = ({ id, entoure = 0 }) => (
  <>
    <rect x={-400} y={-200} width={1900} height={SOL + 200} fill="#b9b3a2" />
    <rect x={-400} y={1010} width={1900} height={SOL - 1010} fill="#6f7f76" />
    <rect x={-400} y={1000} width={1900} height={18} fill="#56635c" />
    {/* porte vitrée, la rue dehors */}
    <rect x={-60} y={520} width={300} height={SOL - 520} fill="#dfeaf2" stroke="#2a2f3a" strokeWidth={16} />
    <path d="M90 520 V1340" stroke="#2a2f3a" strokeWidth={12} />
    <path d="M-40 1180 H220" stroke="#b7c7d3" strokeWidth={60} />
    {/* boîtes aux lettres */}
    {Array.from({ length: 12 }, (_, k) => (
      <g key={k} transform={`translate(${330 + (k % 4) * 96} ${640 + Math.floor(k / 4) * 86})`}>
        <rect width={88} height={78} fill="#7a5a3a" stroke="#3b2619" strokeWidth={5} />
        <rect x={14} y={14} width={60} height={10} fill="#1c1410" />
        <rect x={20} y={40} width={48} height={22} fill={k === 9 ? "#fbf6e4" : "#e8dcc0"} />
      </g>
    ))}
    {/* calendrier */}
    <g transform="translate(800 600)">
      <rect width={220} height={280} fill="#fbf6e4" stroke="#3b2619" strokeWidth={6} />
      <rect width={220} height={60} fill="#c9463c" />
      {Array.from({ length: 30 }, (_, k) => (
        <text key={k} x={24 + (k % 6) * 34} y={104 + Math.floor(k / 6) * 38} fontSize={22} fontFamily="Georgia, serif" fontWeight={700} fill="#3b2619" textAnchor="middle">
          {k + 1}
        </text>
      ))}
      {/* le 2 barré, le 23 entouré */}
      <path d="M46 84 L70 108 M70 84 L46 108" stroke="#14121a" strokeWidth={5} opacity={entoure} />
      <circle cx={160} cy={211} r={20} fill="none" stroke="#c9463c" strokeWidth={6} opacity={entoure} />
    </g>
    <rect x={-400} y={SOL} width={1900} height={700} fill="#8d8778" />
    {Array.from({ length: 6 }, (_, r) => (
      <path key={r} d={`M-400 ${SOL + 50 + r * 80} H1500`} stroke="#77715f" strokeWidth={5} />
    ))}
    <rect x={-400} y={SOL} width={1900} height={10} fill="#56503f" />
    <rect x={-400} y={-200} width={1900} height={2400} fill="#3a4a6a" opacity={0.16} />
    <rect id={id} width={0} height={0} />
  </>
);

// Aperçu du style, avant la voix (images fixes). n = 1, 2 ou 3.
export const ApercuSoupe: React.FC<{ readonly n?: number }> = ({ n = 1 }) => (
  <AbsoluteFill style={{ background: "#04050a" }}>
    <svg width={1080} height={1920} viewBox={n === 3 ? "330 420 720 1280" : n === 2 ? "40 480 680 1209" : "60 460 700 1244"} style={{ position: "absolute" }}>
      {n === 1 ? (
        <Palier id="a1" etage={4}>
          <Bol x={300} y={1392} plein />
          <Petit tenue={MOI} x={610} y={1420} echelle={1.3} miroir bras="tendu" />
        </Palier>
      ) : n === 2 ? (
        <Palier id="a2" etage={3} porte="#6a3434" ouverte={1} lumiereDedans lampe={0.5}>
          <Petit tenue={MOI} x={320} y={1345} echelle={1.25} peur={1} />
          <Bol x={440} y={1400} />
        </Palier>
      ) : (
        <Palier id="a3" etage={3} porte="#6a3434" ouverte={1} lumiereDedans lampe={0.35} devant={<Ombre x={940} y={SOL - 2 * 74} e={1.2} />}>
          <Bol x={470} y={1400} mot />
          <Petit tenue={MOI} x={620} y={1440} echelle={1.2} peur={1} bras="leve" />
        </Palier>
      )}
    </svg>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.2 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 45%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);
