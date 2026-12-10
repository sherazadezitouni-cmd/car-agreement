import React from "react";
import { AbsoluteFill } from "remotion";
import { Scene3D, usePoliceBlocs } from "../blocs/Scene3D";
import { Cam } from "../blocs/Decors";
import { RenduForce, RenduPhase } from "../blocs/Rendu";
import { Geant, Projecteur } from "../blocs/Place";
import { Nuit } from "../blocs/ville/Nuit";
import type { V3 } from "../blocs/poses";

// Atelier de la ville du Géant : une image fixe, une vue préréglée, pour mettre au point un module du décor
// sans rendre toute la vidéo. Rendu identique à la vidéo (phase 4, force de nuit 0,16).
//   npx remotion still src/atelier/<module>.tsx Atelier out.jpg --props='{"vue":3}' --gl=angle
// ou, plusieurs vues d'un coup : node out/atelier.mjs src/atelier/<module>.tsx <dossier> 0,1,3 '{"extinction":0.5}'

export type Vue = { readonly nom: string; readonly pos: V3; readonly cible: V3; readonly fov: number };
export const VUES: readonly Vue[] = [
  { nom: "ouverture (sol, depuis le sud)", pos: [0.6, 1.2, 16], cible: [0, 3.6, 0], fov: 52 },
  { nom: "dessus (les voitures encerclent la place)", pos: [-2.6, 30, 16], cible: [0, 0, 1], fov: 60 },
  { nom: "façade est (les voisins)", pos: [3.6, 3.0, -2.6], cible: [27, 9, -6], fov: 70 },
  { nom: "la ville large (plan de l'extinction)", pos: [-6, 2.2, 17], cible: [6, 12, -30], fov: 62 },
  { nom: "la rue (trottoir, passage piéton, boutiques)", pos: [12, 1.4, 14], cible: [22, 3, 4], fov: 55 },
  { nom: "générateur (gros plan)", pos: [1.23, 1.75, 10.92], cible: [2.03, 0.95, 7.92], fov: 46 },
  { nom: "nord (derrière le Géant)", pos: [0, 4, 10], cible: [0, 10, -27], fov: 50 },
  { nom: "vue aérienne 3/4 (comme l'original)", pos: [14, 22, 26], cible: [0, 2, 0], fov: 55 },
  { nom: "visage du Géant (fond derrière la tête)", pos: [1.4, 7.1, 6.2], cible: [0, 7.6, 0.6], fov: 34 },
  { nom: "avenue ouest (profondeur)", pos: [-14, 1.8, 2], cible: [-60, 6, 0], fov: 55 },
];

export type ProprietesAtelier = {
  readonly vue?: number;
  readonly pos?: V3;
  readonly cible?: V3;
  readonly fov?: number;
  readonly extinction?: number;
  readonly mouille?: number;
  readonly geant?: boolean;
  readonly projecteurs?: boolean;
  readonly sol?: boolean; // sol provisoire (sombre) pour les modules qui ne font pas le sol
};

export const AtelierScene: React.FC<ProprietesAtelier & { readonly children: (p: { extinction: number; mouille: number }) => React.ReactNode }> = ({
  vue = 0,
  pos,
  cible,
  fov,
  extinction = 0,
  mouille = 0,
  geant = true,
  projecteurs = true,
  sol = true,
  children,
}) => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
  }
  const v = VUES[vue] ?? VUES[0];
  const p = pos ?? v.pos;
  const c = cible ?? v.cible;
  return (
    <AbsoluteFill>
      <RenduPhase.Provider value={4}>
        <RenduForce.Provider value={0.16}>
          <Scene3D cible={c}>
            <Cam pos={p} cible={c} fov={fov ?? v.fov} />
            <Nuit ext={extinction} />
            {sol ? (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
                <circleGeometry args={[220, 64]} />
                <meshStandardMaterial color="#2a2d38" roughness={0.85} />
              </mesh>
            ) : null}
            {geant ? <Geant /> : null}
            {projecteurs ? [0, 1, 2, 3, 4, 5].map((k) => <Projecteur key={k} k={k} casse={k === 0} />) : null}
            {children({ extinction, mouille })}
          </Scene3D>
        </RenduForce.Provider>
      </RenduPhase.Provider>
      <div style={{ position: "absolute", left: 20, top: 20, color: "#fff", fontSize: 34, fontFamily: "sans-serif", textShadow: "0 2px 4px #000" }}>
        vue {vue} : {v.nom} · extinction {extinction}
      </div>
    </AbsoluteFill>
  );
};
