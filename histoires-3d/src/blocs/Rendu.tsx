import React, { createContext, useContext, useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, BrightnessContrast, DepthOfField, EffectComposer, HueSaturation, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useCurrentFrame } from "remotion";
import type { V3 } from "./poses";

// Rendu « haute qualité » (3 déc 2026, objectif : « 3D drastiquement améliorée »),
// pensé en 4 phases, comme un vrai studio :
//   1. formes : tout en argile grise (noir et blanc), éclairage neutre + occlusion ambiante → on juge les volumes ;
//   2. lumière : toujours en argile, mais lumière principale avec ombres douces, contre-jour, environnement ;
//   3. couleur : vraies matières et couleurs, étalonnage (contraste, saturation), tone mapping AgX ;
//   4. détails : halo lumineux (bloom), vignettage, poussières dans l'air, anti-crénelage.
// Activé par <RenduPhase.Provider value={n}> autour d'un épisode ; sans Provider, l'ancien rendu reste inchangé.

export const RenduPhase = createContext<0 | 1 | 2 | 3 | 4>(0);
export const useRenduPhase = () => useContext(RenduPhase);
// Force de l'éclairage « studio » (1 par défaut). Les scènes de nuit la baissent (Géant : 0,2), 0 = noir complet.
export const RenduForce = createContext(1);

const FLOU = 0; // le flou de profondeur casse le rendu avec --gl=angle (image blanche) : désactivé
const ARGILE = new THREE.MeshStandardMaterial({ color: "#d9d6d0", roughness: 0.92, metalness: 0 });

// Phases 1-2 : on remplace toutes les matières par de l'argile grise.
const Argile: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.overrideMaterial = ARGILE;
    return () => {
      scene.overrideMaterial = null;
    };
  }, [scene]);
  return null;
};


// Texture de grain (bruit) servant de relief fin : tissu, plastique mat, pavés. Faite une fois, en canvas.
const GRAIN = (() => {
  if (typeof document === "undefined") {
    return null;
  }
  const n = 256;
  const cv = document.createElement("canvas");
  cv.width = n;
  cv.height = n;
  const g = cv.getContext("2d")!;
  const img = g.createImageData(n, n);
  let s = 12345;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let k = 0; k < n * n; k++) {
    img.data[k * 4] = 128 + (r() - 0.5) * 70;
    img.data[k * 4 + 1] = 128 + (r() - 0.5) * 70;
    img.data[k * 4 + 2] = 255;
    img.data[k * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
})();

// Phases 3-4 : chaque matière reçoit un grain fin (relief), le sol pavé devient mouillé (reflets),
// et les grands plafonds/tuyaux ne portent plus d'ombre (sinon ils plongent toute la rue dans le noir).
const Detailleur: React.FC<{ readonly grain: boolean }> = ({ grain }) => {
  const scene = useThree((s) => s.scene);
  const frame = useCurrentFrame();
  const boite = useMemo(() => new THREE.Box3(), []);
  const taille = useMemo(() => new THREE.Vector3(), []);
  useLayoutEffect(() => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.userData.rendu) {
        return;
      }
      m.userData.rendu = true;
      boite.setFromObject(m);
      boite.getSize(taille);
      if (taille.y < 0.6 && (taille.x > 6 || taille.z > 6) && boite.min.y > 2.8) {
        m.castShadow = false;
      }
      const mat = m.material as THREE.MeshStandardMaterial;
      if (!mat || !(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial || mat.userData.rendu) {
        return;
      }
      mat.userData.rendu = true;
      if (mat.map && !mat.polygonOffset && mat.roughness < 0.95 && taille.y < 0.05 && (taille.x > 6 || taille.z > 6)) {
        // sol : pavés mouillés
        mat.roughness = 0.5;
        mat.color = new THREE.Color(0.62, 0.62, 0.66);
        mat.envMapIntensity = 0.7;
        mat.needsUpdate = true;
      } else if (!mat.map && grain && GRAIN && mat.metalness < 0.5) {
        mat.normalMap = GRAIN;
        mat.normalScale = new THREE.Vector2(0.12, 0.12);
        mat.needsUpdate = true;
      }
    });
  }, [scene, frame, grain, boite, taille]);
  return null;
};

// Poussières rondes (sprite doux).
const ROND = (() => {
  if (typeof document === "undefined") {
    return null;
  }
  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 64;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.4, "rgba(255,255,255,0.5)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
})();

// Brouillard léger de profondeur (phase 4) : seulement s'il n'y en a pas déjà un.
const Air: React.FC<{ readonly couleur?: string }> = ({ couleur = "#1a1a26" }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    if (!scene.fog) {
      scene.fog = new THREE.FogExp2(couleur, 0.012);
      return () => {
        scene.fog = null;
      };
    }
    return undefined;
  }, [scene, couleur]);
  return null;
};

// Poussières lumineuses qui flottent autour de la cible (phase 4).
const Poussieres: React.FC<{ readonly centre: V3 }> = ({ centre }) => {
  const frame = useCurrentFrame();
  const pts = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 90;
    const a = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const h = (x: number) => {
        const s = Math.sin(x * 12.9898 + k * 78.233) * 43758.5453;
        return s - Math.floor(s);
      };
      a[k * 3] = (h(1) - 0.5) * 9;
      a[k * 3 + 1] = h(2) * 4;
      a[k * 3 + 2] = (h(3) - 0.5) * 9;
    }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  return (
    <points geometry={pts} position={[centre[0], 0.2 + Math.sin(frame / 60) * 0.1, centre[2]]} rotation={[0, frame * 0.0015, 0]}>
      <pointsMaterial color="#ffe9c0" map={ROND ?? undefined} size={0.09} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
};

// Éclairage commun aux phases 2 à 4 : lumière principale (soleil chaud) avec ombres douces qui suit la cible,
// contre-jour froid, et environnement de « studio » (panneaux lumineux) pour les reflets et la lumière d'ambiance.
const Eclairage: React.FC<{ readonly centre: V3; readonly force?: number }> = ({ centre, force = 1 }) => {
  const cible = useMemo(() => new THREE.Object3D(), []);
  cible.position.set(centre[0], centre[1], centre[2]);
  cible.updateMatrixWorld();
  return (
    <>
      <primitive object={cible} />
      <directionalLight
        position={[centre[0] + 6, centre[1] + 11, centre[2] + 7]}
        target={cible}
        intensity={2.6 * force}
        color="#ffe6c4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
      />
      <directionalLight position={[centre[0] - 7, centre[1] + 5, centre[2] - 8]} intensity={1.8 * force} color="#9ec4ff" />
      <pointLight position={[centre[0] - 1.2, centre[1] + 2.4, centre[2] - 1.6]} intensity={18 * force} distance={7} decay={2} color="#ffb060" />
      <pointLight position={[centre[0] + 1.8, centre[1] + 1.8, centre[2] - 1.4]} intensity={10 * force} distance={6} decay={2} color="#ff8fd0" />
      <pointLight position={[centre[0] - 3.2, centre[1] + 0.8, centre[2] + 3]} intensity={8 * force} distance={9} decay={2} color="#6fd8ff" />
      <Environment frames={1} resolution={256} environmentIntensity={0.7 * force}>
        <Lightformer form="rect" intensity={3} color="#fff4e2" position={[0, 6, 4]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#bcd4ff" position={[-6, 3, -4]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffd2a8" position={[6, 2, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 3, 1]} />
        <Lightformer form="circle" intensity={2} color="#ffffff" position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={4} />
      </Environment>
    </>
  );
};

// À placer à l'intérieur du Canvas, après le décor.
export const PostRendu: React.FC<{ readonly phase: 1 | 2 | 3 | 4; readonly centre: V3; readonly force?: number }> = ({ phase, centre, force = 1 }) => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.NoToneMapping; // le tone mapping est fait par l'EffectComposer
  }, [gl]);
  return (
    <>
      {phase <= 2 ? <Argile /> : null}
      {phase === 1 ? (
        <>
          <hemisphereLight args={["#ffffff", "#808080", 1.4]} />
        </>
      ) : (
        <Eclairage centre={centre} force={force} />
      )}
      {phase >= 2 ? <Detailleur grain={phase >= 3} /> : null}
      {phase === 4 ? <Air /> : null}
      {phase === 4 && force > 0.5 ? <Poussieres centre={centre} /> : null}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <N8AO aoRadius={0.9} distanceFalloff={1.2} intensity={phase === 1 ? 4 : 2.2} quality="high" halfRes={false} color="#000000" />
        {phase >= 4 && FLOU ? <DepthOfField target={[centre[0], centre[1], centre[2]]} worldFocusRange={3} bokehScale={3} /> : <></>}
        {phase >= 4 ? <Bloom mipmapBlur intensity={0.4} luminanceThreshold={1.0} luminanceSmoothing={0.2} /> : <></>}
        <ToneMapping mode={phase >= 3 ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.NEUTRAL} />
        {phase >= 3 ? <HueSaturation saturation={0.18} /> : <></>}
        {phase >= 3 ? <BrightnessContrast brightness={0.03} contrast={0.12} /> : <></>}
        {phase >= 4 ? <Vignette offset={0.3} darkness={0.5} /> : <></>}
        <SMAA />
      </EffectComposer>
    </>
  );
};
