import { loadFont } from "@remotion/google-fonts/IMFellEnglish";
import { useCurrentFrame } from "remotion";

// Décors et créature de l'épisode « l'Ankou » (Bretagne). Tout est en SVG, dans un repère 1080×1920.
export const { fontFamily: policeLivre } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

type Ambiance = "crepuscule" | "nuit" | "matin";

const PALETTES: Record<Ambiance, { cielHaut: string; cielBas: string; loin: string; pres: string; herbe: string; route: string; mur: string; murOmbre: string; toit: string; astre: string }> = {
  crepuscule: { cielHaut: "#3b2d5e", cielBas: "#e58a5b", loin: "#5a4a78", pres: "#3f4a4a", herbe: "#4d5a3e", route: "#6e5a48", mur: "#9a9288", murOmbre: "#7b746c", toit: "#3a3f52", astre: "#ffd9a0" },
  nuit: { cielHaut: "#060a1c", cielBas: "#1c2858", loin: "#141c44", pres: "#0d1430", herbe: "#101a2c", route: "#1b2040", mur: "#39406a", murOmbre: "#2a3056", toit: "#0e1330", astre: "#f1e9cf" },
  matin: { cielHaut: "#9cc4e4", cielBas: "#f6e3c2", loin: "#9fb0c4", pres: "#7f9a84", herbe: "#8aa56a", route: "#8a7358", mur: "#b9b1a6", murOmbre: "#9a9288", toit: "#4c5368", astre: "#fff3c4" },
};

// La lande des monts d'Arrée, la maison de pierre et la route. `fenetre` : la fenêtre est éclairée.
export const Lande: React.FC<{ readonly ambiance: Ambiance; readonly id: string; readonly fenetre?: boolean; readonly fumee?: boolean }> = ({
  ambiance,
  id,
  fenetre = true,
  fumee = true,
}) => {
  const frame = useCurrentFrame();
  const p = PALETTES[ambiance];
  return (
    <>
      <defs>
        <linearGradient id={`lande-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.cielHaut} />
          <stop offset="1" stopColor={p.cielBas} />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={1500} fill={`url(#lande-${id})`} />
      {ambiance === "nuit"
        ? [
            [120, 180], [300, 90], [520, 240], [760, 130], [960, 300], [200, 420], [640, 60], [880, 520], [80, 620], [420, 560],
          ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="#dfe6ff" opacity={0.5 + Math.sin(frame / 12 + i) * 0.3} />)
        : null}
      <circle cx={ambiance === "matin" ? 220 : 250} cy={ambiance === "nuit" ? 330 : 760} r={ambiance === "nuit" ? 70 : 90} fill={p.astre} opacity={ambiance === "nuit" ? 1 : 0.9} />
      {/* collines */}
      <path d="M-600 1000 Q-200 760 160 900 Q420 700 760 880 Q1100 720 1680 940 L1680 1300 L-600 1300 Z" fill={p.loin} />
      <path d="M-600 1120 Q-100 940 300 1060 Q700 960 1100 1080 Q1400 1010 1680 1090 L1680 1400 L-600 1400 Z" fill={p.pres} />
      {/* arbre nu */}
      <g stroke={ambiance === "matin" ? "#4a3f38" : "#0a0c18"} strokeLinecap="round" fill="none">
        <path d="M170 1180 L170 960" strokeWidth={16} />
        <path d="M170 1040 L110 950 M170 1000 L236 920 M110 950 L84 900 M110 950 L126 890 M236 920 L270 880 M236 920 L224 860 M170 960 L160 890" strokeWidth={8} />
      </g>
      {/* la maison */}
      <g>
        <rect x={560} y={860} width={440} height={320} fill={p.mur} />
        <rect x={860} y={860} width={140} height={320} fill={p.murOmbre} />
        {[0, 1, 2, 3, 4, 5].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect key={`${r}-${c}`} x={572 + c * 86 + (r % 2) * 30} y={876 + r * 50} width={52} height={22} rx={6} fill={p.murOmbre} opacity={0.45} />
          )),
        )}
        <path d="M530 870 L780 690 L1030 870 Z" fill={p.toit} />
        <rect x={880} y={700} width={56} height={120} fill={p.murOmbre} />
        {fumee
          ? [0, 1, 2].map((i) => {
              const t = ((frame + i * 40) % 120) / 120;
              return <circle key={i} cx={908 + Math.sin(t * 6 + i) * 18} cy={690 - t * 190} r={18 + t * 26} fill="#d9d4cf" opacity={(1 - t) * 0.5} />;
            })
          : null}
        {/* porte */}
        <path d="M720 1180 L720 1010 Q770 960 820 1010 L820 1180 Z" fill="#3d2a1d" />
        <circle cx={804} cy={1100} r={7} fill="#c9a24a" />
        {/* fenêtre */}
        <rect x={604} y={960} width={84} height={96} fill={fenetre ? "#f2c56a" : "#0a0c18"} />
        <path d="M604 960 h84 v96 h-84 Z M646 960 v96 M604 1008 h84" stroke="#2a2f45" strokeWidth={7} fill="none" />
        <rect x={580} y={956} width={22} height={104} fill="#2f5f8f" />
        <rect x={690} y={956} width={22} height={104} fill="#2f5f8f" />
      </g>
      {/* muret de pierre et herbe */}
      <rect x={-600} y={1160} width={1100} height={50} rx={10} fill={p.murOmbre} />
      <rect x={-600} y={1180} width={2280} height={120} fill={p.herbe} />
      {/* la route */}
      <rect x={-600} y={1290} width={2280} height={1100} fill={p.route} />
      <path d="M-600 1290 H1680" stroke={p.murOmbre} strokeWidth={8} opacity={0.5} />
    </>
  );
};

const Cheval: React.FC<{ readonly x: number; readonly gros: boolean; readonly couleur: string; readonly roule: number; readonly decalage: number }> = ({
  x,
  gros,
  couleur,
  roule,
  decalage,
}) => {
  const frame = useCurrentFrame();
  const s = Math.sin(frame / 5 + decalage) * roule;
  const ventre = gros ? 62 : 34;
  return (
    <g transform={`translate(${x} ${-Math.abs(s) * 6})`} fill={couleur} stroke={couleur}>
      <ellipse cx={0} cy={-210} rx={120} ry={ventre} />
      <path d={`M80 -230 Q130 -330 170 -350 L190 -300 Q150 -260 120 -190 Z`} />
      <path d="M160 -360 Q210 -372 232 -318 L206 -296 Q186 -316 160 -318 Z" />
      <path d="M170 -366 L176 -396 L190 -362 Z" />
      <path d={`M-70 -200 L${-70 - s * 40} -40 M-30 -200 L${-30 + s * 40} -40 M60 -200 L${60 - s * 40} -40 M96 -200 L${96 + s * 40} -40`} strokeWidth={gros ? 22 : 15} strokeLinecap="round" fill="none" />
      <path d={`M-116 -220 Q-170 -190 ${-160 + s * 14} -110`} strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
  );
};

// L'Ankou, debout : très grand, très maigre, un large chapeau, une faux. `tourne` 0 → 1 : il tourne la tête vers nous.
// `chignon` : pour le dernier plan, la silhouette porte un chignon, un châle et des lunettes.
export const Ankou: React.FC<{ readonly x: number; readonly y: number; readonly echelle?: number; readonly tourne?: number; readonly chignon?: boolean; readonly yeux?: number }> = ({
  x,
  y,
  echelle = 1,
  tourne = 0,
  chignon = false,
  yeux = 0,
}) => {
  const frame = useCurrentFrame();
  const vent = Math.sin(frame / 15) * 6;
  const os = "#e9e4d6";
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      {/* la faux */}
      <path d="M96 0 L84 -640" stroke="#3a2a1d" strokeWidth={12} strokeLinecap="round" />
      <path d="M84 -640 Q210 -700 300 -600 Q200 -650 92 -596 Z" fill="#cfd6e4" />
      {/* le manteau */}
      <path d={`M-52 -470 Q-86 -220 ${-78 + vent} 0 L${70 + vent} 0 Q66 -230 44 -470 Z`} fill="#07080f" />
      {chignon ? <path d="M-62 -400 Q-70 -470 -50 -480 L0 -420 L46 -480 Q66 -460 60 -400 L0 -360 Z" fill="#6d3f6b" /> : null}
      <path d="M30 -440 Q80 -400 92 -330" stroke="#07080f" strokeWidth={26} strokeLinecap="round" fill="none" />
      <circle cx={92} cy={-326} r={12} fill={os} />
      {/* les cheveux longs et blancs */}
      {chignon ? null : <path d={`M-40 -540 Q-66 -470 ${-62 + vent} -400 L-30 -410 Q-30 -480 -18 -530 Z`} fill="#d9d9df" />}
      {/* le crâne */}
      <g opacity={1 - tourne}>
        <path d="M-34 -556 Q-36 -616 12 -612 Q54 -608 52 -560 Q52 -534 36 -528 L34 -500 L4 -500 Q-34 -516 -34 -556 Z" fill={os} />
        <ellipse cx={28} cy={-562} rx={11} ry={14} fill="#07080f" />
        <path d="M46 -540 l8 12 l-10 2 Z" fill="#07080f" />
        <path d="M14 -508 v-12 M24 -508 v-12 M34 -508 v-10" stroke="#07080f" strokeWidth={3} />
      </g>
      <g opacity={tourne}>
        <path d="M-44 -560 Q-46 -620 4 -620 Q54 -620 52 -560 Q52 -530 34 -522 L30 -498 L-22 -498 L-26 -522 Q-44 -530 -44 -560 Z" fill={os} />
        <ellipse cx={-18} cy={-564} rx={13} ry={16} fill="#07080f" />
        <ellipse cx={26} cy={-564} rx={13} ry={16} fill="#07080f" />
        <circle cx={-18} cy={-564} r={4} fill="#e23b3b" opacity={yeux} />
        <circle cx={26} cy={-564} r={4} fill="#e23b3b" opacity={yeux} />
        <path d="M4 -548 l-7 16 h14 Z" fill="#07080f" />
        <path d="M-14 -506 v-12 M-2 -506 v-12 M10 -506 v-12 M22 -506 v-12" stroke="#07080f" strokeWidth={3} />
        {chignon ? (
          <g stroke="#cfd6e4" strokeWidth={4} fill="none">
            <circle cx={-18} cy={-564} r={20} />
            <circle cx={26} cy={-564} r={20} />
            <path d="M2 -564 h4" />
          </g>
        ) : null}
      </g>
      {chignon ? (
        <>
          <circle cx={2} cy={-640} r={30} fill="#c9c9cf" />
          <path d="M-46 -570 Q-50 -628 4 -628 Q56 -628 54 -570 Q30 -604 4 -604 Q-24 -604 -46 -570 Z" fill="#c9c9cf" />
        </>
      ) : (
        <>
          <ellipse cx={4} cy={-606} rx={110} ry={16} fill="#07080f" />
          <path d="M-46 -606 Q-44 -672 4 -672 Q52 -672 54 -606 Z" fill="#07080f" />
        </>
      )}
    </g>
  );
};

// La charrette de l'Ankou : deux chevaux (un gros, un maigre), une grande roue qui tourne, lui debout dedans.
// `roule` 0 → 1 : elle avance (roue et pattes en mouvement). Tournée vers la droite.
export const Charrette: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly roule?: number;
  readonly tourne?: number;
  readonly couleur?: string;
  readonly chignon?: boolean;
  readonly yeux?: number;
  readonly sansAnkou?: boolean;
}> = ({ x, y, echelle = 1, roule = 1, tourne = 0, couleur = "#0a0c18", chignon = false, yeux = 0, sansAnkou = false }) => {
  const frame = useCurrentFrame();
  const angle = frame * 4 * roule;
  const cahot = Math.sin(frame / 3.5) * 3 * roule;
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      <ellipse cx={120} cy={8} rx={520} ry={16} fill="#000" opacity={0.35} />
      <Cheval x={420} gros couleur={couleur} roule={roule} decalage={0} />
      <Cheval x={520} gros={false} couleur={couleur === "#232a55" ? "#343c70" : couleur === "#46528e" ? "#5e6bb0" : "#1a1d30"} roule={roule} decalage={1.6} />
      <path d="M150 -190 L420 -220" stroke={couleur} strokeWidth={10} />
      <g transform={`translate(0 ${cahot})`}>
        {sansAnkou ? null : <Ankou x={-40} y={-200} echelle={0.95} tourne={tourne} chignon={chignon} yeux={yeux} />}
        <path d="M-250 -150 L-270 -300 L-250 -300 L-232 -200 L150 -200 L168 -300 L188 -300 L170 -150 Z" fill="#2a1d14" />
        <path d="M-250 -150 L170 -150 L150 -120 L-230 -120 Z" fill="#1c130d" />
        <path d="M-150 -200 v50 M-60 -200 v50 M40 -200 v50" stroke="#1c130d" strokeWidth={6} />
        {/* la roue */}
        <g transform={`translate(-50 -120) rotate(${angle})`}>
          <circle cx={0} cy={0} r={120} fill="none" stroke="#1c130d" strokeWidth={20} />
          {[0, 45, 90, 135].map((a) => (
            <path key={a} d={`M${-112 * Math.cos((a * Math.PI) / 180)} ${-112 * Math.sin((a * Math.PI) / 180)} L${112 * Math.cos((a * Math.PI) / 180)} ${112 * Math.sin((a * Math.PI) / 180)}`} stroke="#2a1d14" strokeWidth={12} />
          ))}
          <circle cx={0} cy={0} r={22} fill="#2a1d14" />
        </g>
      </g>
    </g>
  );
};

// Le grincement, dessiné : des petits traits qui s'échappent de l'essieu.
export const Grincement: React.FC<{ readonly x: number; readonly y: number; readonly force?: number; readonly couleur?: string }> = ({ x, y, force = 1, couleur = "#f4efe2" }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`} stroke={couleur} strokeWidth={7} strokeLinecap="round" fill="none" opacity={force}>
      {[0, 1, 2].map((i) => {
        const t = ((frame + i * 8) % 24) / 24;
        return <path key={i} d={`M${-40 - t * 90} ${-20 - i * 34} q-16 -12 0 -24 q16 -12 0 -24`} opacity={1 - t} />;
      })}
    </g>
  );
};

// L'intérieur de la maison : mur, poutres, cheminée, fenêtre, table avec la bougie, horloge.
// `rideau` 0 → 1 : il s'écarte. `volets` 0 → 1 : ils se ferment. `bougie` 0 → 1 : flamme. `lumiere` 0 → 1 : pièce éclairée.
// `heure` : en heures décimales. `dehors` : ce qu'on voit par la fenêtre (éléments SVG, repère de la fenêtre 0..320 × 0..420).
export const Interieur: React.FC<{
  readonly id: string;
  readonly rideau?: number;
  readonly volets?: number;
  readonly bougie?: number;
  readonly lumiere?: number;
  readonly heure?: number;
  readonly dehors?: React.ReactNode;
  readonly feu?: number;
}> = ({ id, rideau = 0, volets = 0, bougie = 1, lumiere = 1, heure = 21, dehors, feu = 1 }) => {
  const frame = useCurrentFrame();
  const danse = Math.sin(frame / 3) * 4;
  const aiguilleH = (heure % 12) * 30;
  const aiguilleM = (heure % 1) * 360;
  return (
    <>
      <defs>
        <clipPath id={`vitre-${id}`}>
          <rect x={0} y={0} width={320} height={420} />
        </clipPath>
        <radialGradient id={`lueur-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={2800} fill="#7a5239" />
      {[0, 1, 2, 3, 4, 5, 6].map((r) =>
        [0, 1, 2, 3, 4, 5, 6, 7].map((c) => <rect key={`${r}-${c}`} x={-560 + c * 280 + (r % 2) * 120} y={240 + r * 150} width={150} height={44} rx={12} fill="#6a452f" opacity={0.6} />),
      )}
      {/* poutres */}
      <rect x={-600} y={150} width={2280} height={70} fill="#3b2619" />
      {[-300, 100, 500, 900, 1300].map((xx) => (
        <rect key={xx} x={xx} y={-400} width={60} height={560} fill="#472e1e" />
      ))}
      {/* cheminée */}
      <path d="M-120 1320 L-120 700 L260 700 L260 1320 Z" fill="#8d8a84" />
      <rect x={-150} y={660} width={440} height={60} fill="#6f6c66" />
      <path d="M-50 1320 L-50 900 Q70 820 190 900 L190 1320 Z" fill="#1a1210" />
      <g opacity={feu}>
        <path d={`M0 1320 Q${-10 + danse} 1150 70 ${1040 + danse * 3} Q${150 - danse} 1160 140 1320 Z`} fill="#f08a2e" />
        <path d={`M34 1320 Q${40 - danse} 1220 70 ${1150 - danse * 2} Q${104 + danse} 1230 106 1320 Z`} fill="#ffd45a" />
      </g>
      {/* fenêtre */}
      <g transform="translate(560 520)">
        <rect x={-26} y={-26} width={372} height={472} fill="#3b2619" />
        <rect x={0} y={0} width={320} height={420} fill="#0b1029" />
        <g clipPath={`url(#vitre-${id})`}>{dehors}</g>
        {/* volets (dehors) qui se ferment */}
        <rect x={0} y={0} width={160 * volets} height={420} fill="#2f5f8f" />
        <rect x={320 - 160 * volets} y={0} width={160 * volets} height={420} fill="#2f5f8f" />
        {volets > 0.05 ? <path d={`M${160 * volets - 8} 0 v420 M${320 - 160 * volets + 8} 0 v420`} stroke="#1f4266" strokeWidth={6} /> : null}
        <path d="M0 0 h320 v420 h-320 Z M160 0 v420 M0 210 h320" stroke="#3b2619" strokeWidth={14} fill="none" />
        {/* rideaux */}
        <path d={`M-30 -40 L${190 - rideau * 150} -40 Q${170 - rideau * 150} 220 ${190 - rideau * 150} 460 L-30 460 Z`} fill="#b8433a" />
        <path d={`M350 -40 L${130 + rideau * 150} -40 Q${150 + rideau * 150} 220 ${130 + rideau * 150} 460 L350 460 Z`} fill="#a33a32" />
        <rect x={-50} y={-58} width={420} height={24} rx={10} fill="#2a1a10" />
      </g>
      {/* horloge */}
      <g transform="translate(330 420)">
        <circle cx={0} cy={0} r={78} fill="#e9dcc0" stroke="#3b2619" strokeWidth={14} />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 -62 v14" stroke="#3b2619" strokeWidth={6} transform={`rotate(${a})`} />
        ))}
        <path d="M0 0 L0 -40" stroke="#1a1210" strokeWidth={9} strokeLinecap="round" transform={`rotate(${aiguilleH})`} />
        <path d="M0 0 L0 -58" stroke="#1a1210" strokeWidth={6} strokeLinecap="round" transform={`rotate(${aiguilleM})`} />
        <circle cx={0} cy={0} r={7} fill="#b8433a" />
      </g>
      {/* sol et table */}
      <rect x={-600} y={1320} width={2280} height={1200} fill="#4a3324" />
      <path d="M-600 1320 H1680" stroke="#2a1a10" strokeWidth={10} />
      <rect x={380} y={1190} width={620} height={40} rx={10} fill="#5b3b25" />
      <rect x={420} y={1230} width={30} height={260} fill="#472e1e" />
      <rect x={930} y={1230} width={30} height={260} fill="#472e1e" />
      {/* bougie */}
      <rect x={884} y={1110} width={30} height={80} fill="#efe6cf" />
      <ellipse cx={899} cy={1190} rx={40} ry={10} fill="#8d8a84" />
      <g opacity={bougie}>
        <circle cx={899} cy={1070} r={200} fill={`url(#lueur-${id})`} />
        <path d={`M899 ${1040 + danse} Q${916 + danse} 1080 899 1108 Q${882 - danse} 1080 899 ${1040 + danse} Z`} fill="#ffd45a" />
      </g>
      {/* pénombre */}
      <rect x={-600} y={-400} width={2280} height={2800} fill="#060a1c" opacity={(1 - lumiere) * 0.8} />
    </>
  );
};

// Une page du vieux livre : parchemin, cadre, titre. `children` = la gravure (repère 1080×1920).
export const PageLivre: React.FC<{ readonly titre: string; readonly numero: string; readonly children: React.ReactNode }> = ({ titre, numero, children }) => (
  <>
    <rect x={-600} y={-400} width={2280} height={2800} fill="#2a1a10" />
    <rect x={70} y={170} width={940} height={1190} rx={10} fill="#e9dcc0" />
    <rect x={70} y={170} width={940} height={1190} rx={10} fill="none" stroke="#c9b68e" strokeWidth={26} />
    <rect x={120} y={220} width={840} height={1090} fill="none" stroke="#7a5a3a" strokeWidth={5} />
    <rect x={134} y={234} width={812} height={1062} fill="none" stroke="#7a5a3a" strokeWidth={2} />
    <text x={540} y={340} textAnchor="middle" fontFamily={policeLivre} fontSize={84} fill="#3b2619">
      {titre}
    </text>
    <path d="M300 372 H780" stroke="#7a5a3a" strokeWidth={4} />
    <path d="M520 372 l20 -14 l20 14 l-20 14 Z" fill="#7a5a3a" />
    {children}
    <text x={540} y={1270} textAnchor="middle" fontFamily={policeLivre} fontSize={44} fill="#7a5a3a">
      {numero}
    </text>
  </>
);
