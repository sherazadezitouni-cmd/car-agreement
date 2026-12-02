import { useCurrentFrame, useVideoConfig } from "remotion";
import { policeLivre } from "../../legendes/Bretagne";
import { COUSIN, COUSINE, EauDevant, GRAND_PERE, Kelpie, Loch, NARRATEUR, PETIT_COUSIN, VIEIL_HOMME, placeSurLeDos } from "../../legendes/Ecosse";
import { Monde, Petit, ROUGE, doux, entre, glisse, policeSousTitre, useBlocs } from "../../legendes/Style2";
import { voix } from "../../voix/kelpie";

// L'Heure des Légendes — épisode 4 : le Kelpie (Écosse), dans le style 2.
// Une fonction par scène de voix = un seul plan : la caméra glisse dans le décor au lieu de couper.

const SOL = 1335; // ligne des pieds
const XK = 1950; // où se tient le Kelpie
const LONG = 0.6; // allongement maximal de son dos

// Les trois cousins assis sur son dos (dans le repère du cheval, tourné vers la droite).
const Cavaliers: React.FC<{ readonly x: number; readonly y: number; readonly long: number; readonly combien: number; readonly peur?: number }> = ({ x, y, long, combien, peur = 0 }) => (
  <>
    {[COUSIN, COUSINE, PETIT_COUSIN].slice(0, combien).map((t, k) => {
      const [px, py] = placeSurLeDos(long, k);
      return <Petit key={k} tenue={t} x={x + px} y={y + py + 62} echelle={k === 2 ? 0.62 : 0.72} assis peur={peur} bras={peur > 0.5 ? "leve" : "bas"} />;
    })}
  </>
);

// 1. La règle : la caméra descend des montagnes vers le rivage. Un cheval, seul, au bord de l'eau.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, frame } = useBlocs(s);
  const vue = glisse(frame, [
    [0, { x: 1300, y: 700, z: 0.92 }],
    [b[2], { x: 1650, y: 980, z: 1.05 }],
    [b[3], { x: XK, y: 1130, z: 1.5 }],
    [b[5], { x: XK + 110, y: 1040, z: 2.1 }],
    [b[6] + 20, { x: XK + 120, y: 1010, z: 2.4 }],
  ]);
  const nom = "LE KELPIE";
  return (
    <Monde scene={s} nom="regle" vue={vue} fond="#2c3558">
      <Loch id="r" heure="soir" />
      <Kelpie x={XK} y={SOL} tete={doux(frame, b[4], b[5], 0, 16)} yeux={entre(frame, b[6] + 4, b[6] + 14, 0, 1)} />
      <text x={XK + 120} y={760} textAnchor="middle" fontFamily={policeSousTitre} fontWeight={900} fontSize={62} letterSpacing={6} fill={ROUGE} stroke="#101018" strokeWidth={10} paintOrder="stroke fill">
        {nom.slice(0, Math.round(entre(frame, b[6], b[6] + 12, 0, nom.length)))}
      </text>
    </Monde>
  );
};

// 2. L'été : la maison du grand-père, puis la promenade du soir le long du loch… jusqu'au cheval.
export const Ete: React.FC = () => {
  const s = voix.ete;
  const { b, frame } = useBlocs(s);
  const marche = doux(frame, b[2], b[3] + 6, 0, 1);
  const enRoute = frame >= b[2] && frame < b[3] + 6 ? 1 : 0;
  const xGroupe = 1010 + marche * 510;
  const vue = glisse(frame, [
    [0, { x: 640, y: 1090, z: 1.6 }],
    [b[2] - 10, { x: 700, y: 1100, z: 1.5 }],
    [b[3], { x: 1500, y: 1150, z: 1.1 }],
    [b[4], { x: 1760, y: 1150, z: 1.1 }],
    [b[5], { x: XK + 20, y: 1150, z: 1.75 }],
    [b[6], { x: XK, y: 1200, z: 2.3 }],
    [b[6] + 26, { x: XK, y: 620, z: 1.3 }],
  ]);
  return (
    <Monde scene={s} nom="ete" vue={vue} fond="#2c3558">
      <Loch id="e" heure="soir" />
      <Petit tenue={GRAND_PERE} x={760} y={1236} echelle={0.8} assis miroir />
      <Kelpie x={XK} y={SOL} tete={4} />
      <Petit tenue={COUSIN} x={xGroupe} y={SOL - 8} echelle={0.72} marche={enRoute} bras={frame > b[3] + 8 ? "leve" : "bas"} />
      <Petit tenue={COUSINE} x={xGroupe - 110} y={SOL + 14} echelle={0.72} marche={enRoute} />
      <Petit tenue={PETIT_COUSIN} x={xGroupe - 210} y={SOL - 2} echelle={0.6} marche={enRoute} vitesse={3} />
      <Petit tenue={NARRATEUR} x={frame < b[2] ? 640 : xGroupe - 320} y={frame < b[2] ? 1250 : SOL + 20} echelle={0.72} marche={enRoute} peur={entre(frame, b[4], b[4] + 10, 0, 0.4)} />
    </Monde>
  );
};

// 3. Les cousins montent, un par un. Et son dos s'allonge.
export const Cousins: React.FC = () => {
  const s = voix.cousins;
  const { b, i, frame } = useBlocs(s);
  const long = doux(frame, b[3], b[4] + 10, 0, LONG);
  const montes = frame >= b[2] + 8 ? 3 : frame >= b[1] + 8 ? 2 : frame >= b[0] + 10 ? 1 : 0;
  const vue = glisse(frame, [
    [0, { x: XK - 90, y: 1140, z: 1.4 }],
    [b[3], { x: XK - 60, y: 1120, z: 1.5 }],
    [b[4] + 10, { x: XK - 40, y: 1120, z: 1.12 }],
  ]);
  const attente = [COUSIN, COUSINE, PETIT_COUSIN];
  return (
    <Monde scene={s} nom="cousins" vue={vue} fond="#2c3558">
      <Loch id="c" heure="soir" />
      <Kelpie x={XK} y={SOL} long={long} tete={i >= 3 ? 10 : 4} />
      <Cavaliers x={XK} y={SOL} long={long} combien={montes} />
      {attente.map((t, k) => (k < montes ? null : <Petit key={k} tenue={t} x={1640 + k * 70 + doux(frame, b[k], b[k] + 8, 0, 110 - k * 30)} y={SOL + (k % 2) * 16} echelle={k === 2 ? 0.6 : 0.72} marche={frame >= b[k] && frame < b[k] + 8 ? 1 : 0} />))}
      <Petit tenue={NARRATEUR} x={1540} y={SOL + 26} echelle={0.72} peur={entre(frame, b[3], b[3] + 14, 0.2, 0.8)} />
    </Monde>
  );
};

// Une carte de parchemin (le vieux livre du grand-père). Repère local : 0..900 × 0..1100.
const Carte: React.FC<{ readonly k: number; readonly titre: string; readonly children: React.ReactNode }> = ({ k, titre, children }) => (
  <g transform={`translate(${k * 1100 + 90} 270)`}>
    <rect x={0} y={0} width={900} height={1100} rx={12} fill="#e9dcc0" />
    <rect x={0} y={0} width={900} height={1100} rx={12} fill="none" stroke="#c9b68e" strokeWidth={24} />
    <rect x={44} y={44} width={812} height={1012} fill="none" stroke="#7a5a3a" strokeWidth={4} />
    <text x={450} y={150} textAnchor="middle" fontFamily={policeLivre} fontSize={72} fill="#3b2619">
      {titre}
    </text>
    <path d="M250 184 H650" stroke="#7a5a3a" strokeWidth={4} />
    {children}
  </g>
);

const Vagues: React.FC<{ readonly y: number }> = ({ y }) => {
  const frame = useCurrentFrame();
  return (
    <g stroke="#4a6a8c" strokeWidth={8} fill="none" strokeLinecap="round">
      {[0, 1, 2].map((r) => (
        <path key={r} d={`M${90 + Math.sin(frame / 14 + r) * 14} ${y + r * 46} q45 -26 90 0 t90 0 t90 0 t90 0 t90 0 t90 0 t90 0 t90 0`} opacity={0.9 - r * 0.2} />
      ))}
    </g>
  );
};

// 4. Ce que disait le grand-père : la caméra glisse d'une page du vieux livre à la suivante.
export const GrandPere: React.FC = () => {
  const s = voix.grandpere;
  const { b, frame } = useBlocs(s);
  const centre = (k: number) => ({ x: k * 1100 + 540, y: 820, z: 1.02 });
  const vue = glisse(frame, [
    [0, centre(0)],
    [b[1] - 8, centre(0)],
    [b[1] + 4, centre(1)],
    [b[2] - 8, centre(1)],
    [b[2] + 4, centre(2)],
    [b[3] - 8, centre(2)],
    [b[3] + 4, centre(3)],
    [b[4] - 8, centre(3)],
    [b[4] + 4, centre(4)],
    [b[4] + 60, { ...centre(4), z: 1.12 }],
  ]);
  const plonge = doux(frame, b[4] + 8, b[4] + 50, 0, 1);
  return (
    <Monde scene={s} nom="grandpere" vue={vue} fond="#2a1a10" vignette={0.7}>
      <rect x={-800} y={-600} width={7000} height={3200} fill="#2a1a10" />
      <Carte k={0} titre="Grand-père disait…">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        <Petit tenue={GRAND_PERE} x={560} y={900} echelle={1.5} miroir bras="leve" />
        <Petit tenue={NARRATEUR} x={280} y={900} echelle={1.05} />
      </Carte>
      <Carte k={1} titre="Sous l'eau">
        <Vagues y={330} />
        <g opacity={0.75}>
          <Kelpie x={450} y={880} echelle={0.9} couleur="#8fa6b8" gouttes={false} yeux={1} />
        </g>
        {[0, 1, 2, 3].map((n) => {
          const t = ((frame + n * 14) % 50) / 50;
          return <circle key={n} cx={620 + n * 30} cy={560 - t * 190} r={10 + n * 3} fill="none" stroke="#4a6a8c" strokeWidth={5} opacity={1 - t} />;
        })}
      </Carte>
      <Carte k={2} titre="Un cheval">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        <Kelpie x={430} y={900} echelle={1} tete={doux(frame, b[2], b[2] + 20, 0, 14)} />
      </Carte>
      <Carte k={3} titre="La glu">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        <Kelpie x={300} y={900} echelle={0.95} gouttes={false} />
        <Petit tenue={COUSIN} x={690} y={900} echelle={1.05} miroir bras="tendu" peur={entre(frame, b[3] + 8, b[3] + 16, 0, 1)} />
        <g stroke={ROUGE} strokeWidth={9} strokeLinecap="round" opacity={entre(frame, b[3] + 8, b[3] + 14, 0, 1)}>
          <path d="M520 680 l-26 -26 M540 660 l0 -36 M560 680 l26 -26" />
        </g>
      </Carte>
      <Carte k={4} titre="Chez lui">
        <g transform={`translate(${plonge * 120} ${plonge * 300})`}>
          <Kelpie x={380} y={640} echelle={0.9} marche={1} gouttes={false} />
          <Petit tenue={COUSIN} x={420} y={458} echelle={0.62} assis bras="leve" peur={1} />
        </g>
        <rect x={56} y={690} width={788} height={350} fill="#9fb8cc" />
        <Vagues y={690} />
      </Carte>
    </Monde>
  );
};

// 5. Un doigt. Un seul. Il reste collé. Et le cheval se met à marcher… vers l'eau.
export const Doigt: React.FC = () => {
  const s = voix.doigt;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const avance = doux(frame, b[3], durationInFrames, 0, 300);
  const xNar = 2440 + avance;
  const colle = frame >= b[1] ? 1 : 0;
  const vue = glisse(frame, [
    [0, { x: 2250, y: 1150, z: 1.45 }],
    [b[1], { x: 2340, y: 1100, z: 2.5 }],
    [b[3] - 6, { x: 2340, y: 1100, z: 2.6 }],
    [b[4], { x: 2360 + 150, y: 1150, z: 1.35 }],
    [durationInFrames, { x: 2360 + 300, y: 1160, z: 1.3 }],
  ]);
  return (
    <Monde scene={s} nom="doigt" vue={vue} fond="#2c3558" flash={[b[2], ROUGE]}>
      <Loch id="d" heure="soir" />
      <Kelpie x={XK + avance} y={SOL} long={LONG} tete={8} marche={frame >= b[3] ? 1 : 0} yeux={entre(frame, b[2], b[2] + 10, 0, 1)} />
      <Cavaliers x={XK + avance} y={SOL} long={LONG} combien={3} peur={entre(frame, b[3], b[3] + 8, 0, 1)} />
      <Petit tenue={NARRATEUR} x={xNar} y={SOL + 10} echelle={0.72} miroir bras="tendu" peur={entre(frame, b[2], b[2] + 6, 0, 1)} marche={frame >= b[3] ? 0.7 : 0} vitesse={3} />
      <g opacity={colle * (0.6 + Math.sin(frame / 2) * 0.4)} stroke={ROUGE} strokeWidth={5} strokeLinecap="round">
        <path d={`M${xNar - 108} ${SOL - 118} l-12 -14 M${xNar - 100} ${SOL - 124} l0 -18 M${xNar - 92} ${SOL - 118} l12 -14`} />
      </g>
      <EauDevant id="d2" heure="soir" />
    </Monde>
  );
};

// 6. Le couteau du grand-père. Il n'a pas réfléchi.
export const Couteau: React.FC = () => {
  const s = voix.couteau;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const avance = 300 + doux(frame, 0, durationInFrames, 0, 260);
  const xNar = 2440 + avance;
  const vue = glisse(frame, [
    [0, { x: xNar - 60, y: 1250, z: 2.1 }],
    [b[1], { x: xNar - 30, y: 1260, z: 2.7 }],
  ]);
  const lame = entre(frame, 8, 18, 0, 1);
  const noir = entre(frame, b[1] + 12, b[1] + 18, 0, 1);
  return (
    <Monde scene={s} nom="couteau" vue={{ ...vue, x: xNar - 50 }} fond="#2c3558" flash={[b[1] + 10, "#ffffff"]} noir={noir} secousses={[b[1] + 10]}>
      <Loch id="k" heure="soir" />
      <Kelpie x={XK + avance} y={SOL + (avance - 300) * 0.5} long={LONG} tete={8} marche={1} yeux={1} />
      <Cavaliers x={XK + avance} y={SOL + (avance - 300) * 0.5} long={LONG} combien={3} peur={1} />
      <Petit tenue={NARRATEUR} x={xNar} y={SOL + 10 + (avance - 300) * 0.5} echelle={0.72} miroir bras="tendu" peur={1} marche={0.7} vitesse={3} />
      {/* le petit couteau, dans l'autre main */}
      <g transform={`translate(${xNar + 34} ${SOL - 44 + (avance - 300) * 0.5}) rotate(${-40 + lame * 30})`} opacity={lame}>
        <rect x={-6} y={0} width={12} height={30} rx={5} fill="#5b3b25" />
        <path d="M-6 0 L0 -54 L6 0 Z" fill="#e8eef8" stroke="#1c1a22" strokeWidth={2} />
        <path d="M0 -70 l6 12 l12 6 l-12 6 l-6 12 l-6 -12 l-12 -6 l12 -6 Z" fill="#ffffff" opacity={0.5 + Math.sin(frame / 2) * 0.5} />
      </g>
      <EauDevant id="k2" heure="soir" />
    </Monde>
  );
};

// 7. Le loch s'est refermé. Sans un bruit.
export const Referme: React.FC = () => {
  const s = voix.loch;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const vue = glisse(frame, [
    [0, { x: 2760, y: 1420, z: 1.5 }],
    [b[2], { x: 2600, y: 1300, z: 1.05 }],
    [durationInFrames, { x: 2560, y: 1260, z: 0.98 }],
  ]);
  return (
    <Monde scene={s} nom="loch" vue={vue} fond="#070b1e" vignette={0.6}>
      <Loch id="f" heure="nuit" fenetre={false} barque={false} />
      <EauDevant id="f2" heure="nuit" />
      {/* les derniers cercles sur l'eau */}
      {[0, 1, 2].map((k) => {
        const t = ((frame + k * 26) % 78) / 78;
        return <ellipse key={k} cx={2960} cy={1560} rx={30 + t * 260} ry={8 + t * 60} fill="none" stroke="#c9d4ff" strokeWidth={5} opacity={(1 - t) * entre(frame, 0, b[2], 0.8, 0.15)} />;
      })}
      {/* trois bonnets qui flottent */}
      {[["#2f4f86", 2880, 1500], ["#b8433a", 3010, 1590], ["#e2b93a", 2930, 1660]].map(([c, x, y], k) => (
        <g key={k} transform={`translate(${x} ${Number(y) + Math.sin(frame / 16 + k) * 5}) rotate(${Math.sin(frame / 20 + k) * 8})`} opacity={entre(frame, b[2] + k * 6, b[2] + 10 + k * 6, 0, 1)}>
          <path d="M-30 0 Q-28 -40 0 -40 Q28 -40 30 0 Z" fill={c as string} stroke="#0a0c18" strokeWidth={4} />
          <circle cx={0} cy={-44} r={9} fill="#f4efe2" stroke="#0a0c18" strokeWidth={3} />
        </g>
      ))}
      <Petit tenue={NARRATEUR} x={2380} y={SOL + 30} echelle={0.72} assis peur={0.7} />
    </Monde>
  );
};

// Une main ouverte, vue de face : il lui manque l'index.
const Main: React.FC<{ readonly x: number; readonly y: number; readonly echelle: number; readonly apparait: number }> = ({ x, y, echelle, apparait }) => (
  <g transform={`translate(${x} ${y}) scale(${echelle * apparait})`} opacity={apparait}>
    <circle r={150} fill="#101018" opacity={0.55} />
    <g fill="#e3bd9c" stroke="#1c1a22" strokeWidth={6} strokeLinejoin="round">
      <rect x={-52} y={-10} width={104} height={96} rx={30} />
      <rect x={-76} y={12} width={34} height={60} rx={17} transform="rotate(-28 -60 40)" />
      {/* l'index : il n'en reste qu'un moignon */}
      <rect x={-48} y={-34} width={24} height={30} rx={11} />
      <rect x={-20} y={-104} width={24} height={100} rx={12} />
      <rect x={8} y={-98} width={24} height={94} rx={12} />
      <rect x={34} y={-76} width={22} height={72} rx={11} />
    </g>
    <path d="M-46 -34 q10 -8 20 0" stroke={ROUGE} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

// 8. Soixante ans. Il ne s'approche plus de l'eau. Et il compte jusqu'à neuf.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const vue = glisse(frame, [
    [0, { x: 700, y: 1090, z: 1.7 }],
    [b[1], { x: 720, y: 1100, z: 1.5 }],
    [b[2] - 10, { x: 1350, y: 1080, z: 0.95 }],
    [b[2] + 16, { x: 760, y: 1090, z: 1.8 }],
    [b[4], { x: 780, y: 1040, z: 2.2 }],
    [durationInFrames - 30, { x: 790, y: 1000, z: 2.5 }],
  ]);
  const noir = entre(frame, durationInFrames - 16, durationInFrames - 6, 0, 1);
  return (
    <Monde scene={s} nom="epilogue" vue={vue} fond="#4f6f8c" vignette={0.35} noir={noir}>
      <Loch id="p" heure="jour" fenetre={false} />
      {/* au loin, sur le rivage, quelqu'un attend toujours */}
      <Kelpie x={XK} y={SOL} tete={6} gouttes={false} />
      <Petit tenue={VIEIL_HOMME} x={770} y={1236} echelle={0.8} assis bras={frame >= b[4] ? "leve" : "bas"} />
      <Petit tenue={COUSINE} x={620} y={1262} echelle={0.6} bras={frame >= b[2] + 16 && frame < b[4] ? "leve" : "bas"} />
      <Petit tenue={PETIT_COUSIN} x={520} y={1270} echelle={0.52} />
      <Main x={900} y={930} echelle={0.62} apparait={doux(frame, b[4] + 4, b[4] + 14, 0, 1)} />
    </Monde>
  );
};
