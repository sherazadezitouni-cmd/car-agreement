import { useCurrentFrame, useVideoConfig } from "remotion";
import { PersoFace, PersoProfil } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Cadre, entre, useBlocs } from "../../legendes/Moteur";
import { BESTEFAR, Cheval, EAU, EauDevant, FILLETTE, FRERE, Lac, Notes, Nuit, SOL } from "../../legendes/Norvege";
import { voix } from "../../voix/nokken";

// L'Heure des Légendes — le Nøkken (Norvège). Une fonction par scène de voix ;
// dans chaque scène, un plan ou une action par sous-titre (`i` = sous-titre en cours, `b[i]` = son image de début).

const CIEL = "#a0b4c4";
const SOMBRE = "#0a0e1f";
const BOIS = "#8a5a36";

// L'intérieur du chalet (mur de rondins, fenêtre sur le lac de nuit).
const Chalet: React.FC = () => (
  <g>
    <rect x={-900} y={-900} width={3000} height={2400} fill={BOIS} />
    {Array.from({ length: 22 }, (_, k) => (
      <rect key={k} x={-900} y={-900 + k * 110} width={3000} height={96} rx={48} fill="#9a663e" stroke="#5a361e" strokeWidth={5} />
    ))}
    <g transform="translate(800 640)">
      <rect x={-150} y={-160} width={300} height={320} fill="#0c1630" stroke="#f4efe2" strokeWidth={18} />
      <circle cx={50} cy={-60} r={36} fill="#f1e9cf" />
      <path d="M0 -160 V160 M-150 0 H150" stroke="#f4efe2" strokeWidth={10} />
    </g>
  </g>
);

// Une couverture sur les épaules d'un personnage de face (à poser par-dessus PersoFace, mêmes x, y, échelle).
const Couverture: React.FC<{ readonly x: number; readonly y: number; readonly e: number }> = ({ x, y, e }) => {
  const frame = useCurrentFrame();
  const tremble = Math.sin(frame * 2.3) * 3;
  return (
    <g transform={`translate(${x + tremble} ${y}) scale(${e})`}>
      <path d="M-260 10 Q-270 -220 -150 -300 Q0 -250 150 -300 Q270 -220 260 10 Z" fill="#5a7a9a" stroke="#2a3a4a" strokeWidth={8} />
      <path d="M-240 -120 H240 M-250 -60 H250" stroke="#e9d27a" strokeWidth={14} strokeDasharray="30 20" />
    </g>
  );
};

// 1. La règle.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const t = entre(frame, 0, b[2], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 560 + t * 40, y: 1100, z: 1.05 + t * 0.15 }} fond={CIEL} vignette={0.4}>
        <Lac id="r1" soir={0.7} brume={0.3} />
        <Nuit force={0.4} />
      </Cadre>
    );
  }
  if (i === 2) {
    const t = entre(frame, b[2] + 6, b[3] - 10, 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 640, y: 1180, z: 1.6 }} fond={CIEL} vignette={0.4}>
        <Lac id="r2" soir={0.2} ondes={t >= 1 ? [760, 1300] : null} />
        {t < 1 ? (
          <g transform={`translate(${620 + t * 140} ${900 + t * 400 - Math.sin(t * Math.PI) * 160}) rotate(${t * 400})`}>
            <path d="M-50 0 H50" stroke="#e8ecf0" strokeWidth={8} strokeLinecap="round" />
            <circle cx={-44} cy={0} r={8} fill="none" stroke="#e8ecf0" strokeWidth={4} />
          </g>
        ) : null}
        <PersoProfil look={FILLETTE} x={440} y={SOL} echelle={0.7} brasLeve={1 - t * 0.5} />
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 760, y: 1250, z: entre(frame, b[3], b[4], 1.5, 1.7) }} fond={SOMBRE} vignette={0.6}>
        <Lac id="r3" soir={0.9} ondes={[820, 1320]} />
        <Nuit force={0.6} />
      </Cadre>
    );
  }
  if (i === 4) {
    const nom = "LE NØKKEN";
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 780, y: 1250, z: 1.6 }} fond={SOMBRE} vignette={0.65} flash={b[4]}>
        <Lac id="r4" soir={1} />
        <Nuit force={0.7} />
        {[-40, 40].map((ex) => (
          <ellipse key={ex} cx={820 + ex} cy={1330} rx={18} ry={9 * entre(frame, b[4], b[4] + 8, 0, 1)} fill="#e9f4d0" opacity={0.8} />
        ))}
        <text x={780} y={1000} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={60} letterSpacing={4} fill={NUIT.rouge} stroke="#05070f" strokeWidth={9} paintOrder="stroke fill">
          {nom.slice(0, Math.round(entre(frame, b[4], b[4] + 12, 0, nom.length)))}
        </text>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="regle" camera={{ x: 760, y: 1200, z: entre(frame, b[5], durationInFrames, 1.2, 1.4) }} fond={SOMBRE} vignette={0.6}>
      <Lac id="r5" soir={1} brume={0.4} ondes={[860, 1300]} />
      <Nuit force={0.6} />
    </Cadre>
  );
};

// 2. Le lac.
export const LacScene: React.FC = () => {
  const s = voix.lac;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="lac" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.05, 1.2) }} fond={CIEL} vignette={0.3}>
        <Lac id="l1" />
        <PersoFace look={FILLETTE} x={540} y={1480} echelle={1.3} sourire={1} regard={[4, -2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="lac" camera={{ x: 360, y: 1130, z: entre(frame, b[1], b[2], 1.1, 1.2) }} fond={CIEL} vignette={0.3}>
        <Lac id="l2" chalet />
        <PersoProfil look={BESTEFAR} x={260} y={SOL - 30} echelle={0.65} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="lac" camera={{ x: 300, y: 1120, z: 1.35 }} fond={CIEL} vignette={0.3}>
        <Lac id="l3" />
        <PersoProfil look={FILLETTE} x={180} y={SOL - 30} echelle={0.66} />
        <PersoProfil look={FRERE} x={360} y={SOL - 25} echelle={0.5} marche={Math.sin(frame / 10) > 0 ? 1 : 0} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="lac" camera={{ x: i === 3 ? 600 : 800, y: 1150, z: entre(frame, b[i], b[i + 1] ?? durationInFrames, 1.2, 1.35) }} fond={SOMBRE} vignette={0.55}>
      <Lac id={`l${i}`} soir={1} chalet={i === 3} />
      <Nuit force={0.5} />
      <Notes x={860} y={1200} />
    </Cadre>
  );
};

// 3. Ce que le grand-père avait dit.
export const Papi: React.FC = () => {
  const s = voix.papi;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0 || i === 4) {
    return (
      <Cadre scene={s} nom="papi" camera={{ x: 540, y: 820, z: entre(frame, b[i], b[i + 1], 1.1, 1.22) }} fond={BOIS} vignette={0.4}>
        <Chalet />
        <PersoFace look={BESTEFAR} x={540} y={1480} echelle={1.3} parle={i === 0} regard={[-4, 2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="papi" camera={{ x: 480, y: 1060, z: entre(frame, b[1], b[2], 1.2, 1.3) }} fond={CIEL} vignette={0.4}>
        <Lac id="p1" brume={0.3} />
        <g opacity={entre(frame, b[1], b[1] + 12, 0, 1)}>
          <Cheval x={430} y={SOL - 10} e={0.7} />
        </g>
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="papi" camera={{ x: 460, y: 1040, z: 1.3 }} fond={CIEL} vignette={0.4}>
        <Lac id="p2" brume={0.3} />
        <Cheval x={420} y={SOL - 10} e={0.7} cavalier={<PersoProfil look={FRERE} x={0} y={0} echelle={0.85} />} />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4], 0, 1);
    return (
      <Cadre scene={s} nom="papi" camera={{ x: 700, y: 1100, z: 1.15 }} fond={SOMBRE} vignette={0.5}>
        <Lac id="p3" soir={0.6} brume={0.3} ondes={t > 0.7 ? [980, 1420] : null} />
        <Cheval x={520 + t * 460} y={SOL - 10} e={0.7} pas={1} enfonce={Math.max(0, t - 0.3) * 600} cavalier={<PersoProfil look={FRERE} x={0} y={0} echelle={0.85} />} />
        <EauDevant x0={EAU + 110} niveau={SOL - 30} soir={0.6} />
        <Nuit force={0.4} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="papi" camera={{ x: 540, y: 820, z: entre(frame, b[5], durationInFrames, 1.15, 1.35) }} fond={CIEL} vignette={0.45}>
      <Lac id="p5" />
      <PersoFace look={FILLETTE} x={540} y={1480} echelle={1.3} parle peur={0.6} />
    </Cadre>
  );
};

// 4. Le cheval.
export const ChevalScene: React.FC = () => {
  const s = voix.cheval;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const frereDessus = <PersoProfil look={FRERE} x={0} y={0} echelle={0.85} peur={i >= 7 ? 1 : 0} />;
  if (i === 0) {
    return (
      <Cadre scene={s} nom="cheval" camera={{ x: 540, y: 1100, z: entre(frame, 0, b[1], 1.05, 1.2) }} fond={CIEL} vignette={0.4}>
        <Lac id="c0" brume={0.9} />
      </Cadre>
    );
  }
  if (i === 1 || i === 2) {
    return (
      <Cadre scene={s} nom="cheval" camera={i === 1 ? { x: 480, y: 1080, z: 1.2 } : { x: 650, y: SOL - 400, z: entre(frame, b[2], b[3], 2.2, 2.5) }} fond={CIEL} vignette={0.45}>
        <Lac id="c1" brume={0.7} />
        <Cheval x={440} y={SOL - 10} e={0.7} tete={i === 2 ? 8 : 0} />
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="cheval" camera={{ x: 460, y: 1060, z: 1.3 }} fond={CIEL} vignette={0.45}>
        <Lac id="c3" brume={0.6} />
        <Cheval x={440} y={SOL - 10} e={0.7} cavalier={frereDessus} />
        <PersoProfil look={FILLETTE} x={60} y={SOL - 30} echelle={0.62} peur={0.6} />
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="cheval" camera={{ x: 540, y: 820, z: entre(frame, b[4], b[5], 1.1, 1.2) }} fond={CIEL} vignette={0.4}>
        <Lac id="c4" brume={0.6} />
        <PersoFace look={FRERE} x={540} y={1480} echelle={1.3} sourire={1} parle />
      </Cadre>
    );
  }
  if (i >= 5 && i <= 7) {
    const debut = [0, 0, 0, 0, 0, 0, 0.35, 0.7][i];
    const t = debut + entre(frame, b[i], b[i + 1], 0, 0.3);
    const x = 460 + t * 380;
    const enfonce = Math.max(0, x - EAU - 40) * 0.6;
    return (
      <Cadre scene={s} nom="cheval" camera={{ x: 560 + t * 260, y: 1120, z: i === 7 ? 1.5 : 1.25 }} fond={CIEL} vignette={0.5} secousses={i === 6 ? [b[6] + 4] : []}>
        <Lac id={`c${i}`} brume={0.5} ondes={t > 0.2 ? [x + 60, SOL + 60] : null} />
        <Cheval x={x} y={SOL - 10} e={0.7} pas={1} enfonce={enfonce} cavalier={frereDessus} />
        <EauDevant x0={EAU + 110} niveau={SOL - 30} />
      </Cadre>
    );
  }
  if (i === 8) {
    return (
      <Cadre scene={s} nom="cheval" camera={{ x: 540, y: 820, z: entre(frame, b[8], b[9], 1.15, 1.35) }} fond={CIEL} vignette={0.55}>
        <Lac id="c8" brume={0.6} />
        <PersoFace look={FRERE} x={540} y={1480} echelle={1.3} peur={1} mains={0.5} regard={[0, 10]} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="cheval" camera={{ x: 540, y: 820, z: entre(frame, b[9], durationInFrames, 1.2, 1.5) }} fond={CIEL} vignette={0.55} flash={b[9] + 10} secousses={[b[9] + 10]}>
      <Lac id="c9" brume={0.5} />
      <PersoFace look={FILLETTE} x={540} y={1480} echelle={1.3} peur={1} parle />
    </Cadre>
  );
};

// 5. Il lâche.
export const Lache: React.FC = () => {
  const s = voix.lache;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="lache" camera={{ x: 820, y: 1120, z: 1.5 }} fond={CIEL} vignette={0.5}>
        <Lac id="h0" brume={0.5} />
        <Cheval x={820} y={SOL - 10} e={0.7} enfonce={150} tete={entre(frame, 0, 14, 0, -20)} cavalier={<PersoProfil look={FRERE} x={0} y={0} echelle={0.85} peur={1} />} />
        <EauDevant x0={EAU + 110} niveau={SOL - 30} />
      </Cadre>
    );
  }
  if (i === 1) {
    const t = entre(frame, b[1], b[1] + 14, 0, 1);
    return (
      <Cadre scene={s} nom="lache" camera={{ x: 700, y: 1120, z: 1.35 }} fond={CIEL} vignette={0.5} secousses={[b[1] + 12]}>
        <Lac id="h1" brume={0.5} ondes={t >= 1 ? [640, SOL + 60] : null} />
        <Cheval x={820} y={SOL - 10} e={0.7} enfonce={150} />
        <g transform={`translate(${720 - t * 120} ${SOL - 320 + t * 320}) rotate(${t * -70})`}>
          <PersoProfil look={FRERE} x={0} y={0} echelle={0.6} peur={1} />
        </g>
        <EauDevant x0={EAU + 110} niveau={SOL - 30} />
      </Cadre>
    );
  }
  const t = entre(frame, b[2], b[2] + 24, 0, 1);
  return (
    <Cadre scene={s} nom="lache" camera={{ x: 760, y: 1160, z: entre(frame, b[2], durationInFrames, 1.35, 1.5) }} fond={CIEL} vignette={0.5}>
      <Lac id="h2" brume={0.5} ondes={[900, SOL + 80]} />
      <Cheval x={880} y={SOL - 10} e={0.7} enfonce={150 + t * 500} tete={-20} />
      <EauDevant x0={EAU + 110} niveau={SOL - 30} />
      <PersoProfil look={FRERE} x={520} y={SOL} echelle={0.5} peur={1} />
    </Cadre>
  );
};

// 6. L'épilogue.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames, fps } = useVideoConfig();
  const fin = entre(frame, durationInFrames - 1.1 * fps, durationInFrames - 0.4 * fps, 0, 1);
  const z = i === 0 ? 1.1 : i === 1 ? 1.25 : i === 4 ? entre(frame, b[4], durationInFrames, 1.6, 2.0) : 1.35;
  return (
    <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: i === 4 ? 860 : 820, z }} fond={BOIS} vignette={0.5 + i * 0.05} noir={fin}>
      <Chalet />
      <Nuit force={0.4} />
      <PersoFace look={FRERE} x={540} y={1480} echelle={1.3} peur={i >= 3 ? 0.2 : 0.5} parle={i >= 2} regard={i >= 1 ? [0, 0] : [10, 6]} />
      <Couverture x={540} y={1480} e={1.3} />
    </Cadre>
  );
};
