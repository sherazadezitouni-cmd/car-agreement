import { useVideoConfig } from "remotion";
import { CarteLivre } from "../../legendes/Bretagne2";
import { AFI, AMMA, ADULTE_IS, ChatNoel, Dedans, FILS_IS, Fjord, GARCON_BONNET, GARCON_IS, Neige, Patte, SOEUR_IS, SOEUR_PULL, YeuxChat } from "../../legendes/Islande";
import { Monde, Petit, ROUGE, type Tenue, type Vue, doux, entre, policeSousTitre, useBlocs } from "../../legendes/Style2";
import { voix } from "../../voix/chat2";

// L'Heure des Légendes — épisode 5 : le Chat de Noël (Islande), style 2.

const SOL = 1335;

// Caméra de l'épisode : chaque clé [image, vue] veut dire « à partir de cette image, glisse vers cette vue »
// (≈ 0,5 s), puis avance très doucement. Ainsi, ce qu'on voit pendant une phrase est bien ce dont elle parle.
const plan = (frame: number, cles: readonly (readonly [number, Vue])[], T = 16): Vue => {
  let k = 0;
  cles.forEach(([f], n) => {
    if (frame >= f) {
      k = n;
    }
  });
  const [f, v] = cles[k];
  const avance = 1 + Math.max(0, frame - f - T) * 0.0007;
  if (k === 0) {
    return { ...v, z: v.z * avance };
  }
  const depart = plan(f, cles.slice(0, k), T);
  const t = doux(frame, f, f + T, 0, 1);
  return { x: depart.x + (v.x - depart.x) * t, y: depart.y + (v.y - depart.y) * t, z: (depart.z + (v.z - depart.z) * t) * avance };
};
const CHAT_X = 1885; // le chat assis contre la ferme, les yeux à la hauteur de la chambre
const CHAT_E = 0.82;

// Des aiguilles et une pelote, dans les mains d'un personnage assis (x, y = ses pieds ; e = son échelle).
const Tricot: React.FC<{ readonly x: number; readonly y: number; readonly e: number; readonly couleur?: string; readonly frame: number }> = ({ x, y, e, couleur = "#c0392b", frame }) => (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <path d={`M-40 -80 L${30 + Math.sin(frame / 3) * 6} -120 M40 -80 L${-30 - Math.sin(frame / 3) * 6} -120`} stroke="#c9c9cf" strokeWidth={5} strokeLinecap="round" />
    <path d="M-30 -74 Q0 -40 30 -74 Q0 -60 -30 -74 Z" fill={couleur} />
    <circle cx={70} cy={-14} r={22} fill={couleur} stroke="#1c1a22" strokeWidth={3} />
  </g>
);

// L'enfant couché sous sa couverture. `cache` 0 → 1 : il disparaît sous la couverture. `bonnet` : il est assis, un bonnet sur la tête.
const AuLit: React.FC<{ readonly cache: number; readonly bonnet?: boolean; readonly tremble?: number; readonly frame: number }> = ({ cache, bonnet = false, tremble = 0, frame }) => {
  const v = Math.sin(frame * 2.3) * 3 * tremble;
  if (bonnet) {
    return (
      <>
        <Petit tenue={GARCON_BONNET} x={420} y={1196} echelle={0.62} assis peur={0.6} />
        {/* les aiguilles, encore plantées dans le bonnet */}
        <path d="M410 1000 L470 960 M430 1006 L480 978" stroke="#c9c9cf" strokeWidth={5} strokeLinecap="round" />
        <path d="M300 1180 Q560 1120 800 1180 L800 1290 L300 1290 Z" fill="#c9b8e0" stroke="#1c1a22" strokeWidth={4} />
      </>
    );
  }
  return (
    <g transform={`translate(${v} 0)`}>
      <g opacity={1 - cache}>
        <circle cx={380} cy={1140} r={44} fill={GARCON_IS.peau} stroke="#1c1a22" strokeWidth={4} />
        <path d="M338 1130 Q340 1090 380 1092 Q420 1090 422 1130 Q400 1110 380 1112 Q360 1110 338 1130 Z" fill={GARCON_IS.cheveux} stroke="#1c1a22" strokeWidth={4} />
        <circle cx={392} cy={1142} r={7} fill="#fff" stroke="#1c1a22" strokeWidth={2} />
        <circle cx={414} cy={1142} r={7} fill="#fff" stroke="#1c1a22" strokeWidth={2} />
        <circle cx={394} cy={1142} r={3} fill="#1c1a22" />
        <circle cx={416} cy={1142} r={3} fill="#1c1a22" />
      </g>
      <path d={`M300 ${1180 - cache * 70} Q${420} ${1100 - cache * 60} 560 ${1160 - cache * 20} Q680 1150 800 1180 L800 1290 L300 1290 Z`} fill="#c9b8e0" stroke="#1c1a22" strokeWidth={4} />
      {cache > 0.9 ? (
        <g>
          <circle cx={412} cy={1124} r={6} fill="#fff" />
          <circle cx={436} cy={1124} r={6} fill="#fff" />
        </g>
      ) : null}
    </g>
  );
};

const Cadran: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly heure: number }> = ({ x, y, r, heure }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fbf4dc" stroke="#3b2619" strokeWidth={r * 0.14} />
    {Array.from({ length: 12 }, (_, k) => (
      <path key={k} d={`M0 ${-r * 0.8} v${r * 0.14}`} stroke="#3b2619" strokeWidth={r * 0.05} transform={`rotate(${k * 30})`} />
    ))}
    <path d={`M0 0 V${-r * 0.48}`} stroke={ROUGE} strokeWidth={r * 0.1} strokeLinecap="round" transform={`rotate(${(heure % 12) * 30})`} />
    <path d={`M0 0 V${-r * 0.72}`} stroke="#1a1210" strokeWidth={r * 0.06} strokeLinecap="round" transform={`rotate(${(heure % 1) * 360})`} />
    <circle r={r * 0.08} fill={ROUGE} />
  </g>
);

const GrosTexte: React.FC<{ readonly x: number; readonly y: number; readonly texte: string; readonly n: number; readonly taille?: number }> = ({ x, y, texte, n, taille = 64 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={policeSousTitre} fontWeight={900} fontSize={taille} letterSpacing={5} fill={ROUGE} stroke="#101018" strokeWidth={taille / 6.5} paintOrder="stroke fill">
    {texte.slice(0, n)}
  </text>
);

// 1. La règle : la nuit d'Islande, le village, le 24 décembre ; un vêtement neuf… sinon, deux yeux s'ouvrent derrière la colline.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, frame } = useBlocs(s);
  const vue = plan(frame, [
    [0, { x: 700, y: 760, z: 0.9 }],
    [b[1], { x: 900, y: 900, z: 1.05 }],
    [b[2], { x: 1750, y: 1050, z: 1.05 }],
    [b[3], { x: 2410, y: 1180, z: 2.2 }],
    [b[5], { x: 2650, y: 920, z: 1.2 }],
  ]);
  return (
    <Monde scene={s} nom="regle" vue={vue} fond="#c9d4ee" flash={[b[5] + 22, ROUGE]}>
      <Fjord id="r" heure="nuit" linge chambreAllumee />
      <ChatNoel x={2840} y={1110} echelle={0.7} yeux={entre(frame, b[5] + 14, b[5] + 24, 0, 1)} />
      <rect x={2500} y={1080} width={800} height={60} fill="#c9d4ee" />
      <GrosTexte x={900} y={640} texte="24 DÉCEMBRE" n={Math.round(entre(frame, b[1], b[1] + 12, 0, 11))} taille={72} />
      <Neige />
    </Monde>
  );
};

// 2. La créature, dans le vieux livre : sa taille, ses yeux, sa ronde, sa faim.
export const Creature: React.FC = () => {
  const s = voix.creature;
  const { b, i, frame } = useBlocs(s);
  const page = [0, 0, 1, 1, 2, 3, 3][i];
  const debut = [b[0], b[0], b[2], b[2], b[4], b[5], b[5]][i];
  return (
    <Monde scene={s} nom="creature" vue={{ x: page * 1100 + 540, y: 820, z: 1.02 + (frame - debut) * 0.0012 }} fond="#2a1a10" vignette={0.7} flash={i === 6 ? [b[6], ROUGE] : undefined}>
      <rect x={-800} y={-600} width={6000} height={3200} fill="#2a1a10" />
      <CarteLivre k={0} titre="Jólakötturinn">
        <path d="M120 960 H780" stroke="#7a5a3a" strokeWidth={5} />
        <g transform="translate(560 960)">
          <rect x={-50} y={-90} width={100} height={90} fill="#e6dcc0" stroke="#3b2619" strokeWidth={5} />
          <path d="M-62 -88 L0 -136 L62 -88 Z" fill="#b8a67c" stroke="#3b2619" strokeWidth={5} />
        </g>
        <ChatNoel x={340} y={960} echelle={0.78} yeux={entre(frame, b[1] + 6, b[1] + 14, 0.2, 1)} />
        <path d="M620 950 V810 M612 816 L620 800 L628 816" stroke={ROUGE} strokeWidth={6} opacity={entre(frame, b[1], b[1] + 8, 0, 1)} />
      </CarteLivre>
      <CarteLivre k={1} titre="Noir">
        <ChatNoel x={440} y={1060} echelle={1.15} yeux={entre(frame, b[3], b[3] + 10, 0, 1)} />
      </CarteLivre>
      <CarteLivre k={2} titre="Il rôde">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(${200 + k * 230} 900)`}>
            <rect x={-30} y={-60} width={60} height={60} fill="#e6dcc0" stroke="#3b2619" strokeWidth={4} />
            <path d="M-38 -58 L0 -88 L38 -58 Z" fill="#b8a67c" stroke="#3b2619" strokeWidth={4} />
          </g>
        ))}
        <ChatNoel x={entre(frame, b[4], b[5], 180, 720)} y={900} echelle={0.62} pose="marche" />
      </CarteLivre>
      <CarteLivre k={3} titre="Sa faim">
        <ChatNoel x={440} y={1060} echelle={1.15} gueule={entre(frame, b[6], b[6] + 8, 0, 1)} />
      </CarteLivre>
    </Monde>
  );
};

const Mouton: React.FC<{ readonly x: number; readonly y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-34 0 v-20 M-10 0 v-20 M14 0 v-20 M34 0 v-20" stroke="#3b2619" strokeWidth={6} />
    <ellipse cx={0} cy={-46} rx={56} ry={34} fill="#f4efe2" stroke="#3b2619" strokeWidth={5} />
    <ellipse cx={60} cy={-56} rx={20} ry={16} fill="#3b2619" />
  </g>
);

// 3. D'où ça vient : la laine, les vêtements neufs… et les autres.
export const Origine: React.FC = () => {
  const s = voix.origine;
  const { b, i, frame } = useBlocs(s);
  const page = [0, 1, 2, 2][i];
  const debut = [b[0], b[1], b[2], b[2]][i];
  return (
    <Monde scene={s} nom="origine" vue={{ x: page * 1100 + 540, y: 820, z: 1.02 + (frame - debut) * 0.0012 }} fond="#2a1a10" vignette={0.7} flash={i === 3 ? [b[3], ROUGE] : undefined}>
      <rect x={-800} y={-600} width={5000} height={3200} fill="#2a1a10" />
      <CarteLivre k={0} titre="La laine">
        <g transform="translate(0 -150)">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        <Mouton x={250} y={900} />
        <Mouton x={400} y={880} />
        <Petit tenue={AFI} x={620} y={900} echelle={1} assis />
        <Tricot x={620} y={900} e={1} couleur="#f4efe2" frame={frame} />
        </g>
      </CarteLivre>
      <CarteLivre k={1} titre="Les vêtements neufs">
        <g transform="translate(0 -150)">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        <Petit tenue={SOEUR_PULL} x={340} y={900} echelle={1.1} bras="leve" />
        <Petit tenue={{ ...AFI, haut: "#2f6f9f" }} x={560} y={900} echelle={1.1} miroir bras="leve" />
        </g>
      </CarteLivre>
      <CarteLivre k={2} titre="Les autres">
        <g transform="translate(0 -150)">
        <path d="M120 900 H780" stroke="#7a5a3a" strokeWidth={5} />
        <ChatNoel x={360} y={900} echelle={0.7} yeux={entre(frame, b[3], b[3] + 8, 0, 1)} />
        <Petit tenue={{ ...GARCON_IS, haut: "#6a6a6a" }} x={640} y={900} echelle={1} miroir peur={i === 3 ? 1 : 0.4} bras={i === 3 ? "leve" : "bas"} />
        </g>
      </CarteLivre>
    </Monde>
  );
};

// 4. La ferme : il a onze ans, la grand-mère tricote, elle lui demande d'aider… il file jouer dehors.
export const Ferme: React.FC = () => {
  const s = voix.ferme;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const vue = plan(frame, [
      [0, { x: 1300, y: 1130, z: 1.4 }],
      [b[1], { x: 1600, y: 1050, z: 1.05 }],
      [b[2], { x: 1780, y: 1050, z: 1.15 }],
    ]);
    return (
      <Monde scene={s} nom="ferme" vue={vue} fond="#eef0f7" vignette={0.35}>
        <Fjord id="f1" heure="crepuscule" />
        <Petit tenue={AMMA} x={1820} y={SOL} echelle={0.62} miroir bras={i === 1 ? "leve" : "bas"} />
        <Petit tenue={AFI} x={1660} y={SOL} echelle={0.66} />
        <Petit tenue={GARCON_IS} x={1180 + doux(frame, 0, b[1] + 20, 0, 300)} y={SOL + 10} echelle={0.56} marche={frame < b[1] + 20 ? 1 : 0} />
        <Petit tenue={SOEUR_IS} x={1080 + doux(frame, 0, b[1] + 20, 0, 300)} y={SOL + 16} echelle={0.5} marche={frame < b[1] + 20 ? 1 : 0} />
        <Neige force={0.5} />
      </Monde>
    );
  }
  if (i <= 4) {
    const part = doux(frame, b[4], b[4] + 26, 0, 1);
    const vue = plan(frame, [
      [b[2], { x: 520, y: 1100, z: 1.9 }],
      [b[3], { x: 640, y: 1110, z: 1.7 }],
      [b[4] + 6, { x: 900, y: 1110, z: 1.5 }],
    ]);
    return (
      <Monde scene={s} nom="ferme" vue={vue} fond="#5a3e2a">
        <Dedans id="f2" piece="salon" />
        <Petit tenue={AMMA} x={450} y={SOL} echelle={0.8} assis bras={i === 3 ? "tendu" : "bas"} />
        <Tricot x={450} y={SOL} e={0.8} couleur="#d03a32" frame={frame} />
        <Petit tenue={GARCON_IS} x={760 + part * 780} y={SOL} echelle={0.72} miroir={part === 0} marche={part > 0 && part < 1 ? 1 : 0} vitesse={3} />
      </Monde>
    );
  }
  const vue = plan(frame, [
    [b[5], { x: 1300, y: 1180, z: 1.6 }],
    [durationInFrames, { x: 1340, y: 1170, z: 1.75 }],
  ]);
  return (
    <Monde scene={s} nom="ferme" vue={vue} fond="#eef0f7" vignette={0.35}>
      <Fjord id="f3" heure="crepuscule" />
      {/* un bonhomme de neige */}
      <g>
        <circle cx={1220} cy={1300} r={52} fill="#ffffff" stroke="#9aa8cc" strokeWidth={4} />
        <circle cx={1220} cy={1214} r={38} fill="#ffffff" stroke="#9aa8cc" strokeWidth={4} />
        <circle cx={1210} cy={1206} r={4} fill="#1c1a22" />
        <circle cx={1232} cy={1206} r={4} fill="#1c1a22" />
        <path d="M1220 1218 l20 4 l-20 4 Z" fill="#e0782a" />
      </g>
      <Petit tenue={GARCON_IS} x={1360} y={SOL + 10} echelle={0.6} miroir bras="leve" />
      <Neige force={0.5} />
    </Monde>
  );
};

// 5. Le paquet : un pull rouge pour sa sœur. Pour lui, rien. « Il le sait. »
export const Paquet: React.FC = () => {
  const s = voix.paquet;
  const { b, frame } = useBlocs(s);
  const ouvert = frame >= b[1];
  const vue = plan(frame, [
    [0, { x: 1120, y: 1120, z: 1.8 }],
    [b[1], { x: 1130, y: 1110, z: 2.1 }],
    [b[2], { x: 820, y: 1120, z: 2 }],
    [b[3], { x: 600, y: 1110, z: 1.7 }],
    [b[5], { x: 470, y: 1110, z: 2.6 }],
    [b[6], { x: 470, y: 1100, z: 3.2 }],
  ]);
  return (
    <Monde scene={s} nom="paquet" vue={vue} fond="#5a3e2a">
      <Dedans id="p" piece="salon" />
      <Petit tenue={AMMA} x={450} y={SOL} echelle={0.8} assis tete={frame >= b[5] ? -6 : 0} />
      <Petit tenue={AFI} x={630} y={SOL} echelle={0.8} assis />
      <Petit tenue={GARCON_IS} x={830} y={SOL} echelle={0.72} miroir peur={entre(frame, b[2], b[2] + 10, 0, 0.6)} />
      <Petit tenue={ouvert ? SOEUR_PULL : SOEUR_IS} x={1120} y={SOL} echelle={0.66} miroir bras={ouvert ? "leve" : "tendu"} />
      {ouvert ? (
        <g>
          <rect x={980} y={1300} width={70} height={35} fill="#2f6f9f" stroke="#1c1a22" strokeWidth={3} />
          <path d="M980 1300 l-20 -30 M1050 1300 l20 -30" stroke="#2f6f9f" strokeWidth={6} />
        </g>
      ) : (
        <g>
          <rect x={980} y={1270} width={70} height={65} fill="#2f6f9f" stroke="#1c1a22" strokeWidth={3} />
          <path d="M1015 1270 v65 M980 1300 h70" stroke="#ffd23f" strokeWidth={6} />
        </g>
      )}
    </Monde>
  );
};

// 6. La nuit : les volets, les lumières du village qui s'éteignent, le pas lourd, le ronronnement, les yeux à la fenêtre.
export const Nuit: React.FC = () => {
  const s = voix.nuit;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i <= 1) {
    const ferme = doux(frame, 4, 18, 0, 1);
    const vue = plan(frame, [
      [0, { x: 1150, y: 1000, z: 1.6 }],
      [b[1], { x: 900, y: 1070, z: 1.5 }],
    ]);
    return (
      <Monde scene={s} nom="nuit" vue={vue} fond="#3a4a6a" secousses={[18]}>
        <Dedans id="n1" piece="chambre" volets={ferme} lumiere={0.55} heure={21.5} />
        <AuLit cache={0} frame={frame} />
        <Petit tenue={AMMA} x={i === 0 ? 1180 : 1000} y={SOL} echelle={0.8} miroir={i === 1} bras={i === 0 ? "tendu" : "leve"} />
      </Monde>
    );
  }
  if (i === 2) {
    const n = Math.floor(entre(frame, b[2] + 4, b[3] - 6, 0, 12.99));
    return (
      <Monde scene={s} nom="nuit" vue={{ x: 760, y: 1000, z: entre(frame, b[2], b[3], 1.2, 1.4) }} fond="#c9d4ee">
        <Fjord id="n2" heure="nuit" eteintes={n} volets={1} salonAllume={false} aurore={false} />
        <Neige />
      </Monde>
    );
  }
  if (i <= 4) {
    const vue = plan(frame, [
      [b[3], { x: 1250, y: 1300, z: 2.4 }],
      [b[4], { x: 1350, y: 1050, z: 1.2 }],
    ]);
    return (
      <Monde scene={s} nom="nuit" vue={vue} fond="#c9d4ee" secousses={[b[3] + 6, b[3] + 20, b[4] + 4]}>
        <Fjord id="n3" heure="nuit" eteintes={12} volets={1} salonAllume={false} aurore={false} />
        <ChatNoel x={entre(frame, b[3], durationInFrames, 900, 1500)} y={SOL + 20} echelle={0.95} pose="marche" />
        <Neige />
      </Monde>
    );
  }
  if (i <= 6) {
    const yeux = entre(frame, b[6], b[6] + 12, 0, 1);
    return (
      <Monde scene={s} nom="nuit" vue={{ x: 1210, y: 930, z: entre(frame, b[5], b[7], 2, 2.5) }} fond="#2a3a5a" secousses={[b[5] + 4]}>
        <Dedans id="n4" piece="chambre" volets={1} lumiere={0.35} tremble={i === 5 ? 1 : 0.3} heure={0} derriereVitre={<YeuxChat x={1210} y={930} echelle={0.62} allume={yeux} />} />
        <rect x={1060} y={760} width={300} height={340} fill="#ffd23f" opacity={yeux * 0.12} />
      </Monde>
    );
  }
  if (i === 7) {
    return (
      <Monde scene={s} nom="nuit" vue={{ x: 1800, y: 980, z: entre(frame, b[7], b[8], 1.25, 1.45) }} fond="#c9d4ee">
        <Fjord id="n5" heure="nuit" eteintes={12} volets={1} chambreAllumee salonAllume={false} aurore={false} />
        <ChatNoel x={CHAT_X} y={SOL} echelle={CHAT_E} />
        <Neige />
      </Monde>
    );
  }
  return (
    <Monde scene={s} nom="nuit" vue={{ x: 810, y: 1010, z: entre(frame, b[8], durationInFrames, 1, 1.08) }} fond="#2a3a5a">
      <Dedans id="n6" piece="chambre" volets={1} lumiere={0.35} heure={0} derriereVitre={<YeuxChat x={1210} y={930} echelle={0.62} />} />
      <AuLit cache={0} frame={frame} tremble={1} />
    </Monde>
  );
};

// Une patte de chat géante, griffes sorties, qui passe à travers le volet.
const Griffe: React.FC<{ readonly t: number }> = ({ t }) => (
  <g transform={`translate(${1340 - t * 160} ${820 + t * 160})`}>
    <ellipse cx={0} cy={0} rx={90} ry={70} fill="#0b0c14" />
    {[-50, -16, 18, 52].map((dx) => (
      <path key={dx} d={`M${dx - 8} 50 Q${dx - 14} 110 ${dx - 30} 130 Q${dx} 104 ${dx + 8} 50 Z`} fill="#e6ecff" />
    ))}
  </g>
);

// 7. Le sommet : la griffe, le verre fendu, le souffle… la grand-mère, le bonnet, les yeux qui s'éteignent.
export const Sommet: React.FC = () => {
  const s = voix.sommet;
  const { b, i, frame } = useBlocs(s);
  const yeux = entre(frame, b[11], b[11] + 12, 1, 0);
  if (i <= 3) {
    const vue = plan(frame, [
      [0, { x: 1210, y: 930, z: 2.2 }],
      [b[2], { x: 760, y: 1060, z: 1.4 }],
      [b[3], { x: 700, y: 1080, z: 2 }],
    ]);
    return (
      <Monde scene={s} nom="sommet" vue={vue} fond="#2a3a5a" secousses={[b[1]]} flash={[b[1], "#ffffff"]}>
        <Dedans
          id="s1"
          piece="chambre"
          volets={1}
          lumiere={0.35}
          heure={0.1}
          fente={entre(frame, b[1], b[1] + 6, 0, 1)}
          buee={entre(frame, b[2], b[3] + 20, 0, 0.8)}
          derriereVitre={
            <>
              <YeuxChat x={1210} y={930} echelle={0.62} />
              {i <= 1 ? <Griffe t={entre(frame, 0, b[1], 0, 1)} /> : null}
            </>
          }
        />
        <AuLit cache={entre(frame, b[2], b[2] + 10, 0, 1)} frame={frame} tremble={1} />
      </Monde>
    );
  }
  const porte = doux(frame, b[4], b[4] + 10, 0, 1);
  const vue = plan(frame, [
    [b[4], { x: 1100, y: 1080, z: 1.25 }],
    [b[5], { x: 1480, y: 1080, z: 1.8 }],
    [b[6], { x: 600, y: 1070, z: 1.5 }],
    [b[7], { x: 440, y: 1060, z: 2.6 }],
    [b[10], { x: 1000, y: 1000, z: 1.3 }],
    [b[11], { x: 1150, y: 950, z: 1.45 }],
  ]);
  const xAmma = frame < b[6] ? 1540 : doux(frame, b[6], b[6] + 16, 1540, 620);
  return (
    <Monde scene={s} nom="sommet" vue={vue} fond="#2a3a5a" flash={[b[4] + 6, "#ffffff"]}>
      <Dedans id="s2" piece="chambre" volets={1} lumiere={0.35 + porte * 0.4} heure={0.2} fente={1} porte={porte} tremble={frame < b[10] ? 0.4 : 0} derriereVitre={<YeuxChat x={1210} y={930} echelle={0.62} allume={yeux} />} />
      <AuLit cache={frame >= b[6] + 16 ? 0 : 1} bonnet={frame >= b[6] + 16} frame={frame} tremble={frame < b[6] ? 1 : 0} />
      <Petit tenue={AMMA} x={xAmma} y={SOL} echelle={0.8} miroir marche={frame >= b[6] && frame < b[6] + 16 ? 1 : 0} bras={frame >= b[6] + 10 && frame < b[8] ? "tendu" : "bas"} />
      {/* la bougie de la grand-mère */}
      <g transform={`translate(${xAmma - 60} ${SOL - 120})`} opacity={porte}>
        <rect x={-6} y={0} width={12} height={30} fill="#f4efe2" />
        <path d="M0 -18 q8 12 0 20 q-8 -8 0 -20" fill="#ffd45a" />
        <circle r={60} fill="#ffd98a" opacity={0.25} />
      </g>
    </Monde>
  );
};

// 8. Le matin : des empreintes géantes tout autour de la maison.
export const Matin: React.FC = () => {
  const s = voix.matin;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const vue = plan(frame, [
    [0, { x: 1600, y: 1080, z: 0.95 }],
    [b[1], { x: 1400, y: 1420, z: 1.7 }],
    [b[2], { x: 1760, y: 1330, z: 2.1 }],
    [durationInFrames, { x: 1760, y: 1320, z: 2.3 }],
  ]);
  const traces = [
    [900, 1480, 10], [1120, 1420, -6], [1340, 1500, 8], [1560, 1440, -4], [1760, 1420, 0], [2000, 1480, 6], [2240, 1430, -8], [2460, 1500, 4],
  ] as const;
  return (
    <Monde scene={s} nom="matin" vue={vue} fond="#ffffff" vignette={0.25}>
      <Fjord id="m" heure="matin" />
      {traces.map(([x, y, r], k) => (
        <Patte key={k} x={x} y={y} echelle={1.9} rot={r} />
      ))}
      <Petit tenue={GARCON_BONNET} x={1650} y={SOL} echelle={0.56} peur={1} />
      <Petit tenue={AMMA} x={1590} y={SOL} echelle={0.6} />
    </Monde>
  );
};

// 9. L'épilogue : vingt ans après, il tricote pour ses enfants. Il manque un bonnet. Minuit moins dix. Dehors, ça ronronne.
export const Epilogue: React.FC = () => {
  const s = voix.epilogue;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const vue = plan(frame, [
    [0, { x: 700, y: 1050, z: 1.15 }],
    [b[1], { x: 520, y: 1110, z: 1.9 }],
    [b[3], { x: 470, y: 1180, z: 2.8 }],
    [b[4], { x: 1150, y: 1130, z: 1.8 }],
    [b[5], { x: 900, y: 600, z: 2.4 }],
    [b[6], { x: 750, y: 900, z: 2.1 }],
    [durationInFrames, { x: 750, y: 900, z: 2.6 }],
  ]);
  const yeux = entre(frame, b[6] + 4, b[6] + 16, 0, 1);
  const noir = entre(frame, durationInFrames - 14, durationInFrames - 4, 0, 1);
  return (
    <Monde scene={s} nom="epilogue" vue={vue} fond="#5a3e2a" noir={noir} flash={[b[6] + 16, ROUGE]}>
      <Dedans id="e" piece="salon" lumiere={0.7} />
      <Cadran x={900} y={600} r={70} heure={entre(frame, b[5], durationInFrames, 23.83, 23.86)} />
      <g>
        <YeuxChat x={750} y={900} echelle={0.33} allume={yeux} />
      </g>
      <Petit tenue={ADULTE_IS} x={450} y={SOL} echelle={0.82} assis />
      <Tricot x={450} y={SOL} e={0.82} couleur="#c0392b" frame={frame} />
      <Petit tenue={FILS_IS} x={1150} y={SOL} echelle={0.55} miroir />
      <Petit tenue={{ ...SOEUR_IS, haut: "#d03a32" } as Tenue} x={1260} y={SOL} echelle={0.5} miroir />
    </Monde>
  );
};
