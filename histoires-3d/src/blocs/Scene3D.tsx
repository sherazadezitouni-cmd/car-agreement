import React, { useContext, useEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useDelayRender, useVideoConfig } from "remotion";
import { policeAnton } from "../troupe/Kit";
import { PostRendu, RenduForce, useRenduPhase } from "./Rendu";
import type { V3 } from "./poses";

// Attend que la police des écrans soit chargée avant de dessiner les textures du front.
export const usePoliceBlocs = () => {
  const { delayRender, continueRender } = useDelayRender();
  const [pret, setPret] = useState(false);
  const [poignee] = useState(() => delayRender("police des écrans 3D"));
  useEffect(() => {
    // La police peut ne pas être encore enregistrée : on réessaie jusqu'à ce qu'une face soit chargée.
    let essais = 0;
    const essayer = () => {
      document.fonts
        .load(`120px ${policeAnton}`, "0123456789 €ABCÉ")
        .then((faces) => {
          if (faces.length === 0 && essais++ < 100) {
            setTimeout(essayer, 50);
            return;
          }
          setPret(true);
          continueRender(poignee);
        })
        .catch(() => {
          setPret(true);
          continueRender(poignee);
        });
    };
    essayer();
  }, [continueRender, poignee]);
  return pret;
};

// Scène 3D plein cadre. Si un RenduPhase est fourni (épisodes récents), rendu haute qualité en 4 phases.
export const Scene3D: React.FC<{ readonly children: React.ReactNode; readonly cible?: V3 }> = ({ children, cible = [0, 1.5, 0] }) => {
  const { width, height } = useVideoConfig();
  const phase = useRenduPhase();
  const force = useContext(RenduForce);
  if (phase > 0) {
    return (
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }} camera={{ fov: 38, position: [0, 2, 8] }}>
        {children}
        <PostRendu phase={phase as 1 | 2 | 3 | 4} centre={cible} force={force} />
      </ThreeCanvas>
    );
  }
  return (
    <ThreeCanvas width={width} height={height} flat shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 38, position: [0, 2, 8] }}>
      {children}
    </ThreeCanvas>
  );
};
