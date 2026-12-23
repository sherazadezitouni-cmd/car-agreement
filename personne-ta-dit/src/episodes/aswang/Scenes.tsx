import { useVideoConfig } from "remotion";
import { PersoFace, PersoProfil } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Cadre, entre, useBlocs } from "../../legendes/Moteur";
import { BolSel, Couchee, Dehors, Fil, Interieur, LOLA, NARRATRICE, Nuit, Oiseau, SOL, Sel, VOISINE } from "../../legendes/Philippines";
import { voix } from "../../voix/aswang";

// L'Heure des Légendes — l'Aswang (Philippines). Une fonction par scène de voix ;
// dans chaque scène, un plan ou une action par sous-titre (`i` = sous-titre en cours, `b[i]` = son image de début).

const SOMBRE = "#0a0e1f";
const BAMBOU = "#c9a865";
const VENTRE: readonly [number, number] = [600, SOL - 235];
const FENTE: readonly [number, number] = [470, 410];

// Le mot « TIK-TIK » qui flotte, plus ou moins fort.
const TikTik: React.FC<{ readonly x: number; readonly y: number; readonly taille: number; readonly opacite?: number }> = ({ x, y, taille, opacite = 1 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={taille} letterSpacing={6} fill="#f4efe2" stroke="#05070f" strokeWidth={taille / 8} paintOrder="stroke fill" opacity={opacite}>
    TIK-TIK
  </text>
);

// La voisine, avec la main devant la bouche (`main` 0 → 1) et, entre les doigts, la brûlure (`brule` 0 → 1).
const Voisine: React.FC<{ readonly x: number; readonly y: number; readonly e?: number; readonly sourire?: number; readonly main?: number; readonly brule?: number; readonly regard?: readonly [number, number] }> = ({
  x,
  y,
  e = 1.3,
  sourire = 1,
  main = 0,
  brule = 0,
  regard = [0, 0],
}) => (
  <g>
    <PersoFace look={VOISINE} x={x} y={y} echelle={e} sourire={sourire} regard={regard} />
    {main > 0 ? (
      <g transform={`translate(${x} ${y}) scale(${e})`} opacity={main}>
        <path d="M200 -40 Q240 -200 80 -360" stroke={VOISINE.haut} strokeWidth={62} strokeLinecap="round" fill="none" />
        {brule > 0 ? <path d="M-30 -372 Q0 -356 30 -372" stroke="#5a0a0a" strokeWidth={16} strokeLinecap="round" opacity={brule} /> : null}
        <g transform="translate(0 -368)">
          {[-48, -16, 16, 48].map((fx) => (
            <rect key={fx} x={fx - 13} y={-30} width={26} height={70} rx={13} fill={VOISINE.peau} stroke={VOISINE.peauOmbre} strokeWidth={4} />
          ))}
          <ellipse cx={70} cy={20} rx={40} ry={50} fill={VOISINE.peau} />
          {brule > 0 ? [-32, 0, 32].map((gx) => <rect key={gx} x={gx - 4} y={-6} width={8} height={30} rx={4} fill="#c0141a" opacity={brule} />) : null}
        </g>
      </g>
    ) : null}
  </g>
);

// 1. La règle.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const t = entre(frame, 0, b[2], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 560, y: 1080, z: 1.05 + t * 0.18 }} fond={SOMBRE} vignette={0.5}>
        <Dehors id="r1" />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[3], 1.15, 1.3) }} fond={SOMBRE} vignette={0.55}>
        <Interieur id="r2" />
        <Nuit />
        <PersoFace look={NARRATRICE} x={540} y={1480} echelle={1.3} peur={0.4} regard={[-14, -10]} />
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 960, z: 1.1 }} fond={SOMBRE} vignette={0.5}>
        <Dehors id="r3" oiseau={entre(frame, b[3], b[4], 120, 260)} oiseauE={0.4} />
        <TikTik x={540} y={760} taille={150} opacite={entre(frame, b[3], b[3] + 6, 0, 1)} />
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 1000, z: entre(frame, b[4], b[5], 1.1, 1.3) }} fond={SOMBRE} vignette={0.6}>
        <Dehors id="r4" />
        <TikTik x={540} y={760} taille={entre(frame, b[4], b[5] - 10, 110, 36)} opacite={entre(frame, b[4], b[5] - 6, 1, 0.2)} />
        <Oiseau x={720} y={930} e={entre(frame, b[4] + 20, b[5], 0.2, 1.1)} />
      </Cadre>
    );
  }
  if (i === 5) {
    const nom = "L'ASWANG";
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 820, z: 1.3 }} fond={SOMBRE} vignette={0.65} flash={b[5]}>
        <Dehors id="r5" />
        <Oiseau x={560} y={720} e={1.8} />
        <text x={540} y={520} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={70} letterSpacing={4} fill={NUIT.rouge} stroke="#05070f" strokeWidth={10} paintOrder="stroke fill">
          {nom.slice(0, Math.round(entre(frame, b[5], b[5] + 12, 0, nom.length)))}
        </text>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="regle" camera={{ x: 540, y: 820, z: entre(frame, b[6], durationInFrames, 1.1, 1.3) }} fond={BAMBOU} vignette={0.4}>
      <Interieur id="r6" jour />
      <Voisine x={540} y={1480} />
    </Cadre>
  );
};

// 2. Le village.
export const Village: React.FC = () => {
  const s = voix.village;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="village" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.05, 1.2) }} fond={BAMBOU} vignette={0.3}>
        <Interieur id="v1" jour />
        <PersoFace look={NARRATRICE} x={540} y={1480} echelle={1.3} sourire={1} regard={[4, -2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="village" camera={{ x: 540, y: 1180, z: entre(frame, b[1], b[2], 1.25, 1.35) }} fond={BAMBOU} vignette={0.3}>
        <Interieur id="v2" jour />
        <Couchee x={540} y={SOL} dort={false} bebe={0.6} />
      </Cadre>
    );
  }
  if (i === 2) {
    const t = entre(frame, b[2], b[3], 0, 1);
    return (
      <Cadre scene={s} nom="village" camera={{ x: 520, y: 1160, z: 1.15 }} fond={SOMBRE} vignette={0.3}>
        <Dehors id="v3" nuit={false} />
        <PersoProfil look={LOLA} x={300} y={1460} echelle={0.62} jupe />
        <PersoProfil look={NARRATRICE} x={80 + t * 120} y={1460} echelle={0.6} marche={t < 1 ? 1 : 0} />
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="village" camera={{ x: 540, y: 820, z: entre(frame, b[3], b[4], 1.1, 1.2) }} fond={BAMBOU} vignette={0.35}>
        <Interieur id="v4" jour />
        <Voisine x={540} y={1480} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="village" camera={{ x: 600, y: 1150, z: entre(frame, b[4], durationInFrames, 1.3, 1.45) }} fond={BAMBOU} vignette={0.4}>
      <Interieur id="v5" jour />
      <Couchee x={540} y={SOL} dort={false} />
      <PersoProfil look={VOISINE} x={820} y={SOL} echelle={0.7} miroir brasLeve={entre(frame, b[4], b[4] + 14, 0, 0.9)} tete={20} />
    </Cadre>
  );
};

// 3. Ce que la lola avait dit.
export const Lola: React.FC = () => {
  const s = voix.lola;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="lola" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.1, 1.22) }} fond={BAMBOU} vignette={0.4}>
        <Interieur id="l1" jour />
        <PersoFace look={LOLA} x={540} y={1480} echelle={1.3} regard={[-6, 4]} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="lola" camera={{ x: 820, y: 740, z: entre(frame, b[1], b[2], 2.0, 2.2) }} fond={BAMBOU} vignette={0.45}>
        <Interieur id="l2" />
        <Nuit force={0.6} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="lola" camera={{ x: 540, y: 1180, z: entre(frame, b[2], b[3], 1.9, 2.1) }} fond={BAMBOU} vignette={0.45}>
        <Interieur id="l3" />
        <BolSel x={540} y={SOL} />
        <Nuit force={0.5} />
      </Cadre>
    );
  }
  if (i === 3) {
    return (
      <Cadre scene={s} nom="lola" camera={{ x: 480, y: entre(frame, b[3], b[4], 900, 560), z: 1.5 }} fond={SOMBRE} vignette={0.6}>
        <Interieur id="l4" />
        <Nuit force={0.9} />
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="lola" camera={{ x: 500, y: 760, z: 1.4 }} fond={SOMBRE} vignette={0.65}>
        <Interieur id="l5" />
        <Nuit force={1} />
        <Fil de={FENTE} vers={[560, 1100]} t={entre(frame, b[4] + 4, b[5] - 4, 0, 1)} />
      </Cadre>
    );
  }
  const t = entre(frame, b[5], durationInFrames - 6, 0, 1);
  return (
    <Cadre scene={s} nom="lola" camera={{ x: 540, y: 1120, z: 1.7 }} fond={BAMBOU} vignette={0.45}>
      <Interieur id="l6" />
      <BolSel x={540} y={SOL} />
      <Sel de={[540, SOL - 110]} vers={[540, 860]} t={t} />
      <Nuit force={0.5} />
    </Cadre>
  );
};

// 4. La nuit.
export const NuitScene: React.FC = () => {
  const s = voix.nuit;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 3) {
    const tailles = [130, 150, 80, 40];
    const loin = [0.25, 0.25, 0.6, 1.0];
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 540, y: 1000, z: 1.15 + i * 0.08 }} fond={SOMBRE} vignette={0.55}>
        <Dehors id={`n${i}`} oiseau={null} />
        <Oiseau x={300 + i * 90} y={600 + i * 120} e={loin[i]} />
        <TikTik x={540} y={760} taille={tailles[i]} opacite={i >= 2 ? 0.6 : 1} />
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 540, y: 820, z: entre(frame, b[4], b[5], 1.15, 1.35) }} fond={SOMBRE} vignette={0.65}>
        <Interieur id="n4" />
        <Nuit force={1.1} />
        <PersoFace look={NARRATRICE} x={540} y={1480} echelle={1.3} peur={0.9} regard={[0, -14]} />
      </Cadre>
    );
  }
  if (i === 5) {
    const t = frame - b[5];
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 480, y: 560, z: 1.5 }} fond={SOMBRE} vignette={0.65} secousses={[b[5] + 4]}>
        <Interieur id="n5" craque={t > 4 && t < 12 ? 10 : 0} />
        <Nuit force={1.1} />
      </Cadre>
    );
  }
  if (i === 6 || i === 7) {
    const t = i === 6 ? entre(frame, b[6], b[7], 0, 0.45) : entre(frame, b[7], b[8], 0.45, 0.97);
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 520, y: i === 6 ? 760 : 1150, z: i === 6 ? 1.3 : 1.1 }} fond={SOMBRE} vignette={0.65}>
        <Interieur id="n6" />
        <Couchee x={540} y={SOL} />
        <Nuit force={1.1} />
        <Fil de={FENTE} vers={VENTRE} t={t} />
      </Cadre>
    );
  }
  if (i === 8) {
    const t = entre(frame, b[8], b[8] + 18, 0, 1);
    return (
      <Cadre scene={s} nom="nuit" camera={{ x: 560, y: 1000, z: 1.1 }} fond={SOMBRE} vignette={0.6}>
        <Interieur id="n8" />
        <Couchee x={540} y={SOL} />
        <PersoProfil look={NARRATRICE} x={980} y={SOL} echelle={0.62} miroir brasLeve={0.4 + t * 0.6} peur={0.8} />
        <Nuit force={1} />
        <Fil de={FENTE} vers={VENTRE} t={0.97} />
        <Sel de={[880, SOL - 260]} vers={[480, 700]} t={t} />
      </Cadre>
    );
  }
  const t = entre(frame, b[9], b[9] + 16, 0, 1);
  return (
    <Cadre scene={s} nom="nuit" camera={{ x: 480, y: 620, z: entre(frame, b[9], durationInFrames, 1.4, 1.6) }} fond={SOMBRE} vignette={0.65} flash={b[9]} secousses={[b[9], b[9] + 10]}>
      <Interieur id="n9" craque={Math.sin(frame * 3) * 8} />
      <Nuit force={1.1} />
      <Fil de={FENTE} vers={VENTRE} t={0.97} recule={t} />
    </Cadre>
  );
};

// 5. Le matin.
export const Matin: React.FC = () => {
  const s = voix.matin;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="matin" camera={{ x: 760, y: 1200, z: entre(frame, 0, b[1], 1.3, 1.45) }} fond={SOMBRE} vignette={0.3}>
        <Dehors id="m1" aube={1} coq />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="matin" camera={{ x: 560, y: 1180, z: entre(frame, b[1], durationInFrames, 1.3, 1.4) }} fond={BAMBOU} vignette={0.3}>
      <Interieur id="m2" aube={1} />
      <Couchee x={540} y={SOL} bebe={1} />
      <Nuit force={0.2} />
    </Cadre>
  );
};

// 6. L'épilogue : la voisine.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames, fps } = useVideoConfig();
  const fin = entre(frame, durationInFrames - 1.1 * fps, durationInFrames - 0.4 * fps, 0, 1);
  if (i <= 1) {
    const t = entre(frame, 0, b[2], 0, 1);
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 520, y: 1160, z: 1.15 }} fond={SOMBRE} vignette={0.3}>
        <Dehors id="p1" nuit={false} />
        <PersoProfil look={VOISINE} x={1100 - t * 460} y={1460} echelle={0.62} miroir marche={t < 1 ? 1 : 0} brasLeve={0.6} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[3], 1.1, 1.25) }} fond={BAMBOU} vignette={0.4}>
        <Interieur id="p2" jour />
        <Voisine x={540} y={1480} sourire={0} main={entre(frame, b[2], b[2] + 10, 0, 1)} regard={[8, 2]} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 1000, z: i === 3 ? 2.2 : entre(frame, b[4], durationInFrames, 2.6, 3.2) }} fond={BAMBOU} vignette={0.6} noir={fin}>
      <Interieur id="p3" jour />
      <Voisine x={540} y={1480} sourire={0} main={1} brule={i === 3 ? 0.3 : 1} regard={[0, 0]} />
    </Cadre>
  );
};
