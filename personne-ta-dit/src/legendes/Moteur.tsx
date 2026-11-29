import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SERRE, debutsBlocs } from "../theme";
import { NUIT, policeLegende } from "./Kandicha";

// Moteur commun des épisodes « légendes ».
// RÈGLE DE RENDU : tout le décor d'un plan est UN SEUL <svg> de taille fixe (1080×1920) ; la caméra (déplacement, zoom,
// coups de zoom, secousses) passe uniquement par sa `viewBox`. Pas de transformation CSS sur le décor : avec les grands
// décors, elle produisait des images cassées (bandes répétées).

export type Bloc = { readonly text: string; readonly startMs: number; readonly endMs: number };
export type SceneVoix = { readonly src: string; readonly durationInSeconds: number; readonly captions: readonly Bloc[] };

// Image de début de chaque sous-titre + numéro du sous-titre en cours.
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
  return { b, i, frame, depuis: frame - b[i] };
};

const SousTitres: React.FC<{ readonly blocs: readonly Bloc[] }> = ({ blocs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const actif = blocs.find((bl) => ms >= bl.startMs && ms < bl.endMs) ?? (ms >= blocs[blocs.length - 1].endMs ? blocs[blocs.length - 1] : null);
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
        fontSize: 88,
        letterSpacing: 2,
        lineHeight: 1.12,
        color: NUIT.texte,
        WebkitTextStroke: "14px #05070f",
        paintOrder: "stroke fill",
        textShadow: "0 6px 26px rgba(0,0,0,0.9)",
        scale: String(interpolate(depuis, [0, 3, 6], [0.82, 1.06, 1], SERRE)),
      }}
    >
      {actif.text.split(/(\*[^*]+\*)/).map((m, k) =>
        m.startsWith("*") ? (
          <span key={k} style={{ color: NUIT.rouge }}>
            {m.slice(1, -1)}
          </span>
        ) : (
          <span key={k}>{m}</span>
        ),
      )}
    </div>
  );
};

export type Camera = { readonly x?: number; readonly y?: number; readonly z?: number };

// Un plan : décor SVG vu par une caméra (`x`, `y` = point du décor au centre de l'écran, `z` = zoom),
// avec un petit coup de zoom au début de chaque sous-titre, des secousses et un flash rouge facultatifs,
// la voix de la scène et ses sous-titres.
export const Cadre: React.FC<{
  readonly scene: SceneVoix;
  readonly nom: string;
  readonly camera?: Camera;
  readonly fond?: string;
  readonly secousses?: readonly number[];
  readonly flash?: number;
  readonly noir?: number;
  readonly vignette?: number;
  readonly children: React.ReactNode;
}> = ({ scene, nom, camera = {}, fond = "#0a0e1f", secousses = [], flash, noir = 0, vignette = 0.6, children }) => {
  const { b, frame } = useBlocs(scene);
  let punch = 1;
  b.forEach((p) => {
    const t = frame - p;
    if (t >= 0 && t < 7) {
      punch += Math.sin((t / 7) * Math.PI) * 0.035;
    }
  });
  let dx = 0;
  let dy = 0;
  secousses.forEach((sec) => {
    const t = frame - sec;
    if (t >= 0 && t < 12) {
      const amorti = 1 - t / 12;
      dx += Math.sin(t * 2.7) * 28 * amorti;
      dy += Math.cos(t * 3.3) * 18 * amorti;
    }
  });
  const z = (camera.z ?? 1) * punch;
  const cx = (camera.x ?? 540) + dx / z;
  const cy = (camera.y ?? 960) + dy / z;
  const eclat = flash === undefined ? 0 : interpolate(frame, [flash, flash + 2, flash + 10], [0, 0.5, 0], SERRE);
  return (
    <AbsoluteFill style={{ background: fond, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox={`${cx - 540 / z} ${cy - 960 / z} ${1080 / z} ${1920 / z}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {children}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, transparent 42%, rgba(0,0,0,${vignette}) 100%)` }} />
      <AbsoluteFill style={{ background: NUIT.rouge, opacity: eclat }} />
      <AbsoluteFill style={{ background: "#000", opacity: noir }} />
      <Audio name={`Voix ${nom}`} src={staticFile(scene.src)} />
      <SousTitres blocs={scene.captions} />
    </AbsoluteFill>
  );
};

// Interpolation bornée, raccourci.
export const entre = (frame: number, de: number, a: number, v0: number, v1: number) => interpolate(frame, [de, Math.max(a, de + 1)], [v0, v1], SERRE);
