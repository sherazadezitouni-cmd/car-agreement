import { useCurrentFrame } from "remotion";

// Décors de « La Dame blanche » (France, route de Palavas, 1981) : la route de nuit vue de côté, la Renault 5,
// l'auto-stoppeuse en blanc, l'intérieur de la voiture, la route vue du pare-brise, le commissariat.
// Monde de côté : la route va de y = 1300 à 1490 ; les roues de la voiture touchent y = 1420.

const C = "#14121a";
export const ROUES = 1420;

const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// La route de nuit, vue de côté : ciel, lune, étang, roseaux, bitume. `defile` (px) fait défiler le premier plan.
export const Route: React.FC<{ readonly id: string; readonly defile?: number; readonly lune?: boolean }> = ({ id, defile = 0, lune = true }) => {
  const frame = useCurrentFrame();
  const d = ((defile % 240) + 240) % 240;
  const dLoin = ((defile * 0.25) % 400 + 400) % 400;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-ciel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050818" />
          <stop offset="0.7" stopColor="#12224a" />
          <stop offset="1" stopColor="#1f3a66" />
        </linearGradient>
        <radialGradient id={`${id}-lune`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#dfe9ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#dfe9ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-2000} y={-800} width={5200} height={1900} fill={`url(#${id}-ciel)`} />
      {Array.from({ length: 70 }, (_, k) => (
        <circle key={k} cx={-1500 + hasard(k) * 4200} cy={-600 + hasard(k + 90) * 1400} r={1.5 + hasard(k + 7) * 2.5} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(frame / 20 + k))} />
      ))}
      {lune ? (
        <>
          <circle cx={820} cy={800} r={260} fill={`url(#${id}-lune)`} />
          <circle cx={820} cy={800} r={74} fill="#eef3ff" />
          <circle cx={796} cy={780} r={14} fill="#cfd9f2" />
          <circle cx={846} cy={826} r={9} fill="#cfd9f2" />
        </>
      ) : null}
      {/* l'étang, la rive d'en face, le reflet de la lune */}
      <rect x={-2000} y={1040} width={5200} height={300} fill="#0c1c3c" />
      <path d="M-2000 1040 Q-900 1000 -200 1036 Q500 1010 1200 1038 Q2100 1006 3200 1040 V1060 H-2000 Z" fill="#060d20" />
      {lune
        ? Array.from({ length: 7 }, (_, k) => <rect key={k} x={820 - 60 + Math.sin(frame / 9 + k) * 14 - k * 5} y={1076 + k * 26} width={120 + k * 10} height={7} rx={3} fill="#dfe9ff" opacity={0.3 - k * 0.03} />)
        : null}
      {/* roseaux (lointains, défilent lentement) */}
      {Array.from({ length: 60 }, (_, k) => {
        const x = -1900 + k * 86 - dLoin + hasard(k) * 30;
        const h = 70 + hasard(k + 3) * 80;
        return <path key={k} d={`M${x} 1310 q${Math.sin(frame / 25 + k) * 8} ${-h / 2} ${Math.sin(frame / 25 + k) * 16} ${-h}`} stroke="#0a1a14" strokeWidth={7} fill="none" strokeLinecap="round" />;
      })}
      <rect x={-2000} y={1296} width={5200} height={14} fill="#0a1410" />
      {/* le bitume */}
      <rect x={-2000} y={1304} width={5200} height={190} fill="#23252e" />
      <rect x={-2000} y={1304} width={5200} height={6} fill="#3a3d48" />
      {Array.from({ length: 24 }, (_, k) => (
        <rect key={k} x={-2000 + k * 240 - d} y={1388} width={120} height={9} fill="#d9d3bd" opacity={0.75} />
      ))}
      <rect x={-2000} y={1482} width={5200} height={8} fill="#d9d3bd" opacity={0.5} />
      {/* le bas-côté, devant */}
      <rect x={-2000} y={1490} width={5200} height={900} fill="#0a1410" />
      {Array.from({ length: 44 }, (_, k) => {
        const x = -1950 + k * 120 - d * 1.0 + hasard(k + 40) * 60;
        return <path key={k} d={`M${x} 1500 l-8 -34 M${x + 12} 1500 l6 -44 M${x + 24} 1500 l14 -28`} stroke="#12251c" strokeWidth={6} strokeLinecap="round" />;
      })}
    </>
  );
};

// La Renault 5 (orange, deux portes), vue de côté, roulant vers la droite. Origine : sous la voiture, au milieu.
// `roule` : les roues tournent et la caisse vibre. `dame` : le foulard blanc à l'arrière. `phares` 0 → 1.
export const R5: React.FC<{
  readonly x: number;
  readonly y?: number;
  readonly e?: number;
  readonly roule?: number;
  readonly dame?: boolean;
  readonly phares?: number;
  readonly frein?: boolean;
  readonly peur?: boolean;
  readonly id: string;
}> = ({ x, y = ROUES, e = 1, roule = 1, dame = false, phares = 1, frein = false, peur = false, id }) => {
  const frame = useCurrentFrame();
  const vib = Math.sin(frame * 1.7) * 1.5 * roule;
  const rot = frame * 22 * roule;
  const roue = (rx: number) => (
    <g transform={`translate(${rx} -44)`}>
      <circle r={46} fill="#0c0c10" />
      <circle r={24} fill="#b9bcc6" stroke={C} strokeWidth={4} />
      <g transform={`rotate(${rot})`}>
        <path d="M-22 0 H22 M0 -22 V22" stroke="#6f7380" strokeWidth={6} />
      </g>
    </g>
  );
  const tete = (tx: number, peau: string, cheveux: string, longs = false) => (
    <g transform={`translate(${tx} -196)`}>
      {longs ? <path d="M-30 -8 Q-36 40 -24 58 H22 Q34 40 28 -8 Z" fill={cheveux} /> : null}
      <circle r={28} fill={peau} stroke={C} strokeWidth={3} />
      <path d="M-28 -6 Q-28 -32 0 -32 Q28 -32 28 -6 Q10 -18 -28 -6 Z" fill={cheveux} />
      <circle cx={12} cy={0} r={peur ? 6 : 3.5} fill={peur ? "#fff" : C} stroke={C} strokeWidth={peur ? 2 : 0} />
      {peur ? <circle cx={13} cy={0} r={2.5} fill={C} /> : null}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      <defs>
        <linearGradient id={`${id}-fx`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={300} ry={14} fill="#000" opacity={0.45} />
      {/* faisceau des phares */}
      <path d="M262 -112 L1000 -220 L1000 20 L262 -84 Z" fill={`url(#${id}-fx)`} opacity={phares} />
      <g transform={`translate(0 ${vib})`}>
        {/* caisse */}
        <path d="M-276 -70 Q-282 -130 -262 -150 L-214 -246 Q-204 -262 -180 -262 H60 Q84 -262 100 -244 L160 -166 L250 -150 Q276 -144 278 -116 V-70 Q278 -56 262 -56 H-262 Q-276 -56 -276 -70 Z" fill="#d9772b" stroke={C} strokeWidth={5} />
        <path d="M-276 -84 H278" stroke="#1c1c22" strokeWidth={16} />
        {/* vitres : la portière avant, puis la vitre arrière fixe (pas de porte derrière) */}
        <path d="M-8 -244 H56 Q72 -244 84 -230 L132 -166 H-8 Z" fill="#162846" stroke={C} strokeWidth={4} />
        <path d="M-24 -244 H-176 Q-190 -244 -196 -232 L-226 -166 H-24 Z" fill="#162846" stroke={C} strokeWidth={4} />
        {tete(56, "#f0c9a4", "#3a2a20")}
        {tete(-70, "#f3d2b4", "#c8742a", true)}
        {dame ? (
          <g transform="translate(-130 -196)">
            <circle r={40} fill="#e9f0ff" opacity={0.25} />
            <path d="M-30 -6 Q-32 -36 0 -36 Q32 -36 30 -6 Q34 30 0 34 Q-34 30 -30 -6 Z" fill="#f4f6fb" stroke={C} strokeWidth={3} />
            <ellipse cx={4} cy={0} rx={19} ry={21} fill="#dfe4ee" />
            <circle cx={12} cy={-2} r={4} fill={C} />
          </g>
        ) : null}
        {/* portière (une seule de ce côté), poignée, pare-chocs, feux */}
        <path d="M-16 -166 V-70 M140 -160 V-70" stroke="#a9551a" strokeWidth={5} />
        <rect x={86} y={-146} width={34} height={9} rx={4} fill="#1c1c22" />
        <rect x={258} y={-124} width={22} height={26} rx={6} fill="#fff3c4" stroke={C} strokeWidth={3} />
        <rect x={-282} y={-134} width={14} height={34} rx={4} fill={frein ? "#ff3b30" : "#a3241c"} stroke={C} strokeWidth={3} />
        {frein ? <circle cx={-276} cy={-116} r={60} fill="#ff3b30" opacity={0.35} /> : null}
      </g>
      {roue(-170)}
      {roue(176)}
    </g>
  );
};

// L'auto-stoppeuse : imperméable blanc, foulard blanc, visage pâle. Elle n'a pas d'ombre. Origine aux pieds.
// `stop` : le bras levé, pouce tendu. `oui` : elle hoche la tête. `crie` : elle hurle. `face` : elle regarde la caméra.
export const Dame: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly e?: number;
  readonly stop?: boolean;
  readonly oui?: boolean;
  readonly crie?: boolean;
  readonly face?: boolean;
  readonly miroir?: boolean;
  readonly opacite?: number;
}> = ({ x, y, e = 1, stop = false, oui = false, crie = false, face = false, miroir = false, opacite = 1 }) => {
  const frame = useCurrentFrame();
  const vent = Math.sin(frame / 12) * 4;
  const hoche = oui ? Math.sin(frame / 3.2) * 7 : 0;
  const B = "#f4f6fb";
  const O = "#c3c9d8";
  return (
    <g transform={`translate(${x} ${y}) scale(${miroir ? -e : e} ${e})`} opacity={opacite}>
      <ellipse cx={0} cy={-210} rx={150} ry={250} fill="#e9f0ff" opacity={0.09} />
      {/* jambes, chaussures */}
      <path d="M-18 -70 V-8 M18 -70 V-8" stroke="#dfe4ee" strokeWidth={16} strokeLinecap="round" />
      <ellipse cx={-14} cy={-4} rx={18} ry={8} fill={C} />
      <ellipse cx={22} cy={-4} rx={18} ry={8} fill={C} />
      {/* l'imperméable, long, ceinturé */}
      <path d={`M-46 -300 Q-60 -200 ${-66 + vent} -60 Q0 -46 ${66 + vent} -60 Q60 -200 46 -300 Q0 -322 -46 -300 Z`} fill={B} stroke={C} strokeWidth={4} />
      <path d="M-52 -206 Q0 -196 52 -206" stroke={O} strokeWidth={12} fill="none" />
      <path d="M0 -300 V-60" stroke={O} strokeWidth={4} />
      <path d="M-30 -306 L0 -270 L30 -306" stroke={O} strokeWidth={5} fill="none" />
      {/* bras */}
      <path d="M-44 -290 Q-66 -230 -58 -170" stroke={B} strokeWidth={22} strokeLinecap="round" fill="none" />
      <path d="M-44 -290 Q-66 -230 -58 -170" stroke={C} strokeWidth={26} strokeLinecap="round" fill="none" opacity={0.0} />
      <circle cx={-58} cy={-164} r={12} fill="#dfe4ee" stroke={C} strokeWidth={3} />
      {stop ? (
        <>
          <path d="M44 -290 Q90 -280 128 -300" stroke={B} strokeWidth={22} strokeLinecap="round" fill="none" />
          <circle cx={134} cy={-302} r={13} fill="#dfe4ee" stroke={C} strokeWidth={3} />
          <path d="M136 -312 V-336" stroke="#dfe4ee" strokeWidth={10} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M44 -290 Q66 -230 58 -170" stroke={B} strokeWidth={22} strokeLinecap="round" fill="none" />
          <circle cx={58} cy={-164} r={12} fill="#dfe4ee" stroke={C} strokeWidth={3} />
        </>
      )}
      {/* tête : foulard noué sous le menton */}
      <g transform={`rotate(${hoche} 0 -310)`}>
        <path d="M-56 -352 Q-60 -420 0 -422 Q60 -420 56 -352 Q58 -304 14 -298 L18 -270 L0 -284 L-18 -270 L-14 -298 Q-58 -304 -56 -352 Z" fill={B} stroke={C} strokeWidth={4} />
        <ellipse cx={face ? 0 : 8} cy={-352} rx={36} ry={42} fill="#dfe4ee" />
        {face ? (
          <>
            <ellipse cx={-14} cy={-356} rx={crie ? 9 : 6} ry={crie ? 11 : 8} fill={C} />
            <ellipse cx={14} cy={-356} rx={crie ? 9 : 6} ry={crie ? 11 : 8} fill={C} />
            {crie ? <ellipse cx={0} cy={-328} rx={12} ry={16} fill={C} /> : <path d="M-8 -330 H8" stroke={C} strokeWidth={3} strokeLinecap="round" />}
          </>
        ) : (
          <>
            <ellipse cx={10} cy={-356} rx={6} ry={8} fill={C} />
            <ellipse cx={32} cy={-356} rx={5} ry={8} fill={C} />
            <path d="M16 -332 H30" stroke={C} strokeWidth={3} strokeLinecap="round" />
          </>
        )}
      </g>
    </g>
  );
};

// Un passager vu de face (buste). `peur` 0 → 1. `longs` : cheveux longs. Origine : le bas du buste.
export const Buste: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly e?: number;
  readonly peau: string;
  readonly haut: string;
  readonly cheveux: string;
  readonly longs?: boolean;
  readonly peur?: number;
  readonly regard?: number;
}> = ({ x, y, e = 1, peau, haut, cheveux, longs = false, peur = 0, regard = 0 }) => {
  const frame = useCurrentFrame();
  const tremble = peur > 0.6 ? Math.sin(frame * 2.3 + x) * 2 : 0;
  const cligne = frame % 120 < 4 && peur < 0.5 ? 0.15 : 1;
  return (
    <g transform={`translate(${x + tremble} ${y}) scale(${e})`}>
      {longs ? <path d="M-74 -250 Q-92 -120 -70 -40 H70 Q92 -120 74 -250 Z" fill={cheveux} stroke={C} strokeWidth={4} /> : null}
      <path d="M-92 0 Q-96 -110 -40 -124 H40 Q96 -110 92 0 Z" fill={haut} stroke={C} strokeWidth={4} />
      <circle cx={0} cy={-190} r={70} fill={peau} stroke={C} strokeWidth={4} />
      <path d="M-68 -200 Q-72 -266 0 -266 Q72 -266 68 -200 Q36 -232 0 -228 Q-36 -232 -68 -200 Z" fill={cheveux} stroke={C} strokeWidth={4} />
      <ellipse cx={-24 + regard * 8} cy={-186} rx={9 + peur * 7} ry={(11 + peur * 8) * cligne} fill={peur > 0.5 ? "#fff" : C} stroke={C} strokeWidth={peur > 0.5 ? 3 : 0} />
      <ellipse cx={24 + regard * 8} cy={-186} rx={9 + peur * 7} ry={(11 + peur * 8) * cligne} fill={peur > 0.5 ? "#fff" : C} stroke={C} strokeWidth={peur > 0.5 ? 3 : 0} />
      {peur > 0.5 ? (
        <>
          <circle cx={-24 + regard * 12} cy={-186} r={5} fill={C} />
          <circle cx={24 + regard * 12} cy={-186} r={5} fill={C} />
          <ellipse cx={0} cy={-150} rx={10} ry={13} fill={C} />
        </>
      ) : (
        <path d="M-12 -152 Q0 -144 12 -152" stroke={C} strokeWidth={4} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

export const FILLE1 = { peau: "#f3d2b4", haut: "#3f7a8a", cheveux: "#c8742a", longs: true };
export const FILLE2 = { peau: "#e8bd96", haut: "#b84a6a", cheveux: "#2a1d16", longs: true };
export const GARS1 = { peau: "#f0c9a4", haut: "#c9a23a", cheveux: "#3a2a20" };
export const GARS2 = { peau: "#efc8a4", haut: "#4a6fa8", cheveux: "#7a4a25" };

// L'intérieur de la Renault 5, vu de l'avant vers l'arrière : la banquette, les deux filles, et la place du milieu.
// `dame` : elle est assise au milieu. `crie` : elle hurle. `peur` : la peur des filles. `conducteur` : il se retourne.
export const Habitacle: React.FC<{
  readonly id: string;
  readonly dame?: boolean;
  readonly crie?: boolean;
  readonly peur?: number;
  readonly conducteur?: boolean;
  readonly defile?: number;
}> = ({ id, dame = true, crie = false, peur = 0, conducteur = false, defile = 0 }) => {
  const frame = useCurrentFrame();
  const vib = Math.sin(frame * 1.3) * 2;
  return (
    <>
      <defs>
        <clipPath id={`${id}-lunette`}>
          <path d="M210 600 Q210 560 250 560 H830 Q870 560 870 600 V820 H210 Z" />
        </clipPath>
      </defs>
      <rect x={-600} y={-400} width={2300} height={2800} fill="#17110f" />
      {/* la lunette arrière : la route qui s'éloigne dans la nuit */}
      <g clipPath={`url(#${id}-lunette)`}>
        <rect x={200} y={540} width={680} height={300} fill="#0c1634" />
        <circle cx={760} cy={620} r={26} fill="#eef3ff" />
        <path d="M200 760 H880 V840 H200 Z" fill="#070c18" />
        <path d="M470 840 L530 740 H550 L610 840 Z" fill="#23252e" />
        {[0, 1, 2].map((k) => {
          const t = ((defile / 60 + k / 3) % 1 + 1) % 1;
          return <rect key={k} x={540 - 3 - t * 6} y={745 + t * t * 90} width={6 + t * 12} height={8 + t * 22} fill="#d9d3bd" opacity={0.7} />;
        })}
      </g>
      <path d="M210 600 Q210 560 250 560 H830 Q870 560 870 600 V820 H210 Z" fill="none" stroke="#0a0706" strokeWidth={18} />
      {/* les côtés : pas de portes à l'arrière, juste deux petites vitres fixes */}
      <path d="M-200 480 L170 560 V1300 H-200 Z M1280 480 L910 560 V1300 H1280 Z" fill="#241a16" />
      <path d="M-60 600 L130 630 V840 L-60 860 Z M1140 600 L950 630 V840 L1140 860 Z" fill="#0c1634" stroke="#0a0706" strokeWidth={10} />
      {/* le plafond */}
      <path d="M-200 480 L170 560 H910 L1280 480 V-400 H-200 Z" fill="#3a2e28" />
      <g transform={`translate(0 ${vib})`}>
        {/* la banquette */}
        <path d="M110 1320 V930 Q110 880 170 880 H910 Q970 880 970 930 V1320 Z" fill="#8a4a24" stroke={C} strokeWidth={6} />
        <path d="M380 890 V1320 M700 890 V1320" stroke="#6f3a1c" strokeWidth={8} />
        <Buste x={250} y={1300} e={1.05} {...FILLE1} peur={peur} regard={peur > 0.5 ? 1 : 0} />
        <Buste x={830} y={1300} e={1.05} {...FILLE2} peur={peur} regard={peur > 0.5 ? -1 : 0} />
        {dame ? (
          <g transform={`translate(${540 + (crie ? Math.sin(frame * 2.9) * 5 : 0)} 1300)`}>
            <ellipse cx={0} cy={-170} rx={170} ry={230} fill="#e9f0ff" opacity={0.1} />
            <path d="M-100 0 Q-104 -116 -44 -130 H44 Q104 -116 100 0 Z" fill="#f4f6fb" stroke={C} strokeWidth={4} />
            <path d="M-34 -130 L0 -84 L34 -130 M0 -84 V0" stroke="#c3c9d8" strokeWidth={5} fill="none" />
            <path d="M-86 -196 Q-92 -292 0 -294 Q92 -292 86 -196 Q88 -130 22 -120 L28 -84 L0 -104 L-28 -84 L-22 -120 Q-88 -130 -86 -196 Z" fill="#f4f6fb" stroke={C} strokeWidth={4} />
            <ellipse cx={0} cy={-196} rx={56} ry={64} fill="#dfe4ee" />
            <ellipse cx={-22} cy={-204} rx={crie ? 14 : 9} ry={crie ? 17 : 12} fill={C} />
            <ellipse cx={22} cy={-204} rx={crie ? 14 : 9} ry={crie ? 17 : 12} fill={C} />
            {crie ? <ellipse cx={0} cy={-158} rx={20} ry={28} fill={C} /> : <path d="M-12 -160 H12" stroke={C} strokeWidth={4} strokeLinecap="round" />}
          </g>
        ) : (
          <path d="M440 1010 Q540 990 640 1010" stroke="#6f3a1c" strokeWidth={6} fill="none" />
        )}
      </g>
      {/* les sièges avant, de dos ; ou le conducteur qui se retourne */}
      <path d="M40 2200 V1500 Q40 1440 110 1440 H400 Q470 1440 470 1500 V2200 Z" fill="#0d0908" />
      <path d="M610 2200 V1500 Q610 1440 680 1440 H970 Q1040 1440 1040 1500 V2200 Z" fill="#0d0908" />
      {conducteur ? <Buste x={250} y={1640} e={1.5} {...GARS1} peur={1} regard={1} /> : <circle cx={250} cy={1400} r={96} fill="#0d0908" />}
      <circle cx={830} cy={1400} r={96} fill="#0d0908" />
    </>
  );
};

// La route vue du pare-brise : le faisceau des phares, la ligne blanche qui file, et le virage tout au bout.
// `virage` 0 → 1 : les chevrons rouges et blancs approchent. `croix` : une croix et des fleurs au bord du virage.
export const Parebrise: React.FC<{ readonly id: string; readonly avance: number; readonly virage?: number; readonly croix?: boolean; readonly children?: React.ReactNode }> = ({
  id,
  avance,
  virage = 0,
  croix = false,
  children,
}) => {
  const H = 900;
  const taille = 0.25 + virage * 1.1;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-pc`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050818" />
          <stop offset="1" stopColor="#14264e" />
        </linearGradient>
        <linearGradient id={`${id}-pf`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.38" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2300} height={H + 400} fill={`url(#${id}-pc)`} />
      {Array.from({ length: 40 }, (_, k) => (
        <circle key={k} cx={-400 + hasard(k) * 1900} cy={-300 + hasard(k + 50) * 1100} r={1.5 + hasard(k + 9) * 2.5} fill="#fff" opacity={0.6} />
      ))}
      <circle cx={860} cy={300} r={60} fill="#eef3ff" />
      <path d={`M-600 ${H} Q200 ${H - 40} 540 ${H - 10} Q900 ${H - 44} 1700 ${H} V${H + 30} H-600 Z`} fill="#060d20" />
      <rect x={-600} y={H} width={2300} height={1500} fill="#0a1410" />
      {/* la chaussée en perspective */}
      <path d={`M470 ${H} H610 L1500 2200 H-420 Z`} fill="#23252e" />
      <path d={`M500 ${H} H580 L1100 2200 H-20 Z`} fill={`url(#${id}-pf)`} />
      {[0, 1, 2, 3, 4].map((k) => {
        const t = ((avance / 40 + k / 5) % 1 + 1) % 1;
        const y = H + t * t * 1100;
        return <rect key={k} x={540 - 4 - t * 16} y={y} width={8 + t * 32} height={20 + t * 150} fill="#d9d3bd" opacity={0.8} />;
      })}
      {/* les chevrons du virage, au bout de la ligne droite */}
      <g transform={`translate(540 ${H - 6}) scale(${taille})`}>
        {croix ? (
          <g transform="translate(-330 0)">
            <path d="M0 0 V-170 M-50 -120 H50" stroke="#e9e4d2" strokeWidth={18} strokeLinecap="round" />
            <circle cx={-40} cy={-10} r={18} fill="#c9463c" />
            <circle cx={-10} cy={-22} r={16} fill="#e6c14a" />
            <circle cx={24} cy={-8} r={18} fill="#c9463c" />
          </g>
        ) : null}
        {[-1.5, -0.5, 0.5, 1.5].map((k) => (
          <g key={k} transform={`translate(${k * 130} 0)`}>
            <rect x={-8} y={-30} width={16} height={30} fill="#6f7380" />
            <rect x={-56} y={-150} width={112} height={120} fill="#fbfbfb" stroke={C} strokeWidth={6} />
            <path d="M-30 -130 L20 -90 L-30 -50 H0 L50 -90 L0 -130 Z" fill="#d42a22" />
          </g>
        ))}
      </g>
      {children}
      {/* le tableau de bord et le haut du volant, en bas */}
      <path d="M-600 1700 Q540 1560 1700 1700 V2400 H-600 Z" fill="#0d0908" />
      <path d="M90 1760 Q300 1520 510 1760" stroke="#1c1512" strokeWidth={44} fill="none" strokeLinecap="round" />
    </>
  );
};

// Le commissariat, la nuit : le bureau, la lampe, la machine à écrire.
export const Commissariat: React.FC<{ readonly id: string }> = ({ id }) => (
  <>
    <defs>
      <radialGradient id={`${id}-lampe`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.75" />
        <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect x={-600} y={-400} width={2300} height={1740} fill="#5d6b5c" />
    <rect x={-600} y={1000} width={2300} height={340} fill="#3f4a40" />
    <rect x={-600} y={992} width={2300} height={16} fill="#2c342d" />
    {/* la fenêtre : il fait nuit */}
    <rect x={60} y={520} width={260} height={340} fill="#0c1634" stroke="#2a2019" strokeWidth={14} />
    <path d="M190 520 V860 M60 690 H320" stroke="#2a2019" strokeWidth={8} />
    {/* l'affiche et l'horloge */}
    <rect x={430} y={560} width={220} height={120} fill="#27386e" stroke={C} strokeWidth={6} />
    <text x={540} y={640} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={56} fill="#f4efe2">
      POLICE
    </text>
    <circle cx={880} cy={600} r={56} fill="#fbf4dc" stroke="#2a2019" strokeWidth={10} />
    <path d="M880 600 V566 M880 600 L906 612" stroke={C} strokeWidth={6} strokeLinecap="round" />
    <rect x={-600} y={1340} width={2300} height={1100} fill="#4a3a2c" />
    <rect x={-600} y={1340} width={2300} height={10} fill="#2a2019" />
    <circle cx={900} cy={1040} r={420} fill={`url(#${id}-lampe)`} />
  </>
);

// Le bureau du policier (dessiné devant lui) : plateau, lampe, machine à écrire, feuille.
export const Bureau: React.FC<{ readonly x: number; readonly y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-230} y={-150} width={460} height={30} fill="#6b4a2e" stroke={C} strokeWidth={5} />
    <rect x={-210} y={-120} width={420} height={120} fill="#573b24" stroke={C} strokeWidth={5} />
    <rect x={-150} y={-214} width={150} height={64} rx={8} fill="#2a2f3a" stroke={C} strokeWidth={5} />
    <rect x={-120} y={-290} width={90} height={80} fill="#fbf6e4" stroke={C} strokeWidth={4} />
    <path d="M-106 -270 H-44 M-106 -252 H-44 M-106 -234 H-70" stroke="#5a4a3a" strokeWidth={4} />
    <path d="M150 -150 V-250 L90 -290" stroke="#1c1c22" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M50 -300 L110 -326 L128 -276 L70 -260 Z" fill="#3f7a5a" stroke={C} strokeWidth={5} />
  </g>
);
