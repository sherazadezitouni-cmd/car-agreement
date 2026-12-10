import React, { createContext, useContext, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Bloc } from "./Perso";
import { Panneau } from "./Lieux";
import type { V3 } from "./poses";
import { Nuit } from "./ville/Nuit";
import { SolVille } from "./ville/Sol";
import { FENETRES_VOISINS, ImmeublesPlace } from "./ville/Immeubles";
import { MobilierVille, VoitureDetail } from "./ville/Mobilier";
import { EquipementProjecteur, SecuritePlace, TeteProjecteur } from "./ville/Securite";
import { HorizonVille } from "./ville/Horizon";

// « Dans ma ville, il y a un géant qui ne bouge que dans le noir » : la place de nuit, le Géant de pierre,
// les projecteurs, les voitures de patrouille, les lampes torches et la pluie.
// Repère : le Géant est au centre (0, 0, 0). Le poste de sécurité (Noé et Papa) est au sud, vers z ≈ +8.

const PI = Math.PI;
const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────────── La ville (version ultra détaillée, modules de src/blocs/ville/) ─────────────
// Le sol, les immeubles, le mobilier, le matériel de sécurité, la ville lointaine et le ciel suivent le plan de ville/plan.ts.
export const RAYON_PLACE = 19.5;
export const Place: React.FC<{ readonly eteint?: boolean; readonly extinction?: number; readonly mouille?: number; readonly ciel?: number; readonly securite?: boolean; readonly brise?: boolean }> = ({
  brise = false,
  eteint = false,
  extinction = 0,
  mouille = 0,
  ciel = 1,
  securite = true,
}) => {
  // extinction (0 → 1) : la ville s'éteint en vague, du lointain vers la place ; eteint = tout est déjà éteint
  const ext = eteint ? 1 : extinction;
  return (
    <>
      <Nuit ext={ext} ciel={ciel} />
      <SolVille mouille={mouille} extinction={ext} plaque={securite} />
      <ImmeublesPlace extinction={ext} mouille={mouille} />
      <MobilierVille extinction={ext} mouille={mouille} />
      <SecuritePlace securite={securite} brise={brise} extinction={ext} />
      <HorizonVille extinction={ext} ciel={ciel} />
    </>
  );
};

// ───────────── Le tableau lumineux de l'heure (LED rouges) ─────────────
export const TableauHeure: React.FC<{ readonly p: V3; readonly r?: number; readonly texte: string }> = ({ p, r = 0, texte }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]}>
    <Bloc t={[0.2, 3.0, 0.2]} c="#2a2c33" p={[-1.1, 1.5, -0.1]} arrondi={0.03} />
    <Bloc t={[0.2, 3.0, 0.2]} c="#2a2c33" p={[1.1, 1.5, -0.1]} arrondi={0.03} />
    <Bloc t={[3.1, 1.35, 0.3]} c="#121216" p={[0, 3.4, -0.1]} arrondi={0.06} />
    <Panneau p={[0, 3.4, 0.07]} texte={texte} fond="#1a0405" encre="#ff2a2a" l={2.8} h={1.1} lumineux />
    <pointLight position={[0, 3.4, 0.9]} intensity={5} distance={4} color="#ff3030" />
  </group>
);

// ───────────── Le Géant ─────────────
// Pierre sombre, bras trop longs, deux petits yeux blancs. Toujours figé en plein pas.
const PIERRE = "#3a3d46";
const PIERRE2 = "#2c2f37";
const FENTE = "#585c68";
export type PoseGeant = { readonly penche?: number; readonly brasG?: number; readonly brasD?: number; readonly tete?: number; readonly yeux?: number };
const BASSIN_Y = 3.8;
const EPAULE: V3 = [1.75, 2.6, 0];
const LONG_BRAS = 4.4;
const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
// Position (monde) de la main droite du Géant (côté -x local), pour y mettre ce qu'il tient.
export const mainGeant = (p: V3, r: number, pose: PoseGeant, cote: 1 | -1 = -1): V3 => {
  const tilt = (pose.penche ?? 0) * 0.55;
  const a = cote === -1 ? pose.brasD ?? 0 : pose.brasG ?? 0;
  const epaule: V3 = [EPAULE[0] * cote, EPAULE[1], EPAULE[2]];
  const main = rotX([0, -LONG_BRAS, 0], a);
  const local = rotX([epaule[0] + main[0], epaule[1] + main[1], epaule[2] + main[2]], tilt);
  const w = rotY([local[0], local[1] + BASSIN_Y, local[2]], r);
  return [p[0] + w[0], p[1] + w[1], p[2] + w[2]];
};
// Les yeux (monde), pour viser la caméra.
export const yeuxGeant = (p: V3, r: number, pose: PoseGeant): V3 => {
  const tilt = (pose.penche ?? 0) * 0.55;
  const local = rotX([0, 3.75, 0.62], tilt);
  const w = rotY([local[0], local[1] + BASSIN_Y, local[2]], r);
  return [p[0] + w[0], p[1] + w[1], p[2] + w[2]];
};

const Bras: React.FC<{ readonly cote: 1 | -1; readonly a: number }> = ({ cote, a }) => (
  <group position={[EPAULE[0] * cote, EPAULE[1], EPAULE[2]]} rotation={[a, 0, cote * 0.06]}>
    <Bloc t={[0.95, 0.9, 0.95]} c={PIERRE} p={[0, 0, 0]} arrondi={0.12} />
    <Bloc t={[0.7, 2.1, 0.7]} c={PIERRE} p={[0, -1.2, 0]} arrondi={0.1} />
    <Bloc t={[0.62, 2.0, 0.62]} c={PIERRE2} p={[0, -3.1, 0]} arrondi={0.1} />
    {/* la main : un gros bloc et quatre doigts */}
    <Bloc t={[1.0, 0.8, 0.9]} c={PIERRE} p={[0, -LONG_BRAS, 0]} arrondi={0.14} />
    {[-0.33, -0.11, 0.11, 0.33].map((x) => (
      <Bloc key={x} t={[0.18, 0.55, 0.22]} c={PIERRE2} p={[x, -LONG_BRAS - 0.6, 0.28]} r={[0.5, 0, 0]} arrondi={0.06} />
    ))}
  </group>
);

export const Geant: React.FC<{ readonly p?: V3; readonly r?: number; readonly pose?: PoseGeant; readonly frisson?: number }> = ({ p = [0, 0.35, 0], r = 0, pose = {}, frisson = 0 }) => {
  const tilt = (pose.penche ?? 0) * 0.55;
  const yeux = pose.yeux ?? 1;
  return (
    <group position={[p[0] + Math.sin(frisson * 50) * 0.04 * Math.min(1, frisson), p[1], p[2]]} rotation={[0, r, 0]}>
      {/* jambes, figées en plein pas */}
      <group position={[0.7, BASSIN_Y, 0]} rotation={[-0.32, 0, 0]}>
        <Bloc t={[0.95, 1.9, 0.95]} c={PIERRE} p={[0, -0.95, 0]} arrondi={0.1} />
        <Bloc t={[0.85, 1.9, 0.85]} c={PIERRE2} p={[0, -2.75, 0.05]} arrondi={0.1} />
        <Bloc t={[1.0, 0.4, 1.4]} c={PIERRE} p={[0, -3.65, 0.25]} arrondi={0.1} />
      </group>
      <group position={[-0.7, BASSIN_Y, 0]} rotation={[0.26, 0, 0]}>
        <Bloc t={[0.95, 1.9, 0.95]} c={PIERRE} p={[0, -0.95, 0]} arrondi={0.1} />
        <Bloc t={[0.85, 1.9, 0.85]} c={PIERRE2} p={[0, -2.75, 0.05]} arrondi={0.1} />
        <Bloc t={[1.0, 0.4, 1.4]} c={PIERRE} p={[0, -3.65, 0.25]} arrondi={0.1} />
      </group>
      <group position={[0, BASSIN_Y, 0]} rotation={[tilt, 0, 0]}>
        <Bloc t={[2.3, 0.85, 1.3]} c={PIERRE2} p={[0, 0.1, 0]} arrondi={0.12} />
        <Bloc t={[2.8, 2.5, 1.5]} c={PIERRE} p={[0, 1.6, 0]} arrondi={0.16} />
        {/* fissures plus claires sur le torse */}
        <Bloc t={[0.08, 1.2, 0.02]} c={FENTE} p={[0.5, 1.7, 0.76]} r={[0, 0, 0.4]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.08, 0.7, 0.02]} c={FENTE} p={[-0.6, 1.2, 0.76]} r={[0, 0, -0.5]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.9, 0.5, 0.9]} c={PIERRE2} p={[0, 3.0, 0]} arrondi={0.1} />
        {/* la tête, un peu penchée, deux petits yeux blancs */}
        <group position={[0, 3.75, 0]} rotation={[pose.tete ?? 0.12, 0, 0]}>
          <Bloc t={[1.35, 1.45, 1.2]} c={PIERRE} p={[0, 0, 0]} arrondi={0.16} />
          <Bloc t={[1.39, 0.12, 1.24]} c={PIERRE2} p={[0, 0.42, 0]} arrondi={0.03} ombre={false} />
          {yeux > 0
            ? [-0.28, 0.28].map((x) => (
                <mesh key={x} position={[x, 0.08, 0.61]}>
                  <boxGeometry args={[0.17, 0.12 * yeux, 0.02]} />
                  <meshBasicMaterial color="#ffffff" toneMapped={false} />
                </mesh>
              ))
            : null}
          <Bloc t={[0.5, 0.05, 0.02]} c={FENTE} p={[0.05, -0.36, 0.61]} r={[0, 0, 0.08]} arrondi={0.01} ombre={false} />
        </group>
        <Bras cote={1} a={pose.brasG ?? 0.05} />
        <Bras cote={-1} a={pose.brasD ?? -0.08} />
      </group>
    </group>
  );
};

// ───────────── Faisceaux (cônes de lumière visibles) ─────────────
// Multiplicateur de tous les faisceaux visibles (les plans larges où des dizaines de faisceaux se croisent le baissent).
export const ForceFaisceaux = createContext(0.6); // 0,6 par défaut : à 1, les cônes délavaient le Géant (relecture du 8 déc)
const HAUT: V3 = [0, 1, 0];
export const Faisceau: React.FC<{ readonly de: V3; readonly vers: V3; readonly rayon?: number; readonly couleur?: string; readonly force?: number; readonly depart?: number }> = ({
  de,
  vers,
  rayon = 1.2,
  couleur = "#fff4d6",
  force = 1,
  depart = 0.08,
}) => {
  const d: V3 = [vers[0] - de[0], vers[1] - de[1], vers[2] - de[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...HAUT), new THREE.Vector3(-d[0] / L, -d[1] / L, -d[2] / L)), [d[0], d[1], d[2], L]);
  force *= useContext(ForceFaisceaux);
  if (force <= 0.01) {
    return null;
  }
  const centre: V3 = [de[0] + d[0] / 2, de[1] + d[1] / 2, de[2] + d[2] / 2];
  return (
    <group position={centre as [number, number, number]} quaternion={q}>
      {[1, 0.55].map((k) => (
        <mesh key={k} renderOrder={5}>
          <cylinderGeometry args={[depart * k, rayon * k, L, 24, 1, true]} />
          <meshBasicMaterial color={couleur} transparent opacity={0.022 * force * (k < 1 ? 1.5 : 1)} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// Spot réel (éclaire le décor), visé sur une cible.
export const Spot: React.FC<{ readonly de: V3; readonly vers: V3; readonly force?: number; readonly angle?: number; readonly couleur?: string; readonly distance?: number; readonly ombre?: boolean }> = ({
  de,
  vers,
  force = 1,
  angle = 0.32,
  couleur = "#fff4d6",
  distance = 30,
  ombre = false,
}) => {
  const cible = useMemo(() => new THREE.Object3D(), []);
  cible.position.set(vers[0], vers[1], vers[2]);
  cible.updateMatrixWorld();
  if (force <= 0.01) {
    return null;
  }
  return (
    <>
      <primitive object={cible} />
      <spotLight position={de as [number, number, number]} target={cible} intensity={force * 75} angle={angle} penumbra={0.5} distance={distance} decay={1.6} color={couleur} castShadow={ombre} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
    </>
  );
};

// ───────────── Les six projecteurs (sur mâts) et leurs générateurs ─────────────
export const PROJ_R = 8.5;
export const PROJ_A = [0.35, 1.4, 2.45, 3.5, 4.55, 5.6];
export const projPos = (k: number): V3 => [Math.sin(PROJ_A[k]) * PROJ_R, 6.2, Math.cos(PROJ_A[k]) * PROJ_R];
export const CIBLE_GEANT: V3 = [0, 5.2, 0];
export const Projecteur: React.FC<{ readonly k: number; readonly on?: number; readonly casse?: boolean; readonly faisceau?: boolean; readonly lumiere?: boolean }> = ({ k, on = 1, casse = false, faisceau = true, lumiere = true }) => {
  const p = projPos(k);
  const a = PROJ_A[k];
  const vise = Math.atan2(-p[1] + CIBLE_GEANT[1], Math.hypot(p[0], p[2]));
  const f = casse ? 0 : on;
  return (
    <>
      <group position={[p[0], 0, p[2]]} rotation={[0, a + PI, 0]}>
        <EquipementProjecteur k={k} on={f} />
        <group position={[0, 6.2, 0]} rotation={[-vise, 0, 0]}>
          <TeteProjecteur on={f} casse={casse} />
        </group>
      </group>
      {faisceau ? <Faisceau de={p} vers={[CIBLE_GEANT[0], 0.5, CIBLE_GEANT[2]]} rayon={2.6} force={f * 0.42} depart={0.5} /> : null}
      {lumiere ? <Spot de={p} vers={CIBLE_GEANT} force={f} angle={0.36} ombre={k === 0} /> : null}
    </>
  );
};

// Étincelles d'un projecteur qui explose (f = images depuis l'explosion).
export const Etincelles: React.FC<{ readonly p: V3; readonly f: number }> = ({ p, f }) => {
  if (f < 0 || f > 24) {
    return null;
  }
  const u = f / 24;
  return (
    <group position={p as [number, number, number]}>
      {Array.from({ length: 48 }).map((_, k) => {
        const a = k * 2.4;
        const v = 0.8 + hasard(k) * 1.6;
        const x = Math.cos(a) * v * u * 3.2;
        const z = Math.sin(a) * v * u * 3.2;
        const y = (hasard(k + 7) - 0.2) * v * u * 3.2 - 5 * u * u;
        return (
          <mesh key={k} position={[x, y, z]}>
            <boxGeometry args={[0.13, 0.13, 0.13]} />
            <meshBasicMaterial color={k % 3 === 0 ? "#ffffff" : "#ffcf5a"} toneMapped={false} transparent opacity={1 - u} />
          </mesh>
        );
      })}
      {f < 8 ? <pointLight intensity={160 * (1 - f / 8)} distance={18} color="#ffc070" /> : null}
      {f < 6 ? (
        <mesh scale={0.4 + f * 0.25}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshBasicMaterial color="#fff1c8" toneMapped={false} transparent opacity={1 - f / 6} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

// Fumée grise qui monte (générateur qui surchauffe).
export const Fumee: React.FC<{ readonly p: V3; readonly f: number; readonly n?: number }> = ({ p, f, n = 18 }) => (
  <group position={p as [number, number, number]}>
    {Array.from({ length: n }).map((_, k) => {
      const u = ((f * 0.012 + k / n) % 1 + 1) % 1;
      return (
        <mesh key={k} position={[Math.sin(k * 1.7 + f * 0.02) * 0.3 * u, 0.1 + u * 2.6, Math.cos(k * 2.3) * 0.2 * u]} scale={0.18 + u * 0.55}>
          <icosahedronGeometry args={[0.5, 1]} />
          {/* gris opaque non éclairé : les lumières rouges d'alerte ne la teintent plus en rose */}
          <meshBasicMaterial color={k % 2 ? "#5d6068" : "#4a4d55"} transparent opacity={0.75 * (1 - u) ** 0.7} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// ───────────── Voiture de patrouille : gyrophares et phares ─────────────
export const Patrouille: React.FC<{ readonly p: V3; readonly r?: number; readonly f: number; readonly phares?: number; readonly vise?: V3 }> = ({ p, r = 0, f, phares = 1, vise = CIBLE_GEANT }) => {
  const gyro = phares > 0.05;
  const bleu = gyro && Math.floor(f / 5) % 2 === 0;
  const rouge = gyro && !bleu;
  const av: V3 = [p[0] + Math.cos(r) * 1.9, 0.85, p[2] - Math.sin(r) * 1.9];
  return (
    <>
      <VoitureDetail p={p} c="#1c2333" r={r} phares={phares} />
      <group position={p as [number, number, number]} rotation={[0, r, 0]}>
        <Bloc t={[3.62, 0.22, 1.72]} c="#e8ecf2" p={[0, 0.72, 0]} arrondi={0.04} ombre={false} />
        <Bloc t={[0.9, 0.18, 0.3]} c="#222" p={[-0.2, 1.88, 0]} arrondi={0.03} ombre={false} />
        <mesh position={[-0.2, 1.98, 0.36]}>
          <boxGeometry args={[0.36, 0.16, 0.3]} />
          <meshBasicMaterial color={bleu ? "#3a7dff" : "#331010"} toneMapped={false} />
        </mesh>
        <mesh position={[-0.2, 1.98, -0.36]}>
          <boxGeometry args={[0.36, 0.16, 0.3]} />
          <meshBasicMaterial color={rouge ? "#ff3030" : "#102033"} toneMapped={false} />
        </mesh>
        {gyro ? <pointLight position={[-0.2, 2.3, 0]} intensity={14 * Math.min(1, phares)} distance={9} color={bleu ? "#3a7dff" : "#ff3030"} /> : null}
        {phares < 0.3
          ? [0.5, -0.5].map((z) => <Bloc key={z} t={[0.1, 0.22, 0.42]} c="#2a2b30" p={[1.84, 0.85, z]} arrondi={0.03} ombre={false} />)
          : [0.5, -0.5].map((z) => (
              <mesh key={z} position={[1.9, 0.85, z]}>
                <sphereGeometry args={[0.22, 12, 10]} />
                <meshBasicMaterial color="#fff6d0" transparent opacity={0.35 * phares} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
              </mesh>
            ))}
      </group>
      {phares > 0.01 ? <Faisceau de={av} vers={[vise[0] * 0.7 + av[0] * 0.3, 1.2, vise[2] * 0.7 + av[2] * 0.3]} rayon={1.6} force={phares * 0.9} depart={0.3} couleur="#fff2c0" /> : null}
    </>
  );
};

// ───────────── Lampe torche (avec ou sans faisceau) ─────────────
export const Lampe: React.FC<{ readonly p: V3; readonly vers: V3; readonly on?: number; readonly long?: number; readonly rayon?: number; readonly lumiere?: boolean }> = ({ p, vers, on = 1, long = 1, rayon = 0.9, lumiere = false }) => {
  const d: V3 = [vers[0] - p[0], vers[1] - p[1], vers[2] - p[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const bout: V3 = [p[0] + (d[0] / L) * L * long, p[1] + (d[1] / L) * L * long, p[2] + (d[2] / L) * L * long];
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(d[0] / L, d[1] / L, d[2] / L)), [d[0], d[1], d[2], L]);
  return (
    <>
      <group position={p as [number, number, number]} quaternion={q}>
        <mesh rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.045, 0.32, 12]} />
          <meshStandardMaterial color="#2a2c33" roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.17]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.06, 0.06, 14]} />
          <meshBasicMaterial color={on > 0.05 ? "#fffbe0" : "#55585f"} toneMapped={false} />
        </mesh>
      </group>
      <Faisceau de={p} vers={bout} rayon={rayon} force={on * 1.4} depart={0.07} />
      {lumiere ? <Spot de={p} vers={vers} force={on * 0.35} angle={0.3} distance={18} /> : null}
    </>
  );
};

// ───────────── La pluie (gouttes instanciées autour d'un centre) ─────────────
export const Pluie: React.FC<{ readonly centre: V3; readonly f: number; readonly n?: number; readonly force?: number }> = ({ centre, f, n = 1400, force = 1 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(0.012, 0.42, 0.012), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const H = 14;
  useLayoutEffect(() => {
    const o = ref.current;
    if (!o) {
      return;
    }
    for (let k = 0; k < n; k++) {
      const x = centre[0] + (hasard(k) - 0.5) * 22;
      const z = centre[2] + (hasard(k + 0.5) - 0.5) * 22;
      const y = H - ((hasard(k + 0.3) * H + f * 0.9) % H) - 1;
      m.makeTranslation(x + y * 0.04, y, z);
      o.setMatrixAt(k, m);
    }
    o.instanceMatrix.needsUpdate = true;
  });
  if (force <= 0.01) {
    return null;
  }
  return (
    <instancedMesh ref={ref} args={[geo, undefined, n]} frustumCulled={false}>
      <meshBasicMaterial color="#c8d8ff" transparent opacity={0.32 * force} depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
};

// ───────────── Fenêtres d'où les voisins pointent leurs lampes ─────────────
// Les fenêtres sont de vraies fenêtres allumées des immeubles (FENETRES_VOISINS) : on y ajoute le voisin
// en silhouette, penché à la fenêtre, sa lampe et son faisceau vers le Géant. Les 14 premières sont sur la façade est.
export const Voisins: React.FC<{ readonly on: number }> = ({ on }) => {
  if (on <= 0.01) {
    return null;
  }
  const n = FENETRES_VOISINS.length;
  return (
    <>
      {FENETRES_VOISINS.map(({ p, a }, k) => {
        const t = Math.min(1, Math.max(0, on * n - k));
        if (t <= 0) {
          return null;
        }
        // vers la place : -[sin a, cos a]
        const dedans: V3 = [-Math.sin(a), 0, -Math.cos(a)];
        const lampe: V3 = [p[0] + dedans[0] * 0.45 + Math.cos(a) * 0.22, p[1] - 0.05, p[2] + dedans[2] * 0.45 - Math.sin(a) * 0.22];
        return (
          <React.Fragment key={k}>
            <group position={p as [number, number, number]} rotation={[0, a + PI, 0]}>
              {/* le voisin penché à la fenêtre (tête, épaules, bras tendu) */}
              <Bloc t={[0.36, 0.38, 0.34]} c="#15151c" p={[-0.1, 0.18, 0.2]} arrondi={0.06} ombre={false} />
              <Bloc t={[0.56, 0.34, 0.3]} c="#15151c" p={[-0.1, -0.22, 0.14]} arrondi={0.06} ombre={false} />
              <Bloc t={[0.12, 0.12, 0.42]} c="#15151c" p={[0.18, -0.08, 0.36]} arrondi={0.03} ombre={false} />
            </group>
            <mesh position={lampe as [number, number, number]}>
              <boxGeometry args={[0.15, 0.15, 0.15]} />
              <meshBasicMaterial color="#fffbe8" toneMapped={false} />
            </mesh>
            <Faisceau de={lampe} vers={[0, 5, 0]} rayon={1.1} force={t * 0.7} depart={0.08} couleur="#fff0c8" />
          </React.Fragment>
        );
      })}
    </>
  );
};

// ───────────── Le mètre ruban au pied du Géant : « 0 CM » ─────────────
export const Metre: React.FC<{ readonly p: V3; readonly r?: number }> = ({ p, r = 0 }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]}>
    <Bloc t={[0.5, 0.5, 0.25]} c="#f2c230" p={[0, 0.25, 0]} arrondi={0.08} />
    <Bloc t={[1.2, 0.02, 0.12]} c="#ffe066" p={[0.85, 0.02, 0]} arrondi={0.005} ombre={false} />
    <Panneau p={[0.2, 0.85, 0]} texte="0 CM" fond="#1a1420" encre="#ffe066" l={0.9} h={0.42} lumineux />
  </group>
);

// L'éclair : flash bleu-blanc sur toute la place.
export const Eclair: React.FC<{ readonly f: number }> = ({ f }) => {
  if (f < 0 || f > 10) {
    return null;
  }
  const k = f < 2 ? 1 : f < 4 ? 0.3 : f < 6 ? 0.8 : 1 - (f - 6) / 4;
  return (
    <>
      <directionalLight position={[8, 30, 10]} intensity={6 * k} color="#cfe0ff" />
      <hemisphereLight args={["#dfe8ff", "#20243a", 2.5 * k]} />
    </>
  );
};

// Ciel d'aube : brouillard qui passe de la nuit à l'orange, et un dôme de ciel d'aube (dégradé) qui recouvre
// le ciel de nuit du module Horizon (t de 0 à 1).
const DEGRADE_AUBE = (() => {
  if (typeof document === "undefined") {
    return null;
  }
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#5f7fb8");
  gr.addColorStop(0.42, "#d99a8a");
  gr.addColorStop(0.5, "#ffb070");
  gr.addColorStop(0.56, "#c9744e");
  gr.addColorStop(1, "#3a2a2a");
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
export const Aube: React.FC<{ readonly t: number }> = ({ t }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const nuit = new THREE.Color("#05060c");
    const aube = new THREE.Color("#c9744e");
    scene.background = nuit.clone().lerp(aube, t);
    scene.fog = new THREE.Fog(new THREE.Color("#06070f").lerp(new THREE.Color("#b8705a"), t), 45, 190);
  }, [scene, t]);
  if (t <= 0.01 || !DEGRADE_AUBE) {
    return null;
  }
  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[360, 32, 24]} />
      <meshBasicMaterial map={DEGRADE_AUBE} side={THREE.BackSide} fog={false} transparent opacity={t} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
