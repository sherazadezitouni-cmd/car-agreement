import { loadFont } from "@remotion/google-fonts/Nunito";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SERRE, debutsBlocs } from "../theme";

// STYLE 2 des légendes (à partir de l'épisode 4, d'après la référence @dreadarchives1) :
// - de petits personnages en pied dans un grand décor détaillé ;
// - une caméra qui glisse (très peu de coupes : une par scène de voix) ;
// - du grain sur l'image ;
// - des sous-titres en minuscules où le mot prononcé s'allume en rouge.
// Règle de rendu inchangée : tout le décor est UN <svg> de taille fixe, la caméra passe par la `viewBox`.

export const { fontFamily: policeSousTitre } = loadFont("normal", { weights: ["800", "900"], subsets: ["latin", "latin-ext"] });

export const ROUGE = "#ef4b4b";

export type Bloc = { readonly text: string; readonly startMs: number; readonly endMs: number };
export type SceneVoix = { readonly src: string; readonly durationInSeconds: number; readonly captions: readonly Bloc[] };

export const useBlocs = (scene: SceneVoix) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = debutsBlocs(scene.captions, fps);
  let i = 0;
  b.forEach((debut, k) => {
    if (frame >= debut) {
      i = k;
    }
  });
  return { b, i, frame };
};

export const entre = (frame: number, de: number, a: number, v0: number, v1: number) => interpolate(frame, [de, Math.max(a, de + 1)], [v0, v1], SERRE);

// Comme `entre`, mais avec un départ et une arrivée en douceur (mouvements de caméra, déplacements).
export const doux = (frame: number, de: number, a: number, v0: number, v1: number) =>
  interpolate(frame, [de, Math.max(a, de + 1)], [v0, v1], { ...SERRE, easing: Easing.inOut(Easing.cubic) });

export type Vue = { readonly x: number; readonly y: number; readonly z: number };

// Caméra qui glisse d'une vue-clé à la suivante : [[image, vue], [image, vue], …].
export const glisse = (frame: number, cles: readonly (readonly [number, Vue])[]): Vue => {
  let k = 0;
  cles.forEach(([f], n) => {
    if (frame >= f) {
      k = n;
    }
  });
  const [f0, v0] = cles[k];
  const suivant = cles[Math.min(k + 1, cles.length - 1)];
  const [f1, v1] = suivant;
  return { x: doux(frame, f0, f1, v0.x, v1.x), y: doux(frame, f0, f1, v0.y, v1.y), z: doux(frame, f0, f1, v0.z, v1.z) };
};

// Sous-titres : la phrase en minuscules ; le mot en train d'être prononcé est rouge.
// Le minutage par mot est estimé à l'intérieur de chaque phrase (au prorata de la longueur des mots).
const SousTitres: React.FC<{ readonly blocs: readonly Bloc[] }> = ({ blocs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const actif = blocs.find((bl) => ms >= bl.startMs && ms < bl.endMs) ?? (ms >= blocs[blocs.length - 1].endMs ? blocs[blocs.length - 1] : null);
  if (!actif) {
    return null;
  }
  const mots = actif.text.split(" ");
  const poids = mots.map((m) => m.replace(/[^\p{L}\p{N}]/gu, "").length + 1.5);
  const total = poids.reduce((a, c) => a + c, 0);
  const avancee = Math.min(0.999, Math.max(0, (ms - actif.startMs) / Math.max(1, actif.endMs - actif.startMs))) * total;
  let cumul = 0;
  let courant = mots.length - 1;
  for (let k = 0; k < mots.length; k++) {
    cumul += poids[k];
    if (avancee < cumul) {
      courant = k;
      break;
    }
  }
  const depuis = frame - (actif.startMs / 1000) * fps;
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        bottom: 500,
        textAlign: "center",
        fontFamily: policeSousTitre,
        fontWeight: 900,
        fontSize: 60,
        lineHeight: 1.22,
        color: "#ffffff",
        WebkitTextStroke: "10px #101018",
        paintOrder: "stroke fill",
        textShadow: "0 4px 14px rgba(0,0,0,0.6)",
        opacity: entre(depuis, 0, 3, 0, 1),
      }}
    >
      {mots.map((m, k) => (
        <span key={k} style={{ color: k === courant ? ROUGE : undefined }}>
          {m}
          {k < mots.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};

// Un plan : le décor (éléments SVG) vu par la caméra, le grain, la vignette, la voix et les sous-titres.
export const Monde: React.FC<{
  readonly scene: SceneVoix;
  readonly nom: string;
  readonly vue: Vue;
  readonly fond?: string;
  readonly secousses?: readonly number[];
  readonly flash?: readonly [number, string];
  readonly noir?: number;
  readonly vignette?: number;
  readonly children: React.ReactNode;
}> = ({ scene, nom, vue, fond = "#101018", secousses = [], flash, noir = 0, vignette = 0.5, children }) => {
  const frame = useCurrentFrame();
  let dx = 0;
  let dy = 0;
  secousses.forEach((sec) => {
    const t = frame - sec;
    if (t >= 0 && t < 12) {
      const amorti = 1 - t / 12;
      dx += Math.sin(t * 2.7) * 22 * amorti;
      dy += Math.cos(t * 3.3) * 14 * amorti;
    }
  });
  const cx = vue.x + dx / vue.z;
  const cy = vue.y + dy / vue.z;
  const eclat = flash ? interpolate(frame, [flash[0], flash[0] + 2, flash[0] + 12], [0, flash[1] === "#ffffff" ? 0.85 : 0.4, 0], SERRE) : 0;
  return (
    <AbsoluteFill style={{ background: fond, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox={`${cx - 540 / vue.z} ${cy - 960 / vue.z} ${1080 / vue.z} ${1920 / vue.z}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {children}
      </svg>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("grain.png")})`, backgroundSize: "512px 512px", mixBlendMode: "overlay", opacity: 0.16 }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 48%, rgba(0,0,0,${vignette}) 100%)` }} />
      <AbsoluteFill style={{ background: flash ? flash[1] : "#fff", opacity: eclat }} />
      <AbsoluteFill style={{ background: "#000", opacity: noir }} />
      <Audio name={`Voix ${nom}`} src={staticFile(scene.src)} />
      <SousTitres blocs={scene.captions} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Les petits personnages : grosse tête ronde, petit corps. Origine aux pieds. Hauteur ≈ 250 à l'échelle 1.

export type Tenue = {
  readonly peau: string;
  readonly haut: string;
  readonly bas: string;
  readonly cheveux: string;
  readonly coiffe?: "casquette" | "bonnet" | "nattes" | "chignon" | "aucune";
  // Rayures sur le haut (marinière) et châle sur les épaules.
  readonly rayures?: string;
  readonly chale?: string;
  readonly couleurCoiffe?: string;
  readonly barbe?: string;
  readonly lunettes?: boolean;
};

export const Petit: React.FC<{
  readonly tenue: Tenue;
  readonly x: number;
  readonly y: number;
  readonly echelle?: number;
  readonly miroir?: boolean;
  readonly marche?: number;
  readonly peur?: number;
  // Les bras : le long du corps, tendus devant (toucher), levés (surprise), ou les mains sur les yeux.
  readonly bras?: "bas" | "tendu" | "leve" | "yeux";
  readonly tete?: number;
  readonly assis?: boolean;
  readonly vitesse?: number;
}> = ({ tenue, x, y, echelle = 1, miroir = false, marche = 0, peur = 0, bras = "bas", tete = 0, assis = false, vitesse = 4 }) => {
  const frame = useCurrentFrame();
  const ph = frame / vitesse;
  const s = Math.sin(ph) * marche;
  const rebond = -Math.abs(Math.sin(ph)) * 5 * marche + Math.sin(frame / 18 + x) * 1.5 * (1 - marche);
  const cligne = frame % 110 < 4 && peur < 0.5 ? 0.15 : 1;
  const tremble = peur > 0.6 ? Math.sin(frame * 2.2) * 1.5 : 0;
  const C = "#1c1a22";
  const main = (mx: number, my: number) => <circle cx={mx} cy={my} r={11} fill={tenue.peau} stroke={C} strokeWidth={3} />;
  return (
    <g transform={`translate(${x + tremble} ${y}) scale(${miroir ? -echelle : echelle} ${echelle})`}>
      <ellipse cx={0} cy={4} rx={56} ry={9} fill="#000" opacity={0.28} />
      <g transform={`translate(0 ${rebond})`}>
        {/* jambes */}
        {assis ? (
          <path d="M-16 -62 H34 V-6 M14 -62 H50 V-6" stroke={tenue.bas} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ) : (
          <>
            <path d={`M-16 -66 L${-16 - s * 20} -8`} stroke={tenue.bas} strokeWidth={22} strokeLinecap="round" />
            <path d={`M16 -66 L${16 + s * 20} -8`} stroke={tenue.bas} strokeWidth={22} strokeLinecap="round" />
            <ellipse cx={-10 - s * 20} cy={-2} rx={18} ry={9} fill={C} />
            <ellipse cx={22 + s * 20} cy={-2} rx={18} ry={9} fill={C} />
          </>
        )}
        {/* corps */}
        <path d="M-40 -60 Q-44 -150 0 -154 Q44 -150 40 -60 Q0 -48 -40 -60 Z" fill={tenue.haut} stroke={C} strokeWidth={4} />
        {tenue.rayures ? <path d="M-39 -128 H39 M-40 -104 H40 M-40 -80 H40" stroke={tenue.rayures} strokeWidth={9} /> : null}
        {tenue.chale ? <path d="M-42 -100 Q-44 -150 0 -154 Q44 -150 42 -100 L0 -74 Z" fill={tenue.chale} stroke={C} strokeWidth={4} strokeLinejoin="round" /> : null}
        {/* bras */}
        {bras === "bas" ? (
          <>
            <path d={`M-36 -134 Q${-58 - s * 14} -104 ${-50 - s * 22} -76`} stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
            {main(-50 - s * 22, -72)}
            <path d={`M36 -134 Q${58 + s * 14} -104 ${50 + s * 22} -76`} stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
            {main(50 + s * 22, -72)}
          </>
        ) : bras === "tendu" ? (
          <>
            <path d="M-36 -134 Q-58 -104 -50 -76" stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
            {main(-50, -72)}
            <path d="M34 -134 Q70 -140 104 -146" stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
            {main(110, -147)}
            <path d="M118 -148 H140" stroke={tenue.peau} strokeWidth={9} strokeLinecap="round" />
          </>
        ) : bras === "leve" ? (
          <>
            <path d="M-36 -134 Q-74 -160 -70 -200" stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
            {main(-70, -206)}
            <path d="M36 -134 Q74 -160 70 -200" stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
            {main(70, -206)}
          </>
        ) : null}
        {/* tête */}
        <g transform={`rotate(${tete} 0 -150)`}>
          <circle cx={0} cy={-206} r={62} fill={tenue.peau} stroke={C} strokeWidth={4} />
          {tenue.coiffe === "nattes" ? (
            <>
              <path d="M-60 -220 Q-66 -276 0 -274 Q66 -276 60 -220 Q30 -250 0 -246 Q-30 -250 -60 -220 Z" fill={tenue.cheveux} stroke={C} strokeWidth={4} />
              <path d="M-58 -200 Q-80 -160 -70 -120 M58 -200 Q80 -160 70 -120" stroke={tenue.cheveux} strokeWidth={20} strokeLinecap="round" fill="none" />
              <circle cx={-70} cy={-116} r={9} fill={ROUGE} />
              <circle cx={70} cy={-116} r={9} fill={ROUGE} />
            </>
          ) : (
            <path d="M-60 -214 Q-64 -270 0 -270 Q64 -270 60 -214 Q30 -236 0 -232 Q-30 -236 -60 -214 Z" fill={tenue.cheveux} stroke={C} strokeWidth={4} />
          )}
          {tenue.coiffe === "chignon" ? <circle cx={-6} cy={-282} r={24} fill={tenue.cheveux} stroke={C} strokeWidth={4} /> : null}
          {tenue.coiffe === "casquette" ? (
            <>
              <path d="M-62 -232 Q-58 -286 0 -286 Q58 -286 62 -232 Z" fill={tenue.couleurCoiffe} stroke={C} strokeWidth={4} />
              <path d="M30 -236 Q84 -240 96 -222 Q60 -224 30 -222 Z" fill={tenue.couleurCoiffe} stroke={C} strokeWidth={4} />
            </>
          ) : tenue.coiffe === "bonnet" ? (
            <>
              <path d="M-64 -226 Q-62 -292 0 -292 Q62 -292 64 -226 Z" fill={tenue.couleurCoiffe} stroke={C} strokeWidth={4} />
              <rect x={-66} y={-240} width={132} height={22} rx={10} fill={tenue.couleurCoiffe} stroke={C} strokeWidth={4} />
              <circle cx={0} cy={-298} r={16} fill="#f4efe2" stroke={C} strokeWidth={4} />
            </>
          ) : null}
          {/* visage (tourné vers la droite) */}
          {bras === "yeux" ? null : (
            <>
              <ellipse cx={8} cy={-204} rx={8 + peur * 5} ry={(10 + peur * 7) * cligne} fill={peur > 0.5 ? "#fff" : C} stroke={C} strokeWidth={peur > 0.5 ? 3 : 0} />
              <ellipse cx={38} cy={-204} rx={8 + peur * 5} ry={(10 + peur * 7) * cligne} fill={peur > 0.5 ? "#fff" : C} stroke={C} strokeWidth={peur > 0.5 ? 3 : 0} />
              {peur > 0.5 ? (
                <>
                  <circle cx={10} cy={-204} r={4} fill={C} />
                  <circle cx={40} cy={-204} r={4} fill={C} />
                </>
              ) : null}
              {tenue.lunettes ? (
                <g stroke={C} strokeWidth={4} fill="none">
                  <circle cx={8} cy={-204} r={17} />
                  <circle cx={40} cy={-204} r={17} />
                </g>
              ) : null}
            </>
          )}
          {peur > 0.5 ? <ellipse cx={24} cy={-174} rx={8} ry={10} fill={C} /> : <path d="M14 -176 Q24 -170 34 -176" stroke={C} strokeWidth={4} fill="none" strokeLinecap="round" />}
          {tenue.barbe ? <path d="M-40 -180 Q-30 -130 20 -134 Q60 -138 56 -184 Q24 -160 -40 -180 Z" fill={tenue.barbe} stroke={C} strokeWidth={4} /> : null}
          {bras === "yeux" ? (
            <>
              <path d="M-30 -140 Q-40 -180 -4 -204" stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
              <path d="M36 -140 Q64 -176 46 -204" stroke={tenue.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
              <ellipse cx={6} cy={-204} rx={17} ry={14} fill={tenue.peau} stroke={C} strokeWidth={3} />
              <ellipse cx={40} cy={-204} rx={17} ry={14} fill={tenue.peau} stroke={C} strokeWidth={3} />
            </>
          ) : null}
        </g>
      </g>
    </g>
  );
};
