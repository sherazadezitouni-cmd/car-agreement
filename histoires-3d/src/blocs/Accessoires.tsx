import React, { useMemo } from "react";
import * as THREE from "three";
import { random, useCurrentFrame } from "remotion";
import { toile } from "./dessins";
import { Bloc, matiere } from "./Perso";
import type { V3 } from "./poses";
import { policeAnton } from "../troupe/Kit";

// Accessoires : pièces d'or, larmes qui tombent (en or ou en eau), bocaux étiquetés, seau, étal, tirelire.

const OR = "#f5c518";

const geoPiece = new THREE.CylinderGeometry(0.1, 0.1, 0.028, 22);
const geoGoutte = new THREE.SphereGeometry(1, 14, 12);
const matOr = new THREE.MeshStandardMaterial({ color: OR, roughness: 0.25, metalness: 0.6, emissive: "#a87a00", emissiveIntensity: 0.35 });
const matGoutte = new THREE.MeshStandardMaterial({ color: "#9fe0ff", roughness: 0.1, metalness: 0, transparent: true, opacity: 0.85, emissive: "#4ab8ff", emissiveIntensity: 0.25 });

export const Piece: React.FC<{ readonly p: V3; readonly r?: V3; readonly t?: number }> = ({ p, r = [0, 0, 0], t = 1 }) => (
  <mesh geometry={geoPiece} material={matOr} position={p as [number, number, number]} rotation={r as [number, number, number]} scale={t} castShadow />
);

// Chute d'une larme : T images, accélérée.
export const CHUTE = 14;

export type ParamsLarmes = {
  readonly sources: readonly V3[]; // points de départ (joues), en coordonnées du monde
  readonly sol: number; // hauteur d'arrivée
  readonly debut: number;
  readonly fin?: number; // dernière larme lâchée
  readonly cadence?: number; // images entre deux larmes
  readonly cible?: V3; // point d'arrivée commun (bocal, seau) ; sinon tout droit
  readonly or?: boolean; // true : la larme devient une pièce ; false : simple goutte d'eau
  readonly avale?: boolean; // la pièce disparaît à l'arrivée (dans un bocal, un seau)
  readonly dispersion?: number;
};

// Images où les larmes touchent le sol (pour placer les bruitages hors du canvas).
export const atterrissages = (p: ParamsLarmes, duree: number) => {
  const cad = p.cadence ?? 10;
  const fin = Math.min(p.fin ?? duree, duree);
  const res: number[] = [];
  for (let t = p.debut; t <= fin; t += cad) {
    res.push(t + CHUTE);
  }
  return res;
};

export const Larmes: React.FC<ParamsLarmes> = (p) => {
  const frame = useCurrentFrame();
  const cad = p.cadence ?? 10;
  const fin = Math.min(p.fin ?? frame, frame);
  const items: React.ReactNode[] = [];
  let pile = 0;
  for (let i = 0, t0 = p.debut; t0 <= fin; i++, t0 += cad) {
    const src = p.sources[i % p.sources.length];
    const disp = p.dispersion ?? 0.12;
    const arrivee: V3 = p.cible
      ? [p.cible[0] + (random(`x${i}`) - 0.5) * disp, p.sol, p.cible[2] + (random(`z${i}`) - 0.5) * disp]
      : [src[0] + (random(`x${i}`) - 0.5) * 0.05, p.sol, src[2] + 0.05];
    const u = (frame - t0) / CHUTE;
    if (u < 1) {
      const k = Math.max(0, u);
      const pos: V3 = [src[0] + (arrivee[0] - src[0]) * k, src[1] - (src[1] - arrivee[1]) * k * k, src[2] + (arrivee[2] - src[2]) * k];
      if (p.or && k > 0.3) {
        items.push(<Piece key={i} p={pos} r={[frame * 0.6, 0, frame * 0.3]} t={Math.min(1, (k - 0.3) * 6)} />);
      }
      if (!p.or || k <= 0.4) {
        const s = p.or ? 1 - Math.max(0, k - 0.3) * 10 : 1;
        if (s > 0) {
          items.push(<mesh key={`g${i}`} geometry={geoGoutte} material={matGoutte} position={pos as [number, number, number]} scale={[0.045 * s, 0.065 * s, 0.045 * s]} />);
        }
      }
    } else if (p.or && !p.avale) {
      const y = p.sol + 0.014 + (p.cible ? pile * 0.024 : 0);
      pile++;
      items.push(<Piece key={i} p={[arrivee[0], y, arrivee[2]]} r={[0, random(`r${i}`) * 6, 0]} />);
    } else if (!p.or) {
      const g = Math.min(1, (frame - t0 - CHUTE) / 6 + 0.4);
      items.push(<mesh key={`f${i}`} geometry={geoGoutte} material={matGoutte} position={[arrivee[0], p.sol + 0.005, arrivee[2]]} scale={[0.09 * g, 0.008, 0.09 * g]} />);
    }
  }
  return <>{items}</>;
};

// Étiquette dessinée (texte sur papier).
const etiquette = (texte: string) =>
  toile(`etiquette|${texte}|${policeAnton}`, 256, 128, (c) => {
    c.fillStyle = "#fbf3dc";
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = "#c9a24a";
    c.lineWidth = 8;
    c.strokeRect(6, 6, 244, 116);
    c.fillStyle = "#3a2418";
    let taille = 78;
    c.font = `${taille}px ${policeAnton}`;
    while (c.measureText(texte).width > 220 && taille > 30) {
      taille -= 4;
      c.font = `${taille}px ${policeAnton}`;
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(texte, 128, 70);
  });

const matVerre = new THREE.MeshStandardMaterial({ color: "#d8f1ff", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false });

// Bocal en verre avec étiquette ; `rempli` de 0 à 1 (pièces d'or).
export const Bocal: React.FC<{ readonly p: V3; readonly texte: string; readonly rempli?: number; readonly t?: number; readonly rotY?: number }> = ({ p, texte, rempli = 0, t = 1, rotY = 0 }) => {
  const verre = useMemo(() => new THREE.CylinderGeometry(0.24, 0.24, 0.55, 28, 1, true), []);
  const fond = useMemo(() => new THREE.CylinderGeometry(0.22, 0.22, 1, 28), []);
  const tex = etiquette(texte);
  return (
    <group position={p as [number, number, number]} scale={t} rotation={[0, rotY, 0]}>
      {rempli > 0 ? <mesh geometry={fond} material={matOr} position={[0, (0.5 * rempli) / 2 + 0.01, 0]} scale={[1, 0.5 * rempli, 1]} /> : null}
      {rempli > 0 ? (
        <>
          <Piece p={[0.06, 0.5 * rempli + 0.02, 0.05]} r={[0.2, 0, 0.1]} t={0.9} />
          <Piece p={[-0.08, 0.5 * rempli + 0.025, -0.04]} r={[-0.15, 0.4, 0]} t={0.9} />
        </>
      ) : null}
      <mesh geometry={verre} material={matVerre} position={[0, 0.275, 0]} />
      <Bloc t={[0.5, 0.06, 0.5]} c="#c9a24a" p={[0, 0.58, 0]} arrondi={0.025} rugosite={0.4} />
      <mesh position={[0, 0.27, 0.245]}>
        <planeGeometry args={[0.36, 0.18]} />
        <meshStandardMaterial map={tex} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
};

// Étagère murale avec des bocaux vides étiquetés.
export const Etagere: React.FC<{ readonly p: V3; readonly bocaux: readonly string[] }> = ({ p, bocaux }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[bocaux.length * 0.7 + 0.3, 0.08, 0.5]} c="#8a5a34" p={[0, 0, 0]} arrondi={0.02} />
    {bocaux.map((b, i) => (
      <Bocal key={b} p={[(i - (bocaux.length - 1) / 2) * 0.7, 0.04, 0]} texte={b} />
    ))}
    <Bloc t={[0.06, 0.3, 0.4]} c="#6e4426" p={[-(bocaux.length * 0.35), -0.15, -0.02]} arrondi={0.01} />
    <Bloc t={[0.06, 0.3, 0.4]} c="#6e4426" p={[bocaux.length * 0.35, -0.15, -0.02]} arrondi={0.01} />
  </group>
);

// Seau en métal ; `rempli` de 0 à 1.
export const Seau: React.FC<{ readonly p: V3; readonly rempli?: number }> = ({ p, rempli = 0 }) => {
  const paroi = useMemo(() => new THREE.CylinderGeometry(0.34, 0.26, 0.55, 26, 1, true), []);
  const fond = useMemo(() => new THREE.CylinderGeometry(0.26, 0.26, 0.03, 26), []);
  const tas = useMemo(() => new THREE.CylinderGeometry(0.3, 0.27, 1, 26), []);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9b4c2", roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide }), []);
  return (
    <group position={p as [number, number, number]}>
      <mesh geometry={paroi} material={metal} position={[0, 0.275, 0]} castShadow receiveShadow />
      <mesh geometry={fond} material={metal} position={[0, 0.015, 0]} />
      {rempli > 0 ? <mesh geometry={tas} material={matOr} position={[0, (0.5 * rempli) / 2 + 0.02, 0]} scale={[1, 0.5 * rempli, 1]} /> : null}
      <mesh position={[0, 0.6, 0]} rotation={[0, 0, 0]} material={matiere("#7a8494", 0.4)}>
        <torusGeometry args={[0.34, 0.015, 8, 30, Math.PI]} />
      </mesh>
    </group>
  );
};

// Étal de marchand : table, cagettes d'oignons, planche, store rayé.
export const Etal: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[2.2, 0.1, 1.0]} c="#b5763e" p={[0, 0.95, 0]} arrondi={0.03} />
    {[
      [-1.0, -0.42],
      [1.0, -0.42],
      [-1.0, 0.42],
      [1.0, 0.42],
    ].map(([x, z], i) => (
      <Bloc key={i} t={[0.1, 0.95, 0.1]} c="#7a4e2c" p={[x, 0.47, z]} arrondi={0.02} />
    ))}
    {[-0.7, 0.75].map((x) => (
      <group key={x} position={[x, 1.0, 0.1]}>
        <Bloc t={[0.6, 0.22, 0.6]} c="#d8b07a" p={[0, 0.11, 0]} arrondi={0.02} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Bloc key={k} t={[0.16, 0.14, 0.16]} c={k % 2 ? "#a0526e" : "#c8a060"} p={[((k % 3) - 1) * 0.17, 0.27, (Math.floor(k / 3) - 0.5) * 0.2]} arrondi={0.07} />
        ))}
      </group>
    ))}
    <Bloc t={[0.7, 0.05, 0.45]} c="#e6c79a" p={[0.0, 1.03, -0.1]} arrondi={0.02} />
    {[-0.12, 0.05, 0.18].map((x) => (
      <Bloc key={x} t={[0.1, 0.03, 0.12]} c="#f0e6f0" p={[x, 1.07, -0.1]} arrondi={0.02} />
    ))}
    {Array.from({ length: 8 }).map((_, i) => (
      <Bloc key={i} t={[0.3, 0.08, 1.4]} c={i % 2 ? "#ffffff" : "#e2453c"} p={[-1.05 + i * 0.3, 3.0, 0.05]} r={[0.25, 0, 0]} arrondi={0.01} />
    ))}
    <Bloc t={[0.08, 2.1, 0.08]} c="#2c2f3a" p={[-1.1, 2.0, -0.5]} arrondi={0.02} />
    <Bloc t={[0.08, 2.1, 0.08]} c="#2c2f3a" p={[1.1, 2.0, -0.5]} arrondi={0.02} />
  </group>
);

// Tirelire cochon.
export const Tirelire: React.FC<{ readonly p: V3; readonly t?: number; readonly rotY?: number }> = ({ p, t = 1, rotY = 0 }) => (
  <group position={p as [number, number, number]} scale={t} rotation={[0, rotY, 0]}>
    <Bloc t={[0.42, 0.34, 0.56]} c="#ff9ec4" p={[0, 0.25, 0]} arrondi={0.12} />
    <Bloc t={[0.18, 0.14, 0.08]} c="#ff7fb0" p={[0, 0.24, 0.3]} arrondi={0.04} />
    <Bloc t={[0.1, 0.1, 0.06]} c="#ff9ec4" p={[-0.12, 0.45, 0.15]} arrondi={0.03} />
    <Bloc t={[0.1, 0.1, 0.06]} c="#ff9ec4" p={[0.12, 0.45, 0.15]} arrondi={0.03} />
    <Bloc t={[0.14, 0.02, 0.04]} c="#4a1a22" p={[0, 0.425, -0.02]} arrondi={0.005} ombre={false} />
    {[
      [-0.13, -0.17],
      [0.13, -0.17],
      [-0.13, 0.17],
      [0.13, 0.17],
    ].map(([x, z], i) => (
      <Bloc key={i} t={[0.1, 0.1, 0.1]} c="#ff7fb0" p={[x, 0.05, z]} arrondi={0.03} />
    ))}
  </group>
);

// Cadre photo posé : « Lucas bébé ».
const texBebe = () =>
  toile("photo-bebe", 128, 160, (c) => {
    c.fillStyle = "#bfe3ff";
    c.fillRect(0, 0, 128, 160);
    c.fillStyle = "#f2c7a2";
    c.fillRect(34, 40, 60, 56);
    c.fillStyle = "#4a2e1d";
    c.fillRect(34, 32, 60, 12);
    c.fillStyle = "#2a1c18";
    c.fillRect(48, 60, 8, 10);
    c.fillRect(72, 60, 8, 10);
    c.fillStyle = "#e0636e";
    c.fillRect(56, 80, 16, 6);
    c.fillStyle = "#ff7a1a";
    c.fillRect(28, 96, 72, 50);
  });

export const CadrePhoto: React.FC<{ readonly p: V3; readonly rotY?: number }> = ({ p, rotY = 0 }) => (
  <group position={p as [number, number, number]} rotation={[0, rotY, 0]}>
    <Bloc t={[0.36, 0.44, 0.04]} c="#c9a24a" p={[0, 0.22, 0]} r={[-0.15, 0, 0]} arrondi={0.015} />
    <mesh position={[0, 0.22, 0.025]} rotation={[-0.15, 0, 0]}>
      <planeGeometry args={[0.28, 0.35]} />
      <meshStandardMaterial map={texBebe()} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  </group>
);
