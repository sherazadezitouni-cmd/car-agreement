import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { choix, figurant, hasard, Lot, Maillage } from "./outils";
import { arbre, cloture, lampadaire, maison } from "./pieces";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// LE MONDE COUPÉ EN DEUX (lieu très demandé par la niche, 8 déc 2026).
// Une rue de village coupée net par une ligne lumineuse (x = 0) : à gauche le monde normal (jour, couleurs),
// à droite l'autre moitié, soit LA NUIT (mode "jour-nuit" : ciel étoilé, lune, fenêtres allumées), soit
// LE GRIS (mode "couleur-gris" : tout est délavé, ciel couvert). Même rue, mêmes maisons des deux côtés :
// c'est la coupure qui raconte l'histoire (« dans mon village, la moitié droite n'a jamais vu le soleil »).
//
//   <MondeCoupe />                        jour | nuit
//   <MondeCoupe mode="couleur-gris" />    couleurs | gris
//   <MondeCoupe lueur={0.5} />            ligne de coupure moins vive
//
// Repères (1 unité ≈ 1 m, un perso adulte ≈ 2,7) :
//  - la ligne de coupure est le plan x = 0 ; la rue suit l'axe z (chaussée x -3 → 3) et file vers -z (horizon) ;
//  - maisons de chaque côté à x = ±9 (façades vers la rue), de z = 10 à z = -80 ;
//  - un perso à gauche (x ≈ -1,3) et un à droite (x ≈ 1,3), vers z = 5, regardent la caméra.
// Bons cadrages : dans l'axe [0, 2.8, 15] → [0, 4, -8] fov 56 ; vue haute [0, 26, 34] → [0, 0, -6] fov 50.
// Limite connue : la lumière du soleil éclaire aussi les persos du côté nuit (pour qu'on les voie bien) ;
// la nuit est « peinte » dans les couleurs du décor, pas dans l'éclairage.
// ═══════════════════════════════════════════════════════════════════════════════════════════

export type ModeCoupe = "jour-nuit" | "couleur-gris";
const PI = Math.PI;

// Filtres de couleur de la moitié droite.
const BLEU_NUIT = new THREE.Color("#141c3c");
const nuitifie = (c: THREE.Color) => c.lerp(BLEU_NUIT, 0.6).multiplyScalar(0.42);
const grisaille = (c: THREE.Color) => {
  const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
  return c.setRGB(l * 0.82 + 0.04, l * 0.82 + 0.04, l * 0.84 + 0.05);
};

// Une moitié du village (côté s = -1 gauche, +1 droite). Toutes les pièces restent du bon côté de x = 0.
const moitie = (lot: Lot, lum: Lot, s: -1 | 1, nuit: boolean) => {
  // sol : herbe, demi-chaussée, trottoir
  lot.boite([200, 0.1, 260], [s * 100, -0.05, -70], "#6ab84c");
  lot.boite([3, 0.1, 260], [s * 1.5, 0.01, -70], "#5a5f6a");
  for (let k = 0; k < 40; k++) lot.boite([0.2, 0.02, 2.2], [s * 0.35, 0.07, 18 - k * 5], "#f4f1e6");
  lot.boite([1.6, 0.2, 260], [s * 3.8, 0.1, -70], "#d6d1c7");
  lot.boite([0.24, 0.26, 260], [s * 3.02, 0.12, -70], "#b9b3aa");
  for (let k = 0; k < 120; k++) lot.boite([1.56, 0.02, 0.04], [s * 3.8, 0.21, 20 - k * 1.6], "#bdb7ac");
  // maisons, jardins, clôtures, boîtes aux lettres
  for (let k = 0; k < 17; k++) {
    const z = 10 - k * 5.6;
    lot.dans([s * 9.2, 0, z], -s * PI / 2, () => maison(lot, lum, k * 13 + (s > 0 ? 7 : 2), 4.6, 4.2, nuit));
    lot.boite([3.6, 0.08, 4.4], [s * 5.4, 0.04, z], "#74c255");
    cloture(lot, [s * 4.75, 0, z - 2.4], [s * 4.75, 0, z + 1.2], "#f4f0e8");
    lot.boite([0.1, 1.1, 0.1], [s * 4.9, 0.55, z + 2.0], "#7a4e2c");
    lot.boite([0.38, 0.36, 0.6], [s * 4.9, 1.25, z + 2.0], choix(["#2d6fd1", "#e2453c", "#2f8f5b"], k + (s > 0 ? 1 : 0)));
    if (k % 2 === 0) arbre(lot, [s * 6.0, 0, z - 2.8], k * 5 + (s > 0 ? 50 : 0), 0.95);
    else lot.boule([1.6, 1.0, 1.2], [s * 6.2, 0.5, z - 2.6], "#3f8f3a");
  }
  // lampadaires (allumés côté nuit)
  for (let k = 0; k < 9; k++) lampadaire(lot, lum, [s * 3.6, 0.2, 2 - k * 11], nuit);
  // arrière-pays : arbres, collines, un moulin à vent (gauche) / un château d'eau (droite)
  for (let k = 0; k < 40; k++) arbre(lot, [s * (16 + hasard(k * 2.1 + s) * 40), 0, 14 - hasard(k * 3.7 + s) * 120], k + (s > 0 ? 300 : 200), 1 + hasard(k) * 0.9);
  for (let k = 0; k < 6; k++) lot.boule([60, 18 + hasard(k + s) * 16, 40], [s * (40 + k * 18), -3, -110 - k * 12], choix(["#7cbf6a", "#8acb74", "#6aae5c"], k));
  if (s < 0) {
    lot.dans([-24, 0, -30], 0.5, () => {
      lot.boite([3, 9, 3], [0, 4.5, 0], "#f4ead8");
      lot.pyramide(3.4, 2.4, 3.4, [0, 10.2, 0], "#c0392b", 0);
      for (let k = 0; k < 4; k++) lot.boite([0.8, 7, 0.15], [0, 9 + Math.cos((k * PI) / 2) * 3.4, 1.7], "#ffffff", [0, 0, (k * PI) / 2]);
    });
  } else {
    lot.dans([24, 0, -30], -0.4, () => {
      for (const x of [-1.2, 1.2]) for (const z of [-1.2, 1.2]) lot.boite([0.3, 10, 0.3], [x, 5, z], "#9aa5b3");
      lot.cylindre(2.6, 3.4, [0, 11.6, 0], "#c9d2da", undefined, true);
      lot.pyramide(4, 1.4, 4, [0, 14, 0], "#8a9aaa", 0);
    });
  }
  // quelques habitants
  for (let k = 0; k < 5; k++) figurant(lot, [s * (1.5 + hasard(k * 3 + s) * 2.6), 0.02, -6 - k * 6.5], s > 0 ? PI * 0.9 : -PI * 0.1 + hasard(k), k * 7 + (s > 0 ? 40 : 10), 0.92);
};

// Demi-dôme de ciel (moitié gauche ou droite), en dégradé, avec étoiles côté nuit.
const texCiel = (haut: string, bas: string, etoiles: boolean) => {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 512;
  const g = cv.getContext("2d")!;
  const d = g.createLinearGradient(0, 0, 0, 512);
  d.addColorStop(0, haut);
  d.addColorStop(1, bas);
  g.fillStyle = d;
  g.fillRect(0, 0, 512, 512);
  if (etoiles) {
    for (let k = 0; k < 420; k++) {
      const y = hasard(k * 2.3) * 300;
      g.fillStyle = `rgba(255,255,255,${0.35 + hasard(k) * 0.65})`;
      const t = hasard(k * 5.1) > 0.9 ? 3 : 2;
      g.fillRect(hasard(k * 1.7) * 512, y, t, t);
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const DemiCiel: React.FC<{ readonly cote: -1 | 1; readonly haut: string; readonly bas: string; readonly etoiles?: boolean }> = ({ cote, haut, bas, etoiles = false }) => {
  const tex = useMemo(() => texCiel(haut, bas, etoiles), [haut, bas, etoiles]);
  // SphereGeometry : phi = -π/2 → π/2 couvre x < 0 ; phi = π/2 → 3π/2 couvre x > 0.
  return (
    <mesh scale={340} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16, cote < 0 ? -PI / 2 : PI / 2, PI, 0, PI / 1.9]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

export const MondeCoupe: React.FC<{ readonly mode?: ModeCoupe; readonly lueur?: number }> = ({ mode = "jour-nuit", lueur = 1 }) => {
  const f = useCurrentFrame();
  const nuit = mode === "jour-nuit";
  const { gauche, droite, lumG, lumD } = useMemo(() => {
    const lg = new Lot();
    const g = new Lot().lier(lg);
    moitie(g, lg, -1, false);
    const ld = new Lot();
    const d = new Lot().lier(ld);
    d.filtre = nuit ? nuitifie : grisaille;
    if (!nuit) ld.filtre = grisaille;
    moitie(d, ld, 1, nuit);
    return { gauche: g.geometrie(), droite: d.geometrie(), lumG: lg.geometrie(), lumD: ld.geometrie() };
  }, [nuit]);
  const pulse = 0.85 + Math.sin(f / 8) * 0.15;
  return (
    <>
      <fog attach="fog" args={[nuit ? "#8a90b8" : "#c0c6cc", 120, 460]} />
      <color attach="background" args={["#202436"]} />
      <DemiCiel cote={-1} haut="#3f8fff" bas="#cfeaff" />
      {nuit ? <DemiCiel cote={1} haut="#050818" bas="#1e2a5c" etoiles /> : <DemiCiel cote={1} haut="#6d7178" bas="#b4b8bc" />}
      {/* le soleil (gauche) et la lune (droite) */}
      <mesh position={[-90, 70, -260]}>
        <circleGeometry args={[14, 32]} />
        <meshBasicMaterial color={new THREE.Color(2.2, 2.0, 1.4)} toneMapped={false} fog={false} />
      </mesh>
      {nuit ? (
        <mesh position={[80, 80, -250]}>
          <circleGeometry args={[10, 32]} />
          <meshBasicMaterial color={new THREE.Color(1.6, 1.6, 1.4)} toneMapped={false} fog={false} />
        </mesh>
      ) : null}
      <hemisphereLight args={["#d6efff", "#8a8a70", 1.15]} />
      <ambientLight intensity={0.2} />
      <directionalLight position={[-40, 60, 40]} intensity={2.5} color="#fff1d6" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={200} shadow-bias={-0.0003} shadow-normalBias={0.04} />
      <Maillage geo={gauche} />
      <Maillage geo={droite} />
      <Maillage geo={lumG} lumineux force={1.1} />
      <Maillage geo={lumD} lumineux force={nuit ? 2.6 : 0.9} />
      {/* la coupure : une ligne lumineuse au sol et un rideau de lumière très léger */}
      <mesh position={[0, 0.12, -70]}>
        <boxGeometry args={[0.16, 0.06, 260]} />
        <meshBasicMaterial color={new THREE.Color(2.4 * lueur * pulse, 2.3 * lueur * pulse, 1.8 * lueur * pulse)} toneMapped={false} />
      </mesh>
      <mesh position={[0, 30, -70]} rotation={[0, PI / 2, 0]}>
        <planeGeometry args={[260, 60]} />
        <meshBasicMaterial color="#fff6d8" transparent opacity={0.07 * lueur} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
};
