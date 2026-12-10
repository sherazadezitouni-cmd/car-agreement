import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { CTA, useScene } from "../../front/Fx";
import { dureeEpisode, Episode, type ListeScenes } from "../../front/Scene";
import { SERRE } from "../../theme";
import { voix } from "../../voix/hoquet";
import { A, type Acteur, add, type Cadre, cadre, type Plan3D, SceneBlocs, T } from "../../blocs/Montage3D";
import { Scene3D, usePoliceBlocs } from "../../blocs/Scene3D";
import { Cam } from "../../blocs/Decors";
import { RenduForce, RenduPhase } from "../../blocs/Rendu";
import type { V3 } from "../../blocs/poses";
import { policeAnton } from "../../troupe/Kit";
import type { DefPerso } from "../../blocs/troupe";
import { AMI, GRAND_PARENT, HEROS, MECHANT, PARENT, VOISIN } from "../../troupe/ma-troupe";
import { Panneau } from "../../blocs/Lieux";
import { DosGeant, TeteTortue } from "../../blocs/lieux/DosGeant";
import { type Ciel, CIELS, figurant, hasard, Lot, Maillage } from "../../blocs/lieux/outils";
import { maison } from "../../blocs/lieux/pieces";

// « Dans cette ville, toutes les maisons sautent toutes les neuf secondes » (Short 9:16, partie 1).
// Script : SCRIPT-hoquet.md. Voix : scripts/episodes/hoquet.mjs, accélérées ×1,2.

const MUSIQUE = "musique/fond.mp3"; // pas de fichier : le son tendance est ajouté dans l'appli à la publication
const MUSIQUE_VOLUME = 0.1;
const PI = Math.PI;

// ───────────── Montage (boîte à outils reprise de l'exemple) ─────────────
type PlanD = Plan3D & { readonly brut?: boolean; readonly exact?: boolean };
const rapproche = (c: Cadre, k: number): Cadre => ({ ...c, pos: [c.cible[0] + (c.pos[0] - c.cible[0]) * k, c.cible[1] + (c.pos[1] - c.cible[1]) * k, c.cible[2] + (c.pos[2] - c.cible[2]) * k] });
const amplifie = (de: Cadre, vers: Cadre, k: number): Cadre => ({
  ...vers,
  pos: [de.pos[0] + (vers.pos[0] - de.pos[0]) * k, de.pos[1] + (vers.pos[1] - de.pos[1]) * k, de.pos[2] + (vers.pos[2] - de.pos[2]) * k],
  cible: [de.cible[0] + (vers.cible[0] - de.cible[0]) * k, de.cible[1] + (vers.cible[1] - de.cible[1]) * k, de.cible[2] + (vers.cible[2] - de.cible[2]) * k],
});
const SAUT = 36;
const SAUT_MIN = 50;
const dyn = (plans: PlanD[], total: number): Plan3D[] => {
  const tri = [...plans].sort((x, y) => x.a - y.a);
  const out: Plan3D[] = [];
  tri.forEach((p, k) => {
    const fin = k + 1 < tri.length ? tri[k + 1].a : total;
    const fouet = k === 0 ? ("non" as const) : p.fouet;
    if (p.exact) {
      out.push({ ...p, fouet });
      return;
    }
    const b: Plan3D = { ...p, fin: p.fin ? amplifie(p.cadre, p.fin, 1.5) : undefined, fouet };
    const long = fin - p.a;
    if (long >= SAUT_MIN && !p.secousse) {
      const n = Math.max(2, Math.round(long / SAUT));
      const de = b.cadre;
      const vers = b.fin ?? rapproche(b.cadre, 0.92);
      for (let s = 0; s < n; s++) {
        const a0 = Math.round(p.a + (long * s) / n);
        const a1 = Math.round(p.a + (long * (s + 1)) / n);
        const punchs = (p.punchs ?? []).filter((t) => t >= a0 && t < a1);
        const z = s % 2 === 1 ? 0.95 : 1;
        const c0 = rapproche(amplifie(de, vers, s / n), z);
        const c1 = rapproche(amplifie(de, vers, (s + 1) / n), z);
        out.push(s === 0 ? { ...b, cadre: c0, fin: c1, punchs } : { ...b, a: a0, cadre: c0, fin: c1, fouet: "non", punchs: [a0, ...punchs] });
      }
      return;
    }
    out.push(b);
  });
  return out;
};
const duree = (v: { readonly durationInSeconds: number }, extra = 0.1) => Math.ceil((v.durationInSeconds + 0.15 + extra) * 30);
const vif = (de: Cadre, vers: Cadre) => ({ cadre: de, fin: vers });
const SOUS = { sousTaille: 64, sousY: 1360, coupesNettes: true } as const;
const k01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], SERRE);
const avant = (r: number): V3 => [Math.sin(r), 0, Math.cos(r)];
const vue = (c: V3, az: number, d: number, h: number, fov: number, vise = 0): Cadre => cadre([c[0] + Math.sin(az) * d, c[1] + h, c[2] + Math.cos(az) * d], [c[0], c[1] + vise, c[2]], fov);
const mains = (a: Acteur, loin = 0.8, h = -1.0): V3 => add(add(T(a), avant(a.r), loin * a.d.echelle), [0, h * a.d.echelle, 0]);
const Son: React.FC<{ readonly nom: string; readonly a: number; readonly volume?: number }> = ({ nom, a, volume = 0.5 }) =>
  a >= 0 ? <Audio name={nom} src={staticFile(`sons/${nom}.mp3`)} from={a} volume={volume} /> : null;

// ───────────── Le hoquet ─────────────
// Une bosse de n images à partir de l'image t (0 → 1 → 0).
const bosse = (f: number, t: number, n = 12) => (f < t || f > t + n ? 0 : Math.sin(((f - t) / n) * PI));
const hoq = (f: number, ts: readonly number[], n = 12) => ts.reduce((m, t) => Math.max(m, bosse(f, t, n)), 0);
// Les gens et les objets sautent plus haut et retombent plus tard que le sol.
const vol = (f: number, ts: readonly number[]) => hoq(f, ts, 18) * 0.85;
const leve = (a: Acteur, h: number): Acteur => ({ ...a, p: [a.p[0], a.p[1] + h, a.p[2]] });

// ───────────── Personnages ─────────────
const KENZO = HEROS;
const ROMY = AMI;
const SANDRA = PARENT;
const GINETTE = GRAND_PARENT;
const POGNON = MECHANT;
const ROGER = VOISIN;
const BOULANGER: DefPerso = { ...ROGER, id: "boulanger", haut: "#ffffff", manche: "#ffffff", avantBras: "#ffffff", pantalon: "#e8e2d4" };

// ───────────── Blocs faits pour cette histoire ─────────────
const Blocs: React.FC<{ readonly cle: string; readonly fait: (lot: Lot, lum: Lot) => void; readonly p?: V3; readonly r?: V3; readonly k?: number; readonly lumiere?: number }> = ({ cle, fait, p = [0, 0, 0], r = [0, 0, 0], k = 1, lumiere = 1.1 }) => {
  const { mat, lum } = useMemo(() => {
    const lumi = new Lot();
    const lot = new Lot().lier(lumi);
    fait(lot, lumi);
    return { mat: lot.geometrie(), lum: lumi.geometrie() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);
  return (
    <group position={p as [number, number, number]} rotation={r as [number, number, number]} scale={k}>
      <Maillage geo={mat} />
      <Maillage geo={lum} lumineux force={lumiere} />
    </group>
  );
};

// La petite maison bleue de mamie Ginette, tout au bord de la carapace (le bord est à z = -20,2).
const MAMIE_X = 6.6;
const Z_3M = -17.0; // « il en reste trois »
const Z_1M = -17.9; // « plus qu'un mètre »
const MaisonMamie: React.FC<{ readonly z: number; readonly y?: number; readonly penche?: number }> = ({ z, y = 0, penche = 0 }) => (
  <Blocs
    cle="maison-mamie"
    p={[MAMIE_X, y, z]}
    r={[penche, 0, 0]}
    fait={(lot, lum) => {
      lot.dans([0, 0, 0], -PI / 2, () => maison(lot, lum, 150, 2.6, 2.6));
      // pots de fleurs et boîte aux lettres devant la porte
      lot.boite([0.4, 0.4, 0.4], [-1.6, 0.2, 0.9], "#c06a4a");
      lot.boule([0.5, 0.4, 0.5], [-1.6, 0.55, 0.9], "#ff8fd8");
      lot.boite([0.1, 0.9, 0.1], [-1.7, 0.45, -0.9], "#7a4e2c");
      lot.boite([0.35, 0.3, 0.45], [-1.7, 1.0, -0.9], "#e2453c");
    }}
  />
);
// Piquets rouges et blancs au bord du vide.
const Piquets: React.FC = () => (
  <Blocs
    cle="piquets"
    fait={(lot) => {
      for (let k = 0; k < 6; k++) {
        const x = 3.6 + k * 1.2;
        lot.boite([0.16, 1.0, 0.16], [x, 0.5, -20.0], k % 2 ? "#ffffff" : "#e2453c");
        lot.boite([0.16, 0.3, 0.16], [x, 1.15, -20.0], k % 2 ? "#e2453c" : "#ffffff");
      }
      lot.boite([6.4, 0.1, 0.06], [6.6, 0.95, -20.0], "#f2c230");
    }}
  />
);

// Le stand de casques du maire, sur la place.
const STAND: V3 = [3.9, 0, -8.0];
const Stand: React.FC<{ readonly y?: number }> = ({ y = 0 }) => (
  <group position={[0, y, 0]}>
    <Blocs
      cle="stand"
      p={STAND}
      k={1.5}
      fait={(lot) => {
        lot.boite([2.6, 0.9, 1.0], [0, 0.45, 0], "#8a5a30");
        lot.boite([2.7, 0.1, 1.1], [0, 0.95, 0], "#c8a06a");
        for (let k = 0; k < 5; k++) {
          lot.boule([0.46, 0.36, 0.46], [-1.0 + k * 0.5, 1.2, 0.1], "#f2c230");
          lot.boite([0.5, 0.06, 0.3], [-1.0 + k * 0.5, 1.08, 0.3], "#d9a520");
        }
        for (const x of [-1.25, 1.25]) lot.boite([0.1, 2.8, 0.1], [x, 1.4, -0.45], "#7a4e2c");
      }}
    />
    <Panneau p={[STAND[0], 3.9, STAND[2] - 0.6]} texte="CASQUES" fond="#c0392b" l={3.9} h={1.1} />
    <Panneau p={[STAND[0], 0.72, STAND[2] + 0.78]} texte="20 PIÈCES" fond="#f2c230" encre="#2a1c18" l={2.4} h={0.75} />
  </group>
);

// La piscine du maire, dans le jardin à l'est de la place. niveau : 1 = pleine, 0 = vide.
const PISCINE: V3 = [8.7, 0, -2.6];
const Piscine: React.FC<{ readonly niveau?: number; readonly y?: number }> = ({ niveau = 1, y = 0 }) => {
  const n = Math.round(niveau * 8) / 8;
  return (
    <group position={[0, y, 0]}>
      <Blocs
        cle={`piscine-${n}`}
        p={PISCINE}
        k={1.3}
        fait={(lot) => {
          lot.boite([2.9, 0.1, 3.5], [0, 0.05, 0], "#dff3ff");
          for (const s of [-1, 1]) {
            lot.boite([0.28, 0.95, 3.6], [s * 1.5, 0.475, 0], "#3f8fd8");
            lot.boite([3.28, 0.95, 0.28], [0, 0.475, s * 1.8], "#3f8fd8");
            lot.boite([0.36, 0.1, 3.7], [s * 1.5, 0.98, 0], "#ffffff");
            lot.boite([3.36, 0.1, 0.36], [0, 0.98, s * 1.8], "#ffffff");
          }
          if (n > 0.05) lot.boite([2.75, 0.08, 3.35], [0, 0.12 + n * 0.74, 0], "#5fc8f2");
          // échelle et bouée
          for (const z of [-0.3, 0.3]) lot.boite([0.08, 1.5, 0.08], [-1.75, 0.75, z], "#c8ccd4");
          for (let k = 0; k < 3; k++) lot.boite([0.08, 0.06, 0.6], [-1.75, 0.3 + k * 0.4, 0], "#c8ccd4");
          if (n > 0.3) {
            lot.cylindre(0.5, 0.2, [0.6, 0.26 + n * 0.74, 0.8], "#ff4d6d", undefined, true);
            lot.cylindre(0.26, 0.22, [0.6, 0.26 + n * 0.74, 0.8], "#5fc8f2", undefined, true);
          }
        }}
      />
      <Panneau p={[PISCINE[0] - 2.16, 0.68, PISCINE[2] + 1.0]} r={[0, -PI / 2, 0]} texte="PISCINE DU MAIRE" fond="#ffffff" encre="#c0392b" l={2.2} h={0.75} />
    </group>
  );
};

// La table de mamie Ginette : douze tasses scotchées.
const TABLE: V3 = [3.4, 0, -15.2];
const Table: React.FC<{ readonly y?: number }> = ({ y = 0 }) => (
  <Blocs
    cle="table"
    k={1.25}
    r={[0, -0.8, 0]}
    p={[TABLE[0], y, TABLE[2]]}
    fait={(lot) => {
      lot.boite([2.4, 0.12, 1.3], [0, 0.9, 0], "#b5763e");
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) lot.boite([0.12, 0.9, 0.12], [sx * 1.05, 0.45, sz * 0.5], "#8a5a30");
      lot.boite([2.2, 0.02, 1.1], [0, 0.97, 0], "#ffffff");
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 2; j++) {
          const x = -0.9 + i * 0.36;
          const z = -0.26 + j * 0.52;
          lot.boite([0.2, 0.2, 0.2], [x, 1.08, z], ["#ffffff", "#ffd6e4", "#cfe8ff"][(i + j) % 3]);
          lot.boite([0.06, 0.1, 0.05], [x + 0.13, 1.08, z], "#e8e2d4");
          // le scotch gris, en croix par-dessus la tasse
          lot.boite([0.5, 0.03, 0.08], [x, 1.2, z], "#9aa0a8");
          lot.boite([0.08, 0.03, 0.46], [x, 1.2, z], "#9aa0a8");
        }
      }
    }}
  />
);

// Seaux et casques de la chaîne ; poêle et crêpe du boulanger ; matelas sur le nez de la tortue.
const Seau: React.FC<{ readonly p: V3; readonly casque?: boolean }> = ({ p, casque = false }) => (
  <Blocs
    cle={casque ? "casque" : "seau"}
    k={1.7}
    p={p}
    fait={(lot) => {
      if (casque) {
        lot.boule([0.5, 0.36, 0.5], [0, 0, 0], "#f2c230");
        lot.boite([0.4, 0.05, 0.4], [0, 0.17, 0], "#5fc8f2");
      } else {
        lot.cylindre(0.24, 0.42, [0, 0, 0], "#c8ccd4");
        lot.cylindre(0.2, 0.04, [0, 0.21, 0], "#5fc8f2");
      }
    }}
  />
);
const Poele: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <Blocs
    cle="poele"
    k={1.7}
    p={p}
    fait={(lot) => {
      lot.cylindre(0.34, 0.07, [0, 0, 0], "#2c2f3a");
      lot.boite([0.08, 0.06, 0.5], [0, 0, 0.55], "#7a4e2c");
    }}
  />
);
const Crepe: React.FC<{ readonly p: V3; readonly tour?: number }> = ({ p, tour = 0 }) => (
  <Blocs cle="crepe" k={1.7} p={p} r={[tour, 0, 0]} fait={(lot) => lot.cylindre(0.29, 0.04, [0, 0, 0], "#f2d28a")} />
);
const Matelas: React.FC<{ readonly p: V3; readonly r?: V3 }> = ({ p, r }) => (
  <Blocs
    cle="matelas"
    p={p}
    r={r}
    fait={(lot) => {
      lot.boite([5.2, 2.4, 0.9], [0, 0, 0], "#f4f0e8");
      for (let k = 0; k < 6; k++) lot.boite([0.36, 2.42, 0.92], [-2.2 + k * 0.88, 0, 0], "#7fb8ff");
    }}
  />
);

// Les habitants (figurants en blocs) : ils sautent avec le hoquet.
const GENS: readonly (readonly [number, number, number])[] = [
  [-3.8, -6.8, 1.2],
  [0.6, -10.8, 0.2],
  [-1.7, -12.5, 0.4],
  [-4.6, -5.0, PI / 2],
  [-1.6, 1.2, 2.9],
  [1.7, 5.6, 0.3],
  [8.6, 12.2, -PI / 2],
  [-8.8, 3.2, PI / 2],
  [-1.2, -1.8, 0.6],
];
const Habitants: React.FC<{ readonly y?: number; readonly sauf?: readonly number[] }> = ({ y = 0, sauf = [] }) => (
  <Blocs cle={`gens-${sauf.join("-")}`} p={[0, y, 0]} fait={(lot) => GENS.forEach(([x, z, r], k) => (sauf.includes(k) ? null : figurant(lot, [x, 0.02, z], r, k * 11 + 3, 0.92)))} />
);

// Nuages blancs, qui restent blancs quel que soit le côté du soleil.
const Nuages: React.FC<{ readonly couleur?: string }> = ({ couleur = "#ffffff" }) => (
  <Blocs
    cle={`nuages-${couleur}`}
    lumiere={0.95}
    fait={(_, lum) => {
      for (let k = 0; k < 16; k++) {
        const a = hasard(31 + k * 7.3) * PI * 2;
        const r = 130 + hasard(17 + k * 3.1) * 110;
        const t = 6 + hasard(k * 2.2 + 1) * 8;
        lum.dans([Math.sin(a) * r, 45 + hasard(5 + k * 9.7) * 45, Math.cos(a) * r], a, () => {
          for (let b = 0; b < 6; b++) {
            const s = t * (0.55 + hasard(k * 13 + b) * 0.5);
            lum.boite([s * 1.4, s * 0.7, s], [(b - 2.5) * t * 0.45, hasard(k + b * 3) * t * 0.3, hasard(k * 2 + b) * t * 0.4], couleur);
          }
        });
      }
    }}
  />
);

// La brume claire du grand extérieur (sinon le rendu pose une brume sombre d'intérieur, qui noircit le lointain).
const Brume: React.FC<{ readonly ciel: Ciel; readonly f: number }> = ({ ciel, f }) => {
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(CIELS[ciel].brume, 90, 420);
    // la caméra voit jusqu'au dôme du ciel même quand elle sort de la ville (vue de la tortue entière)
    if (camera.far < 900) {
      camera.far = 900;
      camera.updateProjectionMatrix();
    }
  }, [scene, camera, ciel, f]);
  return null;
};

// ───────────── Le monde : la ville sur le dos de la tortue, qui sursaute à chaque hoquet ─────────────
type Tete = { readonly tourne?: number; readonly penche?: number; readonly langue?: number; readonly saut?: number; readonly dx?: number; readonly dz?: number };
const Monde: React.FC<{
  readonly f: number;
  readonly hics?: readonly number[];
  readonly ciel?: Ciel;
  readonly eau?: boolean;
  readonly tete?: Tete;
  readonly gens?: boolean;
  readonly sauf?: readonly number[];
  readonly maisonZ?: number;
  readonly piscine?: number;
  readonly force?: number;
  readonly children?: React.ReactNode;
}> = ({ f, hics = [], ciel = "jour", eau = false, tete = {}, gens = true, sauf, maisonZ = Z_3M, piscine = 1, force = 0.55, children }) => {
  const h = hoq(f, hics);
  const v = vol(f, hics);
  return (
    <group position={[0, h * force, 0]}>
      <DosGeant animal="tortue" milieu="sol" ambiance={ciel} gens={false} eau={eau} tete={false} nuages={false} />
      <Brume ciel={ciel} f={f} />
      <Nuages couleur={ciel === "couchant" ? "#ffd2c0" : "#ffffff"} />
      <group position={[tete.dx ?? 0, 0, tete.dz ?? 0]}>
        <TeteTortue tourne={tete.tourne} penche={(tete.penche ?? 0) - h * 0.14} langue={tete.langue} saut={(tete.saut ?? 0) + h * 0.5} />
      </group>
      {gens ? <Habitants y={v} sauf={sauf} /> : null}
      <MaisonMamie z={maisonZ} y={v * 0.6} />
      <Piquets />
      <Stand y={v * 0.3} />
      <Piscine niveau={piscine} y={v * 0.2} />
      {children}
    </group>
  );
};

// ───────────── Textes à l'écran ─────────────
const GROS: React.CSSProperties = { position: "absolute", left: 40, right: 40, textAlign: "center", fontFamily: policeAnton, lineHeight: 1, WebkitTextStroke: "16px #0a0a14", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.45)" };
const Gros: React.FC<{ readonly f: number; readonly de: number; readonly a?: number; readonly texte: string; readonly y?: number; readonly taille?: number; readonly couleur?: string; readonly angle?: number }> = ({
  f,
  de,
  a = de + 9999,
  texte,
  y = 330,
  taille = 150,
  couleur = "#ffe066",
  angle = -4,
}) => {
  if (f < de || f >= a) {
    return null;
  }
  const s = interpolate(f - de, [0, 3, 6], [0.4, 1.18, 1], SERRE);
  return <div style={{ ...GROS, top: y, fontSize: taille, color: couleur, transform: `rotate(${angle}deg) scale(${s})` }}>{texte}</div>;
};
const Hics: React.FC<{ readonly f: number; readonly ts: readonly number[]; readonly y?: number }> = ({ f, ts, y = 230 }) => (
  <>
    {ts.map((t, k) => (
      <Gros key={t} f={f} de={t} a={t + 16} texte="HIC !" y={y + (k % 2) * 50} taille={170} angle={k % 2 ? 5 : -6} />
    ))}
  </>
);
const SonsHic: React.FC<{ readonly ts: readonly number[]; readonly volume?: number }> = ({ ts, volume = 0.32 }) => (
  <>
    {ts.map((t) => (
      <Son key={t} nom="boum" a={t} volume={volume} />
    ))}
  </>
);

// Cadrages qui reviennent.
const RUE = cadre([1.5, 2.0, 17.2], [-0.2, 2.5, -4], 54);
const RUE2 = cadre([1.3, 1.9, 15.6], [-0.2, 2.5, -4], 54);
const DEHORS = cadre([28, 11, -82], [0, -1, -16], 50);
const DEHORS2 = cadre([33, 13, -91], [0, -1, -16], 50);
const FACE = cadre([-6, 5.5, -63], [0, 3.8, -42], 52);
const FACE2 = cadre([-5, 5.0, -59], [0, 3.8, -42], 52);
const BORD = cadre([16, 4.6, -31], [6.0, 0.6, -18.4], 54);
const BORD2 = cadre([15, 4.2, -29.5], [6.0, 0.6, -18.4], 54);

// ═════════════ 1. La loi ═════════════
const Loi: React.FC = () => {
  const { frame, b, parle } = useScene(voix.loi);
  const hics = [41, 109, 236];
  const kenzo: Acteur = { d: KENZO, p: [0.9, 0, 12.4], r: 0.08 };
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.loi}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, exact: true, ...vif(RUE, RUE2), punchs: [41, 109] },
            { a: b[1], brut: true, ...vif(DEHORS, DEHORS2) },
            { a: b[2], brut: true, ...vif(FACE, FACE2), punchs: [236] },
          ],
          duree(voix.loi, 0.1),
        )}
        monde={() => (
          <Monde f={frame} hics={hics}>
            <A a={{ ...leve(kenzo, vol(frame, hics)), pose: hoq(frame, hics, 18) > 0.1 ? "envol" : "repos", expr: hoq(frame, hics, 18) > 0.1 ? "choc" : "joie", parle: parle(0) }} />
          </Monde>
        )}
      >
        <Hics f={frame} ts={hics} />
        <SonsHic ts={hics} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 2. Les exemples ═════════════
const Exemples: React.FC = () => {
  const { frame, b } = useScene(voix.exemples);
  const hics = [61, 139];
  const boulanger: Acteur = { d: BOULANGER, p: [-3.3, 0, 10], r: PI / 2 - 0.5 };
  const main = mains(boulanger, 1.25, -0.75);
  const camB = vue(T(boulanger), PI / 2 - 0.25, 7.6, 0.2, 54, 0.0);
  const camG = cadre([-3.4, 4.4, -9.2], [TABLE[0], 1.5, TABLE[2]], 58);
  const t = k01(frame, 61, 87);
  const crepeY = frame >= 61 && frame < 87 ? Math.sin(t * PI) * 2.0 : 0;
  const ginette: Acteur = { d: GINETTE, p: [TABLE[0] + 1.0, 0, TABLE[2] - 1.3], r: -0.82 };
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.exemples}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, brut: true, ...vif(camB, rapproche(camB, 0.92)), punchs: [61] },
            { a: b[1], brut: true, ...vif(camG, rapproche(camG, 0.92)), punchs: [139] },
          ],
          duree(voix.exemples, 0.1),
        )}
        monde={() => (
          <Monde f={frame} hics={hics}>
            <A a={{ ...leve(boulanger, vol(frame, hics)), pose: "tend_main", expr: frame >= 61 && frame < 100 ? "choc" : "joie" }} />
            <Poele p={add(main, [0, vol(frame, hics), 0])} />
            <Crepe p={add(main, [0, 0.12 + vol(frame, hics) + crepeY, 0])} tour={t * PI * 3} />
            <Table />
            <A a={{ ...leve(ginette, vol(frame, hics)), pose: frame >= 139 ? "fier" : "hanches", expr: frame >= 139 ? "malin" : "joie" }} />
          </Monde>
        )}
      >
        <Hics f={frame} ts={hics} />
        <SonsHic ts={hics} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 3. Moi, je compte ═════════════
const Moi: React.FC = () => {
  const { frame, b, parle } = useScene(voix.moi);
  const hics = [10, 172];
  const kenzo: Acteur = { d: KENZO, p: [1.9, 0, 12.2], r: 0.0 };
  const tombe = frame >= 26 && frame < 172;
  const autres: Acteur[] = [
    { d: SANDRA, p: [-1.7, 0, 8.4], r: 0.3 },
    { d: ROGER, p: [1.2, 0, 6.6], r: -0.3 },
    { d: ROMY, p: [-0.7, 0, 11.2], r: 0.5 },
  ];
  const compte = Math.min(9, 1 + Math.floor((frame - b[2]) / 6.6));
  const face = vue(T(kenzo), 0.2, 3.8, 0.05, 46, -0.2);
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.moi}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, brut: true, ...vif(cadre([1.4, 7.2, 19.5], [0, 0.6, 9.4], 56), cadre([1.2, 6.8, 18.6], [0, 0.6, 9.4], 56)), punchs: [10] },
            { a: b[1], brut: true, ...vif(face, rapproche(face, 0.9)) },
            { a: b[2], brut: true, ...vif(vue(T(kenzo), -0.25, 4.6, 0.2, 46, 0.7), vue(T(kenzo), -0.25, 4.2, 0.2, 46, 0.7)), punchs: [172] },
          ],
          duree(voix.moi, 0.1),
        )}
        monde={() => (
          <Monde f={frame} hics={hics}>
            {autres.map((a, k) => (
              <A key={k} a={tombe ? { ...a, couche: true, expr: "choc" } : { ...leve(a, vol(frame, hics)), pose: frame >= 10 && frame < 26 ? "envol" : "repos", expr: frame >= 10 ? "choc" : "neutre" }} />
            ))}
            <A
              a={{
                ...leve(kenzo, vol(frame, hics)),
                pose: frame >= 172 ? "joie" : frame >= b[2] ? "montre" : frame >= b[1] ? "fier" : "croise",
                expr: frame >= b[1] ? "malin" : "fier",
                parle: parle(1, 2),
              }}
            />
          </Monde>
        )}
      >
        <Hics f={frame} ts={hics} />
        {frame >= b[2] && frame < 172 ? <Gros f={frame} de={b[2] + (compte - 1) * 6.6} texte={`${compte}`} y={250} taille={260} couleur="#ffffff" angle={0} /> : null}
        <SonsHic ts={hics} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 4. Le problème ═════════════
const Probleme: React.FC = () => {
  const { frame, b, parle } = useScene(voix.probleme);
  const hics = [110];
  const z = Z_3M + 0.9 - 0.9 * k01(frame, 110, 124);
  const ginette: Acteur = { d: GINETTE, p: [9.0, 0, -18.3], r: 2.63 };
  const maire: Acteur = { d: POGNON, p: [STAND[0] - 2.9, 0, STAND[2] + 0.4], r: 0.25 };
  const bain: Acteur = { d: POGNON, p: [PISCINE[0], 0.12, PISCINE[2]], r: -PI / 2 + 0.5 };
  const stand = cadre([1.2, 3.4, 2.6], [2.7, 2.3, -8.0], 54);
  const pisc = 362;
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.probleme}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, brut: true, ...vif(BORD, BORD2) },
            { a: b[1], brut: true, ...vif(BORD2, rapproche(BORD2, 0.9)), punchs: [110] },
            { a: b[2], brut: true, ...vif(stand, rapproche(stand, 0.92)) },
            { a: b[3], brut: true, ...vif(vue(T(maire), 0.25, 4.6, 0, 46, -0.3), vue(T(maire), 0.25, 4.1, 0, 46, -0.3)) },
            { a: b[4], brut: true, ...vif(cadre([-4.6, 6.6, 3.6], [0, 1.0, -5.5], 54), cadre([-4.0, 6.0, 2.6], [0, 1.0, -5.5], 54)) },
            { a: pisc, brut: true, ...vif(cadre([0.8, 5.4, -10.2], [8.7, 1.6, -2.6], 54), cadre([1.6, 5.0, -9.4], [8.7, 1.6, -2.6], 54)) },
          ],
          duree(voix.probleme, 0.1),
        )}
        monde={() => (
          <Monde f={frame} hics={hics} maisonZ={z}>
            <A a={{ ...leve(ginette, vol(frame, hics)), pose: "choc", expr: "panique" }} />
            {frame >= pisc ? (
              <A a={{ ...bain, pose: "fier", expr: "malin" }} />
            ) : (
              <A a={{ ...maire, pose: frame >= b[3] ? "billet" : "hanches", expr: "malin", parle: parle(3), objet: frame >= b[3] ? "billet" : undefined }} />
            )}
          </Monde>
        )}
      >
        <Hics f={frame} ts={hics} />
        <Gros f={frame} de={165} a={b[2]} texte="3 m" y={320} taille={210} couleur="#ff5a5a" />
        <SonsHic ts={hics} />
        <Son nom="goutte" a={b[4] + 20} volume={0.5} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 5. Les essais ═════════════
const Essais: React.FC = () => {
  const { frame, b } = useScene(voix.essais);
  const doubles = [121, 135];
  const triples = [207, 218, 229];
  const hics = [...doubles, ...triples];
  const h = hoq(frame, hics);
  const haut = 7.45 + h * 0.5; // le dessus de la tête de la tortue
  const kenzo: Acteur = { d: KENZO, p: [-1.1, haut, -41.3], r: PI };
  const romy: Acteur = { d: ROMY, p: [1.0, haut, -41.2], r: PI };
  const bouh = frame >= 104 && frame < 121;
  const vole = k01(frame, 207, 232);
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.essais}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, brut: true, ...vif(cadre([-6, 7.5, -63], [0, 5.2, -42], 54), cadre([-5, 7.2, -60], [0, 5.2, -42], 54)), punchs: [106] },
            { a: b[1], brut: true, ...vif(FACE, FACE2), punchs: doubles },
            { a: b[2], brut: true, ...vif(cadre([6.5, 5.0, -62], [0, 3.6, -42], 52), cadre([5.5, 4.8, -59], [0, 3.6, -42], 52)), punchs: triples },
            { a: b[3] + 22, brut: true, ...vif(BORD2, rapproche(BORD2, 0.9)) },
          ],
          duree(voix.essais, 0.1),
        )}
        monde={() => (
          <Monde f={frame} hics={hics} maisonZ={frame >= b[3] ? Z_1M : Z_3M - 0.45} tete={{ penche: bouh ? 0.05 : 0 }}>
            <A a={{ ...leve(kenzo, vol(frame, hics) * 0.5), pose: bouh ? "joie" : frame >= b[1] ? "choc" : "penche", expr: bouh ? "colere" : frame >= b[1] ? "gene" : "malin" }} />
            <A a={{ ...leve(romy, vol(frame, hics) * 0.5), pose: bouh ? "joie" : frame >= b[1] ? "tete_basse" : "penche", expr: bouh ? "colere" : frame >= b[1] ? "gene" : "malin" }} />
            {frame >= b[2] ? <Matelas p={[0, 2.6 + h * 0.5 - vole * vole * 14, -42.6 - vole * 9]} r={[-vole * 2.4, 0, vole * 0.6]} /> : null}
            <A a={{ d: GINETTE, p: [9.0, 0, -18.3], r: 2.63, pose: "choc", expr: "panique" }} />
          </Monde>
        )}
      >
        <Gros f={frame} de={104} a={121} texte="BOUH !" y={300} taille={200} couleur="#ffffff" angle={5} />
        <Hics f={frame} ts={hics} />
        <Gros f={frame} de={b[3] + 30} texte="1 m" y={320} taille={210} couleur="#ff5a5a" />
        <SonsHic ts={hics} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 6. J'ai compris ═════════════
const TETE_PLACE: Tete = { tourne: 2.39, saut: 4.2, penche: 0.2, dx: 15.2, dz: 16.2 };
const VERS_TETE = cadre([-4.4, 2.6, 1.0], [9, 6.4, -14], 58);
const Compris: React.FC = () => {
  const { frame, b, parle } = useScene(voix.compris);
  const t = k01(frame, 36, 64);
  const tete: Tete = { tourne: 2.39 * t, saut: 4.2 * t, penche: 0.2 * t, dx: 15.2 * t, dz: 16.2 * t, langue: frame >= b[1] - 10 ? 1 : 0 };
  const kenzo: Acteur = { d: KENZO, p: [-3.4, 0, -4.6], r: frame >= b[2] ? 0.9 * PI - PI : 2.2 };
  const romy: Acteur = { d: ROMY, p: [-2.0, 0, -3.6], r: 2.2 };
  const face = vue(T({ ...kenzo, r: -0.1 * PI }), -0.1 * PI + 0.2, 3.7, 0.05, 46, -0.2);
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.compris}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, brut: true, ...vif(VERS_TETE, rapproche(VERS_TETE, 0.9)) },
            { a: b[1], brut: true, ...vif(cadre([3.5, 10.5, -3.5], [13.0, 4.4, -16.6], 52), cadre([4.5, 10.0, -5.0], [13.0, 4.2, -16.6], 52)) },
            { a: 149, brut: true, ...vif(cadre([-4.6, 6.6, 3.6], [0, 1.0, -5.5], 54), cadre([-4.0, 6.0, 2.6], [0, 1.0, -5.5], 54)) },
            { a: b[2], brut: true, ...vif(face, rapproche(face, 0.88)), punchs: [254] },
          ],
          duree(voix.compris, 0.1),
        )}
        monde={() => (
          <Monde f={frame} tete={tete} maisonZ={Z_1M} sauf={[0, 3, 8]}>
            <A a={{ ...kenzo, pose: frame >= 254 ? "joie" : frame >= b[2] ? "menton" : "pointe", expr: frame >= 254 ? "joie" : frame >= b[2] ? "malin" : "choc", parle: parle(2) }} />
            {frame < b[2] ? <A a={{ ...romy, pose: "choc", expr: "choc" }} /> : null}
          </Monde>
        )}
      >
        <Gros f={frame} de={254} texte="ELLE A SOIF !" y={300} taille={150} />
        <Son nom="grondement" a={40} volume={0.35} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 7. Abonne-toi ═════════════
const Abonne: React.FC = () => {
  const { frame, b, parle } = useScene(voix.abonne);
  const hics = [58];
  const kenzo: Acteur = { d: KENZO, p: [-3.4, 0, -4.6], r: -0.1 * PI };
  const face = vue(T(kenzo), -0.1 * PI + 0.2, 5.6, 0.05, 46, 1.25);
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs v={voix.abonne} {...SOUS} plans={dyn([{ a: 0, exact: true, ...vif(face, rapproche(face, 0.93)), punchs: hics }], duree(voix.abonne, 0.1))} monde={() => (
          <Monde f={frame} hics={hics} tete={TETE_PLACE} maisonZ={Z_1M} sauf={[0, 3, 8]}>
            <A a={{ ...leve(kenzo, vol(frame, hics) * 0.35), pose: "pointe", expr: "malin", parle: parle(0) }} />
          </Monde>
        )}
      >
        <CTA clic={b[0] + 20} />
        <SonsHic ts={hics} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 8. La victoire ═════════════
const Victoire: React.FC = () => {
  const { frame, b, parle } = useScene(voix.victoire);
  const kenzoCri: Acteur = { d: KENZO, p: [-3.4, 0, -4.6], r: -0.1 * PI };
  const face = vue(T(kenzoCri), -0.1 * PI + 0.2, 4.0, 0.05, 46, -0.2);
  // la chaîne, de la piscine (à l'est) à la fontaine
  const DE: V3 = [6.4, 0, -3.7];
  const A_: V3 = [2.6, 0, -5.0];
  const sur = (t: number): V3 => [DE[0] + (A_[0] - DE[0]) * t, 0, DE[2] + (A_[2] - DE[2]) * t];
  const gens = [SANDRA, ROGER, ROMY, GINETTE];
  const chaine: Acteur[] = gens.map((d, k) => ({ d, p: sur(k / 3), r: 0.1 + (k % 2 ? 0.25 : -0.25) }));
  const enChaine = frame >= b[1] && frame < b[2];
  const niveau = frame < b[1] ? 1 : frame < b[2] ? 1 - 0.6 * k01(frame, b[1], b[2]) : 0.12;
  const maire: Acteur = { d: POGNON, p: [4.6, 0, -5.4], r: -0.6 };
  const boit = frame >= b[3] && frame < b[4];
  const tete: Tete = boit ? { ...TETE_PLACE, saut: 2.6, penche: 0.45, langue: frame < 262 ? 1 : 0 } : frame < b[3] ? TETE_PLACE : {};
  const chaineCam = cadre([-2.6, 4.4, 0.6], [4.5, 1.5, -4.4], 58);
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.victoire}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, brut: true, ...vif(face, rapproche(face, 0.9)) },
            { a: b[1], brut: true, ...vif(chaineCam, rapproche(chaineCam, 0.9)) },
            { a: b[2], brut: true, ...vif(vue(T(maire), -0.6, 4.8, 0.1, 46, -0.3), vue(T(maire), -0.6, 4.3, 0.1, 46, -0.3)) },
            { a: b[3], brut: true, ...vif(VERS_TETE, rapproche(VERS_TETE, 0.9)) },
            { a: b[4], brut: true, ...vif(BORD2, rapproche(BORD2, 0.9)) },
          ],
          duree(voix.victoire, 0.1),
        )}
        monde={() => (
          <Monde f={frame} tete={tete} maisonZ={Z_1M} eau={frame >= b[3]} piscine={niveau} sauf={[0, 3, 8]} gens={!enChaine}>
            {frame < b[1] ? <A a={{ ...kenzoCri, pose: "pointe", expr: "joie", parle: parle(0) }} /> : null}
            {enChaine
              ? chaine.map((a, k) => {
                  const pas = ((frame - b[1]) / 16 + k * 0.5) % 1;
                  const m = mains(a, 0.75, -0.75);
                  return (
                    <React.Fragment key={k}>
                      <A a={{ ...a, pose: pas < 0.5 ? "tend_main" : "billet", expr: "joie" }} />
                      <Seau p={add(m, [-0.5 + pas * -0.6, Math.sin(pas * PI) * 0.25, 0])} casque={k % 2 === 1} />
                    </React.Fragment>
                  );
                })
              : null}
            {frame >= b[2] && frame < b[3] ? <A a={{ ...maire, pose: "choc", expr: "panique", parle: parle(2) }} /> : null}
            {frame >= b[3] && frame < b[4] ? (
              <>
                <A a={{ d: KENZO, p: [-3.4, 0, -4.6], r: 2.2, pose: "joie", expr: "joie" }} />
                <A a={{ d: ROMY, p: [-2.0, 0, -3.6], r: 2.2, pose: "joie", expr: "joie" }} />
              </>
            ) : null}
            {frame >= b[4] ? <A a={{ d: GINETTE, p: [9.0, 0, -18.3], r: 2.63, pose: "joie", expr: "joie" }} /> : null}
          </Monde>
        )}
      >
        <Gros f={frame} de={268} a={b[4]} texte="PLUS DE HOQUET !" y={300} taille={130} couleur="#8dffb0" />
        <Gros f={frame} de={338} texte="1 m" y={320} taille={210} couleur="#8dffb0" />
        <Son nom="goutte" a={b[3] + 6} volume={0.6} />
        <Son nom="goutte" a={b[3] + 24} volume={0.6} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 9. La chute ═════════════
const Chute: React.FC = () => {
  const { frame, b, parle } = useScene(voix.chute);
  const kenzo: Acteur = { d: KENZO, p: [0.9, 0, 12.4], r: 0.08 };
  const face = vue(T(kenzo), 0.2, 4.0, 0.05, 46, -0.1);
  const tremble = k01(frame, 83, 126);
  const atchoum = [128];
  return (
    <RenduForce.Provider value={1}>
      <SceneBlocs
        v={voix.chute}
        {...SOUS}
        plans={dyn(
          [
            { a: 0, exact: true, ...vif(face, rapproche(face, 0.93)) },
            { a: b[1], exact: true, ...vif(FACE, rapproche(FACE2, 0.8)), punchs: atchoum },
          ],
          duree(voix.chute, 0.6),
        )}
        monde={() => (
          <Monde f={frame} hics={atchoum} force={1.2} ciel="couchant" eau maisonZ={Z_1M} piscine={0.12} tete={{ penche: -tremble * 0.2 + Math.sin(frame * 1.3) * 0.035 * tremble }}>
            <A a={{ ...kenzo, pose: frame >= b[1] ? "choc" : "fier", expr: "fier", parle: parle(0) }} />
          </Monde>
        )}
      >
        <Gros f={frame} de={100} a={128} texte="A… AAA…" y={300} taille={150} couleur="#ffffff" angle={3} />
        <Gros f={frame} de={128} texte="ATCHOUM !" y={300} taille={170} />
        <Son nom="grondement" a={95} volume={0.4} />
        <Son nom="boum" a={128} volume={0.6} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

const SCENES: ListeScenes = [
  { id: "loi", C: Loi, extra: 0.1 },
  { id: "exemples", C: Exemples, extra: 0.1 },
  { id: "moi", C: Moi, extra: 0.1 },
  { id: "probleme", C: Probleme, extra: 0.1 },
  { id: "essais", C: Essais, extra: 0.1 },
  { id: "compris", C: Compris, extra: 0.1 },
  { id: "abonne", C: Abonne, extra: 0.1 },
  { id: "victoire", C: Victoire, extra: 0.1 },
  { id: "chute", C: Chute, extra: 0.6 },
];

export const TortueHoquet: React.FC = () => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
  }
  return (
    <RenduPhase.Provider value={4}>
      <Episode scenes={SCENES} voix={voix} musique={MUSIQUE} volume={MUSIQUE_VOLUME} />
    </RenduPhase.Provider>
  );
};
export const dureeTortueHoquet = (fps: number) => dureeEpisode(SCENES, voix, fps);

// ───────────── Couverture (1re image) ─────────────
const TITRE: React.CSSProperties = { position: "absolute", left: 50, right: 50, top: 300, textAlign: "center", fontFamily: policeAnton, lineHeight: 0.98, color: "#fff", WebkitTextStroke: "18px #0a0a14", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.5)" };
export const CouvertureTortueHoquet: React.FC = () => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
  }
  const cam = cadre([-24, 9, -80], [0, 2, -18], 50);
  return (
    <AbsoluteFill>
      <RenduPhase.Provider value={4}>
        <RenduForce.Provider value={1}>
          <Scene3D cible={cam.cible}>
            <Cam pos={cam.pos} cible={cam.cible} fov={cam.fov} />
            <Monde f={6} hics={[0]} force={2.4} />
          </Scene3D>
        </RenduForce.Provider>
      </RenduPhase.Provider>
      <div style={TITRE}>
        <div style={{ fontSize: 96, color: "#ffe066", rotate: "-3deg" }}>DANS CETTE VILLE</div>
        <div style={{ fontSize: 124, marginTop: 8 }}>LES MAISONS SAUTENT</div>
        <div style={{ fontSize: 112, color: "#ff5a5a" }}>TOUTES LES 9 SECONDES</div>
      </div>
    </AbsoluteFill>
  );
};
