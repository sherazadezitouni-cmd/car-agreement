import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

// L'ambiance de nuit de la ville du Géant : fond, brouillard, lumière de lune bleutée.
// Comme l'original, la nuit reste lisible (façades pastel visibles sous une lumière bleu-violet).
// ext (0 → 1) : la ville s'éteint (l'ambiance baisse). ciel = 0 pour le flash-back très sombre.
export const BROUILLARD: readonly [string, number, number] = ["#141a3a", 45, 190];

export const Nuit: React.FC<{ readonly ext?: number; readonly ciel?: number }> = ({ ext = 0, ciel = 1 }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const fond = new THREE.Color(ciel > 0.5 ? "#0b1030" : "#05060c");
    scene.background = fond;
    const c = new THREE.Color(ciel > 0.5 ? BROUILLARD[0] : "#06070f").lerp(new THREE.Color("#070912"), ext * 0.6);
    scene.fog = new THREE.Fog(c, BROUILLARD[1], BROUILLARD[2]);
  }, [scene, ciel, ext]);
  const k = ciel * (1 - 0.8 * ext); // ville éteinte : les façades plongent presque dans le noir
  return (
    <>
      <hemisphereLight args={["#5a6ab8", "#1a1c2c", 0.85 * k]} />
      <ambientLight intensity={0.1 * k} color="#8090ff" />
      {/* la lune, haute à l'ouest-nord-ouest : lumière froide qui dessine les volumes */}
      <directionalLight position={[-60, 90, -110]} intensity={0.55 * k} color="#9fb2ff" />
    </>
  );
};
