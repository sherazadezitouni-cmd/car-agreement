import { useCurrentFrame, useVideoConfig } from "remotion";
import { Brique, Chaise, Chambre, Dehors, FILLE, Lit, MAMIE, Main, Nuit, SOL, Tok, Yeux, dessusLit } from "../../legendes/Chambre";
import { PersoFace, PersoProfil } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Cadre, entre, useBlocs } from "../../legendes/Moteur";
import { voix } from "../../voix/tokoloshe";

// L'Heure des Légendes — le Tokoloshe (Afrique du Sud). Une fonction par scène de voix ;
// dans chaque scène, un plan ou une action par sous-titre (`i` = sous-titre en cours, `b[i]` = son image de début).

const LIT = 440; // centre du lit
const MUR = "#b98558";
const SOMBRE = "#0a0e1f";

// La fille assise dans son lit (à placer dans `occupante` du lit).
const Assise: React.FC<{ readonly peur?: number; readonly regard?: readonly [number, number]; readonly mains?: number; readonly yeuxFermes?: number; readonly sourire?: number; readonly tete?: number }> = (p) => (
  <PersoFace look={FILLE} x={-150} y={12} echelle={0.42} {...p} />
);

// Des griffures qui apparaissent sur le plancher, sous le lit. `n` = combien sont visibles (peut être décimal).
const Griffures: React.FC<{ readonly n: number; readonly couleur?: string }> = ({ n, couleur = "#f4efe2" }) => (
  <g stroke={couleur} strokeWidth={7} strokeLinecap="round" fill="none">
    {[
      [300, 0],
      [420, 1],
      [540, 0],
      [360, 1],
      [480, 0],
      [600, 1],
    ].map(([gx, pair], k) => {
      const v = Math.min(1, Math.max(0, n - k));
      if (v <= 0) {
        return null;
      }
      const y = SOL - 14 - pair * 26;
      return (
        <g key={k}>
          <path d={`M${gx} ${y} l${70 * v} ${-8 * v}`} />
          <path d={`M${gx + 6} ${y + 14} l${70 * v} ${-8 * v}`} />
          <path d={`M${gx + 12} ${y + 28} l${70 * v} ${-8 * v}`} />
        </g>
      );
    })}
  </g>
);

// Des ondes (une voix qui monte).
const Ondes: React.FC<{ readonly x: number; readonly y: number; readonly depuis: number; readonly couleur?: string }> = ({ x, y, depuis, couleur = "#f4efe2" }) => {
  const frame = useCurrentFrame();
  return (
    <g fill="none" stroke={couleur} strokeLinecap="round">
      {[0, 1, 2].map((k) => {
        const t = ((frame - depuis + k * 9) % 27) / 27;
        return frame >= depuis ? <path key={k} d={`M${x - 60 - t * 110} ${y - t * 150} Q${x} ${y - 70 - t * 190} ${x + 60 + t * 110} ${y - t * 150}`} strokeWidth={9} opacity={1 - t} /> : null;
      })}
    </g>
  );
};

// Des « Z » qui montent (quelqu'un ronfle).
const Ronfle: React.FC<{ readonly x: number; readonly y: number; readonly dx?: number }> = ({ x, y, dx = 30 }) => {
  const frame = useCurrentFrame();
  return (
    <g fontFamily={policeLegende} fontWeight={700} fill="#f4efe2" stroke="#05070f" strokeWidth={8} paintOrder="stroke fill">
      {[0, 1, 2].map((k) => {
        const t = ((frame + k * 16) % 48) / 48;
        return (
          <text key={k} x={x + t * dx * 4} y={y - t * 190} fontSize={40 + t * 50} opacity={1 - t * 0.9}>
            Z
          </text>
        );
      })}
    </g>
  );
};

// Une bulle avec le visage de la grand-mère dedans (la voix imitée). Pointe vers le bas.
const BulleMamie: React.FC<{ readonly x: number; readonly y: number; readonly e?: number }> = ({ x, y, e = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <path d="M-130 -250 H130 Q170 -250 170 -210 V-50 Q170 -10 130 -10 H10 L-40 60 L-36 -10 H-130 Q-170 -10 -170 -50 V-210 Q-170 -250 -130 -250 Z" fill="#fbf4dc" stroke="#05070f" strokeWidth={9} />
    <PersoFace look={MAMIE} x={0} y={-20} echelle={0.3} parle />
  </g>
);

// Une croix rouge qui se trace.
const Croix: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly t: number }> = ({ x, y, r, t }) => (
  <g stroke={NUIT.rouge} strokeWidth={r * 0.22} strokeLinecap="round">
    <path d={`M${x - r} ${y - r} l${2 * r * Math.min(1, t * 2)} ${2 * r * Math.min(1, t * 2)}`} />
    {t > 0.5 ? <path d={`M${x + r} ${y - r} l${-2 * r * (t - 0.5) * 2} ${2 * r * (t - 0.5) * 2}`} /> : null}
  </g>
);

// 1. La règle : en Afrique du Sud, on ne dort pas près du sol. Les briques. Lui.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const t = entre(frame, 0, b[2], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 560 + t * 60, y: 1130, z: 1.25 + t * 0.25 }} fond={SOMBRE} vignette={0.45}>
        <Dehors id="r1" />
      </Cadre>
    );
  }
  if (i === 2) {
    const t = entre(frame, b[2] + 14, b[2] + 30, 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 500, y: 1180, z: entre(frame, b[2], b[3], 1.3, 1.42) }} fond={MUR} vignette={0.45}>
        <Chambre id="r2" />
        {/* une natte par terre, quelqu'un qui dort dessus */}
        <rect x={180} y={SOL - 26} width={640} height={26} rx={10} fill="#c9a24a" stroke="#2a1a10" strokeWidth={5} />
        <ellipse cx={290} cy={SOL - 44} rx={80} ry={26} fill="#fbf6ea" stroke="#2a1a10" strokeWidth={5} />
        <circle cx={300} cy={SOL - 84} r={52} fill={FILLE.peau} />
        <path d={`M250 ${SOL - 100} Q300 ${SOL - 160} 352 ${SOL - 100} Q300 ${SOL - 124} 250 ${SOL - 100} Z`} fill={FILLE.cheveux} />
        <path d={`M278 ${SOL - 78} q10 8 20 0 M312 ${SOL - 78} q10 8 20 0`} stroke="#2a1a10" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M340 ${SOL - 26} Q380 ${SOL - 130} 560 ${SOL - 110} Q760 ${SOL - 100} 800 ${SOL - 26} Z`} fill="#2f6f8a" stroke="#12202a" strokeWidth={5} />
        <Nuit />
        <Croix x={500} y={SOL - 110} r={150} t={t} />
      </Cadre>
    );
  }
  if (i === 3) {
    const n = Math.min(4, Math.floor(entre(frame, b[3] + 4, b[4] - 10, 0, 4.99)));
    const pas = (b[4] - 14 - b[3]) / 5;
    const saut = -Math.max(0, 14 - (((frame - b[3] - 4) % pas) / pas) * 40) * (n < 4 || frame < b[4] - 6 ? 1 : 0);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 460, y: 1120, z: 1.15 }} fond={MUR} vignette={0.45}>
        <Chambre id="r3" />
        <Lit x={LIT} briques={[n, n]} saut={[0, saut]} />
        <Nuit force={0.7} />
      </Cadre>
    );
  }
  if (i <= 5) {
    const t = entre(frame, b[4], b[6], 0, 1);
    const nom = "LE TOKOLOSHE";
    const z = 1.45 + t * 0.4;
    return (
      <Cadre scene={s} nom="regle" camera={{ x: LIT, y: 1230 - t * 20, z }} fond={SOMBRE} vignette={0.6} flash={b[5]}>
        <Chambre id="r4" />
        <Lit x={LIT} />
        <Nuit force={1.25} />
        <rect x={LIT - 320} y={SOL - 250} width={640} height={250} fill="#000" opacity={0.55} />
        <Yeux x={LIT} y={SOL - 90} e={1.1} ouvert={entre(frame, b[5], b[5] + 8, 0, 1)} />
        <text x={LIT} y={1010} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={64} letterSpacing={4} fill={NUIT.rouge} stroke="#05070f" strokeWidth={10} paintOrder="stroke fill">
          {nom.slice(0, Math.round(entre(frame, b[5], b[5] + 12, 0, nom.length)))}
        </text>
      </Cadre>
    );
  }
  const t = entre(frame, b[6], durationInFrames, 0, 1);
  return (
    <Cadre scene={s} nom="regle" camera={{ x: 1140, y: 1080, z: 1.2 + t * 0.2 }} fond={SOMBRE} vignette={0.6}>
      <Chambre id="r5" porteOuverte={0.92} />
      <Nuit />
      {/* son ombre qui s'allonge sur le plancher */}
      <path d={`M1130 ${SOL} L${900 - t * 120} ${SOL + 240} L${1080 - t * 60} ${SOL + 250} L1230 ${SOL} Z`} fill="#000" opacity={0.45} />
      <Tok x={1180} y={SOL} e={0.62} yeux={entre(frame, b[6] + 16, b[6] + 22, 0, 1)} />
    </Cadre>
  );
};

// 2. L'arrivée : quatorze ans, chez sa grand-mère, un lit si haut qu'il faut une chaise.
export const Arrivee: React.FC = () => {
  const s = voix.arrivee;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="arrivee" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.05, 1.2) }} fond={MUR} vignette={0.3}>
        <Chambre id="a1" jour />
        <PersoFace look={FILLE} x={540} y={1480} echelle={1.3} sourire={1} regard={[4, -2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    const t = entre(frame, b[1], b[2] - 8, 0, 1);
    return (
      <Cadre scene={s} nom="arrivee" camera={{ x: 520, y: 1160, z: entre(frame, b[1], b[2], 1.2, 1.3) }} fond={SOMBRE} vignette={0.3}>
        <Dehors id="a2" aube={1} fenetre={false} />
        <PersoProfil look={MAMIE} x={560} y={1400} echelle={0.72} miroir jupe brasLeve={t * 0.6} />
        <PersoProfil look={FILLE} x={120 + t * 280} y={1400} echelle={0.7} marche={t < 1 ? 1 : 0} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="arrivee" camera={{ x: 520, y: entre(frame, b[2], b[3], 1160, 1080), z: 1.1 }} fond={MUR} vignette={0.3}>
        <Chambre id="a3" jour />
        <Lit x={LIT} />
        <PersoProfil look={FILLE} x={900} y={SOL} echelle={0.62} miroir tete={-22} />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4] - 6, 0, 1);
    return (
      <Cadre scene={s} nom="arrivee" camera={{ x: 640, y: 1090, z: 1.25 }} fond={MUR} vignette={0.3}>
        <Chambre id="a4" jour />
        <Lit x={LIT} />
        <Chaise x={880} />
        <PersoProfil look={FILLE} x={960 - t * 90} y={SOL - Math.min(1, t * 2.2) * 166} echelle={0.62} miroir marche={t < 0.9 ? 1 : 0} brasLeve={t * 0.7} />
      </Cadre>
    );
  }
  if (i === 4) {
    const k = Math.min(4, 1 + Math.floor(entre(frame, b[4] + 6, b[5] - 6, 0, 3.99)));
    return (
      <Cadre scene={s} nom="arrivee" camera={{ x: 230, y: 1290, z: entre(frame, b[4], b[5], 2.1, 2.3) }} fond={MUR} vignette={0.3}>
        <Chambre id="a5" jour />
        <Lit x={LIT} rouge={[k, undefined]} />
        <text x={330} y={SOL - (k - 1) * 44 - 8} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={50} fill={NUIT.rouge} stroke="#2a1a10" strokeWidth={8} paintOrder="stroke fill">
          {k}
        </text>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="arrivee" camera={{ x: 540, y: 820, z: entre(frame, b[5], durationInFrames, 1.15, 1.3) }} fond={MUR} vignette={0.3}>
      <Chambre id="a6" jour />
      <PersoFace look={FILLE} x={540} y={1480} echelle={1.3} sourire={1} regard={[12, -14]} tete={8} />
    </Cadre>
  );
};

// 3. La nuit : elle se réveille, ça gratte sous le lit, la couverture glisse.
export const NuitScene: React.FC = () => {
  const s = voix.nuit;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    const ouvre = entre(frame, b[0] + 16, b[0] + 20, 1, 0);
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 330, y: 960, z: entre(frame, 0, b[1], 1.6, 1.8) }} fond={SOMBRE} vignette={0.6}>
        <Chambre id="n1" />
        <Lit x={LIT} occupante={<Assise yeuxFermes={ouvre} peur={(1 - ouvre) * 0.35} />} />
        <Nuit />
      </Cadre>
    );
  }
  if (i === 1) {
    const n = entre(frame, b[1], b[2], 0, 4);
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: LIT + Math.sin(frame * 1.7) * 3, y: 1230, z: 1.5 }} fond={SOMBRE} vignette={0.6}>
        <Chambre id="n2" />
        <Lit x={LIT} />
        <Nuit force={1.2} />
        <Griffures n={n} />
      </Cadre>
    );
  }
  if (i === 2) {
    const t = entre(frame, b[2], b[3], 0, 1);
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 400, y: 980 + t * 230, z: 1.5 }} fond={SOMBRE} vignette={0.6}>
        <Chambre id="n3" />
        <Lit x={LIT} occupante={<Assise peur={0.6} regard={[4, 12]} />} />
        <Nuit />
        <Griffures n={4 + t * 2} />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4], 0, 0.55);
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 540, y: 1110, z: 1.3 }} fond={SOMBRE} vignette={0.6}>
        <Chambre id="n4" />
        <Lit x={LIT} glisse={t} occupante={<Assise peur={0.7} regard={[12, 8]} />} />
        <Nuit />
      </Cadre>
    );
  }
  const t = entre(frame, b[4], durationInFrames - 6, 0, 1);
  return (
    <Cadre scene={s} nom="nuit" camera={{ x: 600, y: 1240, z: entre(frame, b[4], durationInFrames, 1.7, 1.9) }} fond={SOMBRE} vignette={0.6}>
      <Chambre id="n5" />
      <Lit x={LIT} glisse={0.55 + t * 0.45} />
      <Nuit />
      <Main x={entre(frame, b[4] + 10, b[4] + 26, 330, 470)} y={SOL - 34} e={0.9} />
    </Cadre>
  );
};

// 4. Ce que sa grand-mère avait dit : trop petit pour grimper ; tant que tes pieds ne touchent pas le sol…
export const Mamie: React.FC = () => {
  const s = voix.mamie;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.05, 1.18) }} fond={MUR} vignette={0.35}>
        <Chambre id="g1" jour />
        <PersoFace look={MAMIE} x={540} y={1480} echelle={1.3} parle regard={[0, 2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    const t = entre(frame, b[1], b[1] + 14, 0, 1);
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 660, y: 1150, z: 1.45 }} fond={SOMBRE} vignette={0.55}>
        <Chambre id="g2" />
        <Lit x={LIT} />
        <Nuit />
        <Tok x={900} y={SOL} e={0.5} bras={t * (0.8 + Math.sin(frame / 3) * 0.2)} miroir />
        {/* jusqu'où il arrive */}
        <path d={`M790 ${SOL - 170} H1010`} stroke={NUIT.rouge} strokeWidth={8} strokeDasharray="18 14" opacity={t} />
        <path d={`M960 ${SOL - 180} V${dessusLit(4) + 10} m-16 26 l16 -26 l16 26`} stroke={NUIT.rouge} strokeWidth={8} fill="none" strokeLinecap="round" opacity={entre(frame, b[1] + 20, b[1] + 30, 0, 1)} />
      </Cadre>
    );
  }
  if (i === 2) {
    const p = (frame - b[2]) % 24;
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 480, y: 1110, z: 1.2 }} fond={SOMBRE} vignette={0.55}>
        <Chambre id="g3" />
        <Lit x={LIT} occupante={<Assise peur={0.4} regard={[10, 10]} />} />
        <Nuit />
        <Yeux x={LIT + 60} y={SOL - 80} e={0.8} />
        <g transform={`translate(830 ${dessusLit(4) + 40 + p * 4})`} opacity={1 - p / 30}>
          <path d="M0 0 V150 M-44 104 L0 160 L44 104" stroke={NUIT.rouge} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 540, y: entre(frame, b[3], b[4], 840, 900), z: entre(frame, b[3], b[4], 1.25, 1.6) }} fond={MUR} vignette={0.45}>
        <Chambre id="g4" jour />
        <PersoFace look={MAMIE} x={540} y={1480} echelle={1.3} regard={[0, 0]} tete={-3} />
      </Cadre>
    );
  }
  if (i === 4) {
    const bal = Math.sin(frame / 7) * 10;
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 520, y: 1290, z: entre(frame, b[4], b[5], 1.6, 1.75) }} fond={SOMBRE} vignette={0.5}>
        <Chambre id="g5" />
        <Lit x={LIT} couverture={false} />
        {/* deux jambes qui pendent au bord du lit */}
        {[470, 560].map((jx, k) => (
          <g key={jx} transform={`rotate(${k === 0 ? bal : bal * 0.6 - 4} ${jx} ${dessusLit(4)})`}>
            <rect x={jx - 22} y={dessusLit(4) - 10} width={44} height={170} rx={20} fill={FILLE.peau} />
            <ellipse cx={jx + 12} cy={dessusLit(4) + 166} rx={40} ry={22} fill={FILLE.peau} />
          </g>
        ))}
        <rect x={420} y={dessusLit(4) - 40} width={200} height={50} rx={18} fill={FILLE.pantalon} />
        <Nuit force={0.8} />
        <path d={`M300 ${SOL - 4} H760`} stroke={NUIT.rouge} strokeWidth={10} strokeDasharray="22 16" />
        <path d={`M650 ${dessusLit(4) + 196} V${SOL - 16} m-16 -26 l16 26 l16 -26 M634 ${dessusLit(4) + 222} l16 -26 l16 26`} stroke={NUIT.rouge} strokeWidth={8} fill="none" strokeLinecap="round" />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="mamie" camera={{ x: LIT, y: 1130, z: entre(frame, b[5], durationInFrames, 1.25, 1.38) }} fond={SOMBRE} vignette={0.55}>
      <Chambre id="g6" />
      <Lit x={LIT} occupante={<Assise peur={0.2} regard={[0, 10]} />} />
      <Nuit />
      <Tok x={LIT + 40} y={SOL} e={0.5} bras={0.55 + Math.sin(frame / 4) * 0.15} />
    </Cadre>
  );
};

// 5. L'épreuve : le lit bouge, la voix de sa grand-mère monte d'en dessous… mais sa grand-mère ronfle à côté.
export const Epreuve: React.FC = () => {
  const s = voix.epreuve;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const coup = (de: number) => {
    const t = frame - de;
    return t >= 0 && t < 8 ? -Math.sin((t / 8) * Math.PI) * 18 : 0;
  };
  if (i <= 1) {
    const s1 = coup(b[1] + 2) + coup(b[1] + 14);
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 480, y: 1090, z: entre(frame, 0, b[2], 1.25, 1.35) }} fond={SOMBRE} vignette={0.6} secousses={[b[1] + 2, b[1] + 14]}>
        <Chambre id="e1" />
        <Lit x={LIT} glisse={1} saut={[s1 * 0.6, s1]} occupante={<Assise peur={i === 0 ? 0.6 : 1} regard={[10, 12]} mains={i === 0 ? 0.25 : 0.5} />} />
        <Nuit />
      </Cadre>
    );
  }
  if (i === 2 || i === 3) {
    const gauche = i === 2;
    const s1 = coup(b[i] + 3);
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: gauche ? 220 : 680, y: 1280, z: 2.1 }} fond={SOMBRE} vignette={0.6} secousses={[b[i] + 3]}>
        <Chambre id="e2" />
        <Lit x={LIT} glisse={gauche ? 0 : 1} couverture={!gauche} saut={[0, s1]} />
        <Nuit />
        {frame >= b[i] + 3 && frame < b[i] + 14 ? (
          <g stroke="#f4efe2" strokeWidth={8} strokeLinecap="round">
            <path d={`M${gauche ? 300 : 600} ${SOL - 200} l${gauche ? 40 : -40} -30 M${gauche ? 310 : 590} ${SOL - 160} l${gauche ? 50 : -50} 0 M${gauche ? 300 : 600} ${SOL - 120} l${gauche ? 40 : -40} 30`} />
          </g>
        ) : null}
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: LIT, y: 1220, z: entre(frame, b[4], b[5], 1.45, 1.6) }} fond={SOMBRE} vignette={0.65}>
        <Chambre id="e4" />
        <Lit x={LIT} glisse={1} />
        <Nuit force={1.25} />
        <rect x={LIT - 320} y={SOL - 250} width={640} height={250} fill="#000" opacity={0.5} />
        <Ondes x={LIT} y={SOL - 60} depuis={b[4] + 4} />
      </Cadre>
    );
  }
  if (i === 5) {
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 460, y: 1040, z: entre(frame, b[5], b[6], 1.4, 1.5) }} fond={SOMBRE} vignette={0.6}>
        <Chambre id="e5" />
        <Lit x={LIT} glisse={1} occupante={<Assise peur={0.8} regard={[8, 14]} mains={0.4} />} />
        <Nuit />
        <g opacity={entre(frame, b[5] + 4, b[5] + 10, 0, 1)}>
          <BulleMamie x={640} y={SOL - 260} e={0.95} />
        </g>
      </Cadre>
    );
  }
  if (i === 6) {
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: LIT, y: 1230, z: entre(frame, b[6], b[7], 1.6, 1.95) }} fond={SOMBRE} vignette={0.65} flash={b[6]}>
        <Chambre id="e6" />
        <Lit x={LIT} glisse={1} />
        <Nuit force={1.3} />
        <rect x={LIT - 320} y={SOL - 250} width={640} height={250} fill="#000" opacity={0.6} />
        <Yeux x={LIT - 40} y={SOL - 100} e={1.15} regard={Math.sin(frame / 6) * 3} />
        {/* un sourire trop large */}
        <path d={`M${LIT - 110} ${SOL - 44} Q${LIT - 40} ${SOL - 10} ${LIT + 30} ${SOL - 44}`} stroke="#ffdf5a" strokeWidth={7} fill="none" strokeLinecap="round" opacity={entre(frame, b[6] + 10, b[6] + 18, 0, 0.9)} />
      </Cadre>
    );
  }
  if (i === 7) {
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 380, y: 1010, z: entre(frame, b[7], b[8], 1.4, 1.5) }} fond={SOMBRE} vignette={0.5}>
        <Chambre id="e7" />
        <Lit x={LIT} occupante={<PersoFace look={MAMIE} x={-150} y={12} echelle={0.42} yeuxFermes={1} tete={-8} />} />
        <Nuit force={0.85} />
        <Ronfle x={380} y={dessusLit(4) - 220} />
      </Cadre>
    );
  }
  if (i === 8) {
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: entre(frame, b[8], b[9], 900, 1080), y: 1060, z: 1.2 }} fond={SOMBRE} vignette={0.6}>
        <Chambre id="e8" porteOuverte={0.45} />
        <Lit x={LIT} glisse={1} occupante={<Assise peur={1} regard={[14, 0]} mains={0.5} />} />
        <Nuit />
        <Ronfle x={1200} y={SOL - 330} dx={-34} />
      </Cadre>
    );
  }
  const t = entre(frame, b[9], durationInFrames, 0, 1);
  return (
    <Cadre scene={s} nom="epreuve" camera={{ x: 480, y: 1080, z: 1.3 - t * 0.12 }} fond={SOMBRE} vignette={0.6}>
      <Chambre id="e9" aube={entre(t, 0.35, 1, 0, 1)} />
      <Lit x={LIT} glisse={1} occupante={<Assise peur={0.6} yeuxFermes={1} mains={0.5} />} />
      <Nuit force={1 - entre(t, 0.4, 1, 0, 0.6)} />
      <Yeux x={LIT + 20} y={SOL - 90} e={0.8} ouvert={entre(t, 0.45, 0.7, 1, 0)} />
    </Cadre>
  );
};

// 6. Le matin : le coq chante, plus rien sous le lit.
export const Matin: React.FC = () => {
  const s = voix.matin;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="matin" camera={{ x: 680, y: 1090, z: entre(frame, 0, b[1], 1.35, 1.5) }} fond={SOMBRE} vignette={0.3}>
        <Dehors id="m1" aube={1} coq={1} fenetre={false} />
        <Ondes x={760} y={920} depuis={4} couleur="#fffdf4" />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="matin" camera={{ x: LIT, y: 1230, z: 1.5 }} fond={MUR} vignette={0.4}>
        <Chambre id="m2" aube={1} />
        <Lit x={LIT} glisse={1} />
        <Nuit force={0.35} />
        <Griffures n={6} couleur="#3a2418" />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="matin" camera={{ x: 480, y: 1090, z: entre(frame, b[2], durationInFrames, 1.2, 1.3) }} fond={MUR} vignette={0.35}>
      <Chambre id="m3" jour />
      <Lit x={LIT} glisse={1} occupante={<Assise peur={0.3} regard={[6, 14]} />} />
      <Griffures n={6} couleur="#3a2418" />
    </Cadre>
  );
};

// 7. L'épilogue : la grand-mère regarde le sol, revient avec quatre briques. Il en avait retiré une.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames, fps } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 560, y: 1090, z: entre(frame, 0, b[1], 1.15, 1.22) }} fond={MUR} vignette={0.35}>
        <Chambre id="p1" jour />
        <Lit x={LIT} glisse={1} occupante={<Assise peur={0.2} regard={[14, 4]} />} />
        <PersoProfil look={MAMIE} x={940} y={SOL} echelle={0.72} miroir jupe tete={24} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 850, z: entre(frame, b[1], b[2], 1.2, 1.4) }} fond={MUR} vignette={0.45}>
        <Chambre id="p2" jour />
        <PersoFace look={MAMIE} x={540} y={1480} echelle={1.3} regard={[-4, 14]} tete={4} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[3], 1.1, 1.2) }} fond={MUR} vignette={0.4}>
        <Chambre id="p3" jour />
        <PersoFace look={FILLE} x={540} y={1480} echelle={1.3} peur={0.35} regard={[12, 2]} />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4] - 4, 0, 1);
    const gx = 1240 - t * 380;
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 760, y: 1090, z: 1.2 }} fond={MUR} vignette={0.35}>
        <Chambre id="p4" jour porteOuverte={0.9} />
        <Lit x={LIT} glisse={1} />
        <PersoProfil look={MAMIE} x={gx} y={SOL} echelle={0.72} miroir jupe marche={t < 1 ? 1 : 0} brasLeve={0.75} vitesse={7} />
        {/* les quatre briques dans ses bras */}
        {[0, 1, 2, 3].map((k) => (
          <Brique key={k} x={gx - 190 + (k % 2) * 8} y={SOL - 150 - k * 44} l={110} />
        ))}
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: LIT, y: 1150, z: entre(frame, b[4], b[5], 1.2, 1.4) }} fond={SOMBRE} vignette={0.65}>
        <Chambre id="p5" />
        <Lit x={LIT} glisse={1} occupante={<Assise peur={0.6} yeuxFermes={1} mains={0.5} />} />
        <Nuit force={1.15} />
        <Yeux x={LIT - 120} y={SOL - 90} e={0.8} regard={-4} />
      </Cadre>
    );
  }
  // gros plan sur le pied du lit : la petite main prend la brique du haut
  const t = i === 5 ? 0 : entre(frame, b[6] + 8, b[6] + 34, 0, 1);
  const retiree = t > 0.2;
  const bx = 113 + (t > 0.2 ? (t - 0.2) * 420 : 0);
  const approche = i === 5 ? entre(frame, b[5], b[6], 0, 1) : 1;
  const fin = entre(frame, durationInFrames - 1.1 * fps, durationInFrames - 0.4 * fps, 0, 1);
  return (
    <Cadre scene={s} nom="epilogue" camera={{ x: 330, y: 1270, z: entre(frame, b[5], durationInFrames, 1.8, 2.0) }} fond={SOMBRE} vignette={0.65} secousses={i === 6 ? [b[6] + 8 + 6] : []} noir={fin}>
      <Chambre id="p6" />
      <Lit x={LIT} briques={retiree ? [3, 4] : [4, 4]} couverture={false} rouge={[retiree ? undefined : 4, undefined]} />
      {retiree ? <Brique x={bx} y={SOL - 132 + Math.min(132, (t - 0.2) * 260)} rouge /> : null}
      <Nuit force={1.1} />
      <Main x={(retiree ? bx + 124 : 237) + 62 + (1 - approche) * 220} y={SOL - 150 + (retiree ? Math.min(132, (t - 0.2) * 260) : 0)} e={0.8} miroir />
    </Cadre>
  );
};
