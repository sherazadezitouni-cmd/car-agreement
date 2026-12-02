import { random, useCurrentFrame } from "remotion";
import { policeLivre } from "./Bretagne";
import { type Tenue } from "./Style2";

// Décors de l'épisode « l'Ankou » dans le style 2 : la lande des monts d'Arrée (décor large 0 → 3200, sol y ≈ 1335,
// la route passe devant la maison) et l'intérieur de la maison (0 → 1700).

type Heure = "crepuscule" | "nuit" | "matin";

const PAL: Record<Heure, { cielHaut: string; cielBas: string; loin: string; pres: string; brume: string; herbe: string; herbeOmbre: string; route: string; pierre: string; pierreOmbre: string; toit: string; astre: string }> = {
  crepuscule: { cielHaut: "#3b2d5e", cielBas: "#e58a5b", loin: "#6a557e", pres: "#4a4a62", brume: "#f0b890", herbe: "#56634a", herbeOmbre: "#43503c", route: "#7a6450", pierre: "#9a9288", pierreOmbre: "#7b746c", toit: "#3a3f52", astre: "#ffd9a0" },
  nuit: { cielHaut: "#070b20", cielBas: "#26357a", loin: "#1c2658", pres: "#161f4a", brume: "#4a5c9a", herbe: "#1f3050", herbeOmbre: "#172440", route: "#343e74", pierre: "#39406a", pierreOmbre: "#2a3056", toit: "#0e1330", astre: "#f1e9cf" },
  matin: { cielHaut: "#9cc4e4", cielBas: "#f6e3c2", loin: "#9fb0c4", pres: "#86a08e", brume: "#ffffff", herbe: "#8aa56a", herbeOmbre: "#73905a", route: "#927a5e", pierre: "#b9b1a6", pierreOmbre: "#9a9288", toit: "#4c5368", astre: "#fff3c4" },
};

// La maison est en x 1500 → 1980 ; sa fenêtre en (1580, 1060) ; sa porte en x 1760 → 1850.
export const FENETRE = { x: 1580, y: 1060, l: 96, h: 100 };

export const LandeLarge: React.FC<{
  readonly id: string;
  readonly heure: Heure;
  readonly fenetre?: boolean;
  readonly volets?: number;
  readonly fumee?: boolean;
  readonly traces?: number;
  readonly dansLaFenetre?: React.ReactNode;
}> = ({ id, heure, fenetre = true, volets = 0, fumee = true, traces = 0, dansLaFenetre }) => {
  const frame = useCurrentFrame();
  const p = PAL[heure];
  const nuit = heure === "nuit";
  return (
    <>
      <defs>
        <linearGradient id={`b-ciel-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.cielHaut} />
          <stop offset="1" stopColor={p.cielBas} />
        </linearGradient>
        <linearGradient id={`b-brume-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.brume} stopOpacity="0" />
          <stop offset="1" stopColor={p.brume} stopOpacity="0.5" />
        </linearGradient>
        <clipPath id={`b-vitre-${id}`}>
          <rect x={FENETRE.x} y={FENETRE.y} width={FENETRE.l} height={FENETRE.h} />
        </clipPath>
      </defs>
      <rect x={-800} y={-900} width={4800} height={2000} fill={`url(#b-ciel-${id})`} />
      {nuit
        ? Array.from({ length: 46 }, (_, k) => (
            <circle key={k} cx={-600 + random(`bsx${k}`) * 4200} cy={-700 + random(`bsy${k}`) * 1400} r={2 + random(`bsr${k}`) * 2.5} fill="#dfe6ff" opacity={0.45 + Math.sin(frame / 13 + k) * 0.3} />
          ))
        : null}
      <circle cx={heure === "matin" ? 700 : 2500} cy={nuit ? 280 : 800} r={nuit ? 76 : 96} fill={p.astre} opacity={0.95} />
      {[0, 1, 2, 3].map((k) => {
        const x = ((k * 1100 + frame * (0.25 + k * 0.05)) % 4400) - 700;
        const y = 120 + (k % 3) * 190;
        return (
          <g key={k} fill={heure === "crepuscule" ? "#f3a888" : nuit ? "#1d2a56" : "#ffffff"} opacity={nuit ? 0.7 : 0.6}>
            <ellipse cx={x} cy={y} rx={200} ry={34} />
            <ellipse cx={x + 120} cy={y - 26} rx={120} ry={30} />
          </g>
        );
      })}
      {/* les monts d'Arrée : des landes rondes, coiffées de crêtes de roche */}
      <path d="M-800 1010 Q-300 760 200 900 Q560 700 1000 880 Q1400 720 1900 900 Q2300 740 2800 890 Q3300 760 4000 1010 Z" fill={p.loin} />
      {[[560, 742], [1400, 760], [2300, 778], [3300, 800]].map(([x, y], k) => (
        <path key={k} d={`M${x - 70} ${y + 30} l20 -44 l22 18 l18 -40 l26 30 l20 -22 l34 58 Z`} fill={p.pres} />
      ))}
      <path d="M-800 1120 Q-200 930 400 1060 Q900 950 1400 1080 Q1900 980 2500 1090 Q3000 1000 4000 1110 L4000 1400 L-800 1400 Z" fill={p.pres} />
      <rect x={-800} y={900} width={4800} height={220} fill={`url(#b-brume-${id})`} />
      {/* un menhir, un arbre nu, un calvaire */}
      <path d="M560 1250 Q540 1080 590 1040 Q640 1070 632 1250 Z" fill={p.pierre} />
      <path d="M600 1250 Q604 1100 590 1040 Q640 1070 632 1250 Z" fill={p.pierreOmbre} />
      <g stroke={heure === "matin" ? "#4a3f38" : "#0a0c18"} strokeLinecap="round" fill="none">
        <path d="M1150 1250 L1150 1000" strokeWidth={18} />
        <path d="M1150 1090 L1080 990 M1150 1050 L1226 960 M1080 990 L1050 930 M1080 990 L1098 920 M1226 960 L1264 916 M1226 960 L1212 890 M1150 1000 L1138 920" strokeWidth={9} />
      </g>
      <g fill={p.pierre}>
        <rect x={2484} y={1040} width={32} height={210} />
        <rect x={2434} y={1080} width={132} height={30} />
        <rect x={2450} y={1250} width={100} height={26} fill={p.pierreOmbre} />
      </g>
      {/* la maison */}
      <g>
        <rect x={1500} y={960} width={480} height={280} fill={p.pierre} />
        <rect x={1850} y={960} width={130} height={280} fill={p.pierreOmbre} />
        {Array.from({ length: 5 }, (_, r) =>
          Array.from({ length: 6 }, (_, c) => <rect key={`${r}-${c}`} x={1512 + c * 78 + (r % 2) * 28} y={976 + r * 52} width={50} height={22} rx={6} fill={p.pierreOmbre} opacity={0.5} />),
        )}
        <path d="M1470 968 L1740 790 L2010 968 Z" fill={p.toit} />
        <rect x={1860} y={800} width={54} height={116} fill={p.pierreOmbre} />
        {fumee
          ? [0, 1, 2].map((k) => {
              const t = ((frame + k * 40) % 120) / 120;
              return <circle key={k} cx={1887 + Math.sin(t * 6 + k) * 16} cy={790 - t * 180} r={16 + t * 24} fill="#e6e1dc" opacity={(1 - t) * 0.45} />;
            })
          : null}
        <path d="M1760 1240 L1760 1090 Q1805 1050 1850 1090 L1850 1240 Z" fill="#3d2a1d" stroke="#1c1a22" strokeWidth={4} />
        <circle cx={1836} cy={1170} r={6} fill="#c9a24a" />
        {/* la fenêtre */}
        <rect x={FENETRE.x} y={FENETRE.y} width={FENETRE.l} height={FENETRE.h} fill={fenetre ? "#f6c96a" : "#0c1024"} />
        <g clipPath={`url(#b-vitre-${id})`}>{dansLaFenetre}</g>
        <rect x={FENETRE.x} y={FENETRE.y} width={(FENETRE.l / 2) * volets} height={FENETRE.h} fill="#2f5f8f" />
        <rect x={FENETRE.x + FENETRE.l - (FENETRE.l / 2) * volets} y={FENETRE.y} width={(FENETRE.l / 2) * volets} height={FENETRE.h} fill="#2f5f8f" />
        <path d={`M${FENETRE.x} ${FENETRE.y} h${FENETRE.l} v${FENETRE.h} h${-FENETRE.l} Z M${FENETRE.x + FENETRE.l / 2} ${FENETRE.y} v${FENETRE.h}`} stroke="#1c1a22" strokeWidth={5} fill="none" />
        <rect x={FENETRE.x - 26} y={FENETRE.y - 4} width={22} height={FENETRE.h + 8} fill="#2f5f8f" opacity={1 - volets} />
        <rect x={FENETRE.x + FENETRE.l + 4} y={FENETRE.y - 4} width={22} height={FENETRE.h + 8} fill="#2f5f8f" opacity={1 - volets} />
        {/* hortensias */}
        {[1530, 1660, 1900].map((x, k) => (
          <g key={k}>
            <ellipse cx={x} cy={1232} rx={46} ry={28} fill={p.herbeOmbre} />
            {[-22, 0, 22].map((d) => (
              <circle key={d} cx={x + d} cy={1216 - Math.abs(d) * 0.2} r={15} fill={nuit ? "#3a4a8a" : k % 2 ? "#c078b8" : "#6f8fd8"} />
            ))}
          </g>
        ))}
      </g>
      {/* le sol, le muret, la route */}
      <path d="M-800 1235 Q1200 1200 4000 1235 L4000 2500 L-800 2500 Z" fill={p.herbe} />
      {Array.from({ length: 16 }, (_, k) => (
        <ellipse key={k} cx={-500 + k * 78} cy={1256 + (k % 2) * 6} rx={44} ry={24} fill={k % 2 ? p.pierre : p.pierreOmbre} />
      ))}
      {Array.from({ length: 14 }, (_, k) => (
        <ellipse key={k} cx={2120 + k * 78} cy={1256 + (k % 2) * 6} rx={44} ry={24} fill={k % 2 ? p.pierre : p.pierreOmbre} />
      ))}
      <rect x={-800} y={1300} width={4800} height={170} fill={p.route} />
      <path d="M-800 1300 H4000 M-800 1470 H4000" stroke={p.herbeOmbre} strokeWidth={10} opacity={0.6} />
      {/* les traces de roues (le matin) : elles s'arrêtent devant la porte */}
      {traces > 0 ? (
        <g stroke={heure === "matin" ? "#4a3a2c" : "#0a0c18"} strokeWidth={20} strokeLinecap="round" opacity={0.8 * traces}>
          <path d="M-800 1360 H1790" />
          <path d="M-800 1430 H1790" />
        </g>
      ) : null}
      <path d="M-800 1470 L4000 1470 L4000 2500 L-800 2500 Z" fill={p.herbeOmbre} />
      {/* herbes, ajoncs, bruyère */}
      {Array.from({ length: 80 }, (_, k) => {
        const x = -600 + random(`bgx${k}`) * 4400;
        const y = 1500 + random(`bgy${k}`) * 420;
        const penche = Math.sin(frame / 14 + k) * 4;
        return <path key={k} d={`M${x - 8} ${y} l${-4 + penche} -22 M${x} ${y} l${penche} -30 M${x + 8} ${y} l${4 + penche} -22`} stroke={p.herbe} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
      })}
      {Array.from({ length: 18 }, (_, k) => {
        const x = -500 + random(`bbx${k}`) * 4200;
        const y = 1520 + random(`bby${k}`) * 380;
        const jaune = k % 2 === 0;
        return (
          <g key={k} opacity={0.9}>
            <ellipse cx={x} cy={y} rx={46} ry={18} fill={nuit ? "#2a2f55" : jaune ? "#c9a83a" : "#a05a9a"} />
            <ellipse cx={x + 26} cy={y - 12} rx={26} ry={14} fill={nuit ? "#3a4170" : jaune ? "#e8c84a" : "#c078b8"} />
          </g>
        );
      })}
    </>
  );
};

// L'intérieur de la maison (0 → 1700). Sol : y = 1335. Cheminée à gauche, fauteuil, table et bougie, fenêtre, horloge, porte à droite.
// `rideau` 0 → 1 : il s'écarte. `volets` 0 → 1 : fermés. `bougie` 0 → 1. `lumiere` 0 → 1. `feu` 0 → 1. `heure` en heures décimales.
// `lueurPorte` 0 → 1 : la lumière passe sous la porte ; `ombres` 0 → 1 : quelque chose s'arrête derrière ; `coup` : décalage de la porte qu'on frappe.
export const Maison: React.FC<{
  readonly id: string;
  readonly rideau?: number;
  readonly volets?: number;
  readonly bougie?: number;
  readonly lumiere?: number;
  readonly feu?: number;
  readonly heure?: number;
  readonly lueurPorte?: number;
  readonly ombres?: number;
  readonly coup?: number;
  readonly calendrier?: boolean;
  readonly chale?: boolean;
  readonly dehors?: React.ReactNode;
}> = ({ id, rideau = 0, volets = 0, bougie = 1, lumiere = 1, feu = 1, heure = 21, lueurPorte = 0, ombres = 0, coup = 0, calendrier = false, chale = false, dehors }) => {
  const frame = useCurrentFrame();
  const danse = Math.sin(frame / 3) * 4;
  return (
    <>
      <defs>
        <clipPath id={`m-vitre-${id}`}>
          <rect x={1150} y={800} width={250} height={300} />
        </clipPath>
        <radialGradient id={`m-lueur-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-800} y={-900} width={3400} height={3400} fill="#7a5239" />
      {Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => <rect key={`${r}-${c}`} x={-300 + c * 260 + (r % 2) * 120} y={380 + r * 130} width={140} height={40} rx={12} fill="#6a452f" opacity={0.6} />),
      )}
      <rect x={-800} y={300} width={3400} height={60} fill="#3b2619" />
      {[-100, 320, 740, 1160, 1580].map((x) => (
        <rect key={x} x={x} y={-900} width={54} height={1210} fill="#472e1e" />
      ))}
      {/* cheminée */}
      <path d="M120 1335 L120 820 L470 820 L470 1335 Z" fill="#8d8a84" />
      <rect x={90} y={780} width={410} height={56} fill="#6f6c66" />
      <path d="M180 1335 L180 990 Q295 910 410 990 L410 1335 Z" fill="#1a1210" />
      <g opacity={feu}>
        <circle cx={295} cy={1230} r={260} fill={`url(#m-lueur-${id})`} />
        <path d={`M230 1335 Q${220 + danse} 1190 295 ${1100 + danse * 3} Q${370 - danse} 1200 360 1335 Z`} fill="#f08a2e" />
        <path d={`M262 1335 Q${268 - danse} 1250 295 ${1190 - danse * 2} Q${326 + danse} 1260 328 1335 Z`} fill="#ffd45a" />
      </g>
      {/* le fauteuil à bascule */}
      <g transform={`rotate(${Math.sin(frame / 16) * (chale ? 3 : 1)} 610 1335)`}>
        <path d="M520 1335 Q610 1362 720 1335" stroke="#2a1a10" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M545 1330 V1090 M690 1330 V1200 M545 1240 H690" stroke="#3b2619" strokeWidth={16} strokeLinecap="round" />
        {chale ? <path d="M532 1100 Q600 1084 630 1150 Q596 1230 536 1244 Z" fill="#6d3f6b" stroke="#1c1a22" strokeWidth={4} /> : null}
      </g>
      {/* le calendrier */}
      {calendrier ? (
        <g transform="translate(790 760)">
          <rect x={-60} y={-70} width={120} height={150} fill="#f4ecd6" stroke="#1c1a22" strokeWidth={4} />
          <rect x={-60} y={-70} width={120} height={36} fill="#e23b3b" />
          <text x={0} y={-45} textAnchor="middle" fontFamily={policeLivre} fontSize={24} fill="#f4ecd6">
            décembre
          </text>
          <text x={0} y={52} textAnchor="middle" fontFamily={policeLivre} fontSize={92} fill="#2a1a10">
            31
          </text>
        </g>
      ) : null}
      {/* l'horloge */}
      <g transform="translate(990 700)">
        <circle r={64} fill="#e9dcc0" stroke="#3b2619" strokeWidth={12} />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M0 -50 v12" stroke="#3b2619" strokeWidth={5} transform={`rotate(${a})`} />
        ))}
        <path d="M0 0 L0 -32" stroke="#1a1210" strokeWidth={8} strokeLinecap="round" transform={`rotate(${(heure % 12) * 30})`} />
        <path d="M0 0 L0 -46" stroke="#1a1210" strokeWidth={5} strokeLinecap="round" transform={`rotate(${(heure % 1) * 360})`} />
        <circle r={6} fill="#b8433a" />
      </g>
      {/* la fenêtre */}
      <rect x={1128} y={778} width={294} height={344} fill="#3b2619" />
      <rect x={1150} y={800} width={250} height={300} fill="#0b1029" />
      <g clipPath={`url(#m-vitre-${id})`}>{dehors}</g>
      <rect x={1150} y={800} width={125 * volets} height={300} fill="#2f5f8f" />
      <rect x={1400 - 125 * volets} y={800} width={125 * volets} height={300} fill="#2f5f8f" />
      <path d="M1150 800 h250 v300 h-250 Z M1275 800 v300 M1150 950 h250" stroke="#3b2619" strokeWidth={12} fill="none" />
      <path d={`M1120 770 L${1300 - rideau * 150} 770 Q${1282 - rideau * 150} 950 ${1300 - rideau * 150} 1130 L1120 1130 Z`} fill="#b8433a" />
      <path d={`M1430 770 L${1250 + rideau * 150} 770 Q${1268 + rideau * 150} 950 ${1250 + rideau * 150} 1130 L1430 1130 Z`} fill="#a33a32" />
      <rect x={1100} y={752} width={350} height={22} rx={10} fill="#2a1a10" />
      {/* la porte */}
      <rect x={1480} y={880} width={190} height={455} fill="#2c1e15" />
      <g transform={`translate(${coup} 0)`}>
        <rect x={1492} y={892} width={166} height={443} fill="#4a3324" stroke="#1c1a22" strokeWidth={4} />
        <rect x={1510} y={916} width={130} height={170} rx={8} fill="#3d2a1d" />
        <rect x={1510} y={1110} width={130} height={200} rx={8} fill="#3d2a1d" />
        <circle cx={1516} cy={1120} r={9} fill="#c9a24a" />
      </g>
      {/* le sol */}
      <rect x={-800} y={1335} width={3400} height={1300} fill="#4a3324" />
      <path d="M-800 1335 H2600" stroke="#2a1a10" strokeWidth={10} />
      {Array.from({ length: 12 }, (_, k) => (
        <path key={k} d={`M${-200 + k * 220} 1335 L${-320 + k * 220} 2400`} stroke="#3b2619" strokeWidth={6} opacity={0.6} />
      ))}
      {/* la lumière sous la porte et les ombres */}
      <rect x={1492} y={1330} width={166} height={10} fill="#c9d4ff" opacity={0.85 * lueurPorte} />
      <path d="M1480 1340 L1380 1560 L1770 1560 L1670 1340 Z" fill="#c9d4ff" opacity={0.12 * lueurPorte} />
      <rect x={1520} y={1326} width={36} height={16} fill="#05050a" opacity={ombres} />
      <rect x={1600} y={1326} width={36} height={16} fill="#05050a" opacity={ombres} />
      {/* la table, les tabourets, la bougie */}
      <rect x={800} y={1210} width={300} height={24} rx={8} fill="#5b3b25" stroke="#1c1a22" strokeWidth={4} />
      <path d="M826 1234 V1335 M1074 1234 V1335" stroke="#472e1e" strokeWidth={16} />
      <rect x={1050} y={1160} width={18} height={50} fill="#efe6cf" />
      <g opacity={bougie}>
        <circle cx={1059} cy={1130} r={150} fill={`url(#m-lueur-${id})`} />
        <path d={`M1059 ${1118 + danse * 0.6} Q${1070 + danse * 0.5} 1140 1059 1158 Q${1048 - danse * 0.5} 1140 1059 ${1118 + danse * 0.6} Z`} fill="#ffd45a" />
      </g>
      {/* la pénombre */}
      <rect x={-800} y={-900} width={3400} height={3400} fill="#060a1c" opacity={(1 - lumiere) * 0.78} />
    </>
  );
};

// Une page du vieux livre. Repère local : 0..900 × 0..1100. `k` = numéro de page (elles sont posées côte à côte).
export const CarteLivre: React.FC<{ readonly k: number; readonly titre: string; readonly children: React.ReactNode }> = ({ k, titre, children }) => (
  <g transform={`translate(${k * 1100 + 90} 270)`}>
    <rect x={0} y={0} width={900} height={1100} rx={12} fill="#e9dcc0" />
    <rect x={0} y={0} width={900} height={1100} rx={12} fill="none" stroke="#c9b68e" strokeWidth={24} />
    <rect x={44} y={44} width={812} height={1012} fill="none" stroke="#7a5a3a" strokeWidth={4} />
    <text x={450} y={150} textAnchor="middle" fontFamily={policeLivre} fontSize={72} fill="#3b2619">
      {titre}
    </text>
    <path d="M250 184 H650" stroke="#7a5a3a" strokeWidth={4} />
    {children}
  </g>
);

// Les tenues.
export const ENFANT2: Tenue = { peau: "#efc8a4", haut: "#f1ede2", bas: "#2a3350", cheveux: "#7a4a25", coiffe: "aucune", rayures: "#27386e" };
export const MAMIE: Tenue = { peau: "#e3c1a2", haut: "#2b2533", bas: "#1f1a26", cheveux: "#c9c9cf", coiffe: "chignon", lunettes: true, chale: "#6d3f6b" };
export const ADULTE: Tenue = { peau: "#efc8a4", haut: "#39406a", bas: "#2a3350", cheveux: "#7a4a25", coiffe: "aucune", rayures: "#f1ede2" };
