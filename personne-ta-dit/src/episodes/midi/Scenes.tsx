import { useCurrentFrame, useVideoConfig } from "remotion";
import { Interieur, PageLivre, policeLivre } from "../../legendes/Bretagne";
import { BLE, Champ, Cloche, DameMidi, Tourbillon } from "../../legendes/Champs";
import { GARCON, MEDECIN, ONCLE, PersoFace, PersoProfil } from "../../legendes/Gens";
import { NUIT, policeLegende } from "../../legendes/Kandicha";
import { Cadre, entre, useBlocs } from "../../legendes/Moteur";
import { voix } from "../../voix/midi";

// L'Heure des Légendes — épisode 3 : la Dame de midi (Pologne). Une fonction par scène de voix ;
// dans chaque scène, un plan ou une action par sous-titre (`i` = sous-titre en cours, `b[i]` = son image de début).

const PAILLE = "#e2c36a";
const FOND_BLE = BLE.fonce;

// Un cadran d'horloge. `heure` en heures décimales (12.5 = midi et demi).
const Cadran: React.FC<{ readonly x: number; readonly y: number; readonly r?: number; readonly heure: number; readonly rouge?: boolean }> = ({ x, y, r = 120, heure, rouge = false }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fbf4dc" stroke="#2a1a10" strokeWidth={r * 0.12} />
    {Array.from({ length: 12 }, (_, k) => (
      <path key={k} d={`M0 ${-r * 0.82} v${r * 0.14}`} stroke="#2a1a10" strokeWidth={r * 0.05} transform={`rotate(${k * 30})`} />
    ))}
    <path d={`M0 0 V${-r * 0.5}`} stroke={rouge ? NUIT.rouge : "#2a1a10"} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${(heure % 12) * 30})`} />
    <path d={`M0 0 V${-r * 0.74}`} stroke="#2a1a10" strokeWidth={r * 0.07} strokeLinecap="round" transform={`rotate(${(heure % 1) * 360})`} />
    <circle r={r * 0.09} fill={NUIT.rouge} />
  </g>
);

// Un moissonneur de profil qui coupe le blé (le bras monte et descend).
const Moissonneur: React.FC<{ readonly look: typeof GARCON; readonly x: number; readonly y: number; readonly echelle: number; readonly travaille?: number; readonly marche?: number; readonly miroir?: boolean; readonly tete?: number; readonly peur?: number }> = ({
  look,
  x,
  y,
  echelle,
  travaille = 1,
  marche = 0,
  miroir = false,
  tete = 0,
  peur = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <PersoProfil
      look={look}
      x={x}
      y={y}
      echelle={echelle}
      marche={marche}
      miroir={miroir}
      tete={tete}
      peur={peur}
      chapeau={PAILLE}
      faucille
      brasLeve={travaille * (0.45 + Math.sin(frame / 4 + x) * 0.35)}
    />
  );
};

// 1. La règle : les moissonneurs, midi, le champ qui se vide… et elle.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const t = entre(frame, 0, b[2], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 1080, z: 1.05 + t * 0.2 }} fond={FOND_BLE} vignette={0.25}>
        <Champ id="r1" />
        <Moissonneur look={ONCLE} x={300} y={1330} echelle={0.75} />
        <Moissonneur look={GARCON} x={640} y={1420} echelle={0.72} />
        <Moissonneur look={ONCLE} x={900} y={1280} echelle={0.6} miroir />
      </Cadre>
    );
  }
  if (i === 2) {
    const t = entre(frame, b[2], b[3], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 560 - t * 120, z: 1.3 + t * 0.4 }} fond={BLE.ciel} vignette={0.2}>
        <Champ id="r2" chaleur={t} />
        <Cadran x={540} y={760} r={130} heure={entre(frame, b[2], b[3] - 6, 11.9, 12)} rouge />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4], 0, 1);
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 1080, z: 1.15 }} fond={FOND_BLE} vignette={0.25}>
        <Champ id="r3" chaleur={0.5} />
        <Moissonneur look={ONCLE} x={300 + t * 900} y={1330} echelle={0.75} travaille={0} marche={1} />
        <Moissonneur look={GARCON} x={640 + t * 800} y={1420} echelle={0.72} travaille={0} marche={1} />
        <Moissonneur look={ONCLE} x={900 + t * 600} y={1280} echelle={0.6} travaille={0} marche={1} />
      </Cadre>
    );
  }
  if (i <= 5) {
    const t = entre(frame, b[4], b[6], 0, 1);
    const nom = "LA DAME DE MIDI";
    return (
      <Cadre scene={s} nom="regle" camera={{ x: 540, y: 1000, z: 1.1 + t * 0.35 }} fond={FOND_BLE} vignette={0.3} flash={b[5]}>
        <Champ id="r4" vent={0.2} chaleur={0.8} />
        <Tourbillon x={540} y={1300} echelle={1.5} force={entre(frame, b[4], b[4] + 10, 0, 0.9)} />
        <g opacity={entre(frame, b[4] + 8, b[5], 0, 1)}>
          <DameMidi x={540} y={1330} echelle={0.62} />
        </g>
        <text x={540} y={640} textAnchor="middle" fontFamily={policeLegende} fontWeight={700} fontSize={70} letterSpacing={4} fill={NUIT.rouge} stroke="#2a1a10" strokeWidth={8} paintOrder="stroke fill">
          {nom.slice(0, Math.round(entre(frame, b[5], b[5] + 14, 0, nom.length)))}
        </text>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="regle" camera={{ x: 540, y: 720, z: entre(frame, b[6], durationInFrames, 1, 1.25) }} fond={FOND_BLE} vignette={0.35}>
      <Champ id="r5" vent={0} chaleur={1} />
      <DameMidi x={540} y={2500} echelle={2.1} sourire={entre(frame, b[6] + 6, b[6] + 24, 0, 1)} tete={entre(frame, b[6] + 10, b[6] + 30, 0, 8)} />
    </Cadre>
  );
};

// 2. La moisson : il a quatorze ans, les cloches sonnent, tout le monde rentre. Pas lui.
export const Moisson: React.FC = () => {
  const s = voix.moisson;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="moisson" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.05, 1.2) }} fond={FOND_BLE} vignette={0.25}>
        <Champ id="m1" />
        <PersoFace look={GARCON} x={540} y={1480} echelle={1.3} sourire={1} chapeau={PAILLE} sueur={0.4} regard={[4, -2]} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="moisson" camera={{ x: 560, y: 1150, z: entre(frame, b[1], b[2], 1.4, 1.55) }} fond={FOND_BLE} vignette={0.25}>
        <Champ id="m2" />
        <Moissonneur look={ONCLE} x={820} y={1330} echelle={0.95} miroir />
        <Moissonneur look={GARCON} x={380} y={1400} echelle={0.9} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="moisson" camera={{ x: 540, y: 900, z: 1.25 }} fond="#c9b8a0" vignette={0.3} secousses={[b[2], b[2] + 12, b[2] + 24]}>
        <rect x={-800} y={-600} width={2680} height={3200} fill={BLE.ciel} />
        <Cloche x={540} y={900} echelle={1.5} />
      </Cadre>
    );
  }
  if (i === 3) {
    const t = entre(frame, b[3], b[4], 0, 1);
    return (
      <Cadre scene={s} nom="moisson" camera={{ x: 600, y: 1150, z: 1.3 }} fond={FOND_BLE} vignette={0.25}>
        <Champ id="m3" chaleur={0.4} />
        <Moissonneur look={ONCLE} x={700 + t * 700} y={1330} echelle={0.95} travaille={0} marche={1} />
        <Moissonneur look={GARCON} x={360} y={1400} echelle={0.9} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="moisson" camera={{ x: 540, y: 820, z: entre(frame, b[4], durationInFrames, 1.15, 1.35) }} fond={FOND_BLE} vignette={0.25}>
      <Champ id="m4" chaleur={0.6} />
      <PersoFace look={GARCON} x={540} y={1480} echelle={1.3} sourire={0.4} chapeau={PAILLE} sueur={1} regard={[0, 10]} tete={4} />
    </Cadre>
  );
};

const Oiseaux: React.FC<{ readonly depuis: number }> = ({ depuis }) => (
  <g stroke="#2a1a10" strokeWidth={7} strokeLinecap="round" fill="none" transform="translate(540 760) scale(1.7) translate(-540 -700)">
    {[
      [300, 700, -1.2], [460, 620, -0.4], [640, 680, 0.5], [800, 600, 1.3], [540, 760, 0.1], [220, 580, -1.6], [900, 720, 1.7],
    ].map(([x, y, dir], k) => {
      const t = depuis * 9;
      const aile = Math.sin(depuis / 1.5 + k) * 12;
      return <path key={k} d={`M${x + dir * t - 26} ${y - t * 1.4 + aile} L${x + dir * t} ${y - t * 1.4 + 10} L${x + dir * t + 26} ${y - t * 1.4 + aile}`} />;
    })}
  </g>
);

// 3. L'apparition : le blé s'immobilise, les oiseaux s'envolent, un tourbillon… et elle, dedans.
export const Apparition: React.FC = () => {
  const s = voix.apparition;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    const arret = entre(frame, 0, 18, 1, 0);
    return (
      <Cadre scene={s} nom="apparition" camera={{ x: 520, y: 1150, z: 1.35 }} fond={FOND_BLE} vignette={0.3}>
        <Champ id="a1" vent={arret} chaleur={0.6} />
        <Moissonneur look={GARCON} x={420} y={1400} echelle={0.95} travaille={arret} tete={entre(frame, 14, 26, 0, -8)} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="apparition" camera={{ x: 540, y: entre(frame, b[1], b[2], 760, 560), z: 1.2 }} fond={BLE.ciel} vignette={0.25}>
        <Champ id="a2" vent={0} chaleur={0.7} />
        <Oiseaux depuis={frame - b[1]} />
      </Cadre>
    );
  }
  if (i <= 3) {
    const t = entre(frame, b[2], b[4], 0, 1);
    return (
      <Cadre scene={s} nom="apparition" camera={{ x: 540 - t * 60, y: 1080 - t * 30, z: 1.2 + t * 1.5 }} fond={FOND_BLE} vignette={0.3} flash={b[3]}>
        <Champ id="a3" vent={0} chaleur={0.8} />
        <Tourbillon x={470} y={1130} echelle={0.5} force={entre(frame, b[2], b[2] + 10, 0, 1)} />
        <g opacity={entre(frame, b[3], b[3] + 10, 0, 1)}>
          <DameMidi x={470} y={1136} echelle={0.2} />
        </g>
      </Cadre>
    );
  }
  if (i === 4) {
    return (
      <Cadre scene={s} nom="apparition" camera={{ x: 760, y: 900, z: entre(frame, b[4], b[5], 1.2, 1.45) }} fond={FOND_BLE} vignette={0.3}>
        <Champ id="a4" vent={0} chaleur={0.9} />
        <DameMidi x={420} y={2300} echelle={2.2} leve={entre(frame, b[4], b[4] + 14, 0, 0.25)} />
      </Cadre>
    );
  }
  if (i === 5) {
    const t = entre(frame, b[5], b[6], 0, 1);
    return (
      <Cadre scene={s} nom="apparition" camera={{ x: 540, y: 1080, z: 1.1 }} fond={FOND_BLE} vignette={0.3}>
        <Champ id="a5" vent={0} chaleur={0.9} />
        <DameMidi x={540} y={1150 + t * 320} echelle={0.3 + t * 0.6} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="apparition" camera={{ x: 540 + entre(frame, b[6], durationInFrames, -80, 80), y: 1420, z: 1.9 }} fond={FOND_BLE} vignette={0.3}>
      <Champ id="a6" vent={0} chaleur={0.9} />
      <DameMidi x={540 + entre(frame, b[6], durationInFrames, -80, 80)} y={1560} echelle={1.3} />
    </Cadre>
  );
};

// 4. Ce que disait l'oncle : les pages du vieux livre.
export const Oncle: React.FC = () => {
  const s = voix.oncle;
  const { b, i, frame } = useBlocs(s);
  const z = 1 + (frame - b[i]) * 0.002;
  if (i === 0) {
    return (
      <Cadre scene={s} nom="oncle" camera={{ x: 540, y: 820, z: entre(frame, 0, b[1], 1.15, 1.3) }} fond="#7a5239">
        <Interieur id="o1" lumiere={1} rideau={0.6} bougie={0} dehors={<rect width={320} height={420} fill="#bfe3f5" />} />
        <PersoFace look={ONCLE} x={540} y={1500} echelle={1.3} parle peur={0.2} regard={[0, 2]} tete={-3} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="oncle" camera={{ x: 540, y: 820, z }} fond="#2a1a10" vignette={0.75}>
        <PageLivre titre="Południca" numero="· I ·">
          <path d="M150 1130 H930" stroke="#7a5a3a" strokeWidth={5} />
          <DameMidi x={540} y={entre(frame, b[1], b[2], 1010, 1120)} echelle={entre(frame, b[1], b[2], 0.5, 0.72)} glisse={false} />
        </PageLivre>
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="oncle" camera={{ x: 540, y: 820, z }} fond="#2a1a10" vignette={0.75}>
        <PageLivre titre="Les questions" numero="· II ·">
          {[0, 1, 2].map((k) => (
            <text key={k} x={300 + k * 240} y={860 - (k % 2) * 120} textAnchor="middle" fontFamily={policeLivre} fontSize={380 - k * 40} fill={k === 1 ? NUIT.rouge : "#3b2619"} opacity={entre(frame, b[2] + k * 8, b[2] + 6 + k * 8, 0, 1)}>
              ?
            </text>
          ))}
        </PageLivre>
      </Cadre>
    );
  }
  if (i <= 4) {
    return (
      <Cadre scene={s} nom="oncle" camera={{ x: 540, y: 820, z: 1 + (frame - b[3]) * 0.002 }} fond="#2a1a10" vignette={0.75} flash={b[4]}>
        <PageLivre titre="Sa réponse" numero="· III ·">
          <path d="M150 1010 H930" stroke="#7a5a3a" strokeWidth={5} />
          {Array.from({ length: 14 }, (_, k) => (
            <path key={k} d={`M${180 + k * 56} 1010 q${6} -70 ${-6 + (k % 3) * 6} -130`} stroke="#b9862a" strokeWidth={7} fill="none" strokeLinecap="round" />
          ))}
          <g transform={`translate(540 ${i === 4 ? 990 : 760}) rotate(${i === 4 ? entre(frame, b[4], b[4] + 8, 0, 90) : 0})`}>
            <circle cx={0} cy={-190} r={46} fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
            <path d="M-50 60 Q-56 -110 0 -140 Q56 -110 50 60 Z" fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
          </g>
          {i === 4 ? (
            <g stroke={NUIT.rouge} strokeWidth={16} strokeLinecap="round" opacity={entre(frame, b[4] + 8, b[4] + 14, 0, 1)}>
              <path d="M540 520 V680 M480 574 H600" />
            </g>
          ) : null}
        </PageLivre>
      </Cadre>
    );
  }
  if (i <= 6) {
    const ondes = i === 6 ? 1 : 0;
    return (
      <Cadre scene={s} nom="oncle" camera={{ x: 540, y: 820, z: 1 + (frame - b[5]) * 0.002 }} fond="#2a1a10" vignette={0.75}>
        <PageLivre titre="Parle-lui" numero="· IV ·">
          <path d="M150 1130 H930" stroke="#7a5a3a" strokeWidth={5} />
          <g transform="translate(300 1120)">
            <circle cx={0} cy={-290} r={56} fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
            <path d="M-60 0 Q-66 -200 0 -230 Q66 -200 60 0 Z" fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
            <ellipse cx={30} cy={-272} rx={10} ry={ondes ? 6 + Math.abs(Math.sin(frame / 2)) * 10 : 3} fill="#3b2619" />
          </g>
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${400 + k * 50} 760 q30 60 0 120`} stroke={NUIT.rouge} strokeWidth={10} fill="none" strokeLinecap="round" opacity={ondes * (0.4 + Math.abs(Math.sin(frame / 3 - k)) * 0.6)} />
          ))}
          <DameMidi x={760} y={1124} echelle={0.62} glisse={false} tete={ondes * -8} />
        </PageLivre>
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="oncle" camera={{ x: 540, y: 820, z: 1 + (frame - b[7]) * 0.003 }} fond="#2a1a10" vignette={0.75} flash={b[7] + 14}>
      <PageLivre titre="Une heure" numero="· V ·">
        <Cadran x={540} y={800} r={260} heure={entre(frame, b[7], b[7] + 14, 12.6, 13)} rouge />
      </PageLivre>
    </Cadre>
  );
};

const Icone: React.FC<{ readonly quoi: "ble" | "pluie" | "mere" | "tout"; readonly depuis: number }> = ({ quoi, depuis }) => {
  const pop = entre(depuis, 0, 5, 0, 1);
  return (
    <g transform={`translate(540 ${520 - depuis * 1.2}) scale(${0.6 + pop * 0.5})`} opacity={pop}>
      <circle r={130} fill="#fbf4dc" stroke="#2a1a10" strokeWidth={10} />
      {quoi === "ble" ? (
        <g stroke="#b9862a" strokeWidth={12} strokeLinecap="round" fill="none">
          <path d="M0 90 V-70" />
          {[-50, -20, 10, 40].map((y) => (
            <path key={y} d={`M0 ${y} l-34 -26 M0 ${y} l34 -26`} />
          ))}
        </g>
      ) : quoi === "pluie" ? (
        <g fill="#4a90c2">
          {[[-50, -20], [10, -50], [50, 20], [-10, 40]].map(([x, y], k) => (
            <path key={k} d={`M${x} ${y - 30} q26 40 0 56 q-26 -16 0 -56`} />
          ))}
        </g>
      ) : quoi === "mere" ? (
        <path d="M0 80 Q-110 0 -70 -60 Q-30 -100 0 -44 Q30 -100 70 -60 Q110 0 0 80 Z" fill={NUIT.rouge} />
      ) : (
        <path d="M0 0 q40 -50 0 -80 q-70 -30 -90 40 q-10 90 90 110 q120 0 110 -120" stroke="#2a1a10" strokeWidth={12} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};

// 5. L'épreuve : elle se penche, elle demande. Il parle, il parle, il parle. Elle attend.
export const Epreuve: React.FC = () => {
  const s = voix.epreuve;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  // l'heure avance pendant qu'il parle : de midi cinq à une heure moins deux
  const heure = entre(frame, b[2], durationInFrames, 12.08, 12.97);
  if (i <= 1) {
    const t = entre(frame, 0, b[1], 0, 1);
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 540, y: 760, z: i === 0 ? 1 : 1.35 }} fond={BLE.ciel} vignette={0.35}>
        <Champ id="e1" vent={0} chaleur={1} />
        <DameMidi x={540} y={i === 0 ? 2100 + t * 420 : 2700} echelle={i === 0 ? 1.7 + t * 0.5 : 2.3} parle={i === 1} tete={i === 1 ? 6 : 0} />
      </Cadre>
    );
  }
  if (i <= 7) {
    const icones = ["ble", "pluie", "mere", "tout"] as const;
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 540, y: 820, z: 1.1 + (i - 2) * 0.05 }} fond={FOND_BLE} vignette={0.35}>
        <Champ id="e2" vent={0} chaleur={1} />
        <PersoFace look={GARCON} x={540} y={1500} echelle={1.3} parle peur={0.5 + (i - 2) * 0.08} sueur={1} regard={[0, -8]} mains={i === 7 ? 0.45 : 0} chapeau={PAILLE} />
        {i >= 3 && i <= 6 ? <Icone quoi={icones[i - 3]} depuis={frame - b[i]} /> : null}
        <Cadran x={790} y={340} r={90} heure={heure} rouge />
      </Cadre>
    );
  }
  if (i === 8) {
    const rouge = entre(frame, b[8], b[8] + 12, 0, 1);
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 520, y: 1000, z: entre(frame, b[8], b[9], 1.9, 2.3) }} fond={FOND_BLE} vignette={0.35} flash={b[8]}>
        <Champ id="e3" vent={0} chaleur={1} />
        <PersoProfil look={GARCON} x={560} y={1400} echelle={1.2} peur={1} tete={4} />
        <circle cx={520} cy={966} r={40 + Math.sin(frame / 2) * 6} fill={NUIT.rouge} opacity={rouge * 0.6} />
        <circle cx={520} cy={966} r={18} fill={NUIT.rouge} opacity={rouge} />
      </Cadre>
    );
  }
  if (i === 9) {
    return (
      <Cadre scene={s} nom="epreuve" camera={{ x: 540, y: 760, z: entre(frame, b[9], b[10], 1.3, 1.6) }} fond={BLE.ciel} vignette={0.4}>
        <Champ id="e4" vent={0} chaleur={1} />
        <DameMidi x={540} y={2700} echelle={2.3} sourire={entre(frame, b[9], b[9] + 12, 0.2, 1)} tete={entre(frame, b[9], b[9] + 16, 0, 10)} />
      </Cadre>
    );
  }
  return (
    <Cadre scene={s} nom="epreuve" camera={{ x: 540, y: 1050, z: entre(frame, b[10], durationInFrames, 1.1, 1.25) }} fond={FOND_BLE} vignette={0.4}>
      <Champ id="e5" vent={0} chaleur={1} />
      <DameMidi x={330} y={1460} echelle={0.95} sourire={1} leve={entre(frame, b[10], durationInFrames - 6, 0, 1)} tete={8} />
      <PersoProfil look={GARCON} x={760} y={1440} echelle={0.95} miroir peur={1} tete={-10} chapeau={PAILLE} />
      <Cadran x={860} y={620} r={110} heure={heure} rouge />
    </Cadre>
  );
};

// 6. La cloche : une heure. Il n'y a plus personne.
export const UneHeure: React.FC = () => {
  const s = voix.cloche;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    return (
      <Cadre scene={s} nom="cloche" camera={{ x: 540, y: 900, z: 1.25 }} fond="#c9b8a0" vignette={0.3} secousses={[0, 10]} flash={0}>
        <rect x={-800} y={-600} width={2680} height={3200} fill={BLE.ciel} />
        <Cloche x={540} y={900} echelle={1.5} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="cloche" camera={{ x: 540, y: 900, z: entre(frame, b[1], b[2], 1.1, 1.3) }} fond="#2a1a10" vignette={0.5}>
        <rect x={-800} y={-600} width={2680} height={3200} fill="#2a1a10" />
        <Cadran x={540} y={900} r={330} heure={13} rouge />
      </Cadre>
    );
  }
  const tombe = entre(frame, b[2] + 6, b[2] + 18, 0, 1);
  return (
    <Cadre scene={s} nom="cloche" camera={{ x: 540, y: 1100, z: entre(frame, b[2], durationInFrames, 1.1, 1.2) }} fond={FOND_BLE} vignette={0.3}>
      <Champ id="c1" vent={entre(frame, b[2], b[2] + 20, 0, 1)} chaleur={0.5} />
      <Tourbillon x={330} y={1440} echelle={1.2} force={entre(frame, b[2], b[2] + 16, 0.8, 0)} />
      <g transform={`translate(760 1440) rotate(${tombe * 84})`}>
        <PersoProfil look={GARCON} x={0} y={0} echelle={0.95} miroir peur={1 - tombe} />
      </g>
    </Cadre>
  );
};

// Un miroir accroché au mur : cadre de bois, et ce qui s'y reflète (repère du miroir 0..520 × 0..700).
const Miroir: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => (
  <g transform="translate(280 380)">
    <defs>
      <clipPath id="glace">
        <rect x={0} y={0} width={520} height={700} rx={20} />
      </clipPath>
    </defs>
    <rect x={-30} y={-30} width={580} height={760} rx={34} fill="#3b2619" />
    <rect x={0} y={0} width={520} height={700} rx={20} fill="#2a2f45" />
    <g clipPath="url(#glace)">{children}</g>
    <path d="M40 60 L150 30" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.25} />
  </g>
);

// 7. L'épilogue : « insolation ». Mais le soir, dans le miroir, une ligne rouge autour du cou.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 0) {
    const t = entre(frame, 0, b[1], 0, 1);
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 1150, z: 1.3 + t * 0.15 }} fond={FOND_BLE} vignette={0.3}>
        <Champ id="p1" chaleur={0.2} />
        <ellipse cx={600} cy={1440} rx={330} ry={46} fill={BLE.fonce} opacity={0.6} />
        <g transform="translate(700 1440) rotate(84)">
          <PersoProfil look={GARCON} x={0} y={0} echelle={0.95} miroir />
        </g>
        <PersoProfil look={ONCLE} x={-200 + t * 520} y={1420} echelle={0.95} marche={entre(frame, b[1] - 14, b[1] - 4, 1, 0)} vitesse={3} peur={0.8} chapeau={PAILLE} />
      </Cadre>
    );
  }
  if (i === 1) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 820, z: entre(frame, b[1], b[2], 1.15, 1.3) }} fond="#7a5239">
        <Interieur id="p2" lumiere={1} rideau={0.6} bougie={0} dehors={<rect width={320} height={420} fill="#bfe3f5" />} />
        <PersoFace look={MEDECIN} x={540} y={1500} echelle={1.3} parle regard={[0, 6]} tete={3} />
      </Cadre>
    );
  }
  if (i === 2) {
    return (
      <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: 820, z: entre(frame, b[2], b[3], 1.15, 1.3) }} fond="#7a5239">
        <Interieur id="p3" lumiere={0.9} rideau={0.6} bougie={0} dehors={<rect width={320} height={420} fill="#bfe3f5" />} />
        <PersoFace look={GARCON} x={540} y={1500} echelle={1.3} regard={[entre(frame, b[2], b[2] + 10, 0, 14), 0]} tete={-4} />
        <rect x={390} y={640} width={300} height={70} rx={20} fill="#eef0f2" opacity={0.95} />
      </Cadre>
    );
  }
  const ligne = entre(frame, b[4] + 2, b[4] + 18, 0, 1);
  const zoom = i <= 4 ? entre(frame, b[3], b[5], 1.2, 1.5) : i === 5 ? entre(frame, b[5], b[6], 2.2, 2.6) : 1.25;
  const elle = i === 6 ? entre(frame, b[6] + 4, b[6] + 16, 0, 1) : 0;
  const noir = entre(frame, durationInFrames - 14, durationInFrames - 6, 0, 1);
  return (
    <Cadre scene={s} nom="epilogue" camera={{ x: 540, y: i === 5 ? 930 : 760, z: zoom }} fond="#3a2a22" noir={noir} flash={i === 6 ? b[6] + 16 : undefined}>
      <rect x={-800} y={-600} width={2680} height={3200} fill="#5b3f2c" />
      {[0, 1, 2, 3, 4, 5].map((r) =>
        [0, 1, 2, 3, 4, 5, 6].map((c) => <rect key={`${r}-${c}`} x={-400 + c * 280 + (r % 2) * 120} y={140 + r * 200} width={150} height={44} rx={12} fill="#4a3324" opacity={0.6} />),
      )}
      <Miroir>
        <rect x={0} y={0} width={520} height={700} fill="#3a3348" />
        {/* la fenêtre derrière lui : le champ, le soir */}
        <rect x={300} y={60} width={190} height={260} fill="#f09a5a" />
        <rect x={300} y={230} width={190} height={90} fill={BLE.fonce} />
        <g opacity={elle}>
          <DameMidi x={396} y={318} echelle={0.2} sourire={1} glisse={false} />
        </g>
        <path d="M300 60 h190 v260 h-190 Z M395 60 v260" stroke="#2a1a10" strokeWidth={10} fill="none" />
        <PersoFace look={GARCON} x={230} y={790} echelle={0.95} peur={entre(frame, b[4] + 10, b[4] + 22, 0, 0.7)} regard={[0, i >= 4 ? 12 : 0]} ligneCou={ligne} mains={0} />
      </Miroir>
    </Cadre>
  );
};
