import { Audio } from "@remotion/media";
import { AbsoluteFill, getStaticFiles, interpolate, random, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { SERRE } from "../theme";
import { CHUTE, dureeScene } from "../timing";
import { Plan, SousTitres, useScene, Voix } from "./Fx";
import { NEON, nombre, policeTitre } from "./style";

// Briques communes aux épisodes « sur ton front » (Shorts 9:16 et vidéos longues).

type Caption = { readonly text: string; readonly startMs: number; readonly endMs: number };
export type VoixScene = { readonly src: string; readonly durationInSeconds: number; readonly captions: readonly Caption[] };

// Habillage d'une scène : plan dynamique, sous-titres, voix.
export const Base: React.FC<{
  readonly v: VoixScene;
  readonly secousses?: readonly number[];
  readonly punchs?: boolean;
  readonly children: React.ReactNode;
}> = ({ v, secousses = [], punchs = true, children }) => {
  const { b } = useScene(v);
  return (
    <AbsoluteFill>
      <Plan punchs={punchs ? b.slice(1) : []} secousses={secousses} coupes={punchs}>
        {children}
      </Plan>
      <SousTitres blocs={v.captions} motParMot />
      <Voix src={v.src} />
    </AbsoluteFill>
  );
};

// Position du visage d'un perso placé avec <Ici x y s>.
export const visage = (x: number, y: number, s: number) => [x, y - 768 * s] as const;

// Compteur qui défile d'un nombre à l'autre entre deux images.
export const compte = (frame: number, de: number, a: number, debut: number, fin: number) => nombre(interpolate(frame, [debut, fin], [de, a], SERRE));

// Chiffres qui défilent comme une machine à sous.
export const defile = (frame: number, graine: string, max = 40000) => nombre(random(`${graine}${Math.floor(frame / 2)}`) * max);

// Gros mot dans un cadre néon (barré si besoin).
export const Mot: React.FC<{ readonly a: number; readonly x: number; readonly y: number; readonly couleur: string; readonly barre?: boolean; readonly taille?: number; readonly children: React.ReactNode }> = ({
  a,
  x,
  y,
  couleur,
  barre = false,
  taille = 74,
  children,
}) => {
  const frame = useCurrentFrame();
  const t = frame - a;
  if (t < 0) {
    return null;
  }
  const s = interpolate(t, [0, 5, 9], [0.4, 1.12, 1], SERRE);
  const trait = interpolate(t, [8, 16], [0, 100], SERRE);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%, -50%)",
        scale: String(s),
        padding: "14px 40px",
        borderRadius: 24,
        backgroundColor: "rgba(17,18,27,0.9)",
        border: `5px solid ${couleur}`,
        fontFamily: policeTitre,
        fontWeight: 900,
        fontSize: taille,
        color: couleur,
        whiteSpace: "nowrap",
        textShadow: `0 0 16px ${couleur}`,
      }}
    >
      {children}
      {barre ? <div style={{ position: "absolute", left: 20, top: "52%", height: 12, width: `calc(${trait}% - 40px)`, backgroundColor: NEON.rouge, borderRadius: 6 }} /> : null}
    </div>
  );
};

// Premier plan qui cache le bas des persos (comptoir, table…), dans les coordonnées du décor.
export const PremierPlan: React.FC<{ readonly x: number; readonly l: number; readonly y?: number; readonly couleur?: string; readonly largeurMonde?: number }> = ({
  x,
  l,
  y = 700,
  couleur = "#8a6a4f",
  largeurMonde = 1920,
}) => (
  <svg width={largeurMonde} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <rect x={x} y={y} width={l} height={1080 - y} fill={couleur} />
    <rect x={x} y={y - 20} width={l} height={30} rx={8} fill="#fff" opacity={0.25} />
  </svg>
);

// Un objet qui s'envole (bonnet, casquette…), dessiné par `children` dans une boîte 300×300.
export const Envol: React.FC<{ readonly a: number; readonly x: number; readonly y: number; readonly vx?: number; readonly children: React.ReactNode }> = ({ a, x, y, vx = 34, children }) => {
  const frame = useCurrentFrame();
  const t = frame - a;
  if (t < 0) {
    return null;
  }
  return (
    <div style={{ position: "absolute", left: x + t * vx - 150, top: y - t * 22 + t * t * 1.3 - 150, width: 300, height: 300, rotate: `${t * 20}deg` }}>
      {children}
    </div>
  );
};

// Assemble les scènes d'un épisode, avec la musique de fond.
export type ListeScenes = readonly { readonly id: string; readonly C: React.FC; readonly extra?: number }[];

export const dureeEpisode = (scenes: ListeScenes, voix: Record<string, VoixScene>, fps: number) =>
  scenes.reduce((t, s, i) => t + dureeScene(voix[s.id], fps, (s.extra ?? 0.35) + (i === scenes.length - 1 ? CHUTE - 0.35 : 0)), 0);

export const Episode: React.FC<{
  readonly scenes: ListeScenes;
  readonly voix: Record<string, VoixScene>;
  readonly musique: string;
  readonly volume?: number;
  readonly debutMusique?: number; // secondes à sauter au début du morceau
}> = ({ scenes, voix, musique, volume = 0.3, debutMusique = 0 }) => {
  const { fps } = useVideoConfig();
  let t = 0;
  const places = scenes.map((s, i) => {
    const d = dureeScene(voix[s.id], fps, (s.extra ?? 0.35) + (i === scenes.length - 1 ? CHUTE - 0.35 : 0));
    const p = { ...s, from: t, d };
    t += d;
    return p;
  });
  const total = t;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Track name="Scènes">
        {places.map(({ id, C, from, d }) => (
          <Sequence key={id} name={id} from={from} durationInFrames={d}>
            <C />
          </Sequence>
        ))}
      </Track>
      <Track name="Musique">
        {/* sans fichier de musique (public/<musique> absent), la vidéo se rend quand même, sans musique */}
        {getStaticFiles().some((f) => f.name === musique) ? (
        <Audio
          src={staticFile(musique)}
          trimBefore={Math.round(debutMusique * fps)}
          loop
          volume={(f) => volume * interpolate(f, [0, 8, total - 30, total], [0, 1, 1, 0], SERRE)}
        />
        ) : null}
      </Track>
    </AbsoluteFill>
  );
};
