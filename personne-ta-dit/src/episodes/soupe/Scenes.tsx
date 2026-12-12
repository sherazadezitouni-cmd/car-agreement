import { Bol, COLETTE, GARDIEN, Hall, MOI, Ombre, Palier, SOL, Salon } from "../../legendes/Immeuble";
import { Monde, Petit, ROUGE, type Tenue, type Vue, doux, entre, policeSousTitre, useBlocs } from "../../legendes/Style2";
import { voix } from "../../voix/soupe";

// L'Heure des Légendes — thread horreur n°1 : « La soupe du 4e » (2D, style 2, plus sombre).
// Chaque phrase a son cadrage (coupe franche), et la caméra avance doucement pendant la phrase.

export const PAUSE_FIN = 1.6;
const MA_PORTE = "#6a3434";
void COLETTE;

// La vue de la phrase i, qui avance doucement depuis le début de la phrase.
const cadre = (frame: number, b: readonly number[], i: number, vues: readonly Vue[], pousse = 0.0011): Vue => {
  const v = vues[Math.min(i, vues.length - 1)];
  return { ...v, z: v.z * (1 + Math.max(0, frame - b[i]) * pousse) };
};

const Heure: React.FC<{ readonly x: number; readonly y: number; readonly o: number }> = ({ x, y, o }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={policeSousTitre} fontWeight={900} fontSize={84} letterSpacing={4} fill={ROUGE} stroke="#07080c" strokeWidth={13} paintOrder="stroke fill" opacity={o}>
    00:00
  </text>
);

// 1. L'accroche : il monte la soupe au 4e… et derrière la porte, quelque chose regarde.
export const Accroche: React.FC = () => {
  const s = voix.accroche;
  const { b, i, frame } = useBlocs(s);
  const x = doux(frame, 0, 70, 930, 610);
  const pose = frame > 78;
  const vue = cadre(frame, b, i, [
    { x: 470, y: 1230, z: 1.3 },
    { x: 320, y: 960, z: 2.3 },
  ]);
  const oeil = entre(frame, b[1] + 14, b[1] + 22, 0, 1);
  return (
    <Monde scene={s} nom="accroche" vue={vue} fond="#04050a" vignette={0.75} flash={[b[1] + 14, ROUGE]}>
      <Palier
        id="ac"
        etage={4}
        lampe={i === 0 ? 1 : 0.35}
        devant={
          i === 1 ? (
            <g opacity={oeil}>
              <circle cx={310} cy={860} r={22} fill="#bcd2ff" opacity={0.25} />
              <circle cx={310} cy={860} r={9} fill="#f4f8ff" />
              <circle cx={310} cy={860} r={4} fill="#07080c" />
            </g>
          ) : null
        }
      >
        {i === 0 ? (
          <>
            {pose ? <Bol x={310} y={1392} plein /> : <Bol x={x - 120} y={1300} e={0.75} plein />}
            <Petit tenue={MOI} x={x} y={1420} echelle={1.3} miroir bras="tendu" marche={frame < 70 ? 1 : 0} />
          </>
        ) : (
          <Bol x={310} y={1392} plein />
        )}
      </Palier>
    </Monde>
  );
};

// 2. Le rituel : Madame Colette dans son fauteuil ; le bol posé, trois coups ; le matin, le bol revenu, vide et lavé.
export const coupsRituel = (b: readonly number[]) => [b[2] + 88, b[2] + 98, b[2] + 108];
export const Rituel: React.FC = () => {
  const s = voix.rituel;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 600, y: 1170, z: 1.3 },
    { x: 620, y: 1190, z: 1.75 },
    { x: 450, y: 1235, z: 1.35 },
    { x: 400, y: 1240, z: 1.4 },
    { x: 430, y: 1300, z: 2.2 },
  ]);
  const coups = coupsRituel(b);
  const frappe = coups.some((c) => frame >= c && frame < c + 5);
  return (
    <Monde scene={s} nom="rituel" vue={vue} fond="#04050a" vignette={i < 2 ? 0.6 : 0.75} secousses={i === 2 ? coups : []}>
      {i < 2 ? (
        <Salon id="sa" />
      ) : i === 2 ? (
        <Palier id="r4" etage={4}>
          <Bol x={310} y={1392} plein />
          <Petit tenue={MOI} x={frappe ? 560 : 580} y={1420} echelle={1.3} miroir bras="tendu" />
        </Palier>
      ) : (
        <Palier id="r3" etage={3} porte={MA_PORTE} ouverte={1} lumiereDedans jour lampe={0}>
          <Petit tenue={MOI} x={300} y={1345} echelle={1.25} tete={8} />
          <Bol x={440} y={1400} />
          {i === 4 ? (
            <g transform={`translate(486 1338) rotate(${frame * 3})`} opacity={entre(frame, b[4] + 4, b[4] + 10, 0, 1)}>
              <path d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5 Z" fill="#fff" />
            </g>
          ) : null}
        </Palier>
      )}
    </Monde>
  );
};

// 3. L'oubli : il rentre tard ; à minuit, trois coups ; personne ; le bol vide.
export const coupsOubli = (b: readonly number[]) => [b[1] + 38, b[1] + 48, b[1] + 58];
export const Oubli: React.FC = () => {
  const s = voix.oubli;
  const { b, i, frame } = useBlocs(s);
  const x = doux(frame, 0, 80, 1000, 540);
  const vue = cadre(frame, b, i, [
    { x: 500, y: 1230, z: 1.3 },
    { x: 430, y: 1120, z: 1.6 },
    { x: 400, y: 1240, z: 1.45 },
    { x: 430, y: 1300, z: 2.2 },
  ]);
  const coups = coupsOubli(b);
  return (
    <Monde scene={s} nom="oubli" vue={vue} fond="#04050a" vignette={0.78} secousses={i === 1 ? coups : []}>
      <Palier id="o3" etage={3} porte={MA_PORTE} ouverte={i >= 2 ? 1 : 0} lumiereDedans={i >= 2} lampe={i === 0 ? 0.9 : 0.45}>
        {i === 0 ? <Petit tenue={MOI} x={x} y={1420} echelle={1.3} miroir marche={frame < 80 ? 1 : 0} /> : null}
        {i === 1 ? <Heure x={590} y={830} o={entre(frame, b[1] + 2, b[1] + 8, 0, 1)} /> : null}
        {i >= 2 ? (
          <>
            <Petit tenue={MOI} x={300} y={1345} echelle={1.25} peur={1} />
            <Bol x={440} y={1400} />
          </>
        ) : null}
      </Palier>
    </Monde>
  );
};

// 4. Le gardien : « On l'a enterrée le 2. » On est le 23.
const GARDIEN_BLANC: Tenue = { ...GARDIEN, peau: "#eef0f4" };
export const Gardien: React.FC = () => {
  const s = voix.gardien;
  const { b, i, frame } = useBlocs(s);
  const moi = { x: 400, y: 1225, z: 2.0 };
  const lui = { x: 740, y: 1225, z: 2.0 };
  const vue = cadre(frame, b, i, [{ x: 560, y: 1230, z: 1.3 }, moi, lui, { ...lui, z: 2.3 }, { x: 910, y: 760, z: 3.0 }, { ...moi, z: 2.2 }, { ...lui, z: 2.4 }, { x: 570, y: 1240, z: 1.6 }]);
  return (
    <Monde scene={s} nom="gardien" vue={vue} fond="#8d8778" vignette={0.6} flash={i === 3 ? [b[3] + 34, ROUGE] : undefined} secousses={[b[4]]}>
      <Hall id="ha" entoure={i >= 4 ? entre(frame, b[4] + 4, b[4] + 12, 0, 1) : 0} />
      <Petit tenue={MOI} x={380} y={1400} echelle={1.25} peur={i >= 5 ? 0.8 : 0} bras={i === 5 ? "leve" : "bas"} />
      <Petit tenue={i >= 6 ? GARDIEN_BLANC : GARDIEN} x={740} y={1400} echelle={1.3} miroir peur={i >= 6 ? 1 : 0} tete={i === 2 || i === 3 ? -6 : 0} />
      {i === 7 ? (
        <g transform={`translate(652 1296) rotate(${Math.sin(frame / 3) * 8})`}>
          <circle r={16} fill="none" stroke="#c9a24e" strokeWidth={6} />
          <path d="M0 16 V56 h14 M0 40 h10" stroke="#c9a24e" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M-8 14 L-20 50" stroke="#b9b9c2" strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}
    </Monde>
  );
};

// 5. Minuit : pas de soupe ce soir. Trois coups. Le bol, un mot. Et dans l'escalier…
export const coupsMinuit = (b: readonly number[]) => [b[1] + 30, b[1] + 40, b[1] + 50];
export const pasMinuit = (b: readonly number[]) => [0, 1, 2, 3, 4, 5].map((k) => b[4] + 6 + k * 15);
export const Minuit: React.FC<{ readonly fin: number }> = ({ fin }) => {
  const s = voix.minuit;
  const { b, i, frame } = useBlocs(s);
  const vue = cadre(frame, b, i, [
    { x: 330, y: 1180, z: 1.3 },
    { x: 430, y: 1120, z: 1.6 },
    { x: 420, y: 1245, z: 1.5 },
    { x: 540, y: 960, z: 1 },
    { x: 740, y: 1210, z: 1.3 },
  ], i === 0 ? 0.003 : 0.0011);
  const coups = coupsMinuit(b);
  const pas = pasMinuit(b);
  // la silhouette descend une marche à chaque pas
  const marche = 6 - pas.filter((p) => frame >= p).length * 0.8;
  const lampe = i === 4 ? entre(frame, b[4], fin - 14, 0.5, 0.04) : i === 0 ? 0.6 : 0.45;
  const mots = "Merci. Ce soir, c'est moi qui descends.".split(" ");
  const visibles = Math.round(entre(frame, b[3] + 4, b[3] + 62, 0, mots.length));
  return (
    <Monde scene={s} nom="minuit" vue={vue} fond="#04050a" vignette={0.8} secousses={i === 1 ? coups : i === 4 ? pas : []} noir={frame >= fin - 5 ? 1 : 0}>
      {i === 3 ? (
        <>
          <rect x={-400} y={-200} width={1900} height={2400} fill="#0a0806" />
          <g transform="translate(540 820) rotate(-3)">
            <rect x={-380} y={-300} width={760} height={600} fill="#f3ead2" stroke="#14121a" strokeWidth={8} />
            <path d="M-380 -100 H380 M-380 100 H380" stroke="#d9cdb0" strokeWidth={4} />
            <text textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={74} fill="#2a1d16">
              <tspan x={0} y={-130}>{mots.slice(0, Math.min(visibles, 1)).join(" ")}</tspan>
              <tspan x={0} y={-10}>{mots.slice(1, Math.min(visibles, 5)).join(" ")}</tspan>
              <tspan x={0} y={110} fill="#a02a22">{mots.slice(5, visibles).join(" ")}</tspan>
            </text>
          </g>
        </>
      ) : (
        <Palier
          id="m"
          etage={i === 0 ? 4 : 3}
          porte={i === 0 ? undefined : MA_PORTE}
          ouverte={i >= 2 ? 1 : 0}
          lumiereDedans={i >= 2}
          lampe={lampe}
          devant={i === 4 ? <Ombre x={770 + marche * 82 + 70} y={SOL - marche * 74} e={1.2} opacite={entre(frame, b[4], b[4] + 10, 0, 1)} /> : null}
        >
          {i === 1 ? <Heure x={590} y={830} o={entre(frame, b[1] + 2, b[1] + 8, 0, 1)} /> : null}
          {i === 2 ? (
            <>
              <Petit tenue={MOI} x={290} y={1345} echelle={1.25} peur={1} tete={8} />
              <Bol x={440} y={1400} mot />
            </>
          ) : null}
          {i === 4 ? (
            <>
              <Bol x={330} y={1400} mot />
              <Petit tenue={MOI} x={540} y={1430} echelle={1.25} peur={1} bras="leve" />
            </>
          ) : null}
        </Palier>
      )}
    </Monde>
  );
};
