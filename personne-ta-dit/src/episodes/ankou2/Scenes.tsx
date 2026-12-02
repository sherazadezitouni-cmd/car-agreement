import { useVideoConfig } from "remotion";
import { Ankou, Charrette, Grincement, policeLivre } from "../../legendes/Bretagne";
import { ADULTE, CarteLivre, ENFANT2, FENETRE, LandeLarge, MAMIE, Maison } from "../../legendes/Bretagne2";
import { Monde, Petit, ROUGE, doux, entre, glisse, policeSousTitre, useBlocs } from "../../legendes/Style2";
import { voix } from "../../voix/ankou2";

// L'Heure des Légendes — l'Ankou (Bretagne), refait dans le style 2 (même voix que la première version).
// Une scène de voix = un plan : la caméra glisse dans le décor au lieu de couper.

const ROUTE = 1440; // où roule la charrette
const PORTE = { x: 1805, y: 1292 }; // devant la porte de la maison
const ECH = 0.5; // taille de la charrette
const teteAnkou = (xCharrette: number) => ({ x: xCharrette - 20, y: ROUTE - 385 });

// Ce qu'on voit par la fenêtre, depuis l'intérieur : la nuit, la route, et la charrette qui passe.
const Dehors: React.FC<{ readonly charrette?: number }> = ({ charrette }) => (
  <>
    <rect x={1150} y={800} width={250} height={300} fill="#101a44" />
    <circle cx={1350} cy={850} r={22} fill="#f1e9cf" />
    <path d="M1150 980 Q1275 940 1400 975 L1400 1100 L1150 1100 Z" fill="#0b1230" />
    <rect x={1150} y={1040} width={250} height={60} fill="#20264a" />
    {charrette === undefined ? null : <Charrette x={charrette} y={1078} echelle={0.2} couleur="#46528e" />}
  </>
);

// 1. La règle : la lande la nuit, la charrette qui passe, un volet qu'on ferme. C'est l'Ankou.
export const Regle: React.FC = () => {
  const s = voix.regle;
  const { b, frame } = useBlocs(s);
  const xDe = (f: number) => 300 + doux(f, 0, b[4], 0, 700);
  const xC = xDe(frame);
  const t = teteAnkou(1000);
  // La caméra descend de la lande, SUIT la charrette pendant toute la phrase, puis file vers la fenêtre.
  const vue = glisse(frame, [
    [0, { x: 1300, y: 780, z: 0.95 }],
    [b[1], { x: xDe(b[1]) + 160, y: 1150, z: 1.25 }],
    [b[3] - 12, { x: xDe(b[3] - 12) + 120, y: 1160, z: 1.45 }],
    [b[3], { x: FENETRE.x + 48, y: 1110, z: 3 }],
    [b[4], { x: 1000, y: 1150, z: 1.9 }],
    [b[5], { x: t.x, y: t.y + 40, z: 2.9 }],
    [b[6] - 4, { x: t.x, y: t.y + 40, z: 3 }],
    [b[6] + 14, { x: PORTE.x, y: 1160, z: 2.5 }],
  ]);
  const nom = "L'ANKOU";
  return (
    <Monde scene={s} nom="regle" vue={vue} fond="#152236" flash={[b[5] + 10, ROUGE]}>
      <LandeLarge id="r" heure="nuit" volets={doux(frame, b[3] + 4, b[3] + 16, 0, 1)} />
      <Charrette x={xC} y={ROUTE} echelle={ECH} couleur="#46528e" roule={frame < b[4] ? 1 : 0} tourne={doux(frame, b[5] + 2, b[5] + 12, 0, 1)} yeux={entre(frame, b[5] + 10, b[5] + 16, 0, 1)} />
      {frame >= b[2] && frame < b[4] ? <Grincement x={xC - 60} y={ROUTE - 60} /> : null}
      <text x={t.x} y={t.y - 150} textAnchor="middle" fontFamily={policeSousTitre} fontWeight={900} fontSize={56} letterSpacing={6} fill={ROUGE} stroke="#101018" strokeWidth={9} paintOrder="stroke fill">
        {nom.slice(0, Math.round(entre(frame, b[4], b[4] + 10, 0, nom.length)))}
      </text>
      <Petit tenue={ENFANT2} x={PORTE.x} y={PORTE.y} echelle={0.6} />
    </Monde>
  );
};

// 2. L'hiver chez la grand-mère : il arrive par la route, elle l'attend sur le pas de la porte.
export const Hiver: React.FC = () => {
  const s = voix.hiver;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const t = doux(frame, 0, durationInFrames - 8, 0, 1);
  const vue = glisse(frame, [
    [0, { x: 800, y: 1120, z: 1.45 }],
    [b[2], { x: 1500, y: 1150, z: 1.4 }],
    [durationInFrames, { x: 1740, y: 1160, z: 1.8 }],
  ]);
  return (
    <Monde scene={s} nom="hiver" vue={vue} fond="#56634a" vignette={0.4}>
      <LandeLarge id="h" heure="crepuscule" />
      <Petit tenue={MAMIE} x={PORTE.x + 30} y={PORTE.y} echelle={0.66} miroir bras={frame >= b[1] ? "leve" : "bas"} />
      <Petit tenue={ENFANT2} x={640 + t * 1080} y={1400 - doux(frame, durationInFrames - 30, durationInFrames - 8, 0, 96)} echelle={0.6} marche={frame < durationInFrames - 8 ? 1 : 0} />
    </Monde>
  );
};

// 3. Le grincement : il est à table, il tend l'oreille, puis il va écarter le rideau.
export const Bruit: React.FC = () => {
  const s = voix.grincement;
  const { b, frame } = useBlocs(s);
  const va = doux(frame, b[3], b[3] + 14, 0, 1);
  const vue = glisse(frame, [
    [0, { x: 880, y: 1100, z: 1.45 }],
    [b[1], { x: 980, y: 1080, z: 1.8 }],
    [b[3], { x: 1010, y: 1070, z: 1.9 }],
    [b[3] + 18, { x: 1250, y: 1010, z: 2.2 }],
  ]);
  return (
    <Monde scene={s} nom="grincement" vue={vue} fond="#4a3324">
      <Maison id="g" rideau={doux(frame, b[3] + 12, b[3] + 26, 0, 1)} dehors={<Dehors charrette={1090 + entre(frame, b[3], b[3] + 60, 0, 60)} />} />
      <Grincement x={1270} y={980} force={entre(frame, 6, 16, 0, 1) * (1 - va)} />
      <Petit tenue={MAMIE} x={610} y={1326} echelle={0.8} assis />
      <Petit tenue={ENFANT2} x={880 + va * 300} y={1335} echelle={0.72} assis={frame < b[3]} marche={va > 0 && va < 1 ? 1 : 0} bras={va >= 1 ? "tendu" : "bas"} peur={entre(frame, 10, 24, 0, 0.3)} tete={frame < b[3] ? entre(frame, 10, 22, 0, -8) : 0} />
    </Monde>
  );
};

// 4. Ce qu'il voit : la charrette, les deux chevaux, l'homme très grand, la faux. Et il tourne la tête vers la fenêtre.
export const Vu: React.FC = () => {
  const s = voix.vu;
  const { b, frame } = useBlocs(s);
  const xDe = (f: number) => 900 + doux(f, 0, b[4], 0, 560);
  const xC = xDe(frame);
  const fin = teteAnkou(1460);
  const vue = glisse(frame, [
    [0, { x: 1250, y: 1160, z: 1.15 }],
    [b[1], { x: xDe(b[1]) + 235, y: 1350, z: 2.3 }],
    [b[2], { x: xDe(b[2]) - 20, y: 1200, z: 2.1 }],
    [b[3], { x: xDe(b[3]) + 60, y: 1090, z: 2.7 }],
    [b[4], { x: fin.x, y: fin.y + 30, z: 3.2 }],
    [b[5] - 4, { x: fin.x, y: fin.y + 30, z: 3.3 }],
    [b[5] + 12, { x: FENETRE.x + 48, y: 1110, z: 3.6 }],
  ]);
  const cache = doux(frame, b[5] + 16, b[5] + 24, 0, 60);
  return (
    <Monde scene={s} nom="vu" vue={vue} fond="#152236" flash={[b[4] + 12, ROUGE]} secousses={[b[5] + 14]}>
      <LandeLarge id="v" heure="nuit" dansLaFenetre={<Petit tenue={ENFANT2} x={FENETRE.x + 48} y={1216 + cache} echelle={0.5} peur={frame >= b[4] ? 1 : 0.3} miroir />} />
      <Charrette x={xC} y={ROUTE} echelle={ECH} couleur="#46528e" roule={frame < b[4] - 4 ? 1 : 0} tourne={doux(frame, b[4] + 2, b[4] + 14, 0, 1)} yeux={entre(frame, b[4] + 12, b[4] + 18, 0, 1)} />
    </Monde>
  );
};

// 5. Il court le dire à sa grand-mère. Elle lâche son bol. « Est-ce qu'il t'a vu ? »
export const GrandMere: React.FC = () => {
  const s = voix.grandmere;
  const { b, frame } = useBlocs(s);
  const court = doux(frame, 0, b[1] - 4, 0, 1);
  const chute = entre(frame, b[1], b[1] + 8, 0, 1);
  const vue = glisse(frame, [
    [0, { x: 980, y: 1120, z: 1.5 }],
    [b[1], { x: 760, y: 1120, z: 1.9 }],
    [b[2], { x: 680, y: 1080, z: 2.7 }],
  ]);
  return (
    <Monde scene={s} nom="grandmere" vue={vue} fond="#4a3324" secousses={[b[1] + 8]}>
      <Maison id="m" rideau={1} dehors={<Dehors />} />
      <Petit tenue={MAMIE} x={640} y={1335} echelle={0.8} bras={chute > 0 ? "leve" : "tendu"} peur={chute} />
      <Petit tenue={ENFANT2} x={1240 - court * 420} y={1335} echelle={0.72} miroir marche={court < 1 ? 1 : 0} vitesse={2.6} peur={0.9} bras={court >= 1 ? "leve" : "bas"} />
      {chute < 1 ? (
        <g transform={`translate(732 ${1217 + chute * 110}) rotate(${chute * 80})`}>
          <path d="M-20 0 Q0 28 20 0 Z" fill="#e9e4d6" stroke="#1c1a22" strokeWidth={3} />
          <path d="M-20 0 H20" stroke="#2f5f8f" strokeWidth={5} />
        </g>
      ) : (
        <g fill="#e9e4d6" stroke="#1c1a22" strokeWidth={3}>
          <path d="M704 1332 l22 -14 l6 14 Z" />
          <path d="M738 1333 l14 -20 l14 20 Z" />
          <path d="M772 1332 l18 -10 l4 10 Z" />
        </g>
      )}
    </Monde>
  );
};

const Mort: React.FC<{ readonly x: number; readonly y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-70 0 Q-60 -34 0 -38 Q60 -34 70 0 Z" fill="#cdbf9c" stroke="#3b2619" strokeWidth={5} />
    <circle cx={-46} cy={-22} r={14} fill="#cdbf9c" stroke="#3b2619" strokeWidth={5} />
  </g>
);

// 6. Le vieux livre : quatre pages, qu'on tourne d'un coup.
export const Livre: React.FC = () => {
  const s = voix.livre;
  const { b, i, frame } = useBlocs(s);
  const page = [0, 1, 2, 2, 3, 3][i];
  const debut = [b[0], b[1], b[2], b[2], b[4], b[4]][i];
  const vue = { x: page * 1100 + 540, y: 820, z: 1.02 + (frame - debut) * 0.0011 };
  const change = doux(frame, b[5], b[5] + 14, 0, 1);
  return (
    <Monde scene={s} nom="livre" vue={vue} fond="#2a1a10" vignette={0.7} flash={i === 3 ? [b[3], ROUGE] : i === 5 ? [b[5], ROUGE] : undefined}>
      <rect x={-800} y={-600} width={6000} height={3200} fill="#2a1a10" />
      <CarteLivre k={0} titre="An Ankou">
        <path d="M120 940 H780" stroke="#7a5a3a" strokeWidth={5} />
        <Ankou x={440} y={940} echelle={1.05} />
        <text x={450} y={1010} textAnchor="middle" fontFamily={policeLivre} fontSize={46} fill="#3b2619">
          oberour ar marv
        </text>
      </CarteLivre>
      <CarteLivre k={1} titre="La charrette">
        <path d="M120 860 H780" stroke="#7a5a3a" strokeWidth={5} />
        <g transform={`translate(${entre(frame, b[1], b[2], -30, 30)} 0)`}>
          <Charrette x={370} y={850} echelle={0.6} couleur="#3b2619" />
          {[0, 1, 2].map((k) => (
            <g key={k} opacity={entre(frame, b[1] + 6 + k * 9, b[1] + 12 + k * 9, 0, 1)}>
              <Mort x={250 + k * 66} y={724 - k * 6} />
            </g>
          ))}
        </g>
      </CarteLivre>
      <CarteLivre k={2} titre="Le grincement">
        <path d="M120 860 H780" stroke="#7a5a3a" strokeWidth={5} />
        <rect x={560} y={620} width={230} height={240} fill="#d8c9a4" stroke="#3b2619" strokeWidth={6} />
        <path d="M540 630 L675 500 L810 630 Z" fill="#b8a67c" stroke="#3b2619" strokeWidth={6} />
        <rect x={640} y={730} width={66} height={130} fill="#3b2619" />
        <Charrette x={entre(frame, b[2], b[2] + 30, 60, 250)} y={850} echelle={0.46} couleur="#3b2619" roule={entre(frame, b[2] + 22, b[2] + 30, 1, 0)} />
        <Grincement x={210} y={780} couleur="#3b2619" force={entre(frame, b[2] + 6, b[2] + 14, 0, 1)} />
        <g opacity={entre(frame, b[3], b[3] + 8, 0, 1)} stroke={ROUGE} strokeWidth={16} strokeLinecap="round">
          <path d="M675 330 V460 M628 372 H722" />
        </g>
      </CarteLivre>
      <CarteLivre k={3} titre="Le dernier mort">
        <g transform="translate(230 420)">
          <rect x={-110} y={-110} width={220} height={250} fill="#f4ecd6" stroke="#3b2619" strokeWidth={6} />
          <rect x={-110} y={-110} width={220} height={60} fill={ROUGE} />
          <text x={0} y={-66} textAnchor="middle" fontFamily={policeLivre} fontSize={44} fill="#f4ecd6">
            décembre
          </text>
          <text x={0} y={90} textAnchor="middle" fontFamily={policeLivre} fontSize={150} fill="#3b2619">
            31
          </text>
        </g>
        <path d="M120 960 H780" stroke="#7a5a3a" strokeWidth={5} />
        <g opacity={1 - change}>
          <circle cx={620} cy={560} r={54} fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
          <path d="M560 950 Q550 680 620 640 Q690 680 680 950 Z" fill="#cdbf9c" stroke="#3b2619" strokeWidth={6} />
        </g>
        <g opacity={change}>
          <Ankou x={616} y={950} echelle={0.88} tourne={1} yeux={change} />
        </g>
      </CarteLivre>
    </Monde>
  );
};

// 7. Elle ferme les volets, souffle la bougie. « Quoi que tu entendes, tu n'ouvres pas. »
export const Volets: React.FC = () => {
  const s = voix.volets;
  const { b, frame } = useBlocs(s);
  const ferme = doux(frame, 6, 18, 0, 1);
  const flamme = entre(frame, b[1] + 6, b[1] + 10, 1, 0);
  const vue = glisse(frame, [
    [0, { x: 1230, y: 1040, z: 1.9 }],
    [b[1] - 6, { x: 1230, y: 1040, z: 2 }],
    [b[1] + 6, { x: 1059, y: 1150, z: 3 }],
    [b[2] - 4, { x: 1059, y: 1150, z: 3.1 }],
    [b[2] + 10, { x: 960, y: 1110, z: 1.9 }],
  ]);
  return (
    <Monde scene={s} nom="volets" vue={vue} fond="#4a3324" secousses={[18]}>
      <Maison id="o" rideau={1} volets={ferme} bougie={flamme} lumiere={0.4 + flamme * 0.6} feu={0.45 + flamme * 0.55} dehors={<Dehors />} />
      {flamme < 0.5 ? <path d={`M1059 1150 q${8 + Math.sin(frame / 4) * 6} -30 0 -60`} stroke="#d9d4cf" strokeWidth={5} fill="none" opacity={0.6} /> : null}
      <Petit tenue={MAMIE} x={frame < b[1] ? 1120 : 1150} y={1335} echelle={0.8} bras={frame < b[1] ? "tendu" : frame >= b[2] ? "leve" : "bas"} miroir={frame >= b[2]} />
      <Petit tenue={ENFANT2} x={860} y={1335} echelle={0.72} peur={0.5} />
    </Monde>
  );
};

// 8. Minuit : le grincement revient, s'arrête devant la porte. Trois coups. Une voix dit son prénom.
export const Minuit: React.FC = () => {
  const s = voix.minuit;
  const { b, frame } = useBlocs(s);
  const { fps } = useVideoConfig();
  const coups = [0, 1, 2].map((k) => b[3] + Math.round(k * 0.28 * fps));
  let coup = 0;
  [...coups, b[2]].forEach((c) => {
    const t = frame - c;
    if (t >= 0 && t < 5) {
      coup = Math.sin((t / 5) * Math.PI) * 10;
    }
  });
  const vue = glisse(frame, [
    [0, { x: 990, y: 700, z: 3.2 }],
    [b[1] - 6, { x: 990, y: 700, z: 3.5 }],
    [b[1] + 8, { x: 1575, y: 1170, z: 2.2 }],
    [b[4] - 6, { x: 1575, y: 1170, z: 2.4 }],
    [b[4] + 10, { x: 680, y: 1130, z: 2.3 }],
    [b[6] + 30, { x: 680, y: 1120, z: 2.6 }],
  ]);
  const noms = [b[4] + 12, b[5] + 2, b[6] + 2];
  return (
    <Monde scene={s} nom="minuit" vue={vue} fond="#161022" secousses={[b[2], ...coups]} vignette={0.6}>
      <Maison id="n" volets={1} bougie={0} lumiere={0.38} feu={0.35} heure={entre(frame, 0, b[1], 11.96, 12)} lueurPorte={1} ombres={doux(frame, b[1] + 8, b[1] + 26, 0, 1)} coup={coup} />
      <Petit tenue={MAMIE} x={610} y={1326} echelle={0.8} assis peur={0.6} />
      <Petit tenue={ENFANT2} x={730} y={1335} echelle={0.72} peur={1} bras={frame >= b[4] ? "yeux" : "bas"} />
      {noms.map((n, k) => (
        <text key={k} x={690 + k * 26} y={1000 - k * 40 - (frame - n) * 0.5} textAnchor="middle" fontFamily={policeLivre} fontSize={34 + k * 4} fill="#c9d4ff" opacity={entre(frame, n, n + 6, 0, 0.9) * entre(frame, n + 26, n + 40, 1, 0)}>
          « Yann… »
        </text>
      ))}
    </Monde>
  );
};

// 9. Le matin : la route est vide. Deux traces de roues… qui s'arrêtent devant la porte.
export const Matin: React.FC = () => {
  const s = voix.matin;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const vue = glisse(frame, [
    [0, { x: 1350, y: 1130, z: 1.05 }],
    [b[1], { x: 800, y: 1400, z: 2.1 }],
    [b[2], { x: 1500, y: 1390, z: 2.1 }],
    [b[3], { x: 1780, y: 1370, z: 2.5 }],
    [durationInFrames, { x: 1790, y: 1350, z: 2.8 }],
  ]);
  return (
    <Monde scene={s} nom="matin" vue={vue} fond="#73905a" vignette={0.3} flash={[b[3], ROUGE]}>
      <LandeLarge id="t" heure="matin" fenetre={false} traces={1} />
      <Petit tenue={ENFANT2} x={PORTE.x} y={PORTE.y} echelle={0.6} miroir peur={entre(frame, b[2], b[2] + 10, 0.2, 0.9)} />
      <g stroke={ROUGE} strokeWidth={8} strokeLinecap="round" opacity={entre(frame, b[3] + 4, b[3] + 10, 0, 1)}>
        <path d="M1810 1340 v40 M1810 1410 v40" />
      </g>
    </Monde>
  );
};

// 10. Elle est morte cet hiver-là : le fauteuil vide, le calendrier, l'horloge… et la page du livre.
export const Morte: React.FC = () => {
  const s = voix.morte;
  const { b, i, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  if (i === 3) {
    return (
      <Monde scene={s} nom="morte" vue={{ x: 540, y: 820, z: 1.02 + (frame - b[3]) * 0.0012 }} fond="#2a1a10" vignette={0.7} flash={[b[3] + 24, ROUGE]}>
        <rect x={-800} y={-600} width={3000} height={3200} fill="#2a1a10" />
        <CarteLivre k={0} titre="Le dernier mort">
          <text x={450} y={300} textAnchor="middle" fontFamily={policeLivre} fontSize={56} fill="#3b2619">
            Le dernier mort de l'année
          </text>
          <text x={450} y={376} textAnchor="middle" fontFamily={policeLivre} fontSize={56} fill={ROUGE}>
            devient l'Ankou.
          </text>
          <path d="M120 980 H780" stroke="#7a5a3a" strokeWidth={5} />
          <Ankou x={450} y={980} echelle={0.8} tourne={1} chignon={frame > b[3] + 24} yeux={entre(frame, b[3] + 24, b[3] + 32, 0, 1)} />
        </CarteLivre>
      </Monde>
    );
  }
  const vue = glisse(frame, [
    [0, { x: 640, y: 1160, z: 2 }],
    [b[1] - 6, { x: 640, y: 1150, z: 2.3 }],
    [b[1] + 8, { x: 790, y: 770, z: 3.6 }],
    [b[2] - 6, { x: 790, y: 770, z: 3.8 }],
    [b[2] + 8, { x: 990, y: 700, z: 3.6 }],
    [durationInFrames, { x: 990, y: 700, z: 4 }],
  ]);
  return (
    <Monde scene={s} nom="morte" vue={vue} fond="#4a3324" vignette={0.6}>
      <Maison id="d" lumiere={0.62} bougie={0} feu={0} chale calendrier heure={entre(frame, b[2], b[3], 11.93, 11.98)} dehors={<rect x={1150} y={800} width={250} height={300} fill="#9cc4e4" />} />
    </Monde>
  );
};

// 11. Depuis, chaque hiver, la charrette passe sous sa fenêtre. Il ne regarde pas. Il sait qui tient les rênes.
export const Fin: React.FC = () => {
  const s = voix.fin;
  const { b, frame } = useBlocs(s);
  const { durationInFrames } = useVideoConfig();
  const xC = 500 + doux(frame, b[0] + 10, b[3] + 10, 0, 760);
  const t = teteAnkou(1260);
  const vue = glisse(frame, [
    [0, { x: 1480, y: 1120, z: 1.5 }],
    [b[1], { x: 1350, y: 1160, z: 1.4 }],
    [b[2], { x: FENETRE.x + 48, y: 1110, z: 3.6 }],
    [b[3] - 4, { x: FENETRE.x + 48, y: 1110, z: 3.7 }],
    [b[3] + 12, { x: 1240, y: 1170, z: 1.9 }],
    [b[4], { x: t.x, y: t.y + 40, z: 3 }],
    [durationInFrames, { x: t.x, y: t.y + 30, z: 3.3 }],
  ]);
  const noir = entre(frame, durationInFrames - 16, durationInFrames - 6, 0, 1);
  return (
    <Monde scene={s} nom="fin" vue={vue} fond="#152236" flash={[b[4] + 20, ROUGE]} noir={noir}>
      <LandeLarge id="f" heure="nuit" fumee={false} dansLaFenetre={<Petit tenue={ADULTE} x={FENETRE.x + 48} y={1218} echelle={0.5} miroir bras={frame >= b[2] ? "yeux" : "bas"} />} />
      <Charrette x={xC} y={ROUTE} echelle={ECH} couleur="#46528e" roule={frame < b[3] + 10 ? 1 : 0} chignon tourne={doux(frame, b[4] + 6, b[4] + 20, 0, 1)} yeux={entre(frame, b[4] + 20, b[4] + 26, 0, 1)} />
      {frame >= b[1] && frame < b[3] ? <Grincement x={xC - 60} y={ROUTE - 60} /> : null}
    </Monde>
  );
};
