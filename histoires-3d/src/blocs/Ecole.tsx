import React from "react";
import { Lumieres, Nuages } from "./Decors";
import { Panneau } from "./Lieux";
import { Bloc } from "./Perso";
import type { V3 } from "./poses";
import { toile } from "./dessins";

// L'école de Noé en blocs : la cour (photo de classe), le couloir des casiers, la classe ; la mairie ; la balance.

const texBitume = () =>
  toile(
    "bitume",
    128,
    128,
    (c) => {
      c.fillStyle = "#8f949c";
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "#858a92";
      for (let i = 0; i < 40; i++) {
        c.fillRect((i * 37) % 128, (i * 53) % 128, 4, 4);
      }
    },
    [20, 20],
  );

const Batiment: React.FC<{ readonly p: V3; readonly l: number; readonly h: number; readonly c: string; readonly enseigne?: string }> = ({ p, l, h, c, enseigne }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[l, h, 4]} c={c} p={[0, h / 2, 0]} arrondi={0.08} />
    <Bloc t={[l + 0.4, 0.4, 4.4]} c="#b3202f" p={[0, h + 0.2, 0]} arrondi={0.06} />
    {Array.from({ length: Math.floor(l / 2) }).flatMap((_, k) =>
      [1.6, 4.0].filter((y) => y < h - 0.8).map((y) => (
        <group key={`${k}|${y}`} position={[-l / 2 + 1.1 + k * 2, y, 2.02]}>
          <Bloc t={[1.2, 1.2, 0.08]} c="#ffffff" arrondi={0.03} ombre={false} />
          <Bloc t={[1.0, 1.0, 0.06]} c="#7cc4f0" p={[0, 0, 0.03]} emissif="#7cc4f0" arrondi={0.02} ombre={false} />
        </group>
      )),
    )}
    {enseigne ? <Panneau p={[0, h - 0.7, 2.06]} texte={enseigne} fond="#2d6fd1" l={Math.min(l - 1, 5)} h={1.0} /> : null}
    <Bloc t={[1.6, 2.4, 0.1]} c="#7a4e2c" p={[l / 2 - 2, 1.2, 2.04]} arrondi={0.03} ombre={false} />
  </group>
);

const Arbre: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.4, 2.4, 0.4]} c="#7a4e2c" p={[0, 1.2, 0]} />
    <Bloc t={[2.2, 1.6, 2.2]} c="#4fb04a" p={[0, 3.0, 0]} arrondi={0.2} />
    <Bloc t={[1.5, 1.0, 1.5]} c="#5cc456" p={[0, 4.1, 0]} arrondi={0.2} />
  </group>
);

// La cour : bâtiment de l'école au fond, marelle, arbres, gradins de la photo et le photographe.
export const Cour: React.FC<{ readonly photo?: boolean }> = ({ photo = false }) => (
  <>
    <Lumieres a="jour" soleil={[8, 14, 10]} zone={14} />
    <Nuages />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial map={texBitume()} roughness={0.95} />
    </mesh>
    <Batiment p={[0, 0, -9]} l={16} h={7.5} c="#f2e2c4" enseigne="ÉCOLE JULES-VERNE" />
    <Batiment p={[-13, 0, -6]} l={8} h={5} c="#e9a07a" />
    <Batiment p={[13, 0, -6]} l={8} h={5} c="#b8c9d9" />
    {/* Marelle */}
    {[0, 1, 2, 3, 4].map((k) => (
      <Bloc key={k} t={[0.8, 0.01, 0.8]} c="#ffffff" p={[4.5, 0.006, 2.5 - k * 0.9]} arrondi={0.005} ombre={false} />
    ))}
    <Arbre p={[-6.5, 0, -2]} />
    <Arbre p={[7.5, 0, -2.5]} />
    {/* Grillage */}
    {Array.from({ length: 12 }).map((_, k) => (
      <Bloc key={k} t={[0.08, 1.6, 0.08]} c="#2c2f3a" p={[-12 + k * 2.2, 0.8, 9]} arrondi={0.02} />
    ))}
    <Bloc t={[26, 0.06, 0.06]} c="#2c2f3a" p={[0, 1.55, 9]} arrondi={0.01} />
    {photo ? (
      <>
        {/* Gradins de la photo de classe */}
        <Bloc t={[6, 0.35, 0.9]} c="#c9b48a" p={[0, 0.17, -2.2]} arrondi={0.04} />
        <Bloc t={[6, 0.7, 0.9]} c="#c9b48a" p={[0, 0.35, -3.1]} arrondi={0.04} />
        <Panneau p={[0, 3.2, -6.9]} texte="PHOTO DE CLASSE" fond="#f5c518" encre="#1a1420" l={4.2} h={0.9} />
        {/* Photographe */}
        <group position={[3.2, 0, 4.0]} rotation={[0, -0.6, 0]}>
          <Bloc t={[0.06, 1.3, 0.06]} c="#2c2f3a" p={[-0.25, 0.65, 0.2]} r={[0.2, 0, 0.2]} arrondi={0.01} />
          <Bloc t={[0.06, 1.3, 0.06]} c="#2c2f3a" p={[0.25, 0.65, 0.2]} r={[0.2, 0, -0.2]} arrondi={0.01} />
          <Bloc t={[0.06, 1.3, 0.06]} c="#2c2f3a" p={[0, 0.65, -0.25]} r={[-0.25, 0, 0]} arrondi={0.01} />
          <Bloc t={[0.55, 0.4, 0.4]} c="#1b1d24" p={[0, 1.45, 0]} arrondi={0.05} />
          <Bloc t={[0.22, 0.22, 0.3]} c="#3a3f4a" p={[0, 1.45, -0.3]} arrondi={0.05} />
        </group>
      </>
    ) : null}
  </>
);

// Le couloir des casiers.
export const Couloir: React.FC<{ readonly ouvert?: number; readonly nuit?: boolean }> = ({ ouvert = -1, nuit = false }) => {
  const couleurs = ["#2d6fd1", "#e2453c", "#f5c518", "#2f8f5b"];
  return (
    <>
      <Lumieres a={nuit ? "soir" : "interieur"} soleil={[4, 8, 6]} zone={9} />
      {nuit ? <pointLight position={[0, 3.5, 1]} intensity={5} distance={10} color="#9fb6ff" /> : null}
      <Bloc t={[20, 0.1, 10]} c="#d8d4cc" p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
      <Bloc t={[20, 5, 0.2]} c="#f2e6b8" p={[0, 2.5, -2.4]} arrondi={0.02} ombre={false} />
      <Bloc t={[20, 1.2, 0.22]} c="#7cc4f0" p={[0, 0.6, -2.3]} arrondi={0.02} ombre={false} />
      {Array.from({ length: 12 }).map((_, k) => {
        const x = -6.6 + k * 1.2;
        const c = couleurs[k % 4];
        return (
          <group key={k} position={[x, 0, -1.9]}>
            <Bloc t={[1.1, 2.6, 0.7]} c={c} p={[0, 1.3, 0]} arrondi={0.04} />
            {k === ouvert ? (
              <>
                <Bloc t={[0.95, 2.4, 0.05]} c="#2a2a33" p={[0, 1.3, 0.34]} arrondi={0.01} ombre={false} />
                <Bloc t={[1.0, 2.4, 0.06]} c={c} p={[-0.95, 1.3, 0.7]} r={[0, 1.4, 0]} arrondi={0.02} />
              </>
            ) : (
              <>
                {[2.2, 2.05, 1.9].map((y) => (
                  <Bloc key={y} t={[0.6, 0.04, 0.02]} c="#1a1420" p={[0, y, 0.36]} arrondi={0.005} ombre={false} />
                ))}
                <Bloc t={[0.08, 0.2, 0.04]} c="#d6dbe2" p={[0.38, 1.3, 0.37]} arrondi={0.01} ombre={false} />
              </>
            )}
          </group>
        );
      })}
    </>
  );
};

// La classe : tableau, bureaux.
export const Classe: React.FC<{ readonly tableau?: string }> = ({ tableau = "NE PAS SE MOQUER" }) => (
  <>
    <Lumieres a="interieur" soleil={[4, 8, 6]} zone={9} />
    <Bloc t={[16, 0.1, 14]} c="#c49a6a" p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
    <Bloc t={[16, 5, 0.2]} c="#f2e6b8" p={[0, 2.5, -4]} arrondi={0.02} ombre={false} />
    <Bloc t={[5, 2.2, 0.1]} c="#2f5a3a" p={[0, 2.6, -3.88]} arrondi={0.03} ombre={false} />
    <Bloc t={[5.2, 0.12, 0.2]} c="#8a5a34" p={[0, 1.45, -3.8]} arrondi={0.02} ombre={false} />
    <Panneau p={[0, 2.7, -3.82]} texte={tableau} fond="#2f5a3a" l={4.2} h={0.7} />
    {[-2.4, 0, 2.4].flatMap((x) =>
      [-1.6, 0.6].map((z) => (
        <group key={`${x}|${z}`} position={[x, 0, z]}>
          <Bloc t={[1.6, 0.08, 0.8]} c="#e2c48a" p={[0, 0.78, 0]} arrondi={0.02} />
          <Bloc t={[0.08, 0.75, 0.7]} c="#7a8494" p={[-0.7, 0.38, 0]} arrondi={0.02} />
          <Bloc t={[0.08, 0.75, 0.7]} c="#7a8494" p={[0.7, 0.38, 0]} arrondi={0.02} />
        </group>
      )),
    )}
  </>
);

// Bandes de scotch sur un perso allongé au sol.
export const Scotch: React.FC<{ readonly p: V3; readonly n: number }> = ({ p, n }) => (
  <group position={p as [number, number, number]}>
    {Array.from({ length: n }).map((_, k) => (
      <Bloc key={k} t={[1.4, 0.03, 0.18]} c="#d8d2b8" p={[0, 0.3, -0.7 + k * 0.32]} r={[0, (k % 2 ? 1 : -1) * 0.15, 0]} arrondi={0.005} />
    ))}
  </group>
);

// La mairie, avec le maire attaché par une corde.
export const Mairie: React.FC<{ readonly p: V3 }> = ({ p }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[8, 7, 4]} c="#f4f0e8" p={[0, 3.5, 0]} arrondi={0.08} />
    <Bloc t={[8.4, 0.5, 4.4]} c="#3a4f7a" p={[0, 7.2, 0]} arrondi={0.06} />
    <Panneau p={[0, 6.2, 2.04]} texte="MAIRIE" fond="#3a4f7a" l={3.2} h={0.9} />
    {[-2.6, -0.9, 0.9, 2.6].map((x) => (
      <Bloc key={x} t={[0.5, 4.5, 0.5]} c="#ffffff" p={[x, 2.25, 2.3]} arrondi={0.06} />
    ))}
    <Bloc t={[1.6, 2.6, 0.1]} c="#7a4e2c" p={[0, 1.3, 2.05]} arrondi={0.03} ombre={false} />
    {[-0.3, 0, 0.3].map((x, k) => (
      <Bloc key={k} t={[0.4, 0.25, 0.02]} c={["#2d6fd1", "#ffffff", "#e2453c"][k]} p={[x + 2.8, 6.0, 2.06]} arrondi={0.005} ombre={false} />
    ))}
  </group>
);

// Corde entre deux points.
export const Corde: React.FC<{ readonly de: V3; readonly a: V3 }> = ({ de, a }) => {
  const dx = a[0] - de[0];
  const dy = a[1] - de[1];
  const dz = a[2] - de[2];
  const l = Math.hypot(dx, dy, dz);
  const m: V3 = [(de[0] + a[0]) / 2, (de[1] + a[1]) / 2, (de[2] + a[2]) / 2];
  const rx = Math.atan2(Math.hypot(dx, dz), dy);
  const ry = Math.atan2(dx, dz);
  return (
    <group position={m as [number, number, number]} rotation={[0, ry, 0]}>
      <group rotation={[rx, 0, 0]}>
        <Bloc t={[0.04, l, 0.04]} c="#c9a24a" arrondi={0.01} ombre={false} />
      </group>
    </group>
  );
};

// Balance (pèse-personne) avec son cadran.
export const Balance: React.FC<{ readonly p: V3; readonly kilos: number }> = ({ p, kilos }) => (
  <group position={p as [number, number, number]}>
    <Bloc t={[0.9, 0.12, 0.9]} c="#f4f4f2" p={[0, 0.06, 0]} arrondi={0.05} />
    <Panneau p={[0, 0.125, 0.3]} r={[-Math.PI / 2, 0, 0]} texte={`${kilos} KG`} fond="#1a1420" encre="#7fe3ff" l={0.5} h={0.22} lumineux />
  </group>
);

// Salle des notes : mur d'écrans (un front par élève), machine à notes, liste noire.
export const SalleNotes: React.FC<{ readonly lina?: string; readonly directeur?: string }> = ({ lina = "0,5/20", directeur = "20/20" }) => {
  const notes = ["14/20", "9/20", "0/20", "17/20", "0/20", "12/20", "0/20", "8/20", "15/20", "0/20", "11/20", "0/20"];
  return (
    <>
      <Lumieres a="soir" soleil={[4, 8, 6]} zone={9} />
      <pointLight position={[0, 3.6, 2.6]} intensity={8} distance={10} color="#7fe3ff" />
      <Bloc t={[14, 0.1, 10]} c="#2c2f3a" p={[0, -0.05, 0]} arrondi={0.01} ombre={false} />
      <Bloc t={[14, 6, 0.2]} c="#1a1e30" p={[0, 3, -3]} arrondi={0.02} ombre={false} />
      {notes.map((n, k) => (
        <Panneau key={k} p={[-3.3 + (k % 6) * 1.32, 3.6 - Math.floor(k / 6) * 1.0, -2.88]} texte={n} fond="#0e1220" encre={n === "0/20" ? "#ff4d5e" : "#3ddc97"} l={1.2} h={0.85} lumineux />
      ))}
      <Panneau p={[-3.3, 1.6, -2.88]} texte={`LINA\n${lina}`} fond="#0e1220" encre="#ffd23f" l={1.2} h={0.85} lumineux />
      <Panneau p={[3.3, 1.6, -2.88]} texte={`BROCHARD\n${directeur}`} fond="#0e1220" encre={directeur.startsWith("0") ? "#ff4d5e" : "#ffd23f"} l={1.2} h={0.85} lumineux />
      <Panneau p={[0, 1.55, -2.88]} texte={"ÉLÈVES QUI POSENT\nTROP DE QUESTIONS"} fond="#3a0e14" encre="#ffffff" l={2.6} h={0.9} lumineux />
      {/* Console de la machine */}
      <group position={[0, 0, -1.6]}>
        <Bloc t={[3.2, 1.0, 1.0]} c="#3a3f4a" p={[0, 0.5, 0]} arrondi={0.06} />
        <Bloc t={[2.8, 0.08, 0.7]} c="#1a1a22" p={[0, 1.04, 0.05]} r={[-0.25, 0, 0]} arrondi={0.02} />
        {Array.from({ length: 20 }).map((_, k) => (
          <Bloc key={k} t={[0.18, 0.06, 0.16]} c={k % 7 === 0 ? "#ff4d5e" : "#d6dbe2"} p={[-1.2 + (k % 10) * 0.26, 1.1, -0.1 + Math.floor(k / 10) * 0.22]} r={[-0.25, 0, 0]} arrondi={0.02} ombre={false} />
        ))}
      </group>
    </>
  );
};
