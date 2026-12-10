import React from "react";
import { useCurrentFrame } from "remotion";
import { Lumieres, Nuages } from "./Decors";
import { Panneau, TapisOr } from "./Lieux";
import { Bloc, matiere } from "./Perso";
import type { V3 } from "./poses";

// Lieux de la version longue : Banque des Larmes, Musée des Chagrins, bureau de M. Mouchoir (piscine d'or).

export const Banque: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[9, 6, 4]} c="#e8e2d4" p={[0, 3, 0]} arrondi={0.08} />
    <Bloc t={[9.6, 0.6, 4.6]} c="#c9a24a" p={[0, 6.3, 0]} arrondi={0.06} rugosite={0.35} />
    {[-3.2, -1.6, 0, 1.6, 3.2].map((x) => (
      <Bloc key={x} t={[0.6, 4.6, 0.6]} c="#ffffff" p={[x, 2.3, 2.3]} arrondi={0.08} />
    ))}
    <Panneau p={[0, 5.4, 2.06]} texte="BANQUE DES LARMES" fond="#c9a24a" encre="#1a1420" l={6} h={0.9} />
    <Bloc t={[2, 2.8, 0.1]} c="#2c2f3a" p={[0, 1.4, 2.05]} arrondi={0.03} ombre={false} />
    <Panneau p={[3.2, 1.2, 2.66]} texte={"💧 DÉTECTEUR\nDE FAUSSES LARMES"} fond="#e2453c" l={1.6} h={0.8} lumineux />
  </group>
);

// Musée des Chagrins : salle sombre, vitrines éclairées avec des larmes célèbres.
export const Musee: React.FC = () => {
  const f = useCurrentFrame();
  const vitrines: [number, number, string][] = [
    [-4, -2, "LA LARME\nDU ROI"],
    [0, -2.6, "LE LINGOT\nDE MARCEL"],
    [4, -2, "1ʳᵉ LARME\nDE LA VILLE"],
    [-4.4, 1.6, "CHAGRIN\nD'AMOUR 1987"],
    [4.4, 1.6, "LARME\nDE CROCODILE"],
  ];
  return (
    <>
      <Lumieres a="nuit" soleil={[4, 8, 6]} zone={10} />
      <ambientLight intensity={0.35} />
      <Bloc t={[18, 0.1, 14]} c="#3a2a3a" p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
      <Bloc t={[18, 6, 0.2]} c="#2a1e30" p={[0, 3, -5]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.2, 6, 14]} c="#2a1e30" p={[-8, 3, 0]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.2, 6, 14]} c="#2a1e30" p={[8, 3, 0]} arrondi={0.02} ombre={false} />
      <Panneau p={[0, 4.6, -4.88]} texte="MUSÉE DES CHAGRINS" fond="#2a1e30" encre="#f5c518" l={6} h={1} lumineux />
      {vitrines.map(([x, z, t], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bloc t={[1.4, 1.1, 1.4]} c="#1a1420" p={[0, 0.55, 0]} arrondi={0.04} />
          <Bloc t={[1.2, 1.2, 1.2]} c="#bfe9ff" p={[0, 1.7, 0]} arrondi={0.04} rugosite={0.05} />
          {i === 1 ? (
            <Bloc t={[0.6, 0.25, 0.32]} c="#f5c518" p={[0, 1.35, 0]} emissif="#a87a00" arrondi={0.04} rugosite={0.2} />
          ) : (
            <mesh position={[0, 1.6 + Math.sin(f / 20 + i) * 0.05, 0]} scale={[0.14, 0.2, 0.14]} material={matiere("#9fe0ff", 0.1, "#4ab8ff")}>
              <sphereGeometry args={[1, 16, 12]} />
            </mesh>
          )}
          <pointLight position={[0, 2.6, 0]} intensity={4} distance={4} color="#bfe9ff" />
          <Panneau p={[0, 0.7, 0.72]} texte={t} fond="#f4f1e6" encre="#1a1420" l={1.1} h={0.55} />
        </group>
      ))}
    </>
  );
};

// Bureau de M. Mouchoir au dernier étage : baies vitrées sur le ciel, piscine remplie d'or.
export const Bureau: React.FC = () => (
  <>
    <Lumieres a="couchant" soleil={[-8, 6, -12]} zone={10} />
    <Nuages a="couchant" />
    <Bloc t={[16, 0.1, 12]} c="#2c2f3a" p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
    {/* Baies vitrées (cadres) */}
    {[-6, -3, 0, 3, 6].map((x) => (
      <Bloc key={x} t={[0.12, 5, 0.12]} c="#1a1a22" p={[x, 2.5, -5]} arrondi={0.02} />
    ))}
    <Bloc t={[16, 0.12, 0.12]} c="#1a1a22" p={[0, 5, -5]} arrondi={0.02} />
    {/* Piscine d'or */}
    <group position={[2.6, 0, -1.5]}>
      <Bloc t={[5.2, 0.5, 3.6]} c="#f4f4f2" p={[0, 0.25, 0]} arrondi={0.06} />
      <Bloc t={[4.8, 0.1, 3.2]} c="#f5c518" p={[0, 0.48, 0]} emissif="#a87a00" arrondi={0.02} rugosite={0.25} />
      <TapisOr n={260} x={[-2.3, 2.3]} z={[-1.5, 1.5]} y={0.5} graine="piscine" epaisseur={2} />
      <Bloc t={[0.08, 1.4, 0.08]} c="#d6dbe2" p={[-2.2, 1.0, 1.3]} r={[0.2, 0, 0]} arrondi={0.02} rugosite={0.2} />
    </group>
    {/* Bureau et fauteuil */}
    <group position={[-3.2, 0, -0.8]}>
      <Bloc t={[3.2, 0.14, 1.4]} c="#1a1410" p={[0, 1.0, 0]} arrondi={0.04} rugosite={0.3} />
      <Bloc t={[0.14, 1.0, 1.2]} c="#1a1410" p={[-1.4, 0.5, 0]} arrondi={0.03} />
      <Bloc t={[0.14, 1.0, 1.2]} c="#1a1410" p={[1.4, 0.5, 0]} arrondi={0.03} />
      <Bloc t={[0.9, 0.04, 0.6]} c="#fbf6e6" p={[0.3, 1.09, 0.2]} r={[0, 0.2, 0]} arrondi={0.01} />
      <Bloc t={[1.0, 1.6, 0.3]} c="#8a1f35" p={[0, 1.2, -1.1]} arrondi={0.1} />
    </group>
  </>
);
