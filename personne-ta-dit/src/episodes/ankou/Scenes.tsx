import { useVideoConfig } from "remotion";
import { Ankou, Charrette, Grincement, Interieur, Lande, PageLivre, policeLivre } from "../../legendes/Bretagne";
import { ENFANT, GRAND_MERE, PersoFace, PersoProfil } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Cadre, entre, useBlocs } from "../../legendes/Moteur";
import { voix } from "../../voix/ankou";

// Légendes du monde — épisode 2 : l'Ankou (Bretagne). Une fonction par scène de voix ; dans chaque scène,
// un plan ou une action par sous-titre (`i` = numéro du sous-titre en cours, `b[i]` = son image de début).

// Ce qu'on voit par la fenêtre de la maison (repère 320×420) : la route la nuit, et la charrette qui passe.
const DehorsNuit: React.FC<{ readonly charrette?: number; readonly tourne?: number; readonly yeux?: number }> = ({ charrette, tourne = 0, yeux = 0 }) => (
  <>
    <rect width={320} height={420} fill="#101a44" />
    <circle cx={250} cy={70} r={30} fill={NUIT.lune} />
    <path d="M0 260 Q160 200 320 250 L320 420 L0 420 Z" fill="#0b1230" />
    <rect x={0} y={330} width={320} height={90} fill="#1b2040" />
    {charrette === undefined ? null : <Charrette x={charrette} y={372} echelle={0.3} tourne={tourne} yeux={yeux} />}
  </>
);

// 1. La règle. La charrette passe au loin dans la nuit ; un volet se ferme ; l'Ankou en gros plan ; l'enfant, pas inquiet.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 2) {
    const avance = entre(frame, 0, b[3], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 500 + avance * 80, y: 1130, z: 1.3 + avance * 0.15 }} fond="#1b2040" vignette={0.45}>
        <Lande ambiance="nuit" id="r1" />
        <Charrette x={-150 + avance * 560} y={1440} echelle={0.7} couleur="#232a55" />
        {i === 2 ? <Grincement x={-200 + avance * 560} y={1350} /> : null}
      </Cadre>
    );
  }
  if (i === 3) {
    const ferme = entre(frame, b[3] + 4, b[3] + 16, 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 720, y: 760, z: 1.9 }} fond="#7a5239" secousses={[b[3] + 16]}>
        <Interieur id="r2" volets={ferme} rideau={1} lumiere={0.75} dehors={<DehorsNuit charrette={entre(frame, b[3], b[4], 40, 200)} />} />
      </Cadre>
    );
  }
  if (i <= 5) {
    const t = entre(frame, b[4], b[6], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 760, z: 1.05 + t * 0.2 }} fond="#060a1c" flash={b[4]}>
        <rect x={-600} y={-400} width={2280} height={2800} fill="#060a1c" />
        <circle cx={540} cy={620} r={330} fill="#1c2858" />
        <circle cx={540} cy={620} r={230} fill={NUIT.lune} opacity={0.9} />
        <Ankou x={520} y={1560} echelle={1.75} tourne={entre(frame, b[5], b[5] + 10, 0, 1)} yeux={entre(frame, b[5] + 8, b[5] + 14, 0, 1)} />
        <text x={540} y={300} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={150} letterSpacing={14} fill={NUIT.rouge}>
          {"L'ANKOU".slice(0, Math.round(entre(frame, b[4], b[4] + 12, 0, 7)))}
        </text>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="regle" camera={{ x: 540, y: 820, z: entre(frame, b[6], durationInFrames, 1.05, 1.2) }} fond="#7a5239">
      <Interieur id="r3" lumiere={1} rideau={0} />
      <PersoFace look={ENFANT} x={540} y={1500} echelle={1.3} sourire={1} regard={[6, -2]} tete={entre(frame, b[6], b[6] + 10, 0, 6)} />
    </Cadre>
  );
};

// 2. L'hiver chez la grand-mère : il arrive à la maison, elle l'attend à la porte.
export const Hiver: React.FC = () => {
  const s = voix.hiver;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const t = entre(frame, 0, durationInFrames, 0, 1);
  return (
    <Cadre scene={s} nom="hiver" camera={{ x: 420 + t * 160, y: 1000, z: 1.05 + t * 0.2 }} fond="#6e5a48">
      <Lande ambiance="crepuscule" id="h1" />
      <PersoProfil look={GRAND_MERE} x={770} y={1300} echelle={0.62} miroir jupe brasLeve={entre(frame, b[1], b[1] + 8, 0, 1) * (0.7 + Math.sin(frame / 3) * 0.3)} />
      <PersoProfil look={ENFANT} x={-60 + t * 680} y={1420} echelle={0.56} marche={entre(frame, b[2] + 10, durationInFrames - 6, 1, 0.2)} vitesse={4.4} />
    </Cadre>
  );
};

// 3. Le grincement : à table, il tend l'oreille ; puis il écarte le rideau.
export const Bruit: React.FC = () => {
  const s = voix.grincement;
  const { b, i, frame } = useBlocs(s);
  if (i <= 2) {
    const ecoute = entre(frame, 10, 24, 0, 1);
    return (
      <Cadre scene={s} nom="grincement" camera={{ x: 560, y: 900, z: 1.1 + i * 0.12 }} fond="#7a5239">
        <Interieur id="g1" lumiere={1} dehors={<DehorsNuit />} />
        <Grincement x={900} y={760} force={entre(frame, 6, 16, 0, 1)} />
        <PersoFace look={ENFANT} x={420} y={1520} echelle={1.15} peur={ecoute * 0.25} regard={[ecoute * 14, -4]} tete={ecoute * 7} />
      </Cadre>
    );
  }
  const ouvre = entre(frame, b[3] + 4, b[3] + 18, 0, 1);
  return (
    <Cadre scene={s} nom="grincement" camera={{ x: 720, y: 760, z: 1.7 + ouvre * 0.3 }} fond="#7a5239">
      <Interieur id="g2" lumiere={1} rideau={ouvre} dehors={<DehorsNuit charrette={-100} />} />
      <PersoProfil look={ENFANT} x={470} y={1320} echelle={0.95} brasLeve={ouvre} tete={-6} />
    </Cadre>
  );
};

// 4. Ce qu'il voit : la charrette, les chevaux, l'homme, la faux. Il tourne la tête… vers la fenêtre.
export const Vu: React.FC = () => {
  const s = voix.vu;
  const { b, i, frame } = useBlocs(s);
  if (i <= 4) {
    const avance = entre(frame, 0, b[4], 0, 1);
    // caméra : plan large, puis les chevaux, puis lui, puis la faux, puis son visage
    const cibles = [
      { x: 540, y: 1100, z: 1 },
      { x: 880, y: 1260, z: 1.7 },
      { x: 430, y: 980, z: 1.6 },
      { x: 560, y: 760, z: 2.2 },
      { x: 420, y: 800, z: 2.8 },
    ] as const;
    const c = cibles[i];
    return (
      <Cadre scene={s} nom="vu" camera={{ x: c.x, y: c.y, z: c.z + (frame - b[i]) * 0.003 }} fond="#1b2040" flash={b[4] + 8}>
        <Lande ambiance="nuit" id="v1" fenetre={false} />
        <Charrette x={380 + avance * 60} y={1440} echelle={1} couleur="#232a55" roule={entre(frame, b[4] - 10, b[4], 1, 0)} tourne={entre(frame, b[4] + 2, b[4] + 12, 0, 1)} yeux={entre(frame, b[4] + 10, b[4] + 16, 0, 1)} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="vu" camera={{ x: 540, y: 880, z: 1.25 }} fond="#7a5239" secousses={[b[5]]}>
      <Interieur id="v2" lumiere={0.9} rideau={1} dehors={<DehorsNuit charrette={150} tourne={1} yeux={1} />} />
      <PersoFace look={ENFANT} x={380} y={1520 + entre(frame, b[5] + 10, b[5] + 18, 0, 140)} echelle={1.2} peur={1} regard={[12, -6]} mains={entre(frame, b[5] + 4, b[5] + 12, 0, 0.7)} />
    </Cadre>
  );
};

// 5. La grand-mère : elle lâche son bol. « Est-ce qu'il t'a vu ? »
export const GrandMere: React.FC = () => {
  const s = voix.grandmere;
  const { b, i, frame } = useBlocs(s);
  if (i <= 1) {
    const chute = entre(frame, b[1], b[1] + 8, 0, 1);
    return (
      <Cadre scene={s} nom="grandmere" camera={{ x: 520, y: 1000, z: 1.2 }} fond="#4a3324" secousses={[b[1] + 8]}>
        <Interieur id="m1" lumiere={1} volets={0} rideau={0.2} />
        <PersoProfil look={ENFANT} x={300} y={1420} echelle={0.95} peur={0.8} brasLeve={0.5 + Math.sin(frame / 2) * 0.2} marche={entre(frame, 0, 12, 1, 0)} vitesse={3.6} />
        <PersoProfil look={GRAND_MERE} x={760} y={1420} echelle={1.08} miroir jupe brasLeve={0.6 * (1 - chute)} peur={chute} />
        {/* le bol */}
        {chute < 1 ? (
          <g transform={`translate(${640} ${1130 + chute * 270}) rotate(${chute * 70})`}>
            <path d="M-34 0 Q0 46 34 0 Z" fill="#e9e4d6" />
            <path d="M-34 0 H34" stroke="#2f5f8f" strokeWidth={8} />
          </g>
        ) : (
          <g fill="#e9e4d6">
            <path d="M590 1410 l40 -22 l10 22 Z" />
            <path d="M650 1412 l26 -30 l24 30 Z" />
            <path d="M710 1410 l30 -14 l6 14 Z" />
            <ellipse cx={650} cy={1414} rx={90} ry={8} fill="#8a5a3a" opacity={0.7} />
          </g>
        )}
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="grandmere" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[2] + 50, 1.15, 1.4) }} fond="#7a5239">
      <Interieur id="m2" lumiere={1} />
      <PersoFace look={GRAND_MERE} x={540} y={1500} echelle={1.3} peur={0.65} regard={[0, 4]} tete={-3} />
    </Cadre>
  );
};

const Mort: React.FC<{ readonly x: number; readonly y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-70 0 Q-60 -34 0 -38 Q60 -34 70 0 Z" fill="#cdbf9c" stroke="#3b2619" strokeWidth={5} />
    <circle cx={-46} cy={-22} r={14} fill="#cdbf9c" stroke="#3b2619" strokeWidth={5} />
  </g>
);

// 6. Le vieux livre : quatre gravures.
export const Livre: React.FC = () => {
  const s = voix.livre;
  const { b, i, frame } = useBlocs(s);
  const depuis = frame - b[i];
  const zoom = 1 + depuis * 0.0025;
  if (i === 0) {
    return (
      <Cadre scene={s} nom="livre" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 0.8, 1.05) }} fond="#2a1a10" vignette={0.75}>
        <PageLivre titre="An Ankou" numero="· I ·">
          <g transform="translate(40 80)">
            <Ankou x={480} y={1130} echelle={1.05} />
          </g>
          <text x={540} y={1200} textAnchor="middle" fontFamily={policeLivre} fontSize={50} fill="#3b2619">
            oberour ar marv
          </text>
        </PageLivre>
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="livre" camera={{ x: 540, y: 820, z: zoom }} fond="#2a1a10" vignette={0.75}>
        <PageLivre titre="La charrette" numero="· II ·">
          <path d="M150 1010 H930" stroke="#7a5a3a" strokeWidth={5} />
          <g transform={`translate(${entre(frame, b[1], b[2], -40, 40)} 0)`}>
            <Charrette x={430} y={1000} echelle={0.62} couleur="#3b2619" />
            {[0, 1, 2].map((k) => (
              <g key={k} opacity={entre(frame, b[1] + 6 + k * 9, b[1] + 12 + k * 9, 0, 1)}>
                <Mort x={300 + k * 70} y={868 - k * 6} />
              </g>
            ))}
          </g>
        </PageLivre>
      </Cadre>
    );
  }
  if (i <= 3) {
    const croix = entre(frame, b[3], b[3] + 8, 0, 1);
    return (
      <Cadre scene={s} nom="livre" camera={{ x: 540, y: 820, z: 1 + (frame - b[2]) * 0.002 }} fond="#2a1a10" vignette={0.75} flash={b[3]}>
        <PageLivre titre="Le grincement" numero="· III ·">
          <path d="M150 1010 H930" stroke="#7a5a3a" strokeWidth={5} />
          {/* la maison de la gravure */}
          <rect x={620} y={760} width={250} height={250} fill="#d8c9a4" stroke="#3b2619" strokeWidth={6} />
          <path d="M600 770 L745 640 L890 770 Z" fill="#b8a67c" stroke="#3b2619" strokeWidth={6} />
          <rect x={710} y={880} width={70} height={130} fill="#3b2619" />
          <Charrette x={entre(frame, b[2], b[2] + 30, 60, 300)} y={1000} echelle={0.5} couleur="#3b2619" roule={entre(frame, b[2] + 22, b[2] + 30, 1, 0)} />
          <Grincement x={250} y={920} couleur="#3b2619" force={entre(frame, b[2] + 6, b[2] + 14, 0, 1)} />
          <g opacity={croix} stroke={NUIT.rouge} strokeWidth={16} strokeLinecap="round">
            <path d="M745 500 V620 M700 540 H790" />
          </g>
        </PageLivre>
      </Cadre>
    );
  }
  const change = entre(frame, b[5], b[5] + 14, 0, 1);
  return (
    <Cadre scene={s} nom="livre" camera={{ x: 540, y: 820, z: 1 + (frame - b[4]) * 0.002 }} fond="#2a1a10" vignette={0.75} flash={b[5]}>
      <PageLivre titre="Le dernier mort" numero="· IV ·">
        {/* le calendrier */}
        <g transform="translate(250 560)">
          <rect x={-110} y={-110} width={220} height={250} fill="#f4ecd6" stroke="#3b2619" strokeWidth={6} />
          <rect x={-110} y={-110} width={220} height={60} fill={NUIT.rouge} />
          <text x={0} y={-66} textAnchor="middle" fontFamily={policeLivre} fontSize={44} fill="#f4ecd6">
            décembre
          </text>
          <text x={0} y={90} textAnchor="middle" fontFamily={policeLivre} fontSize={150} fill="#3b2619">
            31
          </text>
        </g>
        <path d="M150 1130 H930" stroke="#7a5a3a" strokeWidth={5} />
        {/* un homme… qui devient l'Ankou */}
        <g opacity={1 - change}>
          <circle cx={680} cy={720} r={54} fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
          <path d="M620 1120 Q610 840 680 800 Q750 840 740 1120 Z" fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
        </g>
        <g opacity={change}>
          <Ankou x={676} y={1120} echelle={0.9} tourne={1} yeux={change} />
        </g>
      </PageLivre>
    </Cadre>
  );
};

// 7. Elle ferme les volets, souffle la bougie. « Tu n'ouvres pas. »
export const Volets: React.FC = () => {
  const s = voix.volets;
  const { b, i, frame } = useBlocs(s);
  const ferme = entre(frame, 4, 14, 0, 1);
  const flamme = entre(frame, b[1] + 4, b[1] + 8, 1, 0);
  if (i === 0) {
    return (
      <Cadre scene={s} nom="volets" camera={{ x: 700, y: 780, z: 1.6 }} fond="#7a5239" secousses={[14]}>
        <Interieur id="o1" volets={ferme} rideau={1} lumiere={1} dehors={<DehorsNuit />} />
        <PersoProfil look={GRAND_MERE} x={440} y={1330} echelle={1.05} jupe brasLeve={1 - ferme * 0.3} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="volets" camera={{ x: 790, y: 1060, z: 1.9 }} fond="#7a5239">
        <Interieur id="o2" volets={1} rideau={0} bougie={flamme} lumiere={0.35 + flamme * 0.65} feu={0.5} />
        <PersoProfil look={GRAND_MERE} x={650} y={1560} echelle={1.05} jupe tete={8} />
        {flamme < 0.5 ? <path d={`M899 1040 q${10 + Math.sin(frame / 4) * 8} -40 0 -80`} stroke="#d9d4cf" strokeWidth={6} fill="none" opacity={0.6} /> : null}
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="volets" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[2] + 60, 1.2, 1.45) }} fond="#161022">
      <Interieur id="o3" volets={1} bougie={0} lumiere={0.3} feu={0.4} />
      <PersoFace look={GRAND_MERE} x={540} y={1500} echelle={1.3} peur={0.3} tete={entre(frame, b[2], b[2] + 8, 0, 4)} mains={0.35} />
    </Cadre>
  );
};

// La porte d'entrée, vue de l'intérieur, dans le noir. `lueur` : la lumière qui passe dessous. `ombre` : ce qui s'arrête derrière.
const PorteNuit: React.FC<{ readonly ombre: number; readonly coup: number }> = ({ ombre, coup }) => (
  <>
    <rect x={-600} y={-400} width={2280} height={2800} fill="#17111d" />
    <rect x={-600} y={1380} width={2280} height={1100} fill="#0e0a14" />
    <rect x={250} y={300} width={580} height={1090} fill="#2c1e15" />
    <g transform={`translate(${coup} 0)`}>
      <rect x={270} y={320} width={540} height={1070} fill="#3d2a1d" />
      <rect x={320} y={380} width={440} height={400} rx={10} fill="#33231a" />
      <rect x={320} y={850} width={440} height={470} rx={10} fill="#33231a" />
      <circle cx={760} cy={860} r={20} fill="#c9a24a" />
    </g>
    {/* le rai de lumière sous la porte, coupé par deux ombres */}
    <rect x={270} y={1380} width={540} height={14} fill="#c9d4ff" opacity={0.75} />
    <path d="M250 1394 L140 1700 L940 1700 L830 1394 Z" fill="#c9d4ff" opacity={0.1} />
    <rect x={360} y={1376} width={110} height={22} fill="#05050a" opacity={ombre} />
    <rect x={590} y={1376} width={110} height={22} fill="#05050a" opacity={ombre} />
  </>
);

// 8. Minuit : le grincement revient, s'arrête devant la porte. Trois coups. Une voix dit son prénom.
export const Minuit: React.FC = () => {
  const s = voix.minuit;
  const { b, i, frame } = useBlocs(s);
  const { fps } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="minuit" camera={{ x: 330, y: 420, z: entre(frame, 0, b[1], 2.4, 3) }} fond="#161022">
        <Interieur id="n1" volets={1} bougie={0} lumiere={0.35} feu={0.3} heure={entre(frame, 0, b[1], 11.97, 12)} />
      </Cadre>
    );
  }
  if (i <= 3) {
    // les trois coups : un toutes les 0,28 s à partir de « Trois coups »
    const coups = [0, 1, 2].map((k) => b[3] + Math.round(k * 0.28 * fps));
    let coup = 0;
    coups.concat([b[2]]).forEach((c) => {
      const t = frame - c;
      if (t >= 0 && t < 5) {
        coup = Math.sin((t / 5) * Math.PI) * 14;
      }
    });
    return (
      <Cadre scene={s} nom="minuit" camera={{ x: 540, y: 980, z: 1.05 + (i - 1) * 0.12 }} fond="#17111d" secousses={[b[2], ...coups]}>
        <PorteNuit ombre={entre(frame, b[1] + 6, b[1] + 22, 0, 1)} coup={coup} />
      </Cadre>
    );
  }
  const noms = [b[4] + 10, b[5] + 2, b[6] + 2];
  return (
    <Cadre scene={s} nom="minuit" camera={{ x: 540, y: 860, z: entre(frame, b[4], b[4] + 90, 1.15, 1.45) }} fond="#161022">
      <Interieur id="n2" volets={1} bougie={0} lumiere={0.28} feu={0.25} heure={0.05} />
      <PersoFace look={GRAND_MERE} x={760} y={1540} echelle={1.02} peur={0.5} regard={[-12, 0]} yeuxFermes={0} />
      <PersoFace look={ENFANT} x={400} y={1580} echelle={1.12} peur={1} regard={[14, -4]} mains={0.5} />
      {noms.map((n, k) => (
        <text
          key={k}
          x={540 + (k - 1) * 90}
          y={470 - k * 70 - (frame - n) * 0.8}
          textAnchor="middle"
          fontFamily={policeLivre}
          fontSize={64 + k * 8}
          fill="#c9d4ff"
          opacity={entre(frame, n, n + 6, 0, 0.9) * entre(frame, n + 26, n + 40, 1, 0)}
        >
          « Yann… »
        </text>
      ))}
    </Cadre>
  );
};

// 9. Le matin : la route vide, deux traces de roues… qui s'arrêtent devant la maison.
export const Matin: React.FC = () => {
  const s = voix.matin;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const traces = (
    <g stroke="#4a3a2c" strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.85}>
      <path d="M-600 1420 H770" />
      <path d="M-600 1540 H770" />
    </g>
  );
  if (i === 0) {
    return (
      <Cadre scene={s} nom="matin" camera={{ x: 540, y: 1000, z: entre(frame, 0, b[1], 1, 1.12) }} fond="#8a7358" vignette={0.3}>
        <Lande ambiance="matin" id="t1" fenetre={false} />
        {traces}
        <PersoProfil look={ENFANT} x={830} y={1310} echelle={0.56} miroir tete={6} />
      </Cadre>
    );
  }
  const suit = i === 1 ? entre(frame, b[1], b[2], -300, 300) : entre(frame, b[2], b[2] + 20, 300, 700);
  return (
    <Cadre scene={s} nom="matin" camera={{ x: suit, y: 1420, z: i === 3 ? entre(frame, b[3], durationInFrames, 2, 2.5) : 2 }} fond="#8a7358" vignette={0.35} flash={b[3]}>
      <Lande ambiance="matin" id="t2" fenetre={false} />
      {traces}
      {i === 3 ? (
        <g stroke={NUIT.rouge} strokeWidth={9} strokeLinecap="round" opacity={entre(frame, b[3] + 4, b[3] + 10, 0, 1)}>
          <path d="M800 1390 v60 M800 1510 v60" />
        </g>
      ) : null}
    </Cadre>
  );
};

// 10. Elle est morte cet hiver-là : le fauteuil vide, le calendrier, l'horloge, la page du livre.
export const Morte: React.FC = () => {
  const s = voix.morte;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="morte" camera={{ x: 620, y: 1200, z: entre(frame, 0, b[1], 1.7, 2) }} fond="#4a3324">
        <Interieur id="d1" lumiere={0.7} bougie={0} feu={0} heure={15} />
        {/* le fauteuil à bascule, son châle posé dessus */}
        <g transform={`rotate(${Math.sin(frame / 14) * 3} 620 1420)`}>
          <path d="M500 1420 Q620 1470 760 1420" stroke="#2a1a10" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M540 1410 V1040 M720 1410 V1180 M540 1240 H720" stroke="#3b2619" strokeWidth={18} strokeLinecap="round" />
          <rect x={530} y={1040} width={30} height={220} fill="#3b2619" />
          <path d="M524 1060 Q600 1040 640 1110 Q600 1220 530 1240 Z" fill="#6d3f6b" />
          <g stroke="#2a2a33" strokeWidth={6} fill="none">
            <circle cx={640} cy={1220} r={18} />
            <circle cx={684} cy={1220} r={18} />
            <path d="M658 1220 h8" />
          </g>
        </g>
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="morte" camera={{ x: 540, y: 880, z: entre(frame, b[1], b[2], 1, 1.15) }} fond="#2a1a10" flash={b[1]}>
        <rect x={-600} y={-400} width={2280} height={2800} fill="#2a1a10" />
        <rect x={240} y={480} width={600} height={720} fill="#f4ecd6" />
        <rect x={240} y={480} width={600} height={170} fill={NUIT.rouge} />
        <text x={540} y={600} textAnchor="middle" fontFamily={policeLivre} fontSize={110} fill="#f4ecd6">
          décembre
        </text>
        <text x={540} y={1080} textAnchor="middle" fontFamily={policeLivre} fontSize={430} fill="#2a1a10">
          31
        </text>
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="morte" camera={{ x: 330, y: 420, z: entre(frame, b[2], b[3], 2.5, 3.1) }} fond="#161022">
        <Interieur id="d2" lumiere={0.4} bougie={0} feu={0} volets={1} heure={entre(frame, b[2], b[3], 11.93, 11.98)} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="morte" camera={{ x: 540, y: 820, z: entre(frame, b[3], durationInFrames, 1, 1.12) }} fond="#2a1a10" vignette={0.75}>
      <PageLivre titre="Le dernier mort" numero="· IV ·">
        <text x={540} y={560} textAnchor="middle" fontFamily={policeLivre} fontSize={58} fill="#3b2619">
          Le dernier mort de l'année
        </text>
        <text x={540} y={640} textAnchor="middle" fontFamily={policeLivre} fontSize={58} fill={NUIT.rouge}>
          devient l'Ankou.
        </text>
        <Ankou x={540} y={1180} echelle={0.75} tourne={1} chignon={frame > b[3] + 22} yeux={entre(frame, b[3] + 22, b[3] + 30, 0, 1)} />
      </PageLivre>
    </Cadre>
  );
};

// 11. Depuis, chaque hiver… la charrette passe sous sa fenêtre. Il ne regarde pas. Il sait qui tient les rênes.
export const Fin: React.FC = () => {
  const s = voix.fin;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    return (
      <Cadre scene={s} nom="fin" camera={{ x: 700, y: 760, z: entre(frame, 0, b[2], 1.3, 1.7) }} fond="#161022">
        <Interieur id="f1" lumiere={0.35} bougie={0} feu={0} rideau={0.75} heure={0.1} dehors={<DehorsNuit charrette={entre(frame, b[1], b[2], -160, 120)} />} />
        <Grincement x={520} y={880} force={i === 1 ? 0.9 : 0} couleur="#c9d4ff" />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="fin" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[3], 1.2, 1.4) }} fond="#161022">
        <Interieur id="f2" lumiere={0.3} bougie={0} feu={0} rideau={0} />
        <PersoFace look={{ ...ENFANT, coiffure: "court", haut: "#39406a", hautOmbre: "#2a3056", rayures: undefined }} x={540} y={1500} echelle={1.3} peur={0.2} yeuxFermes={1} tete={5} />
      </Cadre>
    );
  }
  const tourne = entre(frame, b[4] + 4, b[4] + 18, 0, 1);
  const noir = entre(frame, durationInFrames - 16, durationInFrames - 8, 0, 1);
  return (
    <Cadre scene={s} nom="fin" camera={{ x: i === 3 ? 540 : 400, y: i === 3 ? 1100 : 860, z: i === 3 ? 1.05 : entre(frame, b[4], b[4] + 24, 1.7, 2.6) }} fond="#1b2040" noir={noir} flash={b[4] + 16}>
      <Lande ambiance="nuit" id="f3" fenetre={false} fumee={false} />
      <Charrette x={380} y={1440} echelle={1} couleur="#232a55" roule={entre(frame, b[4] - 8, b[4] + 2, 1, 0)} tourne={tourne} chignon yeux={entre(frame, b[4] + 16, b[4] + 22, 0, 1)} />
    </Cadre>
  );
};
