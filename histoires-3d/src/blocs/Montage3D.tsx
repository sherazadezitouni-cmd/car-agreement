import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bruit, Voix } from "../front/Fx";
import type { VoixScene } from "../front/Scene";
import { SERRE } from "../theme";
import { SousTitresCentre } from "../troupe/Kit";
import { SousTitresMots } from "../troupe/SousTitresMots";
import { FondChoc } from "../troupe/Montage";
import { Cam } from "./Decors";
import type { DefPerso } from "./troupe";
import { assise, type NomPose, type Pose, POSES_BLOCS, type V3 } from "./poses";
import type { Expr } from "./dessins";
import { type Objet, Perso } from "./Perso";
import { policeAnton } from "../troupe/Kit";
import { Scene3D } from "./Scene3D";

// Montage des Shorts en blocs : une scène 3D par scène de voix, des plans de caméra à coupes franches
// (coup de zoom, coupe fouettée, secousse, fond de choc), sous-titres au centre et voix.

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

export type Cadre = { readonly pos: V3; readonly cible: V3; readonly fov: number };

// Centre de la tête d'un perso (debout ou assis), légèrement en avant.
export const tete = (d: DefPerso, p: V3, r: number, assis = false): V3 => [p[0] + Math.sin(r) * 0.05, (assis ? 2.08 : 2.53) * d.echelle + p[1], p[2] + Math.cos(r) * 0.05];

// Les deux joues (point de départ des larmes).
export const joues = (d: DefPerso, p: V3, r: number, assis = false): V3[] => {
  const h = tete(d, p, r, assis);
  const e = d.echelle;
  const av: V3 = [Math.sin(r), 0, Math.cos(r)];
  const co: V3 = [Math.cos(r), 0, -Math.sin(r)];
  return [-1, 1].map((k) => add(add(add(h, av, 0.56 * e), co, 0.27 * e * k), [0, -0.2 * e, 0]));
};

// Caméra face à une tête : distance, hauteur, décalage latéral, hauteur visée.
export const face = (h: V3, r: number, dist: number, haut = 0.3, lat = 0, vise = 0.1, fov = 36): Cadre => {
  const av: V3 = [Math.sin(r), 0, Math.cos(r)];
  const co: V3 = [Math.cos(r), 0, -Math.sin(r)];
  return { pos: add(add(add(h, av, dist), [0, haut, 0]), co, lat), cible: add(h, [0, vise, 0]), fov };
};

export type Plan3D = {
  readonly a: number;
  readonly cadre: Cadre;
  readonly fin?: Cadre; // cadre d'arrivée (travelling) ; sinon légère avancée vers la cible
  readonly choc?: readonly [string, string];
  readonly secousse?: boolean;
  readonly punchs?: readonly number[];
  readonly fouet?: "gauche" | "droite" | "non";
  readonly pousse?: number;
};

const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export const SceneBlocs: React.FC<{
  readonly v: VoixScene;
  readonly plans: readonly Plan3D[];
  readonly monde: (plan: number, frame: number) => React.ReactNode;
  readonly sousY?: number;
  readonly sansSousTitres?: boolean; // vidéos longues : jamais de sous-titres
  readonly sousTaille?: number; // taille des sous-titres mot à mot (128 par défaut)
  readonly coupesNettes?: boolean; // coupes franches : ni glissé ni flou au changement de plan (La Tour ép. 6+)
  readonly children?: React.ReactNode;
}> = ({ v, plans, monde, sousY = 1300, sansSousTitres = false, sousTaille, coupesNettes = false, children }) => {
  const frame = useCurrentFrame();
  const i = plans.reduce((dernier, p, k) => (frame >= p.a ? k : dernier), 0);
  const p = plans[i];
  const fin = i + 1 < plans.length ? plans[i + 1].a : p.a + 120;
  const t = frame - p.a;
  const k = interpolate(frame, [p.a, Math.max(p.a + 1, fin)], [0, 1], { ...SERRE, easing: Easing.inOut(Easing.quad) });
  let pos: V3;
  let cible: V3;
  if (p.fin) {
    pos = mix(p.cadre.pos, p.fin.pos, k);
    cible = mix(p.cadre.cible, p.fin.cible, k);
  } else {
    pos = mix(p.cadre.pos, p.cadre.cible, k * (p.pousse ?? 0.08));
    cible = p.cadre.cible;
  }
  const punch = (p.punchs ?? []).reduce((acc, a) => acc * interpolate(frame - a, [0, 3, 10], [1, 1.08, 1], SERRE), 1);
  const sens = coupesNettes ? "non" : p.fouet ?? (i % 2 === 0 ? "gauche" : "droite");
  const fouet = i === 0 || sens === "non" ? 0 : interpolate(t, [0, 6], [sens === "gauche" ? -260 : 260, 0], { ...SERRE, easing: Easing.out(Easing.cubic) });
  const flou = i === 0 || sens === "non" ? 0 : interpolate(t, [0, 6], [12, 0], SERRE);
  const u = p.secousse ? t : 99;
  const amorti = u >= 0 && u < 14 ? 1 - u / 14 : 0;
  // décalage du glissé / de la secousse, compensé par l'agrandissement : jamais de bord noir
  const tx = fouet + Math.sin(u * 2.7) * 24 * amorti;
  const ty = Math.cos(u * 3.3) * 14 * amorti;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <AbsoluteFill style={{ translate: `${tx}px ${ty}px`, filter: flou > 0.3 ? `blur(${flou}px)` : undefined, scale: String(punch * Math.max(fouet !== 0 || amorti > 0 ? 1.08 : 1, 1 + (2 * Math.abs(tx) + 24) / 1080, 1 + (2 * Math.abs(ty) + 24) / 1920)) }}>
        {p.choc ? <FondChoc clair={p.choc[0]} fonce={p.choc[1]} /> : null}
        <Scene3D cible={cible}>
          <Cam pos={pos} cible={cible} fov={p.cadre.fov} />
          {monde(i, frame)}
        </Scene3D>
      </AbsoluteFill>
      {plans.map((q, n) => (n > 0 && q.fouet !== "non" ? <Bruit key={n} nom="whoosh" a={q.a} volume={0.12} /> : null))}
      {plans.flatMap((q, n) => (q.punchs ?? []).map((a, j) => <Bruit key={`${n}-${j}`} nom="whip" a={a} volume={0.16} />))}
      {children}
      {sansSousTitres ? null : "mots" in v && Array.isArray((v as { mots?: unknown }).mots) ? (
        <SousTitresMots mots={(v as unknown as { mots: { w: string; s: number; e: number }[] }).mots} legendes={v.captions} y={sousY} taille={sousTaille} />
      ) : (
        <SousTitresCentre blocs={v.captions} y={sousY} />
      )}
      <Voix src={v.src} />
    </AbsoluteFill>
  );
};

// ───────────── Acteurs (raccourci pour les épisodes) ─────────────

export type Acteur = {
  readonly d: DefPerso;
  readonly p: V3;
  readonly r: number;
  readonly assis?: boolean;
  readonly couche?: boolean; // allongé sur le dos (tête vers -z)
  readonly pose?: NomPose | Pose;
  readonly expr?: Expr;
  readonly parle?: boolean;
  readonly marche?: boolean;
  readonly vitesseMarche?: number;
  readonly objet?: Objet;
  readonly regard?: readonly [number, number];
  readonly tourne?: number;
  readonly larmes?: boolean;
  readonly rouges?: boolean;
  readonly phase?: number;
  readonly saut?: number;
};

export const A: React.FC<{ readonly a: Acteur }> = ({ a }) => {
  const pose = a.pose ?? "repos";
  const p = a.assis ? assise(pose) : typeof pose === "string" ? POSES_BLOCS[pose] : pose;
  const perso = (
    <Perso
      d={a.d}
      p={a.couche ? [0, 0, 0] : a.p}
      rotY={a.couche ? 0 : a.r}
      pose={p}
      expr={a.expr}
      parle={a.parle}
      marche={a.marche}
      vitesseMarche={a.vitesseMarche}
      objet={a.objet ?? null}
      regard={a.regard}
      tourne={a.tourne}
      larmes={a.larmes}
      yeuxRouges={a.rouges}
      police={policeAnton}
      phase={a.phase}
      saut={a.saut}
    />
  );
  return a.couche ? (
    <group position={a.p as [number, number, number]} rotation={[-Math.PI / 2, 0, 0]}>
      {perso}
    </group>
  ) : (
    perso
  );
};

export const T = (a: Acteur) => tete(a.d, a.p, a.r, a.assis);
export const cadre = (pos: V3, cible: V3, fov = 36): Cadre => ({ pos, cible, fov });
