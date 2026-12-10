import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SERRE, usePop } from "../theme";
import { NEON, policeChiffres, policeTitre, SOMBRE } from "./style";
import { ARROBASE, NOM_CHAINE, PASTILLE } from "../chaine";

type Caption = {
  readonly text: string;
  readonly startMs: number;
  readonly endMs: number;
};
type VoixScene = {
  readonly src: string;
  readonly durationInSeconds: number;
  readonly captions: readonly Caption[];
};

// Tout ce qu'une scène doit savoir sur sa voix : image de début de chaque sous-titre,
// et qui parle à l'instant présent.
export const useScene = (v: VoixScene) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = v.captions.map((c) => Math.round((c.startMs / 1000) * fps));
  const ms = (frame / fps) * 1000;
  const parle = (...indices: number[]) =>
    indices.some(
      (i) => ms >= v.captions[i].startMs && ms < v.captions[i].endMs - 140,
    );
  const apres = (i: number) => frame >= b[i];
  return { frame, fps, b, parle, apres };
};

// Caméra : le décor est un « monde » plus large que l'image, et on s'y déplace.
// cles : [image, centreX, centreY, zoom]
export const Monde: React.FC<{
  readonly cles: readonly (readonly [number, number, number, number])[];
  readonly largeur?: number; // largeur du décor : la caméra n'en sort jamais
  readonly children: React.ReactNode;
}> = ({ cles, largeur = 1920, children }) => {
  const frame = useCurrentFrame();
  const { width: W, height: Hc } = useVideoConfig();
  const t = cles.map((c) => c[0]);
  const lisse = { ...SERRE, easing: Easing.inOut(Easing.cubic) };
  const val = (k: 1 | 2 | 3) =>
    cles.length === 1
      ? cles[0][k]
      : interpolate(
          frame,
          t,
          cles.map((c) => c[k]),
          lisse,
        );
  // En vertical, le décor (1080 de haut) est agrandi pour remplir toute la hauteur.
  const base = Hc / 1080;
  const z = Math.max(base, val(3) * base);
  const cx = Math.min(Math.max(val(1), W / 2 / z), largeur - W / 2 / z);
  const cy = Math.min(Math.max(val(2), Hc / 2 / z), 1080 - Hc / 2 / z);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${W / 2 - cx * z}px, ${Hc / 2 - cy * z}px) scale(${z})`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Place un personnage : x = centre, y = pieds, s = échelle.
export const Ici: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly s?: number;
  readonly miroir?: boolean;
  readonly children: React.ReactNode;
}> = ({ x, y, s = 1, miroir = false, children }) => (
  <div
    style={{
      position: "absolute",
      left: x - 200,
      top: y - 1000,
      width: 400,
      height: 1000,
      transformOrigin: "50% 100%",
      transform: `scale(${miroir ? -s : s}, ${s})`,
    }}
  >
    {children}
  </div>
);

// Plan dynamique : entrée en zoom (avec whoosh), coups de zoom, secousses.
export const Plan: React.FC<{
  readonly punchs?: readonly number[];
  readonly secousses?: readonly number[];
  readonly whoosh?: boolean;
  // Coupe franche à chaque phrase (plan large / plan serré en alternance) et caméra qui dérive en continu.
  readonly coupes?: boolean;
  readonly children: React.ReactNode;
}> = ({
  punchs = [],
  secousses = [],
  whoosh = true,
  coupes = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const entree = interpolate(frame, [0, 8], [1, 0], {
    ...SERRE,
    easing: Easing.out(Easing.cubic),
  });
  let zoom = 1 + entree * 0.12;
  let rotation = entree * -2;
  let decalage = 0;
  if (coupes) {
    const passees = punchs.filter((p) => frame >= p).length;
    zoom *= passees % 2 === 1 ? 1.13 : 1;
    decalage = passees % 2 === 1 ? (passees % 4 === 1 ? -26 : 26) : 0;
    zoom *= 1 + Math.min(frame, 240) * 0.00025;
  }
  punchs.forEach((p, i) => {
    const t = frame - p;
    if (t >= 0 && t < 9) {
      const force = Math.sin((t / 9) * Math.PI);
      zoom += force * 0.03;
      rotation += force * (i % 2 === 0 ? 0.5 : -0.5);
    }
  });
  let dx = 0;
  let dy = 0;
  secousses.forEach((s) => {
    const t = frame - s;
    if (t >= 0 && t < 14) {
      const amorti = 1 - t / 14;
      dx += Math.sin(t * 2.7) * 22 * amorti;
      dy += Math.cos(t * 3.3) * 14 * amorti;
    }
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#111" }}>
      <AbsoluteFill
        style={{
          scale: String(zoom),
          rotate: `${rotation}deg`,
          translate: `${dx + decalage}px ${dy}px`,
        }}
      >
        {children}
      </AbsoluteFill>
      {whoosh ? (
        <Audio
          name="Whoosh"
          src="https://remotion.media/whoosh.wav"
          volume={0.18}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// Sous-titres 16:9 : Montserrat 900, mots *étoilés* en jaune.
// motParMot : le mot prononcé s'allume (par défaut en vertical seulement).
export const SousTitres: React.FC<{ readonly blocs: readonly Caption[]; readonly motParMot?: boolean }> = ({
  blocs,
  motParMot,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const actif =
    blocs.find((b) => ms >= b.startMs && ms < b.endMs) ??
    (ms >= blocs[blocs.length - 1].endMs ? blocs[blocs.length - 1] : null);
  if (!actif) {
    return null;
  }
  const depuis = frame - (actif.startMs / 1000) * fps;
  // Espaces insécables autour des guillemets : « et » ne restent jamais seuls en bout de ligne.
  const morceaux = actif.text
    .replace(/« /g, "«\u00a0")
    .replace(/ »/g, "\u00a0»")
    .split("*");
  const vertical = height > width;
  // En vertical, le mot en cours de lecture s'allume (style TikTok), au prorata des lettres.
  const mots: { texte: string; jaune: boolean }[] = [];
  morceaux.forEach((m, i) =>
    m
      .split(" ")
      .filter(Boolean)
      .forEach((texte) => {
        // La ponctuation reste collée au mot d'avant (« COURS. » et pas « COURS . »).
        if (mots.length > 0 && /^[.,!?;:…»)]/.test(texte)) {
          mots[mots.length - 1].texte += "\u00a0".repeat(texte.startsWith("»") ? 1 : 0) + texte;
        } else {
          mots.push({ texte, jaune: i % 2 === 1 });
        }
      }),
  );
  const duree = Math.max(300, actif.endMs - actif.startMs - 150);
  const avance = Math.min(0.999, Math.max(0, (ms - actif.startMs) / duree));
  const total = mots.reduce((n, m) => n + m.texte.length + 1, 0);
  let cumul = 0;
  const actifMot = mots.findIndex((m) => {
    cumul += m.texte.length + 1;
    return cumul / total > avance;
  });
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 50 : 120,
        right: vertical ? 50 : 120,
        bottom: vertical ? 430 : 56,
        textAlign: "center",
        fontFamily: policeTitre,
        fontWeight: 900,
        fontSize: vertical ? 82 : 62,
        lineHeight: 1.08,
        color: "#fff",
        WebkitTextStroke: `${vertical ? 14 : 11}px ${SOMBRE}`,
        paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.35)",
        letterSpacing: 1,
        scale: String(interpolate(depuis, [0, 3, 6], [0.7, 1.08, 1], SERRE)),
      }}
    >
      {(motParMot ?? vertical)
        ? mots.map((m, i) => (
            // Marge explicite entre les mots (les espaces fusionnent autour des blocs colorés),
            // et espace sans largeur pour que la ligne puisse quand même se couper ici.
            <span key={i}>
              {i > 0 ? "\u200b" : null}
              <span
                style={{
                  display: "inline-block",
                  marginLeft: i > 0 ? "0.3em" : 0,
                  color:
                    i === actifMot
                      ? NEON.jaune
                      : m.jaune
                        ? NEON.vert
                        : undefined,
                  // Le mot actif grossit en prenant vraiment sa place (pas de « scale » qui chevaucherait ses voisins).
                  fontSize: i === actifMot ? "1.1em" : "1em",
                }}
              >
                {m.texte}
              </span>
            </span>
          ))
        : morceaux.map((m, i) => (
            <span
              key={i}
              style={{ color: i % 2 === 1 ? NEON.jaune : undefined }}
            >
              {m}
            </span>
          ))}
    </div>
  );
};

// Calendrier en haut à gauche : le jour et le compte à rebours jusqu'au mariage.
export const Calendrier: React.FC<{
  readonly jour: string;
  readonly reste: string;
  readonly couleur?: string;
}> = ({ jour, reste, couleur = NEON.rouge }) => {
  const pop = usePop(4);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 36,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "12px 24px 12px 14px",
        borderRadius: 22,
        backgroundColor: "rgba(17, 18, 27, 0.86)",
        border: `3px solid ${couleur}`,
        boxShadow: `0 0 24px ${couleur}55`,
        scale: String(pop),
        transformOrigin: "0 0",
      }}
    >
      <svg width={52} height={52} viewBox="0 0 52 52">
        <rect x={4} y={8} width={44} height={40} rx={8} fill="#fbfbf8" />
        <rect x={4} y={8} width={44} height={14} rx={6} fill={couleur} />
        <rect x={14} y={2} width={6} height={12} rx={3} fill="#fbfbf8" />
        <rect x={32} y={2} width={6} height={12} rx={3} fill="#fbfbf8" />
      </svg>
      <div
        style={{
          fontFamily: policeTitre,
          fontWeight: 900,
          fontSize: 36,
          color: "#fff",
          letterSpacing: 2,
        }}
      >
        {jour}
      </div>
      <div
        style={{
          fontFamily: policeChiffres,
          fontWeight: 800,
          fontSize: 36,
          color: couleur,
          textShadow: `0 0 10px ${couleur}`,
        }}
      >
        {reste}
      </div>
    </div>
  );
};

// Étoile « ?! » façon BD qui pope et vibre.
export const Etoile: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly delai?: number;
  readonly texte?: string;
  readonly couleur?: string;
  readonly taille?: number;
}> = ({
  x,
  y,
  delai = 0,
  texte = "?!",
  couleur = NEON.jaune,
  taille = 220,
}) => {
  const frame = useCurrentFrame();
  const pop = usePop(delai);
  if (frame < delai) {
    return null;
  }
  const pts = Array.from({ length: 24 })
    .map((_, i) => {
      const r = i % 2 ? 0.62 : 1;
      const a = (i / 24) * Math.PI * 2;
      return `${50 + Math.cos(a) * 48 * r},${50 + Math.sin(a) * 48 * r}`;
    })
    .join(" ");
  return (
    <svg
      viewBox="0 0 100 100"
      width={taille}
      height={taille}
      style={{
        position: "absolute",
        left: x - taille / 2,
        top: y - taille / 2,
        scale: String(pop),
        rotate: `${Math.sin(frame / 3) * 6}deg`,
        overflow: "visible",
      }}
    >
      <polygon
        points={pts}
        fill={couleur}
        stroke={SOMBRE}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <text
        x={50}
        y={60}
        textAnchor="middle"
        fontFamily={policeTitre}
        fontWeight={900}
        fontSize={30}
        fill={SOMBRE}
      >
        {texte}
      </text>
    </svg>
  );
};

// Très gros chiffre lumineux au centre (révélations).
export const ChiffreGeant: React.FC<{
  readonly texte: string;
  readonly couleur: string;
  readonly delai?: number;
  readonly sous?: string;
  readonly y?: number;
}> = ({ texte, couleur, delai = 0, sous, y = 380 }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delai);
  if (frame < delai) {
    return null;
  }
  const pulse = 1 + Math.sin((frame - delai) / 5) * 0.02;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        textAlign: "center",
        scale: String(pop * pulse),
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: "10px 60px",
          borderRadius: 40,
          backgroundColor: "rgba(17, 18, 27, 0.92)",
          border: `5px solid ${couleur}`,
          boxShadow: `0 0 60px ${couleur}88, inset 0 0 30px ${couleur}33`,
          fontFamily: policeChiffres,
          fontWeight: 800,
          fontSize: 190,
          lineHeight: 1.1,
          color: couleur,
          textShadow: `0 0 24px ${couleur}`,
        }}
      >
        {texte}
      </div>
      {sous ? (
        <div
          style={{
            marginTop: 18,
            fontFamily: policeTitre,
            fontWeight: 900,
            fontSize: 52,
            color: "#fff",
            WebkitTextStroke: `9px ${SOMBRE}`,
            paintOrder: "stroke fill",
          }}
        >
          {sous}
        </div>
      ) : null}
    </div>
  );
};

// Carte « RÈGLE N°x » sur fond à rayons.
export const CarteRegle: React.FC<{
  readonly numero: number;
  readonly couleur: string;
  readonly delai?: number;
}> = ({ numero, couleur, delai = 0 }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delai);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 150,
        textAlign: "center",
        scale: String(pop),
        rotate: `${interpolate(pop, [0, 1], [-10, -2])}deg`,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 30,
          padding: "26px 70px",
          borderRadius: 34,
          backgroundColor: "#fdfcf8",
          boxShadow: "0 18px 0 rgba(0,0,0,0.25)",
        }}
      >
        <svg width={110} height={110} viewBox="0 0 100 100">
          <rect x={14} y={8} width={72} height={84} rx={8} fill={couleur} />
          <rect x={26} y={24} width={48} height={8} rx={4} fill="#fff" />
          <rect
            x={26}
            y={42}
            width={48}
            height={8}
            rx={4}
            fill="#fff"
            opacity={0.7}
          />
          <rect
            x={26}
            y={60}
            width={34}
            height={8}
            rx={4}
            fill="#fff"
            opacity={0.7}
          />
          <circle
            cx={74}
            cy={80}
            r={16 + Math.sin(frame / 6) * 1.5}
            fill={NEON.jaune}
            stroke={SOMBRE}
            strokeWidth={4}
          />
        </svg>
        <div
          style={{
            fontFamily: policeTitre,
            fontWeight: 900,
            fontSize: 120,
            color: SOMBRE,
            letterSpacing: 2,
          }}
        >
          RÈGLE <span style={{ color: couleur }}>N°{numero}</span>
        </div>
      </div>
    </div>
  );
};

// Pluie de petits éléments (chiffres, cœurs, confettis…).
export const Pluie: React.FC<{
  readonly nombre?: number;
  readonly couleurs?: readonly string[];
  readonly forme?: "confetti" | "coeur" | "chiffre";
  readonly debut?: number;
}> = ({
  nombre = 70,
  couleurs = ["#e2483d", "#4d78b8", "#ffd23f", "#5cc17a", "#f28ac0", "#ffffff"],
  forme = "confetti",
  debut = 0,
}) => {
  const f = useCurrentFrame() - debut;
  const { width: W, height: Hc } = useVideoConfig();
  if (f < 0) {
    return null;
  }
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: nombre }).map((_, i) => {
        const x = random(`px${i}`) * W;
        const vitesse =
          forme === "confetti"
            ? 7 + random(`pv${i}`) * 9
            : 2 + random(`pv${i}`) * 3;
        const y =
          forme === "confetti"
            ? ((random(`py${i}`) * (Hc + 220) + f * vitesse) % (Hc + 220)) - 120
            : Hc +
              20 -
              ((random(`py${i}`) * (Hc + 220) + f * vitesse) % (Hc + 220));
        const c = couleurs[i % couleurs.length];
        const base = {
          position: "absolute" as const,
          left: x + Math.sin(f / 12 + i) * 30,
          top: y,
        };
        if (forme === "coeur") {
          return (
            <svg
              key={i}
              width={46}
              height={42}
              viewBox="0 0 46 42"
              style={{ ...base, opacity: 0.85 }}
            >
              <path
                d="M23 40 L4 20 Q-4 6 10 2 Q20 0 23 10 Q26 0 36 2 Q50 6 42 20 Z"
                fill={c}
              />
            </svg>
          );
        }
        if (forme === "chiffre") {
          return (
            <div
              key={i}
              style={{
                ...base,
                fontFamily: policeChiffres,
                fontWeight: 800,
                fontSize: 34 + random(`ps${i}`) * 30,
                color: c,
                opacity: 0.55,
                textShadow: `0 0 8px ${c}`,
              }}
            >
              {Math.floor(random(`pn${i}`) * 40000)}
            </div>
          );
        }
        return (
          <div
            key={i}
            style={{
              ...base,
              width: 16,
              height: 28,
              borderRadius: 3,
              backgroundColor: c,
              rotate: `${f * (4 + random(`pr${i}`) * 9)}deg`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Poussières qui flottent dans la lumière (donne de la vie aux plans calmes).
export const Poussieres: React.FC<{ readonly couleur?: string }> = ({
  couleur = "#fff",
}) => {
  const frame = useCurrentFrame();
  const { width: W, height: Hc } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 28 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: random(`dx${i}`) * W + Math.sin(frame / 40 + i) * 40,
            top:
              (((random(`dy${i}`) * Hc -
                frame * (0.3 + random(`dv${i}`) * 0.5)) %
                Hc) +
                Hc) %
              Hc,
            width: 6 + random(`ds${i}`) * 8,
            height: 6 + random(`ds${i}`) * 8,
            borderRadius: 10,
            backgroundColor: couleur,
            opacity: 0.25 + 0.2 * Math.sin(frame / 15 + i),
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// Bords assombris + teinte optionnelle (ambiance).
export const Ambiance: React.FC<{
  readonly teinte?: string;
  readonly force?: number;
}> = ({ teinte, force = 0.45 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {teinte ? (
      <AbsoluteFill
        style={{
          backgroundColor: teinte,
          mixBlendMode: "multiply",
          opacity: 0.25,
        }}
      />
    ) : null}
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${force}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

// Flash blanc d'un instant.
export const Flash: React.FC<{
  readonly a: number;
  readonly couleur?: string;
}> = ({ a, couleur = "#fff" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - a, [0, 1, 7], [0, 0.85, 0], SERRE);
  return o > 0 ? (
    <AbsoluteFill style={{ backgroundColor: couleur, opacity: o }} />
  ) : null;
};

// Alarme rouge qui clignote (le compteur de Léa qui chute).
export const Alarme: React.FC<{ readonly de: number; readonly a: number }> = ({
  de,
  a,
}) => {
  const frame = useCurrentFrame();
  if (frame < de || frame > a) {
    return null;
  }
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse, rgba(255,0,40,0) 40%, rgba(255,0,40,0.55) 100%)",
        opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 4)),
      }}
    />
  );
};

// Étiquette de présentation d'un perso (« KARIM, 29 ANS »).
export const Etiquette: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly delai?: number;
  readonly children: React.ReactNode;
  readonly couleur?: string;
}> = ({ x, y, delai = 0, children, couleur = NEON.jaune }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delai);
  // Petit « whip » quand l'étiquette arrive.
  const son = (
    <Audio
      name="Pop étiquette"
      src="https://remotion.media/whip.wav"
      from={Math.max(0, delai)}
      volume={0.2}
    />
  );
  if (frame < delai) {
    return son;
  }
  return (
    <>
      {son}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: "translateX(-50%)",
          scale: String(pop),
          padding: "10px 26px",
          borderRadius: 16,
          backgroundColor: couleur,
          color: SOMBRE,
          fontFamily: policeTitre,
          fontWeight: 900,
          fontSize: 40,
          whiteSpace: "nowrap",
          boxShadow: "0 8px 0 rgba(0,0,0,0.25)",
          rotate: "-3deg",
        }}
      >
        {children}
      </div>
    </>
  );
};

// Tampon qui s'écrase.
export const Tampon: React.FC<{
  readonly a: number;
  readonly x: number;
  readonly y: number;
  readonly couleur?: string;
  readonly children: React.ReactNode;
}> = ({ a, x, y, couleur = NEON.rouge, children }) => {
  const frame = useCurrentFrame();
  const t = frame - a;
  // Coup sourd quand le tampon s'écrase.
  const son = (
    <Audio
      name="Tampon"
      src="https://remotion.media/whip.wav"
      from={Math.max(0, a)}
      volume={0.3}
    />
  );
  if (t < 0) {
    return son;
  }
  return (
    <>
      {son}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: "translate(-50%, -50%)",
          padding: "8px 34px",
          border: `9px solid ${couleur}`,
          borderRadius: 18,
          color: couleur,
          backgroundColor: "rgba(255,255,255,0.92)",
          fontFamily: policeTitre,
          fontWeight: 900,
          fontSize: 76,
          rotate: "-9deg",
          scale: String(interpolate(t, [0, 4, 7], [3, 0.9, 1], SERRE)),
          opacity: interpolate(t, [0, 3], [0, 1], SERRE),
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </div>
    </>
  );
};

// Téléphone géant (appli de rencontre, mail de licenciement…).
export const Telephone: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly delai?: number;
  readonly s?: number;
  readonly children: React.ReactNode;
}> = ({ x, y, delai = 0, s = 1, children }) => {
  const frame = useCurrentFrame();
  const monte = interpolate(frame - delai, [0, 12], [700, 0], {
    ...SERRE,
    easing: Easing.out(Easing.back(1.2)),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x - 230 * s,
        top: y - 440 * s + monte,
        width: 460,
        height: 880,
        scale: String(s),
        transformOrigin: "0 0",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 64,
          backgroundColor: "#151622",
          boxShadow: "0 30px 60px rgba(0,0,0,0.4)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 22,
          right: 22,
          bottom: 22,
          borderRadius: 46,
          overflow: "hidden",
          backgroundColor: "#f6f3fb",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          left: 180,
          top: 34,
          width: 100,
          height: 26,
          borderRadius: 13,
          backgroundColor: "#151622",
        }}
      />
    </div>
  );
};

// Profil d'appli de rencontre : le chiffre en guise de photo.
export const Profil: React.FC<{
  readonly prenom: string;
  readonly chiffre: string;
  readonly couleur: string;
  readonly demandes: number;
  readonly mention?: string;
}> = ({ prenom, chiffre, couleur, demandes, mention }) => {
  const frame = useCurrentFrame();
  const n = Math.min(
    demandes,
    Math.floor(interpolate(frame, [10, 50], [0, demandes], SERRE)),
  );
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: policeTitre,
      }}
    >
      <div
        style={{
          marginTop: 70,
          fontWeight: 900,
          fontSize: 36,
          color: "#ff5fa2",
        }}
      >
        ♥ match
      </div>
      <div
        style={{
          marginTop: 24,
          width: 360,
          height: 360,
          borderRadius: 30,
          backgroundColor: "#11121b",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: policeChiffres,
          fontWeight: 800,
          fontSize: chiffre.length > 4 ? 84 : 130,
          color: couleur,
          textShadow: `0 0 18px ${couleur}`,
        }}
      >
        {chiffre}
      </div>
      <div
        style={{ marginTop: 20, fontWeight: 900, fontSize: 46, color: SOMBRE }}
      >
        {prenom}
      </div>
      <div
        style={{
          marginTop: 18,
          padding: "10px 24px",
          borderRadius: 30,
          backgroundColor: "#ff5fa2",
          color: "#fff",
          fontWeight: 900,
          fontSize: 34,
        }}
      >
        {n} demandes en mariage
      </div>
      {mention ? (
        <div
          style={{
            marginTop: 16,
            fontWeight: 800,
            fontSize: 28,
            color: "#7f8c8d",
          }}
        >
          {mention}
        </div>
      ) : null}
    </div>
  );
};

// Diapo de PowerPoint.
export const Diapo: React.FC<{
  readonly delai?: number;
  readonly titre: string;
  readonly numero: string;
  readonly lignes: readonly string[];
}> = ({ delai = 0, titre, numero, lignes }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delai);
  return (
    <div
      style={{
        position: "absolute",
        left: 360,
        top: 120,
        width: 1200,
        height: 675,
        backgroundColor: "#fbfbf8",
        borderRadius: 12,
        boxShadow: "0 30px 0 rgba(0,0,0,0.25)",
        scale: String(pop),
        overflow: "hidden",
        fontFamily: policeTitre,
      }}
    >
      <div
        style={{
          height: 120,
          backgroundColor: "#c0392b",
          color: "#fff",
          fontWeight: 900,
          fontSize: 58,
          display: "flex",
          alignItems: "center",
          paddingLeft: 50,
        }}
      >
        {titre}
      </div>
      {lignes.map((l, i) => (
        <div
          key={l}
          style={{
            margin: "34px 60px 0",
            fontWeight: 800,
            fontSize: 46,
            color: SOMBRE,
            opacity: interpolate(
              frame - delai - 8 - i * 6,
              [0, 6],
              [0, 1],
              SERRE,
            ),
          }}
        >
          • {l}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          right: 40,
          bottom: 26,
          fontWeight: 900,
          fontSize: 40,
          color: "#c0392b",
        }}
      >
        {numero}
      </div>
    </div>
  );
};

// Carnet où s'écrit une liste.
export const Carnet: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly lignes: readonly { readonly texte: string; readonly a: number }[];
}> = ({ x, y, lignes }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 560,
        padding: "40px 40px 40px 90px",
        backgroundColor: "#fffdf2",
        borderRadius: 18,
        boxShadow: "0 20px 0 rgba(0,0,0,0.2)",
        scale: String(pop),
        rotate: "-4deg",
        backgroundImage:
          "repeating-linear-gradient(transparent 0 66px, #c9e3f2 66px 70px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 0,
          bottom: 0,
          width: 4,
          backgroundColor: "#ff9aa2",
        }}
      />
      {lignes.map((l) => {
        const n = Math.floor(
          interpolate(frame - l.a, [0, 14], [0, l.texte.length], SERRE),
        );
        return (
          <div
            key={l.texte}
            style={{
              fontFamily: policeTitre,
              fontWeight: 800,
              fontSize: 46,
              lineHeight: "70px",
              color: "#2c4f8c",
            }}
          >
            {l.texte.slice(0, n)}
          </div>
        );
      })}
    </div>
  );
};

// Carte d'abonnement : le nom et le @ de TA chaîne (src/chaine.ts), puis un gros bouton « S'abonner » cliqué
// par un curseur à l'image « clic ». Option pour la scène « Abonne-toi » : <CTA clic={…} /> dans les children de la scène.
export const CTA: React.FC<{
  readonly clic: number;
  readonly nom?: string;
  readonly arrobase?: string;
  readonly pastille?: string;
}> = ({ clic, nom = NOM_CHAINE, arrobase = ARROBASE, pastille = PASTILLE }) => {
  const frame = useCurrentFrame();
  const { width: W, height: Hc } = useVideoConfig();
  const haut = Hc > W ? 620 : 210;
  const bouton = Hc > W ? 900 : 480;
  const pop = usePop(2);
  const abonne = frame >= clic;
  const enfonce = interpolate(
    frame,
    [clic - 2, clic, clic + 4],
    [1, 0.9, 1],
    SERRE,
  );
  const curseur = interpolate(frame, [4, clic], [0, 1], {
    ...SERRE,
    easing: Easing.inOut(Easing.cubic),
  });
  const cloche = abonne
    ? Math.sin((frame - clic) * 1.2) *
      interpolate(frame, [clic, clic + 25], [22, 0], SERRE)
    : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "rgba(10, 10, 20, 0.62)" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: haut,
          display: "flex",
          justifyContent: "center",
          scale: String(pop),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 30,
            padding: "24px 40px",
            borderRadius: 30,
            backgroundColor: "#fdfcf8",
            boxShadow: "0 16px 0 rgba(0,0,0,0.3)",
          }}
        >
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: "#11121b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: policeChiffres,
              fontWeight: 800,
              fontSize: 52,
              color: NEON.jaune,
              textShadow: `0 0 12px ${NEON.jaune}`,
            }}
          >
            {pastille}
          </div>
          <div style={{ fontFamily: policeTitre }}>
            <div style={{ fontWeight: 900, fontSize: 60, color: SOMBRE }}>
              {nom}
            </div>
            <div style={{ fontWeight: 800, fontSize: 34, color: "#7f8c8d" }}>
              {arrobase}
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: (W - 700) / 2,
          top: bouton,
          width: 700,
          height: 170,
          borderRadius: 85,
          backgroundColor: abonne ? "#d9d6de" : "#e62e2e",
          boxShadow: "0 16px 0 rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          fontFamily: policeTitre,
          fontWeight: 900,
          fontSize: 82,
          color: abonne ? SOMBRE : "#fff",
          scale: String(pop * enfonce),
        }}
      >
        <svg
          width={76}
          height={82}
          viewBox="0 0 90 96"
          style={{ rotate: `${cloche}deg` }}
        >
          <path
            d="M45 8 Q72 8 74 44 L76 66 L86 78 L4 78 L14 66 L16 44 Q18 8 45 8 Z"
            fill={abonne ? SOMBRE : "#fff"}
          />
          <circle cx={45} cy={86} r={9} fill={abonne ? SOMBRE : "#fff"} />
        </svg>
        {abonne ? "ABONNÉ ✓" : "S'ABONNER"}
      </div>
      <svg
        width={100}
        height={126}
        viewBox="0 0 120 150"
        style={{
          position: "absolute",
          left: interpolate(curseur, [0, 1], [W - 220, W / 2 + 120]),
          top: interpolate(curseur, [0, 1], [Hc + 20, bouton + 110]),
          scale: String(enfonce),
        }}
      >
        <path
          d="M10 6 L10 116 L38 90 L58 140 L80 130 L60 82 L100 82 Z"
          fill="#fff"
          stroke={SOMBRE}
          strokeWidth={9}
          strokeLinejoin="round"
        />
      </svg>
      <Audio
        name="Clic"
        src="https://remotion.media/mouse-click.wav"
        from={clic}
        volume={0.6}
      />
    </AbsoluteFill>
  );
};

// Aperçu de la carte d'abonnement sur un fond de nuit (composition « CarteAbonnement » de src/Root.tsx) :
// npx remotion still src/index.ts CarteAbonnement out/controle/carte-abonnement.png --frame=20 --gl=angle
export const ApercuCarteAbonnement: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#1b2340, #3a2f55)" }}>
    <CTA clic={30} />
  </AbsoluteFill>
);

// Bruitage ponctuel.
export const Bruit: React.FC<{
  readonly nom: string;
  readonly a: number;
  readonly volume?: number;
}> = ({ nom, a, volume = 0.4 }) => (
  <Audio
    name={nom}
    src={`https://remotion.media/${nom}.wav`}
    from={Math.max(0, a)}
    volume={volume}
  />
);

// Voix de la scène.
export const Voix: React.FC<{ readonly src: string }> = ({ src }) => (
  <Audio name="Voix" src={staticFile(src)} />
);
