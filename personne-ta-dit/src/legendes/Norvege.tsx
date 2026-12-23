import { useCurrentFrame } from "remotion";
import type { Look } from "./Gens";

// Décors de l'épisode « Nøkken » (Norvège) : le lac entre les sapins, la rive, le chalet de bois rouge, le brouillard,
// le cheval blanc trempé, les notes de violon. La rive est à y = SOL ; l'eau commence à x = EAU (à droite).

export const SOL = 1400;
export const EAU = 560;

export const FILLETTE: Look = {
  peau: "#f3d9c4",
  peauOmbre: "#dbbca4",
  cheveux: "#e2c36a",
  coiffure: "chignon",
  haut: "#3a6fb0",
  hautOmbre: "#2c5890",
  pantalon: "#3a3a48",
};

export const FRERE: Look = {
  peau: "#f3d9c4",
  peauOmbre: "#dbbca4",
  cheveux: "#e8cf7a",
  coiffure: "bataille",
  haut: "#d84a3a",
  hautOmbre: "#b83a2c",
  pantalon: "#2a3350",
};

export const BESTEFAR: Look = {
  peau: "#ecc9ae",
  peauOmbre: "#d2ab8e",
  cheveux: "#e8e8ec",
  coiffure: "court",
  haut: "#5a6a3a",
  hautOmbre: "#48552e",
  pantalon: "#3a3328",
  rides: true,
};

// Le lac : ciel, montagnes, sapins, eau qui scintille, rive d'herbe et de cailloux. `soir` 0 → 1 (0 = matin pâle),
// `brume` 0 → 1 : bancs de brouillard.
export const Lac: React.FC<{ readonly id: string; readonly soir?: number; readonly brume?: number; readonly chalet?: boolean; readonly ondes?: readonly [number, number] | null }> = ({
  id,
  soir = 0,
  brume = 0,
  chalet = false,
  ondes = null,
}) => {
  const frame = useCurrentFrame();
  const m = (a: number, b: number) => Math.round(a + (b - a) * soir);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-ciel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${m(160, 18)},${m(180, 22)},${m(196, 60)})`} />
          <stop offset="1" stopColor={`rgb(${m(214, 70)},${m(222, 50)},${m(226, 90)})`} />
        </linearGradient>
        <linearGradient id={`${id}-eau`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${m(110, 20)},${m(140, 30)},${m(156, 66)})`} />
          <stop offset="1" stopColor={`rgb(${m(40, 8)},${m(64, 12)},${m(80, 30)})`} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-900} width={3000} height={2400} fill={`url(#${id}-ciel)`} />
      {soir > 0.5 ? <circle cx={820} cy={420} r={60} fill="#f1e9cf" opacity={soir} /> : null}
      <path d="M-900 1000 L-400 600 L0 900 L380 560 L760 880 L1100 620 L1500 940 L2100 760 V1200 H-900 Z" fill={`rgb(${m(120, 20)},${m(136, 26)},${m(150, 50)})`} />
      {/* sapins de l'autre rive */}
      {Array.from({ length: 22 }, (_, k) => {
        const sx = -700 + k * 130;
        const h = 160 + ((k * 37) % 90);
        return <path key={k} d={`M${sx} 1180 L${sx + 46} ${1180 - h} L${sx + 92} 1180 Z`} fill={`rgb(${m(40, 6)},${m(70, 12)},${m(56, 16)})`} />;
      })}
      {/* l'eau */}
      <rect x={-900} y={1180} width={3000} height={1600} fill={`url(#${id}-eau)`} />
      {Array.from({ length: 14 }, (_, k) => (
        <path key={k} d={`M${-600 + ((k * 211 + frame * 2) % 2600)} ${1220 + (k % 7) * 40} h${60 + (k % 3) * 30}`} stroke="#e6eef2" strokeWidth={4} opacity={0.35} strokeLinecap="round" />
      ))}
      {ondes ? (
        <g fill="none" stroke="#e6eef2" strokeWidth={5}>
          {[0, 1, 2].map((k) => {
            const t = ((frame + k * 14) % 42) / 42;
            return <ellipse key={k} cx={ondes[0]} cy={ondes[1]} rx={40 + t * 260} ry={10 + t * 60} opacity={1 - t} />;
          })}
        </g>
      ) : null}
      {/* la rive à gauche, en pente douce vers l'eau */}
      <path d={`M-900 ${SOL - 40} L${EAU - 160} ${SOL - 30} Q${EAU} ${SOL} ${EAU + 120} ${SOL + 140} L${EAU + 120} 2800 H-900 Z`} fill={`rgb(${m(86, 18)},${m(120, 30)},${m(70, 22)})`} />
      {[[-200, 0], [120, 10], [380, 20], [EAU - 40, 40]].map(([cx, dy], k) => (
        <ellipse key={k} cx={cx} cy={SOL - 20 + dy} rx={40 + (k % 2) * 20} ry={18} fill="#8a8a8a" stroke="#4a4a4a" strokeWidth={4} />
      ))}
      {chalet ? (
        <g transform={`translate(-60 ${SOL - 40})`}>
          <rect x={-200} y={-300} width={400} height={300} fill="#9a2a22" stroke="#3a0e0a" strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path key={k} d={`M-200 ${-280 + k * 50} H200`} stroke="#7a1e18" strokeWidth={5} />
          ))}
          <path d="M-240 -290 L0 -460 L240 -290 Z" fill="#2a3a22" stroke="#12180e" strokeWidth={6} />
          <rect x={40} y={-220} width={110} height={100} fill={soir > 0.5 ? "#ffcf6a" : "#cfe6f0"} stroke="#f4efe2" strokeWidth={12} />
          <rect x={-140} y={-200} width={100} height={200} fill="#4a1a14" stroke="#f4efe2" strokeWidth={10} />
        </g>
      ) : null}
      {/* brouillard */}
      {brume > 0 ? (
        <g opacity={brume}>
          {[0, 1, 2, 3].map((k) => (
            <ellipse key={k} cx={((k * 520 + frame * (1 + k * 0.4)) % 2400) - 600} cy={1080 + k * 110} rx={700} ry={90} fill="#e9eef0" opacity={0.55} />
          ))}
          <rect x={-900} y={-900} width={3000} height={3700} fill="#dfe6ea" opacity={0.35} />
        </g>
      ) : null}
    </g>
  );
};

// Le cheval blanc trempé, de profil, tourné vers la droite (origine : sabots arrière au sol).
// `pas` 0 → 1 : il marche. `enfonce` : de combien il est déjà sous l'eau (px). `tete` : inclinaison. `yeux` : regard noir.
export const Cheval: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly pas?: number; readonly enfonce?: number; readonly cavalier?: React.ReactNode; readonly tete?: number; readonly miroir?: boolean }> = ({
  x,
  y,
  e = 1,
  pas = 0,
  enfonce = 0,
  cavalier,
  tete = 0,
  miroir = false,
}) => {
  const frame = useCurrentFrame();
  const ph = Math.sin(frame / 6) * pas;
  const goutte = (frame * 3) % 60;
  return (
    <g transform={`translate(${x} ${y + enfonce}) scale(${miroir ? -e : e} ${e})`}>
      {/* pattes */}
      {[
        [-150, ph],
        [-110, -ph],
        [130, -ph],
        [170, ph],
      ].map(([px, a], k) => (
        <g key={k} transform={`rotate(${a * 14} ${px} -250)`}>
          <rect x={px - 18} y={-260} width={36} height={250} rx={14} fill="#eef0ee" stroke="#5a6266" strokeWidth={5} />
          <rect x={px - 20} y={-26} width={40} height={26} rx={6} fill="#3a3e40" />
        </g>
      ))}
      {cavalier ? <g transform="translate(-20 -280)">{cavalier}</g> : null}
      {/* corps */}
      <ellipse cx={0} cy={-330} rx={250} ry={110} fill="#f4f6f4" stroke="#5a6266" strokeWidth={6} />
      <path d="M-200 -380 Q0 -420 200 -380" stroke="#d8dcda" strokeWidth={10} fill="none" />
      {/* queue mouillée */}
      <path d="M-240 -360 Q-300 -300 -280 -170" stroke="#6a7276" strokeWidth={26} fill="none" strokeLinecap="round" />
      {/* cou et tête */}
      <g transform={`rotate(${tete} 200 -380)`}>
        <path d="M150 -400 L250 -600 L330 -580 L260 -360 Z" fill="#f4f6f4" stroke="#5a6266" strokeWidth={6} />
        <path d="M250 -620 Q370 -630 400 -540 Q410 -500 380 -490 L300 -520 Z" fill="#f4f6f4" stroke="#5a6266" strokeWidth={6} />
        <path d="M250 -610 L238 -660 L270 -624 Z" fill="#f4f6f4" stroke="#5a6266" strokeWidth={5} />
        <circle cx={318} cy={-580} r={11} fill="#050608" />
        <circle cx={392} cy={-520} r={6} fill="#3a3e40" />
        {/* crinière ruisselante */}
        <path d="M244 -610 Q200 -540 190 -420 Q160 -500 170 -560 Q140 -480 150 -400" stroke="#5a6266" strokeWidth={18} fill="none" strokeLinecap="round" />
      </g>
      {/* gouttes */}
      {[-120, 0, 120, 220].map((gx, k) => (
        <ellipse key={gx} cx={gx} cy={-230 + ((goutte + k * 15) % 60) * 3} rx={6} ry={10} fill="#9fc2d0" opacity={0.8} />
      ))}
    </g>
  );
};

// Des notes de musique qui flottent au-dessus de l'eau.
export const Notes: React.FC<{ readonly x: number; readonly y: number; readonly couleur?: string }> = ({ x, y, couleur = "#f4efe2" }) => {
  const frame = useCurrentFrame();
  return (
    <g fill={couleur} stroke={couleur}>
      {[0, 1, 2, 3].map((k) => {
        const t = ((frame + k * 18) % 72) / 72;
        const nx = x + Math.sin(t * 6 + k) * 60 + k * 50 - 80;
        const ny = y - t * 300;
        return (
          <g key={k} opacity={Math.sin(t * Math.PI)} transform={`translate(${nx} ${ny})`}>
            <ellipse cx={0} cy={0} rx={22} ry={16} transform="rotate(-20)" />
            <path d="M18 -6 V-80 L50 -64" strokeWidth={7} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

// L'eau par-dessus (devant les personnages) jusqu'à un niveau : ce qui est en dessous paraît immergé.
export const EauDevant: React.FC<{ readonly x0: number; readonly niveau: number; readonly soir?: number }> = ({ x0, niveau, soir = 0 }) => (
  <g>
    <rect x={x0} y={niveau} width={3000} height={2000} fill={soir > 0.5 ? "#0c1630" : "#55788a"} opacity={0.82} />
    <path d={`M${x0} ${niveau} H${x0 + 3000}`} stroke="#e6eef2" strokeWidth={6} opacity={0.6} />
  </g>
);

// Voile de nuit.
export const Nuit: React.FC<{ readonly force?: number }> = ({ force = 1 }) => <rect x={-3000} y={-3000} width={8000} height={8000} fill="#060a2a" opacity={0.45 * force} />;
