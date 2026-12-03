import { random, useCurrentFrame } from "remotion";
import { type Tenue } from "./Style2";

// Décors et créature de l'épisode « le Chat de Noël » (Islande), style 2.
// EXTÉRIEUR, décor large (0 → 3200) : fjord, montagnes, aurore, village au loin (x 150 → 950), la ferme (x 1500 → 2100)
// avec la fenêtre de la chambre à l'étage. Sol : y ≈ 1335.

type Heure = "nuit" | "crepuscule" | "matin";

const PAL: Record<Heure, { cielHaut: string; cielBas: string; mont: string; montOmbre: string; neige: string; neigeOmbre: string; fjord: string; mur: string; murOmbre: string; toit: string }> = {
  nuit: { cielHaut: "#050a1c", cielBas: "#1a2a5a", mont: "#2a3a6a", montOmbre: "#1c2a52", neige: "#c9d4ee", neigeOmbre: "#9aa8cc", fjord: "#10193c", mur: "#d8dce8", murOmbre: "#aab2c8", toit: "#9a3030" },
  crepuscule: { cielHaut: "#2a3060", cielBas: "#e89a7a", mont: "#6a6a96", montOmbre: "#4e507e", neige: "#eef0f7", neigeOmbre: "#c4c8dc", fjord: "#4a5a8a", mur: "#f2f2f2", murOmbre: "#cfd2dc", toit: "#b83a3a" },
  matin: { cielHaut: "#7fa8d8", cielBas: "#f4e6d8", mont: "#9aaccc", montOmbre: "#7d90b4", neige: "#ffffff", neigeOmbre: "#d4dcec", fjord: "#6f90b8", mur: "#f6f6f6", murOmbre: "#d6d9e2", toit: "#c03c3c" },
};

// Fenêtre de la chambre, à l'étage de la ferme.
export const CHAMBRE = { x: 1690, y: 840, l: 110, h: 120 };
// Fenêtres du village (pour les éteindre une par une).
const VILLAGE = Array.from({ length: 12 }, (_, k) => ({ x: 180 + k * 64 + (k % 3) * 10, y: 1030 + (k % 2) * 26 }));

export const Fjord: React.FC<{
  readonly id: string;
  readonly heure: Heure;
  readonly eteintes?: number; // combien de lumières du village sont éteintes (0 → 12)
  readonly chambreAllumee?: boolean;
  readonly volets?: number;
  readonly salonAllume?: boolean;
  readonly aurore?: boolean;
  readonly dansLaChambre?: React.ReactNode;
  readonly linge?: boolean;
}> = ({ id, heure, eteintes = 0, chambreAllumee = false, volets = 0, salonAllume = true, aurore = true, dansLaChambre, linge = false }) => {
  const frame = useCurrentFrame();
  const p = PAL[heure];
  const nuit = heure === "nuit";
  return (
    <>
      <defs>
        <linearGradient id={`i-ciel-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.cielHaut} />
          <stop offset="1" stopColor={p.cielBas} />
        </linearGradient>
        <linearGradient id={`i-aur-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6affc4" stopOpacity="0" />
          <stop offset="0.6" stopColor="#4fe8a8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7a6aff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`i-vitre-${id}`}>
          <rect x={CHAMBRE.x} y={CHAMBRE.y} width={CHAMBRE.l} height={CHAMBRE.h} />
        </clipPath>
      </defs>
      <rect x={-800} y={-900} width={4800} height={2000} fill={`url(#i-ciel-${id})`} />
      {nuit
        ? Array.from({ length: 60 }, (_, k) => (
            <circle key={k} cx={-600 + random(`isx${k}`) * 4200} cy={-700 + random(`isy${k}`) * 1400} r={1.8 + random(`isr${k}`) * 2.4} fill="#e6ecff" opacity={0.4 + Math.sin(frame / 12 + k) * 0.3} />
          ))
        : null}
      {/* l'aurore boréale */}
      {nuit && aurore
        ? [0, 1, 2].map((k) => (
            <path
              key={k}
              d={`M-600 ${200 + k * 90} Q${400 + Math.sin(frame / 40 + k) * 200} ${-60 + k * 80} ${1400 + k * 200} ${180 + k * 60} T${3800} ${120 + k * 90} L3800 ${420 + k * 90} Q2000 ${300 + k * 60 + Math.sin(frame / 30 + k) * 60} -600 ${500 + k * 90} Z`}
              fill={`url(#i-aur-${id})`}
              opacity={0.5 + Math.sin(frame / 25 + k * 2) * 0.2}
            />
          ))
        : null}
      {!nuit ? <circle cx={heure === "matin" ? 2600 : 900} cy={heure === "matin" ? 640 : 900} r={92} fill="#fff1c8" opacity={0.95} /> : null}
      {/* montagnes enneigées, sommets plats (Islande) */}
      <path d="M-800 980 L-500 700 L-200 720 L100 560 L500 590 L760 760 L1100 520 L1500 540 L1800 720 L2200 480 L2700 500 L3000 700 L3400 560 L4000 980 Z" fill={p.mont} />
      <path d="M-500 700 L-200 720 L100 560 L500 590 L560 640 L380 630 L120 660 L-160 760 Z M1100 520 L1500 540 L1560 580 L1300 590 L1140 600 Z M2200 480 L2700 500 L2760 540 L2420 560 Z" fill={p.neige} />
      <path d="M-800 1000 L-300 860 L300 940 L900 840 L1500 940 L2100 860 L2700 950 L3300 860 L4000 1000 Z" fill={p.montOmbre} />
      {/* le fjord */}
      <rect x={-800} y={960} width={4800} height={140} fill={p.fjord} />
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={k} x={((k * 431 + Math.sin(frame / 30 + k) * 30) % 4400) - 700} y={990 + (k % 4) * 26} width={120} height={5} rx={2} fill="#ffffff" opacity={nuit ? 0.1 : 0.25} />
      ))}
      {/* le sol enneigé */}
      <path d="M-800 1090 Q600 1040 1500 1080 Q2600 1120 4000 1070 L4000 2600 L-800 2600 Z" fill={p.neige} />
      {/* le village, au bord du fjord, et son église */}
      {VILLAGE.map((f, k) => (
        <g key={k}>
          <rect x={f.x - 26} y={f.y - 30} width={52} height={50} fill={p.mur} opacity={0.8} />
          <path d={`M${f.x - 32} ${f.y - 28} L${f.x} ${f.y - 52} L${f.x + 32} ${f.y - 28} Z`} fill={p.toit} opacity={0.85} />
          <rect x={f.x - 8} y={f.y - 16} width={16} height={18} fill={k < eteintes ? "#1a2240" : "#ffd27a"} />
        </g>
      ))}
      <g>
        <rect x={980} y={990} width={60} height={70} fill={p.mur} />
        <path d="M972 992 L1010 960 L1048 992 Z" fill={p.toit} />
        <rect x={996} y={900} width={28} height={70} fill={p.mur} />
        <path d="M990 902 L1010 862 L1030 902 Z" fill={p.toit} />
      </g>
      {/* la ferme : maison blanche à deux niveaux, toit rouge */}
      <g>
        <rect x={1500} y={780} width={600} height={560} fill={p.mur} />
        <rect x={1960} y={780} width={140} height={560} fill={p.murOmbre} />
        <path d="M1460 790 L1800 560 L2140 790 Z" fill={p.toit} />
        <path d="M1460 790 L1800 560 L2140 790" stroke="#ffffff" strokeWidth={22} fill="none" opacity={0.85} />
        <rect x={1960} y={590} width={60} height={150} fill={p.murOmbre} />
        <rect x={1952} y={580} width={76} height={20} fill="#ffffff" />
        {!nuit
          ? [0, 1, 2].map((k) => {
              const t = ((frame + k * 40) % 120) / 120;
              return <circle key={k} cx={1990 + Math.sin(t * 6 + k) * 16} cy={576 - t * 170} r={16 + t * 24} fill="#e6e1dc" opacity={(1 - t) * 0.45} />;
            })
          : null}
        {/* fenêtre de la chambre (étage) */}
        <rect x={CHAMBRE.x} y={CHAMBRE.y} width={CHAMBRE.l} height={CHAMBRE.h} fill={chambreAllumee ? "#ffd27a" : "#0c1430"} />
        <g clipPath={`url(#i-vitre-${id})`}>{dansLaChambre}</g>
        <rect x={CHAMBRE.x} y={CHAMBRE.y} width={(CHAMBRE.l / 2) * volets} height={CHAMBRE.h} fill="#2f4f86" />
        <rect x={CHAMBRE.x + CHAMBRE.l - (CHAMBRE.l / 2) * volets} y={CHAMBRE.y} width={(CHAMBRE.l / 2) * volets} height={CHAMBRE.h} fill="#2f4f86" />
        <path d={`M${CHAMBRE.x} ${CHAMBRE.y} h${CHAMBRE.l} v${CHAMBRE.h} h${-CHAMBRE.l} Z M${CHAMBRE.x + CHAMBRE.l / 2} ${CHAMBRE.y} v${CHAMBRE.h}`} stroke="#3a3a4e" strokeWidth={6} fill="none" />
        {/* autres fenêtres */}
        <rect x={1540} y={840} width={100} height={110} fill={nuit ? "#0c1430" : "#9fb8d8"} stroke="#3a3a4e" strokeWidth={6} />
        <rect x={1540} y={1080} width={130} height={120} fill={salonAllume ? "#ffd27a" : "#0c1430"} stroke="#3a3a4e" strokeWidth={6} />
        <rect x={1840} y={1080} width={100} height={110} fill={salonAllume ? "#ffd27a" : "#0c1430"} stroke="#3a3a4e" strokeWidth={6} />
        {/* porte */}
        <rect x={1710} y={1180} width={100} height={160} fill="#7a3a2a" stroke="#3a3a4e" strokeWidth={5} />
        <circle cx={1790} cy={1262} r={6} fill="#e0b84a" />
        {/* neige sur les rebords */}
        <rect x={1530} y={948} width={120} height={10} rx={5} fill="#ffffff" />
        <rect x={CHAMBRE.x - 6} y={CHAMBRE.y + CHAMBRE.h - 2} width={CHAMBRE.l + 12} height={10} rx={5} fill="#ffffff" />
        <rect x={1530} y={1198} width={150} height={10} rx={5} fill="#ffffff" />
      </g>
      {/* corde à linge (bonnet, chaussettes, pull) */}
      {linge ? (
        <g>
          <path d="M2200 1150 V1335 M2620 1150 V1335" stroke="#5b3b25" strokeWidth={12} />
          <path d="M2200 1160 Q2410 1200 2620 1160" stroke="#3a3a4e" strokeWidth={4} fill="none" />
          <path d="M2260 1172 q30 -40 60 0 l-4 40 h-52 Z" fill="#c0392b" stroke="#3a3a4e" strokeWidth={3} />
          <circle cx={2290} cy={1136} r={10} fill="#ffffff" />
          <path d="M2360 1184 v46 q0 12 14 12 h22 v-14 h-16 v-44 Z" fill="#2f6f9f" stroke="#3a3a4e" strokeWidth={3} />
          <path d="M2430 1188 v46 q0 12 14 12 h22 v-14 h-16 v-44 Z" fill="#2f6f9f" stroke="#3a3a4e" strokeWidth={3} />
          <path d="M2500 1184 l-26 30 l14 10 l12 -12 v70 h70 v-70 l12 12 l14 -10 l-26 -30 Z" fill="#e8d9b0" stroke="#3a3a4e" strokeWidth={3} />
        </g>
      ) : null}
      {/* bosses de neige, sapins, clôture */}
      {Array.from({ length: 14 }, (_, k) => {
        const x = -600 + random(`ib${k}`) * 4400;
        const y = 1360 + random(`ibb${k}`) * 520;
        return <ellipse key={k} cx={x} cy={y} rx={120 + random(`ibr${k}`) * 120} ry={22} fill={p.neigeOmbre} opacity={0.6} />;
      })}
      {[2720, 2800, 2990, 3110, 3260].map((x, k) => (
        <g key={k} fill={nuit ? "#16283c" : "#2f5a4e"}>
          <path d={`M${x - 50} 1330 L${x} ${1170 - (k % 2) * 40} L${x + 50} 1330 Z`} />
          <path d={`M${x - 36} ${1240 - (k % 2) * 20} L${x} ${1150 - (k % 2) * 40} L${x + 36} ${1240 - (k % 2) * 20} Z`} fill="#ffffff" opacity={0.75} />
        </g>
      ))}
      {Array.from({ length: 10 }, (_, k) => (
        <rect key={k} x={1100 + k * 40} y={1290} width={8} height={50} fill="#5b3b25" />
      ))}
      <path d="M1100 1302 H1480" stroke="#5b3b25" strokeWidth={4} />
    </>
  );
};

// La neige qui tombe (par-dessus la scène). `force` 0 → 1.
export const Neige: React.FC<{ readonly x0?: number; readonly l?: number; readonly force?: number }> = ({ x0 = -800, l = 4800, force = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g fill="#ffffff" opacity={0.85 * force}>
      {Array.from({ length: 90 }, (_, k) => {
        const x = x0 + ((random(`nx${k}`) * l + Math.sin(frame / 20 + k) * 30 + frame * 0.6) % l);
        const y = -800 + ((random(`ny${k}`) * 3200 + frame * (2 + random(`nv${k}`) * 2)) % 3200);
        return <circle key={k} cx={x} cy={y} r={2 + random(`nr${k}`) * 4} />;
      })}
    </g>
  );
};

// Le Chat de Noël : immense chat noir aux yeux jaunes. Tourné vers la droite, origine entre ses pattes avant (au sol).
// `pose` : assis ou en marche. `yeux` 0 → 1 (s'allument). `queue` : balancement. `gueule` 0 → 1.
export const ChatNoel: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly pose?: "assis" | "marche";
  readonly yeux?: number;
  readonly miroir?: boolean;
  readonly gueule?: number;
}> = ({ x, y, echelle = 1, pose = "assis", yeux = 1, miroir = false, gueule = 0 }) => {
  const frame = useCurrentFrame();
  const NOIR = "#0b0c14";
  const queue = Math.sin(frame / 12) * 30;
  const s = pose === "marche" ? Math.sin(frame / 7) : 0;
  const cligne = frame % 140 < 4 ? 0.1 : 1;
  const oeil = (cx: number, cy: number) => (
    <g transform={`translate(${cx} ${cy})`}>
      <ellipse rx={34 * yeux + 0.01} ry={30 * yeux * cligne + 0.01} fill="#ffd23f" />
      <ellipse rx={7} ry={26 * yeux * cligne + 0.01} fill={NOIR} />
      <circle r={70} fill="#ffd23f" opacity={0.18 * yeux} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${miroir ? -echelle : echelle} ${echelle})`}>
      <ellipse cx={-60} cy={6} rx={300} ry={20} fill="#000" opacity={0.3} />
      {pose === "assis" ? (
        <>
          {/* queue */}
          <path d={`M-200 -40 Q-340 -60 ${-330 + queue} -260 Q${-320 + queue} -330 ${-260 + queue} -320`} stroke={NOIR} strokeWidth={50} strokeLinecap="round" fill="none" />
          {/* corps assis */}
          <path d="M-250 0 Q-300 -260 -150 -420 Q-40 -520 60 -460 Q120 -300 100 0 Z" fill={NOIR} />
          {/* pattes avant */}
          <path d="M20 0 L40 -260 M80 0 L90 -260" stroke={NOIR} strokeWidth={60} strokeLinecap="round" />
          <ellipse cx={30} cy={-6} rx={46} ry={18} fill={NOIR} />
          <ellipse cx={90} cy={-6} rx={46} ry={18} fill={NOIR} />
        </>
      ) : (
        <>
          <path d={`M-360 -260 Q-470 -300 ${-460 + queue} -440`} stroke={NOIR} strokeWidth={46} strokeLinecap="round" fill="none" />
          <path d="M-380 -170 Q-400 -330 -200 -340 L60 -330 Q170 -320 150 -180 Q60 -140 -380 -170 Z" fill={NOIR} />
          {[-330, -240, 30, 110].map((px, k) => (
            <g key={k}>
              <path d={`M${px} -180 L${px + (k % 2 ? s : -s) * 50} -10`} stroke={NOIR} strokeWidth={50} strokeLinecap="round" />
              <ellipse cx={px + (k % 2 ? s : -s) * 50} cy={-6} rx={40} ry={16} fill={NOIR} />
            </g>
          ))}
        </>
      )}
      {/* tête */}
      <g transform={pose === "assis" ? "translate(20 -520)" : "translate(170 -340)"}>
        <path d="M-150 -40 L-170 -210 L-60 -130 Z M150 -40 L170 -210 L60 -130 Z" fill={NOIR} />
        <path d="M-140 -60 L-150 -170 L-80 -120 Z M140 -60 L150 -170 L80 -120 Z" fill="#2a1a2a" />
        <ellipse cx={0} cy={0} rx={170} ry={140} fill={NOIR} />
        {oeil(-66, -10)}
        {oeil(66, -10)}
        <path d="M-10 40 L10 40 L0 54 Z" fill="#3a2a3a" />
        {gueule > 0 ? (
          <g>
            <path d={`M-70 70 Q0 ${70 + gueule * 90} 70 70 Q0 ${80 + gueule * 30} -70 70 Z`} fill="#5a0a1a" />
            {[-50, -25, 0, 25, 50].map((tx) => (
              <path key={tx} d={`M${tx - 8} 72 L${tx} ${92 + gueule * 10} L${tx + 8} 72 Z`} fill="#f4efe2" />
            ))}
          </g>
        ) : (
          <path d="M-40 66 Q-20 80 0 62 Q20 80 40 66" stroke="#2a2a3a" strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
        <path d="M-60 50 L-200 30 M-60 62 L-200 74 M60 50 L200 30 M60 62 L200 74" stroke="#3a3a4e" strokeWidth={4} />
      </g>
    </g>
  );
};

// Deux yeux de chat géants, seuls (pour la fenêtre). Repère centré.
export const YeuxChat: React.FC<{ readonly x: number; readonly y: number; readonly echelle?: number; readonly allume?: number }> = ({ x, y, echelle = 1, allume = 1 }) => {
  const frame = useCurrentFrame();
  const regard = Math.sin(frame / 30) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`} opacity={allume}>
      {[-90, 90].map((cx) => (
        <g key={cx} transform={`translate(${cx} 0)`}>
          <circle r={120} fill="#ffd23f" opacity={0.15} />
          <ellipse rx={64} ry={54 * allume + 0.01} fill="#ffd23f" />
          <ellipse cx={regard} rx={12} ry={48 * allume + 0.01} fill="#0b0c14" />
        </g>
      ))}
    </g>
  );
};

// Empreinte de patte de chat (dans la neige).
export const Patte: React.FC<{ readonly x: number; readonly y: number; readonly echelle?: number; readonly rot?: number; readonly couleur?: string }> = ({ x, y, echelle = 1, rot = 0, couleur = "#a9b4d0" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${echelle})`} fill={couleur}>
    <ellipse cx={0} cy={30} rx={46} ry={36} />
    <ellipse cx={-46} cy={-18} rx={16} ry={20} />
    <ellipse cx={-16} cy={-40} rx={16} ry={20} />
    <ellipse cx={18} cy={-40} rx={16} ry={20} />
    <ellipse cx={48} cy={-18} rx={16} ry={20} />
  </g>
);

// INTÉRIEURS (0 → 1700, sol y = 1335). `piece` : le salon de Noël (en bas) ou la chambre (à l'étage).
// Chambre : lit (x 260 → 820), fenêtre (x 1060 → 1360, y 760 → 1100), porte (x 1450 → 1620).
export const Dedans: React.FC<{
  readonly id: string;
  readonly piece: "salon" | "chambre";
  readonly lumiere?: number;
  readonly volets?: number;
  readonly fente?: number; // 0 → 1 : le carreau se fend
  readonly buee?: number;
  readonly porte?: number; // 0 → 1 : la porte s'ouvre
  readonly heure?: number;
  readonly derriereVitre?: React.ReactNode;
  readonly tremble?: number;
}> = ({ id, piece, lumiere = 1, volets = 0, fente = 0, buee = 0, porte = 0, heure = 21, derriereVitre, tremble = 0 }) => {
  const frame = useCurrentFrame();
  const danse = Math.sin(frame / 3) * 4;
  const vib = Math.sin(frame * 2.6) * 3 * tremble;
  const BOIS = "#6a4a34";
  return (
    <>
      <defs>
        <clipPath id={`d-vitre-${id}`}>
          <rect x={1060} y={760} width={300} height={340} />
        </clipPath>
        <radialGradient id={`d-lueur-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* murs en lambris */}
      <rect x={-800} y={-900} width={3400} height={3400} fill={piece === "salon" ? "#8a5a3a" : "#5d6f8f"} />
      {Array.from({ length: 30 }, (_, k) => (
        <rect key={k} x={-700 + k * 110} y={-900} width={6} height={2240} fill="#000" opacity={0.12} />
      ))}
      <rect x={-800} y={1080} width={3400} height={20} fill={BOIS} />
      {piece === "salon" ? (
        <>
          {/* poêle */}
          <rect x={150} y={1000} width={200} height={335} rx={20} fill="#2a2a32" />
          <rect x={190} y={1150} width={120} height={110} rx={10} fill="#1a1010" />
          <path d={`M210 1260 Q${220 + danse} 1190 250 ${1170 + danse} Q${280 - danse} 1200 290 1260 Z`} fill="#f08a2e" opacity={lumiere} />
          <rect x={235} y={600} width={30} height={400} fill="#2a2a32" />
          <circle cx={250} cy={1210} r={240} fill={`url(#d-lueur-${id})`} opacity={lumiere} />
          {/* le sapin */}
          <path d="M1300 1335 L1180 1335 L1300 1100 L1200 1100 L1300 900 L1220 900 L1330 700 L1440 900 L1360 900 L1460 1100 L1360 1100 L1480 1335 Z" fill="#2f5a4e" />
          {[[1260, 1230, "#e23b3b"], [1400, 1250, "#ffd23f"], [1300, 1060, "#ffd23f"], [1370, 1010, "#e23b3b"], [1330, 860, "#ffd23f"]].map(([cx, cy, c], k) => (
            <circle key={k} cx={cx as number} cy={cy as number} r={14} fill={c as string} opacity={0.6 + Math.sin(frame / 6 + k) * 0.4} />
          ))}
          <path d="M1330 690 l10 22 l24 2 l-18 16 l6 24 l-22 -12 l-22 12 l6 -24 l-18 -16 l24 -2 Z" fill="#ffd23f" />
          {/* fenêtre et bougies */}
          <rect x={620} y={760} width={260} height={280} fill="#0c1430" stroke={BOIS} strokeWidth={16} />
          <path d="M750 760 v280 M620 900 h260" stroke={BOIS} strokeWidth={10} />
          {[660, 750, 840].map((cx) => (
            <g key={cx}>
              <rect x={cx - 7} y={1000} width={14} height={36} fill="#f4efe2" />
              <path d={`M${cx} ${986 + danse * 0.5} q8 12 0 20 q-8 -8 0 -20`} fill="#ffd45a" />
            </g>
          ))}
          {/* table */}
          <rect x={560} y={1190} width={420} height={22} rx={8} fill={BOIS} />
          <path d="M590 1212 V1335 M950 1212 V1335" stroke={BOIS} strokeWidth={14} />
        </>
      ) : (
        <>
          {/* lit */}
          <rect x={260} y={1180} width={560} height={110} rx={14} fill="#4a3324" />
          <rect x={250} y={1060} width={40} height={275} rx={10} fill="#4a3324" />
          <rect x={790} y={1140} width={40} height={195} rx={10} fill="#4a3324" />
          <rect x={300} y={1130} width={140} height={60} rx={26} fill="#eef0f7" />
          {/* étagère, jouets */}
          <rect x={400} y={760} width={260} height={14} fill={BOIS} />
          <rect x={430} y={700} width={40} height={60} fill="#c0392b" />
          <circle cx={540} cy={732} r={28} fill="#2f6f9f" />
          {/* horloge */}
          <g transform="translate(920 560)">
            <circle r={56} fill="#e9dcc0" stroke={BOIS} strokeWidth={10} />
            <path d="M0 0 L0 -28" stroke="#1a1210" strokeWidth={7} strokeLinecap="round" transform={`rotate(${(heure % 12) * 30})`} />
            <path d="M0 0 L0 -42" stroke="#1a1210" strokeWidth={4} strokeLinecap="round" transform={`rotate(${(heure % 1) * 360})`} />
          </g>
          {/* la fenêtre */}
          <g transform={`translate(${vib} 0)`}>
            <rect x={1040} y={740} width={340} height={380} fill={BOIS} />
            <rect x={1060} y={760} width={300} height={340} fill="#0a1430" />
            <g clipPath={`url(#d-vitre-${id})`}>
              <rect x={1060} y={760} width={300} height={340} fill="#16244e" />
              {Array.from({ length: 14 }, (_, k) => (
                <circle key={k} cx={1070 + ((random(`wx${k}`) * 300 + frame * 0.5) % 300)} cy={760 + ((random(`wy${k}`) * 340 + frame * 2.5) % 340)} r={3} fill="#ffffff" opacity={0.8} />
              ))}
              {/* volets (dehors), avec des fentes */}
              <rect x={1060} y={760} width={150 * volets} height={340} fill="#2f4f86" />
              <rect x={1360 - 150 * volets} y={760} width={150 * volets} height={340} fill="#2f4f86" />
              {/* ce qui est dehors : on le voit à travers les fentes des volets */}
              {derriereVitre}
              {volets > 0.95
                ? Array.from({ length: 9 }, (_, k) => <rect key={k} x={1060} y={780 + k * 36} width={300} height={10} fill="#2f4f86" opacity={0.75} />)
                : null}
              <rect x={1060} y={760} width={300} height={340} fill="#ffffff" opacity={buee * 0.35} />
            </g>
            <path d="M1060 760 h300 v340 h-300 Z M1210 760 v340 M1060 930 h300" stroke={BOIS} strokeWidth={12} fill="none" />
            {fente > 0 ? (
              <path
                d={`M1280 800 L${1280 - fente * 60} ${800 + fente * 90} L${1280 - fente * 30} ${800 + fente * 140} L${1280 - fente * 100} ${800 + fente * 220} M${1280 - fente * 60} ${800 + fente * 90} L${1280 + fente * 40} ${800 + fente * 180}`}
                stroke="#e6ecff"
                strokeWidth={4}
                fill="none"
              />
            ) : null}
          </g>
        </>
      )}
      {/* la porte */}
      <rect x={1450} y={880} width={180} height={455} fill="#2c1e15" />
      {porte > 0 ? <rect x={1462} y={892} width={156} height={443} fill="#ffcf7a" opacity={0.9} /> : null}
      <g transform={`translate(1462 0) scale(${1 - porte * 0.85} 1)`}>
        <rect x={0} y={892} width={156} height={443} fill="#7a4a30" stroke="#1c1a22" strokeWidth={4} />
        <rect x={18} y={916} width={120} height={170} rx={8} fill="#6a3e28" />
        <rect x={18} y={1110} width={120} height={200} rx={8} fill="#6a3e28" />
        <circle cx={22} cy={1120} r={9} fill="#c9a24a" />
      </g>
      {/* plancher */}
      <rect x={-800} y={1335} width={3400} height={1300} fill="#5a3e2a" />
      <path d="M-800 1335 H2600" stroke="#2a1a10" strokeWidth={10} />
      {Array.from({ length: 12 }, (_, k) => (
        <path key={k} d={`M${-200 + k * 220} 1335 L${-320 + k * 220} 2400`} stroke="#3b2619" strokeWidth={6} opacity={0.5} />
      ))}
      <rect x={-800} y={-900} width={3400} height={3400} fill="#060a1c" opacity={(1 - lumiere) * 0.75} />
    </>
  );
};

// Les tenues.
export const GARCON_IS: Tenue = { peau: "#f2cfae", haut: "#8a8f9a", bas: "#3a4664", cheveux: "#e2c27a", coiffe: "aucune" };
export const SOEUR_IS: Tenue = { peau: "#f3d2b4", haut: "#6f8fbf", bas: "#3a3a4e", cheveux: "#c8742a", coiffe: "nattes" };
export const SOEUR_PULL: Tenue = { ...SOEUR_IS, haut: "#d03a32" };
export const AMMA: Tenue = { peau: "#e8c4a4", haut: "#3a5a4e", bas: "#2a2f3a", cheveux: "#e6e6ec", coiffe: "chignon", lunettes: true, chale: "#e8d9b0" };
export const AFI: Tenue = { peau: "#e3bd9c", haut: "#7a5a40", bas: "#3d3a44", cheveux: "#d9d9df", coiffe: "aucune", barbe: "#e9e9ee" };
export const GARCON_BONNET: Tenue = { ...GARCON_IS, coiffe: "bonnet", couleurCoiffe: "#c0392b" };
export const ADULTE_IS: Tenue = { peau: "#f2cfae", haut: "#3a5a7a", bas: "#2a2f3a", cheveux: "#c9a25a", coiffe: "aucune", barbe: "#c9a25a" };
export const FILS_IS: Tenue = { peau: "#f2cfae", haut: "#6aa07a", bas: "#3a4664", cheveux: "#e2c27a", coiffe: "aucune" };
