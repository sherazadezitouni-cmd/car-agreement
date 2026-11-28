import { Audio } from "@remotion/media";
import { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Aicha, Etoiles, NUIT, policeLegende } from "../../legendes/Kandicha";
import { AichaFace, AichaProfil, HerosDos, HerosFace, HerosProfil } from "../../legendes/Persos";
import { Promenade } from "../../legendes/TestAnimation";
import { SERRE, debutsBlocs } from "../../theme";
import { voix } from "../../voix/kandicha";

// Légendes du monde — épisode 1 : Aïcha Kandicha (version animée).
// Rythme : un plan ou une action par sous-titre, petit coup de zoom à chaque phrase, personnages qui bougent.

type IdScene = keyof typeof voix;
type Bloc = { readonly text: string; readonly startMs: number; readonly endMs: number };

const SousTitres: React.FC<{ readonly blocs: readonly Bloc[] }> = ({ blocs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const actif = blocs.find((b) => ms >= b.startMs && ms < b.endMs) ?? (ms >= blocs[blocs.length - 1].endMs ? blocs[blocs.length - 1] : null);
  if (!actif) {
    return null;
  }
  const depuis = frame - (actif.startMs / 1000) * fps;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        bottom: 430,
        textAlign: "center",
        fontFamily: policeLegende,
        fontWeight: 700,
        fontSize: 92,
        letterSpacing: 2,
        lineHeight: 1.12,
        color: NUIT.texte,
        WebkitTextStroke: "14px #05070f",
        paintOrder: "stroke fill",
        textShadow: "0 6px 26px rgba(0,0,0,0.9)",
        scale: String(interpolate(depuis, [0, 3, 6], [0.82, 1.06, 1], SERRE)),
      }}
    >
      {actif.text.split(/(\*[^*]+\*)/).map((m, i) =>
        m.startsWith("*") ? (
          <span key={i} style={{ color: NUIT.rouge }}>
            {m.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{m}</span>
        ),
      )}
    </div>
  );
};

// Coup de zoom bref au début de chaque sous-titre + secousses facultatives.
const useRythme = (id: IdScene, secousses: readonly number[] = []) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = debutsBlocs(voix[id].captions, fps);
  let zoom = 1;
  b.forEach((p) => {
    const t = frame - p;
    if (t >= 0 && t < 7) {
      zoom += Math.sin((t / 7) * Math.PI) * 0.035;
    }
  });
  let dx = 0;
  let dy = 0;
  secousses.forEach((sec) => {
    const t = frame - sec;
    if (t >= 0 && t < 14) {
      const amorti = 1 - t / 14;
      dx += Math.sin(t * 2.7) * 30 * amorti;
      dy += Math.cos(t * 3.3) * 20 * amorti;
    }
  });
  return { b, zoom, dx, dy, frame };
};

// Les coups de zoom et secousses de la scène en cours, pour les décors qui les appliquent eux-mêmes (VuePromenade).
const Rythme = createContext({ zoom: 1, dx: 0, dy: 0 });

// Habillage commun : fond, coups de zoom, vignette, voix, sous-titres.
// `vue` : le décor est une VuePromenade, qui applique zoom et secousses dans sa caméra. Un zoom CSS par-dessus ce grand SVG
// faisait bugger le rendu (bandes répétées sur quelques images).
const Scene: React.FC<{
  readonly id: IdScene;
  readonly fond?: string;
  readonly secousses?: readonly number[];
  readonly flash?: number;
  readonly vue?: boolean;
  readonly children: React.ReactNode;
}> = ({ id, fond = "#121a3a", secousses = [], flash, vue = false, children }) => {
  const { zoom, dx, dy, frame } = useRythme(id, secousses);
  const eclat = flash === undefined ? 0 : interpolate(frame, [flash, flash + 2, flash + 10], [0, 0.55, 0], SERRE);
  return (
    <AbsoluteFill style={{ background: fond, overflow: "hidden" }}>
      {vue ? (
        <Rythme.Provider value={{ zoom, dx, dy }}>{children}</Rythme.Provider>
      ) : (
        <AbsoluteFill style={{ scale: String(zoom), translate: `${dx}px ${dy}px` }}>{children}</AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, transparent 42%, rgba(0,0,0,0.62) 100%)" }} />
      <AbsoluteFill style={{ background: NUIT.rouge, opacity: eclat }} />
      <Audio name={`Voix ${id}`} src={staticFile(voix[id].src)} />
      <SousTitres blocs={voix[id].captions} />
    </AbsoluteFill>
  );
};

// La promenade (décor large de 2200) vue par une caméra : `cx` = point du décor placé au centre de l'écran, `zoom` = grossissement.
// La caméra bouge en changeant la `viewBox` d'un SVG de taille fixe (1080×1920) : un SVG géant redimensionné à chaque image
// faisait bugger le rendu (la lune répétée plusieurs fois sur certaines images).
const VuePromenade: React.FC<{ readonly cx: number; readonly zoom?: number; readonly sol?: number; readonly children: React.ReactNode }> = ({
  cx,
  zoom = 1.35,
  sol = 1200,
  children,
}) => {
  const r = useContext(Rythme);
  const z = zoom * r.zoom;
  // Le coup de zoom se fait autour du centre de l'écran (540, 960) ; les secousses décalent la vue.
  const x0 = cx - 540 / z - r.dx / z;
  const y0 = 1500 - sol / zoom + (960 / zoom - 960 / z) - r.dy / z;
  return (
    <svg width={1080} height={1920} viewBox={`${x0} ${y0} ${1080 / z} ${1920 / z}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={-2000} y={1300} width={6200} height={2000} fill="#121a3a" />
      <Promenade />
      {children}
    </svg>
  );
};

const CielSimple: React.FC<{ readonly id: string; readonly h?: number; readonly lune?: readonly [number, number, number] }> = ({ id, h = 1920, lune }) => (
  <>
    <defs>
      <linearGradient id={`c-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={NUIT.cielHaut} />
        <stop offset="0.7" stopColor="#1f2c5e" />
      </linearGradient>
      <radialGradient id={`h-${id}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f1e9cf" stopOpacity="0.4" />
        <stop offset="1" stopColor="#f1e9cf" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={1080} height={h} fill={`url(#c-${id})`} />
    <Etoiles />
    {lune ? (
      <>
        <circle cx={lune[0]} cy={lune[1]} r={lune[2] * 2.8} fill={`url(#h-${id})`} />
        <circle cx={lune[0]} cy={lune[1]} r={lune[2]} fill={NUIT.lune} />
      </>
    ) : null}
  </>
);

// Fond « bord de l'eau » pour les plans rapprochés (hauteur libre).
const FondEau: React.FC<{ readonly id: string; readonly h?: number; readonly horizon: number; readonly lune?: readonly [number, number, number] }> = ({
  id,
  h = 1920,
  horizon,
  lune,
}) => (
  <>
    <CielSimple id={id} h={h} lune={lune} />
    <rect x={0} y={horizon} width={1080} height={300} fill={NUIT.eau} />
    <rect x={0} y={horizon + 250} width={1080} height={70} fill="#2a3566" />
    <rect x={0} y={horizon + 250} width={1080} height={14} fill="#3a4680" />
    <rect x={0} y={horizon + 320} width={1080} height={h} fill="#121a3a" />
  </>
);

// 1. Accroche : la promenade, elle au loin ; la caméra fonce vers elle, puis coupe sur le bas de sa robe.
export const Accroche: React.FC = () => {
  const { b, frame } = useRythme("accroche");
  const { durationInFrames } = useVideoConfig();
  const pieds = frame >= b[3];
  return (
    <Scene id="accroche" vue={!pieds}>
      {pieds ? (
        // La caméra descend le long de sa robe, jusqu'au sol : on ne voit pas encore ses pieds.
        <AbsoluteFill style={{ translate: `0px ${-interpolate(frame, [b[3], durationInFrames], [120, 760], SERRE)}px` }}>
          <svg width={1080} height={2700} viewBox="0 0 1080 2700" style={{ position: "absolute", top: 0 }}>
            <FondEau id="acc" h={2700} horizon={1380} />
            <ellipse cx={540} cy={1986} rx={260} ry={28} fill="#000" opacity={0.6} />
            <AichaFace x={540} y={1960} echelle={1.5} leve={0.4} yeux={0} />
          </svg>
        </AbsoluteFill>
      ) : (
        <VuePromenade cx={interpolate(frame, [0, b[3]], [1250, 1600], SERRE)} zoom={interpolate(frame, [0, b[3]], [0.95, 1.7], SERRE)} sol={1210}>
          <AichaProfil x={1660} y={1420} echelle={1.16} />
        </VuePromenade>
      )}
    </Scene>
  );
};

// 2. Le nom : elle de face, tête baissée, qui la relève lentement ; son nom s'écrit en rouge.
export const Nom: React.FC = () => {
  const { b, frame } = useRythme("nom");
  const nom = "AÏCHA KANDICHA";
  const lettres = Math.round(interpolate(frame, [b[1], b[1] + 16], [0, nom.length], SERRE));
  return (
    <Scene id="nom">
      <AbsoluteFill style={{ scale: String(interpolate(frame, [0, 80], [1, 1.12], SERRE)), transformOrigin: "50% 45%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FondEau id="nom" horizon={900} lune={[850, 560, 70]} />
          <ellipse cx={540} cy={1500} rx={220} ry={24} fill="#000" opacity={0.55} />
          <AichaFace x={540} y={1470} echelle={1.02} leve={interpolate(frame, [b[1], b[1] + 26], [0, 0.6], SERRE)} yeux={0} />
        </svg>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: policeLegende,
          fontWeight: 700,
          fontSize: 108,
          letterSpacing: 10,
          color: NUIT.rouge,
          textShadow: "0 0 30px rgba(226,59,59,0.6)",
        }}
      >
        {nom.slice(0, lettres)}
      </div>
    </Scene>
  );
};

const Soldat: React.FC<{ readonly x: number; readonly y: number; readonly decalage: number }> = ({ x, y, decalage }) => {
  const frame = useCurrentFrame();
  const pas = Math.sin(frame / 4 + decalage) * 9;
  return (
    <g transform={`translate(${x} ${y - Math.abs(pas) * 0.8})`} fill="#070a18">
      <path d="M-34 0 L-30 -170 Q0 -196 30 -170 L34 0 Z" />
      <circle cx={0} cy={-214} r={30} />
      <path d="M-46 -222 Q0 -286 46 -222 L58 -214 L-58 -214 Z" />
      <path d="M0 -262 L0 -292" stroke="#070a18" strokeWidth={8} />
      <path d="M44 20 L44 -330" stroke="#070a18" strokeWidth={7} />
      <path d="M44 -370 L32 -326 L56 -326 Z" />
      <path d={`M-16 0 L${-16 - pas} 46 M16 0 L${16 + pas} 46`} stroke="#070a18" strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};

// 3. Les soldats : ils la suivent le long des remparts… puis plus personne.
export const Soldats: React.FC = () => {
  const { b, frame } = useRythme("soldats");
  const avance = interpolate(frame, [0, b[2]], [0, 1], SERRE);
  const disparus = interpolate(frame, [b[2], b[2] + 8], [1, 0], SERRE);
  return (
    <Scene id="soldats" fond={NUIT.terre}>
      <AbsoluteFill style={{ translate: `${-avance * 60}px 0px` }}>
        <svg width={1200} height={1920} viewBox="0 0 1200 1920">
          <defs>
            <linearGradient id="c-sold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={NUIT.cielHaut} />
              <stop offset="1" stopColor="#3a2a55" />
            </linearGradient>
          </defs>
          <rect width={1200} height={1920} fill="url(#c-sold)" />
          <Etoiles />
          <circle cx={960} cy={300} r={60} fill={NUIT.lune} />
          <path
            d="M0 1150 L0 600 L70 600 L70 640 L140 640 L140 600 L210 600 L210 640 L280 640 L280 600 L350 600 L350 640 L420 640 L420 480 L470 480 L470 520 L520 520 L520 480 L570 480 L570 520 L620 520 L620 480 L670 480 L670 640 L740 640 L740 600 L810 600 L810 640 L880 640 L880 600 L950 600 L950 640 L1020 640 L1020 600 L1090 600 L1090 640 L1200 640 L1200 1150 Z"
            fill="#141d4a"
          />
          <path d="M500 1150 L500 860 Q545 790 590 860 L590 1150 Z" fill="#070a18" />
          <rect x={530} y={560} width={30} height={50} rx={15} fill="#e8b65a" opacity={0.85} />
          <path d="M0 1150 Q600 1100 1200 1150 L1200 1920 L0 1920 Z" fill={NUIT.terre} />
          <g opacity={disparus}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Soldat key={i} x={-260 + i * 125 + avance * 520} y={1250} decalage={i * 1.3} />
            ))}
          </g>
          <ellipse cx={1010 + avance * 30} cy={1236} rx={64} ry={9} fill="#000" opacity={0.5} />
          <Aicha x={1010 + avance * 30} y={1232} echelle={0.36} />
        </svg>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 200,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: policeLegende,
          fontWeight: 600,
          fontSize: 50,
          letterSpacing: 8,
          color: NUIT.lune,
          opacity: interpolate(frame, [4, 14], [0, 0.9], SERRE),
        }}
      >
        MAZAGAN · XVIe SIÈCLE
      </div>
    </Scene>
  );
};

// Chambre : celui qui est revenu. Assis, les yeux grands ouverts, il tremble.
const Chambre: React.FC = () => (
  <>
    <rect width={1080} height={1920} fill="#0b1029" />
    <rect x={610} y={170} width={350} height={470} rx={12} fill="#1b2752" />
    <circle cx={870} cy={270} r={44} fill={NUIT.lune} />
    <path d="M610 170 h350 v470 h-350 Z M785 170 v470 M610 405 h350" stroke="#05070f" strokeWidth={18} fill="none" />
    <path d="M610 1920 L470 1000 L850 1000 L990 1920 Z" fill="#1b2752" opacity={0.3} />
    <rect x={0} y={1180} width={1080} height={740} fill="#070b1f" />
  </>
);

// 4. « Si tu la suis… » : il marche derrière elle. « Ou alors tu reviens… » : la chambre, le regard vide.
export const Suivre: React.FC = () => {
  const { b, frame } = useRythme("suivre");
  if (frame < b[2]) {
    const t = interpolate(frame, [0, b[2]], [0, 1], SERRE);
    const sombre = interpolate(frame, [b[1], b[2]], [0, 0.85], SERRE);
    return (
      <Scene id="suivre" vue>
        <VuePromenade cx={700 + t * 520} zoom={1.3} sol={1200}>
          <AichaProfil x={1010 + t * 540} y={1420} echelle={1.16} miroir />
          <HerosProfil x={520 + t * 520} y={1500} echelle={1.05} tete={-4} vitesse={4.6} />
          <rect width={2200} height={1920} fill="#000" opacity={sombre} />
        </VuePromenade>
      </Scene>
    );
  }
  return (
    <Scene id="suivre" fond="#070b1f">
      <AbsoluteFill style={{ scale: String(interpolate(frame, [b[2], b[2] + 70], [1, 1.14], SERRE)), transformOrigin: "50% 40%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Chambre />
          <HerosFace x={540} y={1330} echelle={1.2} peur={interpolate(frame, [b[3], b[3] + 8], [0.5, 1], SERRE)} regard={[0, -2]} />
        </svg>
      </AbsoluteFill>
    </Scene>
  );
};

// 5. La règle : elle de face, belle ; la caméra descend, la robe se soulève… des sabots.
export const Sabots: React.FC = () => {
  const { b, frame } = useRythme("sabots");
  const descente = interpolate(frame, [b[2] - 4, b[3]], [0, 1], SERRE);
  return (
    <Scene id="sabots" secousses={[b[3]]} flash={b[3]}>
      <AbsoluteFill style={{ translate: `0px ${-descente * 900}px` }}>
        <svg width={1080} height={2700} viewBox="0 0 1080 2700" style={{ position: "absolute", top: 0 }}>
          <FondEau id="sab" h={2700} horizon={1500} lune={[540, 400, 120]} />
          <ellipse cx={540} cy={2096} rx={250} ry={26} fill="#000" opacity={0.55} />
          <AichaFace
            x={540}
            y={2010}
            echelle={1.6}
            sourire={interpolate(frame, [4, 20], [0, 0.7], SERRE)}
            tete={interpolate(frame, [b[1], b[1] + 14], [0, 8], SERRE)}
            ourlet={interpolate(frame, [b[3] - 4, b[3] + 6], [0, 80], SERRE)}
          />
        </svg>
      </AbsoluteFill>
    </Scene>
  );
};

// 6. « Ce soir, à El Jadida… » : il marche le long de l'eau, la caméra le suit.
export const Soir: React.FC = () => {
  const { frame } = useRythme("soir");
  const { durationInFrames } = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], SERRE);
  return (
    <Scene id="soir" vue>
      <VuePromenade cx={420 + t * 560} zoom={1.45} sol={1210}>
        <HerosProfil x={330 + t * 560} y={1500} echelle={1.05} vitesse={4.8} />
      </VuePromenade>
    </Scene>
  );
};

// 7. « Devant toi… » : vue par-dessus son épaule. Elle est là-bas, de dos, au bord de l'eau.
export const Devant: React.FC = () => {
  const { b, frame } = useRythme("devant");
  const { durationInFrames } = useVideoConfig();
  const approche = interpolate(frame, [0, durationInFrames], [0, 1], SERRE);
  return (
    <Scene id="devant">
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <FondEau id="dev" horizon={760} lune={[790, 330, 90]} />
        {[0, 1, 2, 3].map((i) => {
          const l = 130 + i * 34 + Math.sin(frame / 11 + i * 1.7) * 26;
          return <rect key={i} x={790 - l / 2} y={790 + i * 52} width={l} height={10} rx={5} fill={NUIT.reflet} opacity={0.5 - i * 0.08} />;
        })}
        <g transform={`translate(500 1180) scale(${1 + approche * 0.5})`}>
          <ellipse cx={0} cy={4} rx={74} ry={10} fill="#000" opacity={0.5} />
          <Aicha x={0} y={0} echelle={0.42} />
        </g>
        <HerosDos x={300 - approche * 40} y={2080} echelle={1.5} marche={interpolate(frame, [b[2], b[2] + 14], [1, 0.25], SERRE)} />
      </svg>
    </Scene>
  );
};

// 8. « Tu ralentis. Elle se retourne. Un visage pareil. » : profil, puis elle de face, puis lui, ébloui.
export const Retourne: React.FC = () => {
  const { b, frame } = useRythme("retourne");
  if (frame < b[1]) {
    const t = interpolate(frame, [0, b[1]], [0, 1], SERRE);
    return (
      <Scene id="retourne" vue>
        <VuePromenade cx={1330} zoom={1.4} sol={1210}>
          <AichaProfil x={1660} y={1420} echelle={1.16} tourne={interpolate(frame, [b[1] - 8, b[1]], [0, 1], SERRE)} />
          <HerosProfil x={900 + t * 190} y={1500} echelle={1.05} marche={interpolate(frame, [4, b[1] - 4], [1, 0], SERRE)} vitesse={6.5} />
        </VuePromenade>
      </Scene>
    );
  }
  if (frame < b[2]) {
    return (
      <Scene id="retourne">
        <AbsoluteFill style={{ scale: String(interpolate(frame, [b[1], b[2]], [1.25, 1.5], SERRE)), transformOrigin: "50% 36%" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <FondEau id="ret" horizon={900} lune={[540, 470, 120]} />
            <AichaFace
              x={540}
              y={1700}
              echelle={1.3}
              leve={interpolate(frame, [b[1], b[1] + 14], [0, 1], SERRE)}
              yeux={interpolate(frame, [b[1] + 10, b[1] + 18], [0, 1], SERRE)}
            />
          </svg>
        </AbsoluteFill>
      </Scene>
    );
  }
  return (
    <Scene id="retourne">
      <AbsoluteFill style={{ scale: String(interpolate(frame, [b[2], b[2] + 60], [1, 1.12], SERRE)), transformOrigin: "50% 42%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FondEau id="ret2" horizon={700} />
          <HerosFace x={540} y={1400} echelle={1.25} peur={interpolate(frame, [b[2], b[2] + 10], [0, 0.42], SERRE)} regard={[6, -3]} />
        </svg>
      </AbsoluteFill>
    </Scene>
  );
};

// 9. Elle sourit, tend la main. Lui avance : un pas, deux pas.
export const Sourit: React.FC = () => {
  const { b, frame } = useRythme("sourit");
  if (frame < b[2]) {
    return (
      <Scene id="sourit">
        <AbsoluteFill style={{ scale: String(interpolate(frame, [0, b[2]], [1.1, 1.25], SERRE)), transformOrigin: "50% 40%" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <FondEau id="sou" horizon={900} lune={[540, 470, 120]} />
            <AichaFace
              x={540}
              y={1640}
              echelle={1.22}
              sourire={interpolate(frame, [2, 16], [0, 1], SERRE)}
              tete={interpolate(frame, [8, 26], [0, 9], SERRE)}
              bras={interpolate(frame, [b[1], b[1] + 14], [0, 1], SERRE)}
            />
          </svg>
        </AbsoluteFill>
      </Scene>
    );
  }
  // Deux pas : il avance d'un cran sur « Un pas », d'un autre sur « Deux pas ».
  const pas1 = interpolate(frame, [b[3], b[3] + 12], [0, 1], SERRE);
  const pas2 = interpolate(frame, [b[4], b[4] + 12], [0, 1], SERRE);
  const enMarche = frame < b[3] ? interpolate(frame, [b[2], b[2] + 6], [0, 0.6], SERRE) : Math.max(Math.sin(pas1 * Math.PI), Math.sin(pas2 * Math.PI));
  return (
    <Scene id="sourit" vue>
      <VuePromenade cx={1400} zoom={1.55} sol={1210}>
        <AichaProfil x={1660} y={1420} echelle={1.16} tourne={1} />
        <HerosProfil x={1090 + interpolate(frame, [b[2], b[3]], [0, 60], SERRE) + pas1 * 110 + pas2 * 110} y={1500} echelle={1.05} marche={enMarche} tete={-6} vitesse={3.8} />
      </VuePromenade>
    </Scene>
  );
};

// 10. « Puis tu te souviens. Tu baisses les yeux. »
export const Souviens: React.FC = () => {
  const { b, frame } = useRythme("souviens");
  return (
    <Scene id="souviens">
      <AbsoluteFill style={{ scale: String(interpolate(frame, [0, 70], [1.15, 1.32], SERRE)), transformOrigin: "50% 36%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FondEau id="souv" horizon={700} />
          <HerosFace
            x={540}
            y={1400}
            echelle={1.25}
            peur={interpolate(frame, [4, 14], [0.3, 0.6], SERRE)}
            regard={[4, interpolate(frame, [b[1], b[1] + 10], [-3, 16], SERRE)]}
            tete={interpolate(frame, [b[1], b[1] + 12], [0, 5], SERRE)}
          />
        </svg>
      </AbsoluteFill>
    </Scene>
  );
};

// 11. La révélation : le bas de la robe, qui se soulève. Deux sabots.
export const Revele: React.FC = () => {
  const { b, frame } = useRythme("revele");
  return (
    <Scene id="revele" secousses={[b[1]]} flash={b[1]}>
      <AbsoluteFill style={{ scale: String(interpolate(frame, [0, b[1], b[1] + 6], [1, 1.1, 1.3], SERRE)), transformOrigin: "50% 55%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <FondEau id="rev" horizon={420} />
          <ellipse cx={540} cy={1090} rx={330} ry={34} fill="#000" opacity={0.55} />
          <AichaFace x={540} y={990} echelle={2.5} ourlet={interpolate(frame, [b[1] - 6, b[1] + 4], [0, 110], SERRE)} />
        </svg>
      </AbsoluteFill>
    </Scene>
  );
};

// Intérieur : la porte d'entrée et le couloir.
const Entree: React.FC<{ readonly fermee: number }> = ({ fermee }) => (
  <>
    <rect width={1080} height={1920} fill="#141a33" />
    <rect x={0} y={1380} width={1080} height={540} fill="#0c1024" />
    {/* encadrement et nuit dehors */}
    <rect x={250} y={260} width={580} height={1130} fill="#1f2c5e" />
    <circle cx={690} cy={430} r={46} fill={NUIT.lune} opacity={1 - fermee} />
    {/* la porte qui se referme */}
    <g transform={`translate(250 0) scale(${0.12 + fermee * 0.88} 1)`}>
      <rect x={0} y={260} width={580} height={1130} fill="#4a3324" />
      <rect x={50} y={330} width={480} height={420} rx={10} fill="#3d2a1d" />
      <rect x={50} y={830} width={480} height={480} rx={10} fill="#3d2a1d" />
      <circle cx={500} cy={850} r={22} fill="#c9a24a" />
    </g>
    <path d="M250 260 h580 v1130 h-580 Z" stroke="#0a0d1c" strokeWidth={26} fill="none" />
  </>
);

// 12. « Tu cours. Tu ne te retournes pas. Tu claques ta porte. Tu respires. »
export const Cours: React.FC = () => {
  const { b, frame } = useRythme("cours");
  if (frame < b[2]) {
    const t = interpolate(frame, [0, b[2]], [0, 1], SERRE);
    return (
      <Scene id="cours" vue>
        <VuePromenade cx={1500 - t * 1000} zoom={1.4} sol={1210}>
          <AichaProfil x={1760} y={1420} echelle={1.16} tourne={1} />
          <HerosProfil x={1420 - t * 1000} y={1500} echelle={1.05} miroir peur={1} vitesse={2.3} penche={16} amplitude={1.5} />
        </VuePromenade>
        {/* traits de vitesse */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 420 + i * 150,
              left: ((frame * 70 + i * 400) % 1500) - 300,
              width: 260,
              height: 8,
              borderRadius: 4,
              background: "#dfe6ff",
              opacity: 0.25,
            }}
          />
        ))}
      </Scene>
    );
  }
  const fermee = interpolate(frame, [b[2], b[2] + 5], [0, 1], SERRE);
  return (
    <Scene id="cours" fond="#0c1024" secousses={[b[2] + 4]}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Entree fermee={fermee} />
        <HerosFace x={540} y={1560} echelle={1.15} peur={interpolate(frame, [b[3], b[3] + 20], [1, 0.45], SERRE)} regard={[0, 2]} mains={0} />
      </svg>
    </Scene>
  );
};

// 13. Fin : dans le couloir, derrière lui… des sabots. Ses yeux glissent sur le côté ; elle apparaît dans le noir.
export const Fin: React.FC = () => {
  const { b, frame } = useRythme("fin");
  const elle = interpolate(frame, [b[1], b[1] + 14], [0, 1], SERRE);
  const noir = interpolate(frame, [b[1] + 34, b[1] + 40], [0, 1], SERRE);
  return (
    <Scene id="fin" fond="#0c1024">
      <AbsoluteFill style={{ scale: String(interpolate(frame, [0, 120], [1.05, 1.3], SERRE)), transformOrigin: "50% 45%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Entree fermee={1} />
          <rect width={1080} height={1920} fill="#000" opacity={0.35} />
          <g opacity={elle} transform="translate(-200 0)">
            <AichaFace x={1010} y={1640} echelle={1.02} sourire={1} tete={-10} yeux={1} ourlet={60} />
          </g>
          <HerosFace
            x={470}
            y={1620}
            echelle={1.15}
            peur={interpolate(frame, [4, 16, b[1], b[1] + 8], [0.45, 0.7, 0.7, 1], SERRE)}
            regard={[interpolate(frame, [6, 20], [0, 16], SERRE), 0]}
          />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: noir }} />
    </Scene>
  );
};
