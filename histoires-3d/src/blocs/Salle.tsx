import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { nuance, toile } from "./dessins";
import { Lumieres } from "./Decors";
import { Bloc, matiere } from "./Perso";
import type { V3 } from "./poses";

// La salle à manger de Sylvie, en blocs : table du dimanche au centre (Sylvie au bout, Julien à gauche,
// Camille à droite), buffet, fenêtres, cadres, suspension. Version « jour » et version « soir ».

export const TABLE = { x: 0, z: -0.1, l: 2.6, p: 1.6, h: 0.78 } as const;

const texParquet = () =>
  toile(
    "parquet",
    256,
    256,
    (c) => {
      const teintes = ["#b98552", "#a87444", "#c4915e", "#b07a48"];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = teintes[i % 4];
        c.fillRect(0, i * 32, 256, 32);
        c.fillStyle = "rgba(0,0,0,0.18)";
        c.fillRect(0, i * 32, 256, 3);
        c.fillRect(((i * 97) % 200) + 20, i * 32, 3, 32);
      }
    },
    [6, 6],
  );

const texPapierPeint = (soir: boolean) =>
  toile(
    `papier|${soir}`,
    128,
    128,
    (c) => {
      c.fillStyle = soir ? "#5d6a5a" : "#cfe0c4";
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = soir ? "#55624f" : "#bdd3ae";
      c.fillRect(0, 0, 40, 128);
      c.fillStyle = soir ? "#6a7765" : "#e0ecd6";
      for (let y = 16; y < 128; y += 32) {
        c.beginPath();
        c.arc(84, y, 7, 0, Math.PI * 2);
        c.fill();
      }
    },
    [10, 3],
  );

const texNappe = () =>
  toile(
    "nappe",
    128,
    128,
    (c) => {
      c.fillStyle = "#fbf7ef";
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "rgba(226,69,60,0.55)";
      for (let k = 0; k < 4; k++) {
        c.fillRect(k * 32, 0, 16, 128);
        c.fillRect(0, k * 32, 128, 16);
      }
    },
    [3, 2],
  );

const texCadre = (graine: number) =>
  toile(`cadre|${graine}`, 128, 160, (c) => {
    const fonds = ["#9fd3ff", "#ffd59a", "#c7f0b8"];
    c.fillStyle = fonds[graine % 3];
    c.fillRect(0, 0, 128, 160);
    c.fillStyle = "#7cc46c";
    c.fillRect(0, 110, 128, 50);
    // Deux petites silhouettes en blocs (photo de famille)
    const persos: [number, string][] = graine % 2 ? [[40, "#11905e"], [84, "#1f2d52"]] : [[64, "#11905e"]];
    persos.forEach(([x, col]) => {
      c.fillStyle = "#f2c7a2";
      c.fillRect(x - 14, 46, 28, 28);
      c.fillStyle = col;
      c.fillRect(x - 18, 74, 36, 40);
    });
  });

const Chaise: React.FC<{ readonly p: V3; readonly r: number; readonly e?: number }> = ({ p, r, e = 1 }) => (
  <group position={p as [number, number, number]} rotation={[0, r, 0]} scale={e}>
    <Bloc t={[0.8, 0.1, 0.72]} c="#8a5a34" p={[0, 0.17, 0.05]} arrondi={0.03} />
    <Bloc t={[0.8, 1.15, 0.1]} c="#8a5a34" p={[0, 0.72, -0.34]} arrondi={0.03} />
    <Bloc t={[0.62, 0.4, 0.04]} c="#e2453c" p={[0, 0.95, -0.28]} arrondi={0.02} />
    {[
      [-0.33, -0.3],
      [0.33, -0.3],
      [-0.33, 0.36],
      [0.33, 0.36],
    ].map(([x, z], i) => (
      <Bloc key={i} t={[0.08, 0.18, 0.08]} c="#6e4426" p={[x, 0.06, z]} arrondi={0.02} />
    ))}
  </group>
);

const Assiette: React.FC<{ readonly p: V3 }> = ({ p }) => {
  const g = useMemo(() => new THREE.CylinderGeometry(0.24, 0.2, 0.04, 28), []);
  return <mesh geometry={g} material={matiere("#fbfbf8", 0.35)} position={p as [number, number, number]} castShadow receiveShadow />;
};

const Verre: React.FC<{ readonly p: V3; readonly vin?: boolean }> = ({ p, vin }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.14, 0.22, 0.14]} c="#d8f1ff" p={[0, 0.11, 0]} arrondi={0.03} rugosite={0.1} />
    {vin ? <Bloc t={[0.11, 0.09, 0.11]} c="#8a1f35" p={[0, 0.07, 0]} arrondi={0.02} /> : null}
  </group>
);

// Le gratin fumant au centre de la table.
const Gratin: React.FC<{ readonly fume?: boolean }> = ({ fume = true }) => {
  const f = useCurrentFrame();
  return (
    <group position={[TABLE.x, TABLE.h, TABLE.z]}>
      <Bloc t={[0.8, 0.16, 0.52]} c="#fbfbf8" p={[0, 0.08, 0]} arrondi={0.05} rugosite={0.3} />
      <Bloc t={[0.68, 0.06, 0.4]} c="#e8b04a" p={[0, 0.15, 0]} arrondi={0.03} />
      {[-0.2, 0, 0.18].map((x, i) => (
        <Bloc key={i} t={[0.12, 0.04, 0.1]} c="#c47a2e" p={[x, 0.19, (i - 1) * 0.08]} arrondi={0.02} />
      ))}
      {fume
        ? [0, 1, 2].map((k) => {
            const t = ((f * 0.025 + k / 3) % 1 + 1) % 1;
            return (
              <mesh key={k} position={[(k - 1) * 0.16, 0.26 + t * 0.5, Math.sin(f / 9 + k) * 0.04]} scale={0.05 + t * 0.07}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * (1 - t)} depthWrite={false} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

const Couvert: React.FC<{ readonly fourchetteJulien: boolean }> = ({ fourchetteJulien }) => (
  <>
    <Gratin />
    {/* Couverts : Sylvie au fond, Julien à gauche, Camille à droite */}
    <Assiette p={[0, TABLE.h + 0.03, -0.62]} />
    <Assiette p={[-0.92, TABLE.h + 0.03, 0.05]} />
    <Assiette p={[0.92, TABLE.h + 0.03, 0.05]} />
    <Verre p={[0.4, TABLE.h, -0.6]} vin />
    <Verre p={[-0.9, TABLE.h, -0.35]} vin />
    <Verre p={[0.9, TABLE.h, -0.35]} />
    {fourchetteJulien ? <Bloc t={[0.36, 0.025, 0.05]} c="#d6dbe2" p={[-0.92, TABLE.h + 0.06, 0.38]} arrondi={0.01} rugosite={0.3} /> : null}
    <Bloc t={[0.42, 0.14, 0.24]} c="#e0a95a" p={[0.55, TABLE.h + 0.07, 0.35]} arrondi={0.08} />
    <Bloc t={[0.1, 0.42, 0.1]} c="#3f6e3a" p={[-0.45, TABLE.h + 0.21, -0.35]} arrondi={0.03} rugosite={0.2} />
  </>
);

export const SalleAManger: React.FC<{ readonly soir?: boolean; readonly transparent?: boolean; readonly fourchetteJulien?: boolean; readonly couvert?: boolean; readonly casse?: number }> = ({ soir = false, transparent = false, fourchetteJulien = true, couvert = true, casse = 0 }) => {
  const parquet = texParquet();
  const papier = texPapierPeint(soir);
  const nappe = texNappe();
  if (transparent) {
    return (
      <>
        <Lumieres a="interieur" soleil={[4, 7, 6]} zone={8} transparent />
        <pointLight position={[0, 3.4, 1.5]} intensity={4} distance={10} color="#ffe2b0" />
      </>
    );
  }
  const vitre = soir ? "#25306a" : "#bfe9ff";
  return (
    <>
      <Lumieres a={soir ? "soir" : "interieur"} soleil={[6, 7, 2]} zone={8} />
      {/* Sol et murs */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={parquet} roughness={0.8} />
      </mesh>
      {(
        [
          [[0, 2.6, -3.6], [0, 0, 0], 12],
          [[-5, 2.6, 1.5], [0, Math.PI / 2, 0], 12],
          [[5, 2.6, 1.5], [0, -Math.PI / 2, 0], 12],
          [[0, 2.6, 7.5], [0, Math.PI, 0], 12],
        ] as const
      ).map(([p, r, l], i) => (
        <mesh key={i} position={p as unknown as [number, number, number]} rotation={r as unknown as [number, number, number]} receiveShadow>
          <planeGeometry args={[l, 5.2]} />
          <meshStandardMaterial map={papier} roughness={0.95} />
        </mesh>
      ))}
      {/* Plinthes */}
      <Bloc t={[10, 0.22, 0.08]} c="#f4efe6" p={[0, 0.11, -3.56]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.08, 0.22, 11]} c="#f4efe6" p={[-4.96, 0.11, 1.5]} arrondi={0.02} ombre={false} />
      <Bloc t={[0.08, 0.22, 11]} c="#f4efe6" p={[4.96, 0.11, 1.5]} arrondi={0.02} ombre={false} />

      {/* Mur du fond (derrière Sylvie) : fenêtre, cadres, horloge */}
      <group position={[2.4, 2.4, -3.55]}>
        <Bloc t={[1.7, 1.9, 0.12]} c="#f7f4ee" arrondi={0.03} ombre={false} />
        <Bloc t={[1.45, 1.65, 0.06]} c={vitre} p={[0, 0, 0.05]} emissif={soir ? undefined : "#bfe9ff"} arrondi={0.02} ombre={false} />
        <Bloc t={[0.08, 1.65, 0.1]} c="#f7f4ee" p={[0, 0, 0.07]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.5, 2.2, 0.14]} c="#e2453c" p={[-1.05, -0.05, 0.12]} arrondi={0.05} />
        <Bloc t={[0.5, 2.2, 0.14]} c="#e2453c" p={[1.05, -0.05, 0.12]} arrondi={0.05} />
      </group>
      {[
        [-1.0, 3.0, 0],
        [0.15, 3.25, 1],
        [-2.3, 2.7, 2],
      ].map(([x, y, g]) => (
        <group key={g} position={[x, y, -3.54]}>
          <Bloc t={[0.72, 0.88, 0.07]} c="#c9a24a" arrondi={0.02} ombre={false} />
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[0.58, 0.72]} />
            <meshStandardMaterial map={texCadre(g)} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <group position={[1.0, 3.9, -3.52]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={matiere("#2c2f3a")}>
          <cylinderGeometry args={[0.3, 0.3, 0.06, 28]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.035]} material={matiere("#fbf7ef")}>
          <cylinderGeometry args={[0.25, 0.25, 0.02, 28]} />
        </mesh>
        <Bloc t={[0.03, 0.2, 0.02]} c="#2c2f3a" p={[0, 0.08, 0.05]} arrondi={0.005} ombre={false} />
        <Bloc t={[0.14, 0.03, 0.02]} c="#2c2f3a" p={[0.06, 0, 0.05]} arrondi={0.005} ombre={false} />
      </group>

      {/* Mur de gauche (derrière Julien) : buffet avec vaisselle, plante */}
      <group position={[-4.6, 0, -0.4]}>
        <Bloc t={[0.7, 1.1, 2.6]} c="#8a5a34" p={[0, 0.55, 0]} arrondi={0.04} />
        <Bloc t={[0.74, 0.08, 2.7]} c="#6e4426" p={[0, 1.12, 0]} arrondi={0.02} />
        <Bloc t={[0.3, 1.5, 2.4]} c="#a06a3e" p={[-0.15, 1.9, 0]} arrondi={0.03} />
        {[-0.8, -0.3, 0.2, 0.7].map((z, i) => (
          <mesh key={i} position={[0.05, 1.78 + (i % 2) * 0.02, z]} rotation={[0, 0, Math.PI / 2 - 0.15]} material={matiere(i % 2 ? "#e9f3ff" : "#fbfbf8", 0.3)}>
            <cylinderGeometry args={[0.2, 0.2, 0.03, 24]} />
          </mesh>
        ))}
        {[-0.9, -0.5, 0.5, 0.9].map((z, i) => (
          <Bloc key={i} t={[0.18, 0.22, 0.18]} c="#d8f1ff" p={[0.05, 2.35, z]} arrondi={0.04} rugosite={0.1} />
        ))}
        <Bloc t={[0.04, 0.4, 0.5]} c="#6e4426" p={[0.36, 0.55, -0.6]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.04, 0.4, 0.5]} c="#6e4426" p={[0.36, 0.55, 0.6]} arrondi={0.01} ombre={false} />
      </group>
      <group position={[-4.4, 0, 2.2]}>
        <Bloc t={[0.6, 0.6, 0.6]} c="#d0704a" p={[0, 0.3, 0]} arrondi={0.06} />
        <Bloc t={[0.9, 0.8, 0.9]} c="#4fb04a" p={[0, 1.0, 0]} arrondi={0.18} />
        <Bloc t={[0.6, 0.6, 0.6]} c="#5cc456" p={[0.1, 1.55, 0]} arrondi={0.16} />
      </group>
      <group position={[-4.94, 2.9, 1.6]} rotation={[0, Math.PI / 2, 0]}>
        <Bloc t={[1.0, 0.75, 0.07]} c="#c9a24a" arrondi={0.02} ombre={false} />
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[0.86, 0.6]} />
          <meshStandardMaterial map={texCadre(4)} roughness={0.9} />
        </mesh>
      </group>

      {/* Mur de droite (derrière Camille) : fenêtre et étagère */}
      <group position={[4.94, 2.4, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Bloc t={[1.9, 1.9, 0.12]} c="#f7f4ee" arrondi={0.03} ombre={false} />
        <Bloc t={[1.65, 1.65, 0.06]} c={vitre} p={[0, 0, 0.05]} emissif={soir ? undefined : "#bfe9ff"} arrondi={0.02} ombre={false} />
        <Bloc t={[0.08, 1.65, 0.1]} c="#f7f4ee" p={[0, 0, 0.07]} arrondi={0.01} ombre={false} />
        <Bloc t={[1.65, 0.08, 0.1]} c="#f7f4ee" p={[0, 0, 0.07]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.5, 2.2, 0.14]} c="#e2453c" p={[-1.15, -0.05, 0.12]} arrondi={0.05} />
        <Bloc t={[0.5, 2.2, 0.14]} c="#e2453c" p={[1.15, -0.05, 0.12]} arrondi={0.05} />
      </group>
      <group position={[4.75, 0, -2.2]}>
        <Bloc t={[0.4, 2.0, 1.2]} c="#f4efe6" p={[0, 1.0, 0]} arrondi={0.04} />
        {[0.5, 1.1, 1.7].map((y, i) => (
          <Bloc key={i} t={[0.3, 0.32, 0.8]} c={["#e2453c", "#2d6fd1", "#f2a33a"][i]} p={[-0.05, y, 0]} arrondi={0.03} />
        ))}
      </group>

      {/* Suspension au-dessus de la table */}
      <group position={[TABLE.x, 3.9, TABLE.z]}>
        <Bloc t={[0.04, 1.2, 0.04]} c="#2c2f3a" p={[0, 0.6, 0]} arrondi={0.01} ombre={false} />
        <Bloc t={[0.8, 0.36, 0.8]} c={soir ? "#ffcf6a" : "#f2a33a"} emissif={soir ? "#ffcf6a" : undefined} arrondi={0.08} ombre={false} />
      </group>
      <pointLight position={[TABLE.x, 3.3, TABLE.z]} intensity={soir ? 8 : 5} distance={11} color="#ffd9a0" castShadow={false} />
      {soir ? <pointLight position={[0, 2.6, 3.5]} intensity={6} distance={9} color="#ffcf9a" /> : null}

      {/* Table du dimanche */}
      <group>
        {casse > 0 ? (
          [-1, 1].map((k) => (
            <group key={k} position={[TABLE.x + (k * TABLE.l) / 4, TABLE.h - 0.05 - casse * 0.14, TABLE.z]} rotation={[0, 0, -k * casse * 0.2]}>
              <Bloc t={[TABLE.l / 2 - 0.02, 0.1, TABLE.p]} c="#8a5a34" arrondi={0.03} />
              <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[TABLE.l / 2 + 0.08, TABLE.p + 0.2]} />
                <meshStandardMaterial map={nappe} roughness={0.9} />
              </mesh>
            </group>
          ))
        ) : (
          <>
            <Bloc t={[TABLE.l, 0.1, TABLE.p]} c="#8a5a34" p={[TABLE.x, TABLE.h - 0.05, TABLE.z]} arrondi={0.03} />
            <mesh position={[TABLE.x, TABLE.h + 0.006, TABLE.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[TABLE.l + 0.2, TABLE.p + 0.2]} />
              <meshStandardMaterial map={nappe} roughness={0.9} />
            </mesh>
          </>
        )}
        {[
          [-1.15, -0.75],
          [1.15, -0.75],
          [-1.15, 0.55],
          [1.15, 0.55],
        ].map(([x, z], i) => (
          <Bloc key={i} t={[0.12, TABLE.h - 0.1, 0.12]} c="#6e4426" p={[x, (TABLE.h - 0.1) / 2, z]} arrondi={0.02} />
        ))}
        {couvert ? <Couvert fourchetteJulien={fourchetteJulien} /> : null}
      </group>

      {/* Chaises */}
      <Chaise p={[0, 0, -1.3]} r={0} e={0.9} />
      <Chaise p={[-1.78, 0, 0.1]} r={Math.PI / 2 - 0.45} e={1.06} />
      <Chaise p={[1.78, 0, 0.1]} r={-(Math.PI / 2 - 0.45)} e={0.96} />
      {/* Couleur de rappel près de la porte (contrechamp) */}
      <Bloc t={[1.4, 2.6, 0.1]} c={nuance("#8a5a34", 0.1)} p={[-2.5, 1.3, 7.44]} arrondi={0.03} ombre={false} />
    </>
  );
};
