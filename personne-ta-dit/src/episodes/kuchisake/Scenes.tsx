import { useVideoConfig } from "remotion";
import { PersoFace, PersoProfil } from "../../legendes/Gens";
import { Bonbon, Cartable, Casiers, ECOLIERE, Ecole, Maison, Masquee, Nuit, OBAACHAN, PROF, Rue, SOL } from "../../legendes/Japon";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Cadre, entre, useBlocs } from "../../legendes/Moteur";
import { voix } from "../../voix/kuchisake";

// L'Heure des Légendes — Kuchisake-onna (Japon). Une fonction par scène de voix ;
// dans chaque scène, un plan ou une action par sous-titre (`i` = sous-titre en cours, `b[i]` = son image de début).

const SOMBRE = "#0b1030";
const INTERIEUR = "#cfc6b0";

// Une bulle de question.
const Bulle: React.FC<{ readonly x: number; readonly y: number; readonly texte: string; readonly e?: number }> = ({ x, y, texte, e = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <path d="M-150 -150 H150 Q190 -150 190 -110 V-40 Q190 0 150 0 H40 L-10 60 L0 0 H-150 Q-190 0 -190 -40 V-110 Q-190 -150 -150 -150 Z" fill="#fbf4dc" stroke="#05070f" strokeWidth={9} />
    <text x={0} y={-48} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={90} fill={NUIT.rouge}>
      {texte}
    </text>
  </g>
);

// Une croix ou un rond qui se dessine (non / oui).
const Signe: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly t: number; readonly croix: boolean }> = ({ x, y, r, t, croix }) =>
  croix ? (
    <g stroke={NUIT.rouge} strokeWidth={r * 0.22} strokeLinecap="round">
      <path d={`M${x - r} ${y - r} l${2 * r * Math.min(1, t * 2)} ${2 * r * Math.min(1, t * 2)}`} />
      {t > 0.5 ? <path d={`M${x + r} ${y - r} l${-2 * r * (t - 0.5) * 2} ${2 * r * (t - 0.5) * 2}`} /> : null}
    </g>
  ) : (
    <circle cx={x} cy={y} r={r} fill="none" stroke="#3be28a" strokeWidth={r * 0.2} strokeDasharray={`${2 * Math.PI * r * t} 9999`} transform={`rotate(-90 ${x} ${y})`} />
  );

// 1. La règle.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const t = entre(frame, 0, b[2], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540 + t * 40, y: 1060, z: 1.05 + t * 0.15 }} fond={SOMBRE} vignette={0.5}>
        <Rue id="r1" />
        <Nuit force={0.6} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 620, y: 880, z: entre(frame, b[2], b[3], 1.25, 1.4) }} fond={SOMBRE} vignette={0.55}>
        <Rue id="r2" />
        <Masquee x={620} y={SOL} e={1} regard={[0, 2]} />
        <Nuit force={0.5} />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 1090, z: 1.15 }} fond={SOMBRE} vignette={0.35}>
        <Ecole id="r3" />
        <PersoProfil look={PROF} x={200 + t * 380} y={SOL} echelle={0.62} marche={1} />
        {[0, 1, 2, 3].map((k) => (
          <PersoProfil key={k} look={ECOLIERE} x={20 + t * 380 - k * 120} y={SOL + (k % 2) * 30} echelle={0.42} marche={1} />
        ))}
      </Cadre>
    );
  }
  if (i <= 5) {
    const t = entre(frame, b[4], b[6], 0, 1);
    const nom = "KUCHISAKE-ONNA";
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 1000, z: 1.1 + t * 0.3 }} fond={SOMBRE} vignette={0.6} flash={b[5]}>
        <Rue id="r4" allume={0.6 + Math.sin(frame) * 0.4} />
        <g opacity={entre(frame, b[4] + 6, b[5], 0, 1)}>
          <Masquee x={640} y={SOL} e={0.75} />
        </g>
        <Nuit force={0.7} />
        <text x={540} y={640} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={70} letterSpacing={4} fill={NUIT.rouge} stroke="#05070f" strokeWidth={10} paintOrder="stroke fill">
          {nom.slice(0, Math.round(entre(frame, b[5], b[5] + 14, 0, nom.length)))}
        </text>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="regle" camera={{ x: 540, y: SOL - 760, z: entre(frame, b[6], durationInFrames, 3.2, 3.6) }} fond={SOMBRE} vignette={0.65}>
      <Rue id="r5" />
      <Masquee x={540} y={SOL} fente={entre(frame, b[6] + 10, b[6] + 30, 0, 1)} />
      <Nuit force={0.5} />
    </Cadre>
  );
};

// 2. Le retour seule.
export const Retour: React.FC = () => {
  const s = voix.retour;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="retour" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.05, 1.2) }} fond={INTERIEUR} vignette={0.3}>
        <Ecole id="t1" />
        <PersoFace look={ECOLIERE} x={540} y={1480} echelle={1.3} sourire={1} regard={[4, -2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    const t = entre(frame, b[1], b[2], 0, 1);
    return (
      <Cadre scene={s} nom="retour" camera={{ x: 540, y: 1090, z: 1.15 }} fond={SOMBRE} vignette={0.4}>
        <Ecole id="t2" soir={1} />
        {[0, 1, 2, 3].map((k) => (
          <PersoProfil key={k} look={k === 0 ? PROF : ECOLIERE} x={900 + t * 500 - k * 110} y={SOL} echelle={k === 0 ? 0.62 : 0.42} marche={1} />
        ))}
        <PersoProfil look={ECOLIERE} x={260} y={SOL} echelle={0.42} tete={-10} brasLeve={0.6} />
      </Cadre>
    );
  }
  if (i === 2) {
    const t = entre(frame, b[2], b[3], 0, 1);
    return (
      <Cadre scene={s} nom="retour" camera={{ x: 300 + t * 300, y: 1120, z: 1.25 }} fond={SOMBRE} vignette={0.5}>
        <Rue id="t3" lampe={1300} distributeur={null} />
        <PersoProfil look={ECOLIERE} x={260 + t * 300} y={SOL} echelle={0.5} marche={1} />
        <Nuit force={0.8} />
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="retour" camera={{ x: 600, y: entre(frame, b[3], b[4], 800, 1000), z: 1.2 }} fond={SOMBRE} vignette={0.5}>
        <Rue id="t4" allume={0.7 + 0.3 * Math.sin(frame * 0.8)} />
        <Nuit force={0.6} />
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="retour" camera={{ x: 520, y: 1060, z: entre(frame, b[4], b[5], 1.05, 1.15) }} fond={SOMBRE} vignette={0.55}>
        <Rue id="t5" />
        <Masquee x={640} y={SOL} e={0.75} />
        <PersoProfil look={ECOLIERE} x={170} y={SOL + 20} echelle={0.5} peur={0.6} />
        <Nuit force={0.6} />
      </Cadre>
    );
  }
  const t = entre(frame, b[5], durationInFrames, 0, 1);
  return (
    <Cadre scene={s} nom="retour" camera={{ x: 640, y: entre(t, 0, 1, SOL - 300, SOL - 740), z: 2.2 }} fond={SOMBRE} vignette={0.6}>
      <Rue id="t6" />
      <Masquee x={640} y={SOL} />
      <Nuit force={0.5} />
    </Cadre>
  );
};

// 3. Ce que sa grand-mère avait dit.
export const Mamie: React.FC = () => {
  const s = voix.mamie;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const visage = (parle: boolean, peur = 0) => (
    <Cadre scene={s} nom="mamie" camera={{ x: 540, y: 820, z: entre(frame, b[i], b[i + 1] ?? durationInFrames, 1.1, 1.22) }} fond={INTERIEUR} vignette={0.35}>
      <rect x={-900} y={-900} width={3000} height={2400} fill="#c9b48e" />
      <rect x={-900} y={1280} width={3000} height={900} fill="#8a6a42" />
      {[0, 1, 2, 3, 4].map((k) => (
        <rect key={k} x={-100 + k * 260} y={300} width={200} height={500} fill="#efe6cf" stroke="#5a4428" strokeWidth={10} />
      ))}
      <PersoFace look={OBAACHAN} x={540} y={1480} echelle={1.3} parle={parle} peur={peur} />
    </Cadre>
  );
  if (i === 0) {
    return visage(true);
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 540, y: 880, z: 1.3 }} fond={SOMBRE} vignette={0.55}>
        <Rue id="m1" />
        <Masquee x={540} y={SOL} />
        <Nuit force={0.6} />
        <g opacity={entre(frame, b[1] + 6, b[1] + 12, 0, 1)}>
          <Bulle x={760} y={640} texte="?" />
        </g>
      </Cadre>
    );
  }
  if (i === 2 || i === 3) {
    const t = entre(frame, b[i] + 4, b[i] + 22, 0, 1);
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 540, y: SOL - 760, z: 2.6 }} fond={SOMBRE} vignette={0.6} flash={i === 2 ? b[2] + 12 : undefined}>
        <Rue id="m2" />
        <Masquee x={540} y={SOL} main={i === 3 ? entre(frame, b[3] + 8, b[4], 0, 0.9) : 0} />
        <Nuit force={0.5} />
        <Signe x={i === 2 ? 700 : 380} y={SOL - 880} r={60} t={t} croix={i === 2} />
        <text x={i === 2 ? 700 : 380} y={SOL - 960} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={48} fill="#f4efe2" stroke="#05070f" strokeWidth={8} paintOrder="stroke fill">
          {i === 2 ? "NON" : "OUI"}
        </text>
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="mamie" camera={{ x: 540, y: 820, z: entre(frame, b[4], b[5], 1.15, 1.35) }} fond={INTERIEUR} vignette={0.5}>
        <rect x={-900} y={-900} width={3000} height={2400} fill="#c9b48e" />
        <PersoFace look={ECOLIERE} x={540} y={1480} echelle={1.3} peur={1} mains={0.6} regard={[0, 4]} />
      </Cadre>
    );
  }
  if (i === 5) {
    return visage(true);
  }
  const t = entre(frame, b[6], durationInFrames, 0, 1);
  return (
    <Cadre scene={s} nom="mamie" camera={{ x: 600, y: 1300, z: 1.45 }} fond={SOMBRE} vignette={0.55}>
      <Rue id="m3" />
      <g opacity={entre(t, 0.15, 0.4, 0, 1)}>
        <Masquee x={760} y={SOL} e={0.8} penche={-20} main={0.15} />
      </g>
      <Nuit force={0.45} />
      {[0, 1, 2, 3, 4].map((k) => (
        <Bonbon key={k} x={380 + k * 90} y={Math.min(SOL + 10 - (k % 2) * 20, 640 + (frame - b[6] - k * 5) * 34)} r={frame * 6 + k * 70} e={1.2} />
      ))}
    </Cadre>
  );
};

// 4. La question.
export const Question: React.FC = () => {
  const s = voix.question;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="question" camera={{ x: 480, y: 1000, z: entre(frame, 0, b[1], 1.2, 1.3) }} fond={SOMBRE} vignette={0.6}>
        <Rue id="q1" />
        <Masquee x={600} y={SOL} e={0.9} penche={entre(frame, 0, b[1] - 6, 0, -22)} />
        <PersoProfil look={ECOLIERE} x={330} y={SOL + 20} echelle={0.5} peur={0.8} tete={-22} />
        <Nuit force={0.6} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="question" camera={{ x: 560, y: SOL - 760, z: entre(frame, b[1], b[2], 2.6, 3.0) }} fond={SOMBRE} vignette={0.65}>
        <Rue id="q2" />
        <Masquee x={540} y={SOL} penche={-10} regard={[-3, 3]} />
        <Nuit force={0.45} />
      </Cadre>
    );
  }
  if (i === 2 || i === 3) {
    return (
      <Cadre scene={s} nom="question" camera={{ x: 540, y: 1050, z: 1.5 }} fond={SOMBRE} vignette={0.55} secousses={i === 3 ? [b[3] + 2] : []}>
        <Rue id="q3" />
        <Cartable x={540} y={1260} e={1.1} ouvert={i === 2 ? entre(frame, b[2], b[2] + 12, 0, 1) : 1} vide />
        <Nuit force={0.5} />
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="question" camera={{ x: 540, y: 820, z: entre(frame, b[4], b[5], 1.1, 1.25) }} fond={SOMBRE} vignette={0.55}>
        <Rue id="q4" />
        <Nuit force={0.5} />
        <PersoFace look={ECOLIERE} x={540} y={1480} echelle={1.3} peur={0.7} parle />
      </Cadre>
    );
  }
  if (i === 5 || i === 6) {
    return (
      <Cadre scene={s} nom="question" camera={{ x: 540, y: SOL - 740, z: i === 5 ? 2.4 : entre(frame, b[6], b[7], 2.4, 2.9) }} fond={SOMBRE} vignette={0.6}>
        <Rue id="q5" />
        <Masquee x={540} y={SOL} penche={i === 6 ? entre(frame, b[6], b[6] + 20, 0, 18) : 0} regard={[2, 2]} />
        <Nuit force={0.45} />
      </Cadre>
    );
  }
  const t = entre(frame, b[7], durationInFrames, 0, 1);
  return (
    <Cadre scene={s} nom="question" camera={{ x: 300 - t * 400, y: 1100, z: 1.3 }} fond={SOMBRE} vignette={0.55}>
      <Rue id="q6" />
      <Masquee x={640} y={SOL} e={0.75} penche={18} />
      <PersoProfil look={ECOLIERE} x={300 - t * 420} y={SOL + 20} echelle={0.5} marche={1} vitesse={2.6} miroir peur={1} />
      <Nuit force={0.6} />
    </Cadre>
  );
};

// 5. La maison.
export const Rentree: React.FC = () => {
  const s = voix.maison;
  const { b, i, frame } = useBlocs(s);
  if (i <= 1) {
    const t = entre(frame, 0, b[2] ?? 60, 0, 1);
    return (
      <Cadre scene={s} nom="maison" camera={{ x: 540 - t * 300, y: 1100, z: i === 0 ? 1.4 : 1.9 }} fond={SOMBRE} vignette={0.6}>
        <Rue id="h1" lampe={i === 0 ? 900 : 200} distributeur={i === 0 ? 300 : null} />
        <PersoProfil look={ECOLIERE} x={540 - t * 300} y={SOL + 20} echelle={0.5} marche={1} vitesse={2.6} miroir peur={1} />
        <Nuit force={0.7} />
      </Cadre>
    );
  }
  const coup = frame - b[2] - 8;
  return (
    <Cadre scene={s} nom="maison" camera={{ x: 540, y: 1080, z: 1.2 }} fond={SOMBRE} vignette={0.55} secousses={[b[2] + 8]}>
      <Maison porte={coup < 0 ? 0.5 : 0} secousse={coup >= 0 && coup < 6 ? -4 : 0} />
      <Nuit force={0.5} />
    </Cadre>
  );
};

// 6. L'épilogue : le casier.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames, fps } = useVideoConfig();
  const fin = entre(frame, durationInFrames - 1.1 * fps, durationInFrames - 0.4 * fps, 0, 1);
  if (i === 0) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 465, y: 980, z: entre(frame, 0, b[1], 1.0, 1.15) }} fond={INTERIEUR} vignette={0.35}>
        <Casiers ouvert={entre(frame, b[0] + 10, b[1] - 4, 0, 1)} bonbons={8} />
        <PersoProfil look={ECOLIERE} x={220} y={SOL} echelle={0.7} brasLeve={0.8} />
      </Cadre>
    );
  }
  if (i <= 2) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 465, y: SOL - 335, z: entre(frame, b[i], b[i + 1], i === 1 ? 2.6 : 3.0, i === 1 ? 2.9 : 3.3) }} fond={INTERIEUR} vignette={0.45}>
        <Casiers ouvert={1} bonbons={8} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="epilogue" camera={{ x: 465, y: SOL - 405, z: i === 3 ? 3.4 : entre(frame, b[4], durationInFrames, 4.2, 4.8) }} fond={INTERIEUR} vignette={0.6} noir={fin}>
      <Casiers ouvert={1} bonbons={8} mot={entre(frame, b[3], b[3] + 8, 0, 1)} />
    </Cadre>
  );
};
