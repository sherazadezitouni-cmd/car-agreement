import { useCurrentFrame } from "remotion";

// Décors et créature de l'épisode « la Dame de midi » (Pologne) : un champ de blé en plein soleil. Repère 1080×1920.

export const BLE = { clair: "#f0c95a", moyen: "#dba93a", fonce: "#b9862a", ciel: "#bfe3f5", cielBas: "#fdf1c4", soleil: "#fffbe0", robe: "#fbf8ee", robeOmbre: "#ddd6c2", peau: "#f1dfd0", cheveux: "#efe2b8" };

// Le champ : ciel d'été, soleil écrasant, village au loin avec son clocher, et le blé qui ondule.
// `vent` 0 → 1 : le blé bouge. `chaleur` 0 → 1 : le ciel blanchit, tout devient plus dur.
export const Champ: React.FC<{ readonly id: string; readonly vent?: number; readonly chaleur?: number; readonly soir?: number; readonly horizon?: number }> = ({
  id,
  vent = 1,
  chaleur = 0,
  soir = 0,
  horizon = 1040,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <defs>
        <linearGradient id={`ciel-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={soir > 0.5 ? "#4a3a6e" : BLE.ciel} />
          <stop offset="1" stopColor={soir > 0.5 ? "#f09a5a" : BLE.cielBas} />
        </linearGradient>
        <radialGradient id={`soleil-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fffbe0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fffbe0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`ble-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BLE.clair} />
          <stop offset="1" stopColor={BLE.fonce} />
        </linearGradient>
      </defs>
      <rect x={-800} y={-600} width={2680} height={horizon + 700} fill={`url(#ciel-${id})`} />
      {/* le soleil, au zénith */}
      {soir > 0.5 ? null : (
        <>
          <circle cx={540} cy={250} r={420 + chaleur * 160 + Math.sin(frame / 9) * 14} fill={`url(#soleil-${id})`} />
          <circle cx={540} cy={250} r={96} fill={BLE.soleil} />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -130 V-190" stroke={BLE.soleil} strokeWidth={12} strokeLinecap="round" transform={`translate(540 250) rotate(${i * 30 + frame * 0.3})`} opacity={0.8} />
          ))}
        </>
      )}
      {/* collines et village au loin */}
      <path d={`M-800 ${horizon} Q-300 ${horizon - 120} 200 ${horizon - 40} Q640 ${horizon - 150} 1100 ${horizon - 50} Q1500 ${horizon - 130} 1880 ${horizon - 30} L1880 ${horizon + 60} L-800 ${horizon + 60} Z`} fill={soir > 0.5 ? "#5a4a78" : "#a9c48a"} />
      <g transform={`translate(820 ${horizon - 40})`} fill={soir > 0.5 ? "#2a2340" : "#c9b8a0"}>
        <rect x={-150} y={-60} width={90} height={60} />
        <path d="M-160 -60 L-105 -100 L-50 -60 Z" fill={soir > 0.5 ? "#1c1730" : "#a8513a"} />
        <rect x={40} y={-50} width={80} height={50} />
        <path d="M30 -50 L80 -86 L130 -50 Z" fill={soir > 0.5 ? "#1c1730" : "#a8513a"} />
        {/* le clocher */}
        <rect x={-36} y={-190} width={56} height={190} />
        <path d="M-44 -190 L-8 -290 L28 -190 Z" fill={soir > 0.5 ? "#1c1730" : "#5b6578"} />
        <rect x={-18} y={-170} width={20} height={34} rx={10} fill="#3a2a22" />
      </g>
      {/* le blé */}
      <rect x={-800} y={horizon + 20} width={2680} height={1700} fill={`url(#ble-${id})`} />
      {Array.from({ length: 9 }, (_, r) => {
        const y = horizon + 60 + r * r * 16 + r * 40;
        const h = 60 + r * 26;
        const n = 22 - r;
        return (
          <g key={r} stroke={r % 2 === 0 ? BLE.fonce : BLE.moyen} strokeWidth={5 + r} strokeLinecap="round" fill="none" opacity={0.75}>
            {Array.from({ length: n }, (_, k) => {
              const x = -700 + (k * 2500) / n + (r % 2) * 50;
              const penche = Math.sin(frame / 11 + k * 0.7 + r) * 14 * vent;
              return <path key={k} d={`M${x} ${y + h} Q${x + penche * 0.4} ${y + h / 2} ${x + penche} ${y}`} />;
            })}
          </g>
        );
      })}
      {/* la chaleur écrase tout */}
      <rect x={-800} y={-600} width={2680} height={3200} fill="#fff6d0" opacity={chaleur * 0.28} />
    </>
  );
};

// Tourbillon de poussière. `force` 0 → 1.
export const Tourbillon: React.FC<{ readonly x: number; readonly y: number; readonly echelle?: number; readonly force?: number }> = ({ x, y, echelle = 1, force = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`} opacity={force} fill="none" stroke="#b9925a" strokeLinecap="round">
      {[0, 1, 2, 3, 4].map((i) => {
        const l = 40 + i * 34;
        const dec = Math.sin(frame / 3 + i * 1.3) * (10 + i * 8);
        return <ellipse key={i} cx={dec} cy={-i * 70} rx={l} ry={14 + i * 3} strokeWidth={10} opacity={0.75 - i * 0.1} strokeDasharray={`${l * 2} ${l}`} strokeDashoffset={frame * 14 + i * 40} />;
      })}
    </g>
  );
};

// La Dame de midi, de face : robe blanche, longs cheveux pâles, couronne d'épis, une faucille.
// `sourire` 0 → 1, `tete` (degrés), `leve` 0 → 1 : elle lève la faucille, `penche` 0 → 1 : elle se penche vers nous.
export const DameMidi: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly sourire?: number;
  readonly tete?: number;
  readonly leve?: number;
  readonly parle?: boolean;
  readonly glisse?: boolean;
}> = ({ x, y, echelle = 1, sourire = 0, tete = 0, leve = 0, parle = false, glisse = true }) => {
  const frame = useCurrentFrame();
  const flotte = glisse ? Math.sin(frame / 20) * 6 : 0;
  const brasY = -430 - leve * 330;
  const brasX = 150 + leve * 30;
  return (
    <g transform={`translate(${x} ${y + flotte}) scale(${echelle})`}>
      {/* cheveux derrière */}
      <path d="M-108 -900 Q-150 -620 -130 -330 Q0 -300 130 -330 Q150 -620 108 -900 Z" fill={BLE.cheveux} />
      {/* la robe : elle ne touche pas le sol */}
      <path d="M-92 -700 Q-170 -320 -150 -20 Q-80 10 0 -14 Q80 10 150 -20 Q170 -320 92 -700 Q0 -730 -92 -700 Z" fill={BLE.robe} />
      <path d="M40 -712 Q120 -320 104 -8 Q130 2 150 -20 Q170 -320 92 -700 Z" fill={BLE.robeOmbre} />
      {/* bras gauche le long du corps */}
      <path d="M-90 -690 Q-150 -560 -130 -440" stroke={BLE.robe} strokeWidth={50} strokeLinecap="round" fill="none" />
      <circle cx={-130} cy={-414} r={22} fill={BLE.peau} />
      {/* bras droit et faucille */}
      <path d={`M90 -690 Q${170 + leve * 20} ${-560 - leve * 120} ${brasX} ${brasY}`} stroke={BLE.robeOmbre} strokeWidth={50} strokeLinecap="round" fill="none" />
      <circle cx={brasX} cy={brasY + 4} r={22} fill={BLE.peau} />
      <g transform={`translate(${brasX} ${brasY}) rotate(${-20 - leve * 30})`}>
        <path d="M0 10 L0 -60" stroke="#5b3b25" strokeWidth={16} strokeLinecap="round" />
        <path d="M0 -60 Q150 -150 190 30 Q130 -90 6 -40 Z" fill="#e8eef8" stroke="#9aa6ba" strokeWidth={4} />
      </g>
      {/* cou et tête */}
      <rect x={-24} y={-760} width={48} height={60} fill="#e2cdbb" />
      <g transform={`rotate(${tete} 0 -760)`}>
        <ellipse cx={0} cy={-856} rx={92} ry={108} fill={BLE.peau} />
        {[-38, 38].map((cx) => (
          <g key={cx} transform={`translate(${cx} -862)`}>
            <ellipse cx={0} cy={0} rx={24} ry={20} fill="#fffdf4" />
            <circle cx={0} cy={0} r={11} fill="#c98a1a" />
            <circle cx={0} cy={0} r={5} fill="#1a1208" />
            <path d="M-26 -6 Q0 -30 26 -6" stroke="#8a6a2a" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path d="M-62 -904 Q-38 -916 -14 -902 M14 -902 Q38 -916 62 -904" stroke="#b89a4a" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M-4 -838 Q0 -822 8 -832" stroke="#d6bca6" strokeWidth={5} fill="none" strokeLinecap="round" />
        {parle ? (
          <ellipse cx={0} cy={-788} rx={18} ry={5 + Math.abs(Math.sin(frame / 2.4)) * 14} fill="#6b2a2a" />
        ) : (
          <path d={`M${-26 - sourire * 26} ${-790 - sourire * 12} Q0 ${-782 + sourire * 34} ${26 + sourire * 26} ${-790 - sourire * 12}`} stroke="#b0464a" strokeWidth={9} fill="none" strokeLinecap="round" />
        )}
        {/* cheveux devant */}
        <path d="M0 -972 Q-112 -972 -104 -850 Q-118 -600 -112 -360 L-60 -372 Q-70 -620 -72 -820 Q-62 -920 0 -946 Z" fill={BLE.cheveux} />
        <path d="M0 -972 Q112 -972 104 -850 Q118 -600 112 -360 L60 -372 Q70 -620 72 -820 Q62 -920 0 -946 Z" fill={BLE.cheveux} />
        {/* couronne d'épis et de coquelicots */}
        <path d="M-100 -930 Q0 -990 100 -930" stroke="#b9862a" strokeWidth={14} fill="none" strokeLinecap="round" />
        {[-80, -40, 0, 40, 80].map((cx, i) => (
          <circle key={cx} cx={cx} cy={-950 - (2 - Math.abs(i - 2)) * 12} r={13} fill={i % 2 === 0 ? "#e23b3b" : "#f0c95a"} />
        ))}
      </g>
    </g>
  );
};

// La cloche du village, en gros plan. `sonne` 0 → 1 : elle se balance.
export const Cloche: React.FC<{ readonly x: number; readonly y: number; readonly echelle?: number; readonly sonne?: number }> = ({ x, y, echelle = 1, sonne = 1 }) => {
  const frame = useCurrentFrame();
  const a = Math.sin(frame / 3.2) * 26 * sonne;
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      <rect x={-260} y={-380} width={520} height={760} fill="#c9b8a0" />
      <path d="M-170 300 L-170 -140 Q0 -330 170 -140 L170 300 Z" fill="#3a2a22" />
      <rect x={-200} y={-180} width={400} height={26} fill="#8a7a66" />
      <g transform={`rotate(${a} 0 -170)`}>
        <path d="M0 -170 V-110" stroke="#2a1d14" strokeWidth={14} />
        <path d="M-100 150 Q-110 -110 0 -116 Q110 -110 100 150 Q0 186 -100 150 Z" fill="#d9a43a" />
        <path d="M-100 150 Q0 186 100 150" stroke="#a87a22" strokeWidth={12} fill="none" />
        <circle cx={-a * 1.2} cy={176} r={24} fill="#8a6a1a" />
      </g>
      {sonne > 0.3
        ? [-1, 1].map((cote) => (
            <g key={cote} stroke="#fffbe0" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.5 + Math.sin(frame / 2) * 0.4}>
              <path d={`M${cote * 300} -40 q${cote * 40} 60 0 120`} />
              <path d={`M${cote * 370} -80 q${cote * 60} 100 0 200`} />
            </g>
          ))
        : null}
    </g>
  );
};
