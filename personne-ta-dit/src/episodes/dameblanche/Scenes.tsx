import { Bureau, Commissariat, Dame, Habitacle, Parebrise, R5, Route } from "../../legendes/Route";
import { Monde, Petit, ROUGE, type Tenue, type Vue, doux, entre, policeSousTitre, useBlocs } from "../../legendes/Style2";
import { voix } from "../../voix/dameblanche";

// L'Heure des Légendes — la Dame blanche (France). 2D, style 2, format « question + histoire ».
// Chaque phrase a son cadrage (coupe franche) ; la caméra avance doucement pendant la phrase.

const cadre = (frame: number, b: readonly number[], i: number, vues: readonly Vue[], pousse = 0.0011): Vue => {
  const v = vues[Math.min(i, vues.length - 1)];
  return { ...v, z: v.z * (1 + Math.max(0, frame - b[i]) * pousse) };
};

const Titre: React.FC<{ readonly x: number; readonly y: number; readonly texte: string; readonly taille?: number; readonly o?: number; readonly couleur?: string }> = ({ x, y, texte, taille = 96, o = 1, couleur = "#fffdf4" }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={policeSousTitre} fontWeight={900} fontSize={taille} letterSpacing={5} fill={couleur} stroke="#07080c" strokeWidth={taille / 6} paintOrder="stroke fill" opacity={o}>
    {texte}
  </text>
);

const GARS_A: Tenue = { peau: "#f0c9a4", haut: "#c9a23a", bas: "#2c3550", cheveux: "#3a2a20", coiffe: "aucune" };
const GARS_B: Tenue = { peau: "#efc8a4", haut: "#4a6fa8", bas: "#3d3a44", cheveux: "#7a4a25", coiffe: "aucune" };
const FILLE_A: Tenue = { peau: "#f3d2b4", haut: "#3f7a8a", bas: "#3a3a4e", cheveux: "#c8742a", coiffe: "nattes" };
const FILLE_B: Tenue = { peau: "#e8bd96", haut: "#b84a6a", bas: "#2a2f3a", cheveux: "#2a1d16", coiffe: "chignon" };
const POLICIER: Tenue = { peau: "#e3bd9c", haut: "#27386e", bas: "#1c2440", cheveux: "#3a2a20", coiffe: "casquette", couleurCoiffe: "#1c2a55", barbe: "#3a2a20" };

// Le procès-verbal, en gros plan.
const ProcesVerbal: React.FC<{ readonly frame: number; readonly de: number }> = ({ frame, de }) => (
  <>
    <rect x={-600} y={-400} width={2300} height={2800} fill="#2a1f16" />
    <g transform="translate(540 800) rotate(-3)">
      <rect x={-400} y={-470} width={800} height={940} fill="#f1e9d2" stroke="#14121a" strokeWidth={8} />
      <text textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fill="#2a1d16">
        <tspan x={0} y={-350} fontSize={70}>PROCÈS-VERBAL</tspan>
        <tspan x={0} y={-270} fontSize={40}>Commissariat central de Montpellier</tspan>
        <tspan x={0} y={-200} fontSize={44}>Mai 1981</tspan>
      </text>
      {Array.from({ length: 9 }, (_, k) => (
        <path key={k} d={`M-330 ${-120 + k * 56} H${k % 3 === 2 ? 120 : 330}`} stroke="#5a4a3a" strokeWidth={8} strokeLinecap="round" opacity={entre(frame, de + 4 + k * 3, de + 8 + k * 3, 0, 0.7)} />
      ))}
      <g transform="translate(210 330) rotate(-14)" opacity={entre(frame, de + 26, de + 30, 0, 0.9)}>
        <circle r={96} fill="none" stroke="#b3261e" strokeWidth={10} />
        <circle r={76} fill="none" stroke="#b3261e" strokeWidth={4} />
        <text textAnchor="middle" y={14} fontFamily="Georgia, serif" fontWeight={700} fontSize={36} fill="#b3261e">
          POLICE
        </text>
      </g>
    </g>
  </>
);

// 1. La question : une femme en blanc au bord de la route ; une voiture s'arrête ; le rapport de police.
export const Question: React.FC = () => {
  const s = voix.question;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 680, y: 1300, z: 1.1 },
    { x: 560, y: 1330, z: 1.2 },
    { x: 540, y: 960, z: 1 },
  ], i === 0 ? 0.0016 : 0.0011);
  const xAuto = i === 0 ? entre(frame, 70, b[1], -1100, -420) : doux(frame, b[1], b[1] + 34, -420, 360);
  return (
    <Monde scene={s} nom="question" vue={vue} fond="#050818" vignette={0.7}>
      {i === 2 ? (
        <ProcesVerbal frame={frame} de={b[2]} />
      ) : (
        <>
          <Route id="q" />
          <R5 id="qa" x={xAuto} roule={frame < b[1] + 34 ? 1 : 0} frein={i === 1} />
          <Dame x={720} y={1500} stop />
        </>
      )}
    </Monde>
  );
};

// 2. La route : la date, les quatre jeunes dans la R5, la femme dans les phares, « On va à Montpellier ».
export const RouteNuit: React.FC = () => {
  const s = voix.route;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 540, y: 1270, z: 0.95 },
    { x: 520, y: 1310, z: 1.25 },
    { x: 560, y: 1320, z: 1.1 },
    { x: 560, y: 1232, z: 2.0 },
    { x: 580, y: 1330, z: 1.25 },
  ]);
  const ralenti = i === 2 ? doux(frame, b[2], b[3], 0, 1) : 0;
  return (
    <Monde scene={s} nom="route" vue={vue} fond="#050818" vignette={0.7}>
      {i === 0 ? (
        <>
          <Route id="r0" defile={frame * 14} lune={false} />
          <R5 id="r0a" x={420} e={0.75} />
          <Titre x={540} y={800} texte={"20 MAI 1981".slice(0, Math.round(entre(frame, 4, 22, 0, 11)))} taille={110} couleur={ROUGE} />
        </>
      ) : i === 1 ? (
        <>
          <Route id="r1" defile={frame * 18} />
          <R5 id="r1a" x={500} e={1.15} />
        </>
      ) : i === 2 ? (
        <>
          <Route id="r2" defile={(frame - b[2]) * 14 * (1 - ralenti * 0.8)} />
          <R5 id="r2a" x={doux(frame, b[2], b[3], -260, 60)} />
          <Dame x={doux(frame, b[2], b[3], 1400, 790)} y={1500} stop />
        </>
      ) : i === 3 ? (
        <>
          <Route id="r3" />
          <Dame x={540} y={1500} stop />
        </>
      ) : (
        <>
          <Route id="r4" />
          <R5 id="r4a" x={380} roule={0} />
          <Dame x={800} y={1500} oui miroir />
        </>
      )}
    </Monde>
  );
};

// 3. Dans la voiture : elle est assise au milieu, muette. Un kilomètre plus loin, elle hurle. Le virage.
export const Voiture: React.FC = () => {
  const s = voix.voiture;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 540, y: 1270, z: 1.0 },
    { x: 540, y: 1185, z: 1.7 },
    { x: 540, y: 1130, z: 1.0 },
    { x: 540, y: 1200, z: 1.5 },
    frame < b[4] + 36 ? { x: 540, y: 1130, z: 1.0 } : { x: 520, y: 1310, z: 1.2 },
  ], i === 1 ? 0.002 : 0.0011);
  const cris = [b[3] + 4, b[3] + 14, b[3] + 44, b[3] + 54];
  return (
    <Monde scene={s} nom="voiture" vue={vue} fond="#050818" vignette={0.72} secousses={i === 3 ? cris : i === 4 ? [b[4] + 6, b[4] + 16] : []} flash={i === 3 ? [b[3] + 2, ROUGE] : undefined}>
      {i === 2 ? (
        <Parebrise id="p2" avance={frame * 1.4} virage={entre(frame, b[2], b[3], 0, 0.3)}>
          <Titre x={540} y={640} texte="1 KM" taille={120} couleur={ROUGE} o={entre(frame, b[2] + 4, b[2] + 10, 0, 1)} />
        </Parebrise>
      ) : i === 4 ? (
        frame < b[4] + 36 ? (
          <Parebrise id="p4" avance={frame * (1.6 - entre(frame, b[4], b[4] + 30, 0, 1.2))} virage={entre(frame, b[4], b[4] + 30, 0.45, 1)} />
        ) : (
          <>
            <Route id="p5" defile={(frame - b[4]) * 6} />
            <R5 id="p5a" x={520} e={1.1} frein peur dame />
          </>
        )
      ) : (
        <Habitacle id="h" defile={frame} crie={i === 3} peur={i === 3 ? 1 : 0} />
      )}
    </Monde>
  );
};

// 4. Il se retourne : la place du milieu est vide. Les portes étaient fermées. Et à l'arrière, il n'y a pas de porte.
export const Vide: React.FC = () => {
  const s = voix.vide;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 330, y: 1560, z: 1.5 },
    { x: 540, y: 1250, z: 1.15 },
    { x: 520, y: 1310, z: 1.3 },
    { x: 380, y: 1265, z: 2.1 },
  ], i === 1 ? 0.0022 : 0.0011);
  return (
    <Monde scene={s} nom="vide" vue={vue} fond="#050818" vignette={0.75} secousses={i === 1 ? [b[1] + 2] : []} flash={i === 1 ? [b[1], "#ffffff"] : undefined}>
      {i < 2 ? (
        <Habitacle id="hv" dame={false} peur={1} conducteur={i === 0} defile={0} />
      ) : (
        <>
          <Route id="v2" />
          <R5 id="v2a" x={520} e={1.15} roule={0} peur />
          {i === 3 ? (
            <ellipse cx={372} cy={1196} rx={150} ry={110} fill="none" stroke={ROUGE} strokeWidth={10} strokeDasharray="26 16" opacity={entre(frame, b[3] + 4, b[3] + 10, 0, 1)} transform={`rotate(${frame * 0.6} 372 1196)`} />
          ) : null}
        </>
      )}
    </Monde>
  );
};

// 5. Le commissariat ; puis la légende : la Dame blanche, le virage, et elle qui attend la prochaine voiture.
export const Legende: React.FC<{ readonly fin: number }> = ({ fin }) => {
  const s = voix.legende;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 540, y: 1290, z: 1.0 },
    { x: 540, y: 1300, z: 1.15 },
    { x: 540, y: 1240, z: 1.15 },
    { x: 540, y: 1130, z: 1.0 },
    { x: 600, y: 1300, z: 1.0 },
    { x: 720, y: 1215, z: 2.4 },
  ], i === 5 ? 0.004 : 0.0011);
  return (
    <Monde scene={s} nom="legende" vue={vue} fond="#050818" vignette={0.72} noir={frame >= fin - 5 ? 1 : 0} flash={i === 2 ? [b[2] + 2, "#ffffff"] : undefined}>
      {i === 0 ? (
        <>
          <Route id="l0" defile={frame * 34} />
          <R5 id="l0a" x={480} e={0.9} peur />
        </>
      ) : i === 1 ? (
        <>
          <Commissariat id="co" />
          <Petit tenue={FILLE_A} x={120} y={1430} echelle={0.95} peur={1} />
          <Petit tenue={GARS_B} x={250} y={1450} echelle={1} peur={1} bras="leve" />
          <Petit tenue={FILLE_B} x={380} y={1430} echelle={0.95} peur={1} />
          <Petit tenue={GARS_A} x={510} y={1450} echelle={1} peur={1} bras="tendu" />
          <Petit tenue={POLICIER} x={850} y={1400} echelle={1.1} miroir />
          <Bureau x={840} y={1470} />
        </>
      ) : i === 2 ? (
        <>
          <Route id="l2" lune={false} />
          <Dame x={540} y={1500} face e={1.05} />
          <Titre x={540} y={830} texte="LA DAME BLANCHE" taille={76} o={entre(frame, b[2] + 4, b[2] + 12, 0, 1)} />
        </>
      ) : i === 3 ? (
        <Parebrise id="l3" avance={frame * 0.5} virage={entre(frame, b[3], b[4], 0.5, 0.75)} croix>
          <Dame x={850} y={905} e={0.5} face />
        </Parebrise>
      ) : (
        <>
          <Route id="l4" />
          <R5 id="l4a" x={i === 4 ? entre(frame, b[4], b[5], -1300, -500) : -500 + (frame - b[5]) * 6} />
          <Dame x={720} y={1500} stop={i === 4} face={i === 5} />
        </>
      )}
    </Monde>
  );
};
