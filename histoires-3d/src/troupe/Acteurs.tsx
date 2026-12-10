import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SERRE } from "../theme";
import { NEON, policeChiffres } from "../front/style";

// La troupe en « acteurs » : poses détourées générées une fois dans ChatGPT (public/troupe/poses/<pose>.png,
// 1024×1536, fond transparent), posées et animées dans les décors de l'atelier.

// Repère de chaque pose : centre du front (pixels de l'image) et largeur du front (pour la taille du chiffre).
export type PoseInfo = { readonly front: readonly [number, number]; readonly largeurFront: number };

export const POSES: Record<string, PoseInfo> = {
  "lucas-aveu": { front: [513, 133], largeurFront: 160 },
  "lucas-frime": { front: [528, 118], largeurFront: 160 },
  "lucas-gene": { front: [513, 124], largeurFront: 160 },
  "lucas-joie": { front: [513, 123], largeurFront: 160 },
  "lucas-panique": { front: [513, 132], largeurFront: 160 },
  "lucas-pleure": { front: [513, 131], largeurFront: 160 },
  "lucas-poches": { front: [513, 125], largeurFront: 160 },
  "lucas-timide": { front: [513, 131], largeurFront: 160 },
  "camille-bras": { front: [510, 178], largeurFront: 170 },
  "camille-cafe": { front: [515, 176], largeurFront: 170 },
  "camille-choc": { front: [515, 170], largeurFront: 170 },
  "camille-fuit": { front: [515, 176], largeurFront: 170 },
  "camille-levre": { front: [505, 178], largeurFront: 170 },
  "camille-sourire": { front: [515, 176], largeurFront: 170 },
  "camille-pointe": { front: [510, 178], largeurFront: 170 },
  "greg-assiettes": { front: [513, 100], largeurFront: 170 },
  "greg-gene": { front: [513, 100], largeurFront: 170 },
};

export type Chiffre = { readonly texte: string; readonly couleur?: string; readonly eclat?: number; readonly des?: number };

// Le chiffre lumineux, en pixels de l'image de la pose.
const ChiffreFront: React.FC<{ readonly c: Chiffre; readonly info: PoseInfo; readonly t: number }> = ({ c, info, t }) => {
  if (c.des !== undefined && t < c.des) {
    return null;
  }
  const couleur = c.couleur ?? NEON.rouge;
  const taille = info.largeurFront * 0.32;
  const pop = c.des === undefined ? 1 : interpolate(t - c.des, [0, 4, 8], [0.3, 1.2, 1], SERRE);
  const eclat = c.eclat ?? 0;
  return (
    <div
      style={{
        position: "absolute",
        left: info.front[0],
        top: info.front[1],
        transform: "translate(-50%, -50%)",
        scale: String(pop * (1 + (eclat > 0 ? Math.sin(t / 4) * 0.04 * eclat : 0))),
        padding: `${taille * 0.1}px ${taille * 0.38}px`,
        borderRadius: taille * 0.36,
        backgroundColor: "rgba(17,18,27,0.93)",
        border: `${Math.max(3, taille * 0.08)}px solid ${couleur}`,
        boxShadow: `0 0 ${taille * (0.6 + eclat)}px ${couleur}${eclat > 0 ? "dd" : "88"}`,
        fontFamily: policeChiffres,
        fontWeight: 800,
        fontSize: taille,
        lineHeight: 1.12,
        color: couleur,
        textShadow: `0 0 ${taille * 0.25}px ${couleur}`,
        whiteSpace: "nowrap",
      }}
    >
      {c.texte}
    </div>
  );
};

// Un acteur : x = centre, y = bas de l'image (les pieds), h = hauteur affichée de l'image entière.
export const Acteur: React.FC<{
  readonly pose: string;
  readonly x: number;
  readonly y: number;
  readonly h: number;
  readonly chiffre?: Chiffre;
  readonly parle?: boolean;
  readonly miroir?: boolean;
  readonly entree?: { readonly a: number; readonly de: "gauche" | "droite" | "bas" };
  readonly coup?: number; // image d'un petit sursaut (réaction)
  readonly apparition?: number; // image d'arrivée à l'écran : petit « pop » avec rebond
  readonly phase?: number;
  readonly marche?: boolean;
}> = ({ pose, x, y, h, chiffre, parle = false, miroir = false, entree, coup, phase = 0, marche = false, apparition }) => {
  const frame = useCurrentFrame();
  const f = frame + phase;
  const info = POSES[pose] ?? { front: [512, 200], largeurFront: 150 };
  const s = h / 1536;
  // Respiration lente, petit balancement ; quand il parle, la tête dodeline et le corps rebondit.
  // En parlant : rebond franc, tête qui dodeline et léger écrasement/étirement à chaque syllabe.
  const respire = 1 + Math.sin(f / 14) * 0.01 + (parle ? Math.sin(f * 0.95) * 0.022 : 0);
  const balance = Math.sin(f / 23) * 0.8 + (parle ? Math.sin(f / 3.6) * 2.6 : 0);
  const rebond = parle ? -Math.abs(Math.sin(f / 3.2)) * 16 : marche ? -Math.abs(Math.sin(f / 3)) * 14 : 0;
  let dx = 0;
  let dy = 0;
  if (entree) {
    const k = interpolate(frame - entree.a, [0, 12], [1, 0], { ...SERRE, easing: Easing.out(Easing.back(1.4)) });
    if (entree.de === "gauche") {
      dx = -k * 900;
    } else if (entree.de === "droite") {
      dx = k * 900;
    } else {
      dy = k * 1200;
    }
  }
  const sursaut =
    (coup === undefined ? 1 : interpolate(frame - coup, [0, 3, 9], [1, 1.1, 1], SERRE)) *
    (apparition === undefined ? 1 : interpolate(frame - apparition, [0, 5, 10], [0.86, 1.06, 1], SERRE));
  return (
    <div
      style={{
        position: "absolute",
        left: x - (1024 * s) / 2 + dx,
        top: y - 1536 * s + rebond + dy,
        width: 1024,
        height: 1536,
        transformOrigin: "0 0",
        scale: String(s),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 97%",
          transform: `rotate(${balance}deg) scale(${(miroir ? -1 : 1) * sursaut}, ${respire * sursaut})`,
        }}
      >
        <Img src={staticFile(`troupe/poses/${pose}.png`)} style={{ width: 1024, height: 1536, display: "block" }} />
        {chiffre ? (
          <div style={{ position: "absolute", inset: 0, transform: miroir ? "scaleX(-1)" : undefined }}>
            <ChiffreFront c={chiffre} info={miroir ? { ...info, front: [1024 - info.front[0], info.front[1]] } : info} t={frame} />
          </div>
        ) : null}
      </div>
    </div>
  );
};

// Caméra sur une scène composée en 1080×1920 : centre (cx, cy) et zoom, interpolés entre des clés.
export const Camera: React.FC<{
  readonly cles: readonly (readonly [number, number, number, number])[];
  readonly secousses?: readonly number[];
  readonly children: React.ReactNode;
}> = ({ cles, secousses = [], children }) => {
  const frame = useCurrentFrame();
  const t = cles.map((c) => c[0]);
  const lisse = { ...SERRE, easing: Easing.inOut(Easing.cubic) };
  const val = (k: 1 | 2 | 3) => (cles.length === 1 ? cles[0][k] : interpolate(frame, t, cles.map((c) => c[k]), lisse));
  // Coupe franche : à chaque clé, la caméra « saute » (petit coup de zoom qui se pose).
  const derniere = Math.max(...t.filter((x) => x <= frame), 0);
  const coup = interpolate(frame - derniere, [0, 6], [1.05, 1], SERRE);
  const z = Math.max(1, val(3)) * coup;
  const cx = Math.min(Math.max(val(1), 540 / z), 1080 - 540 / z);
  const cy = Math.min(Math.max(val(2), 960 / z), 1920 - 960 / z);
  let dx = 0;
  let dy = 0;
  secousses.forEach((a) => {
    const u = frame - a;
    if (u >= 0 && u < 14) {
      const amorti = 1 - u / 14;
      dx += Math.sin(u * 2.7) * 24 * amorti;
      dy += Math.cos(u * 3.3) * 14 * amorti;
    }
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#111" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 - cx * z + dx}px, ${960 - cy * z + dy}px) scale(${z})` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Décor flouté derrière les acteurs (comme une faible profondeur de champ).
export const Flou: React.FC<{ readonly force?: number; readonly children: React.ReactNode }> = ({ force = 4, children }) => (
  <AbsoluteFill style={{ filter: `blur(${force}px) saturate(0.9) brightness(0.97)` }}>{children}</AbsoluteFill>
);
