// Cinematic depth of field (shot.fx.dof): the subject at the camera's look point stays sharp, the rest melts
// into soft bokeh, like the Ifverse close-ups (a cup in mid-air against a blurred dusk street).
// Hand-rolled instead of @react-three/postprocessing, whose composer renders black under Remotion stills:
// the scene goes to an offscreen target with a depth texture, then one full-screen pass gathers a
// golden-angle disc of samples whose radius grows with each pixel's distance from the focus plane.
import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

export type DofSpec = boolean | { range?: number; bokeh?: number };

const TAPS = 64;

const frag = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 uTexel;
uniform float uNear, uFar, uFocus, uRange, uMaxPx;
varying vec2 vUv;

float viewZ(float d) { return (uNear * uFar) / ((uFar - uNear) * d - uFar); }
float coc(vec2 uv) {
  float z = -viewZ(texture2D(tDepth, uv).x);
  float off = max(abs(z - uFocus) - uRange * 0.5, 0.0);
  return clamp(off / (uRange * 2.5 + z * 0.35), 0.0, 1.0);
}

void main() {
  float c0 = coc(vUv);
  vec4 acc = vec4(texture2D(tColor, vUv).rgb, 1.0);
  float ga = 2.39996323;
  for (int i = 1; i < ${TAPS}; i++) {
    float fi = float(i);
    float r = sqrt(fi / ${TAPS}.0);
    vec2 dir = vec2(cos(fi * ga), sin(fi * ga));
    vec2 uv = vUv + dir * r * uMaxPx * c0 * uTexel;
    float cs = coc(uv);
    // a sharp neighbour must not bleed into a blurred pixel behind it, and vice versa
    float w = smoothstep(r - 0.15, r, max(cs, c0 * 0.6) / max(c0, 1e-3));
    vec3 col = texture2D(tColor, uv).rgb;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    w *= 1.0 + 2.5 * smoothstep(0.65, 1.0, lum) * c0; // highlights bloom into bokeh discs
    acc += vec4(col * w, w);
  }
  gl_FragColor = vec4(acc.rgb / acc.a, 1.0);
  #include <colorspace_fragment>
}`;

const vert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export const Dof: React.FC<{ target: THREE.Vector3; spec: DofSpec }> = ({ target, spec }) => {
  const o = typeof spec === 'object' ? spec : {};
  const { gl, size } = useThree();
  const dpr = gl.getPixelRatio();
  const w = Math.round(size.width * dpr), h = Math.round(size.height * dpr);

  const rt = useMemo(() => {
    const t = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType });
    t.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    return t;
  }, [w, h]);
  useEffect(() => () => rt.dispose(), [rt]);

  const { quad, cam, mat } = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, depthTest: false, depthWrite: false,
      uniforms: {
        tColor: { value: null }, tDepth: { value: null }, uTexel: { value: new THREE.Vector2() },
        uNear: { value: 0.05 }, uFar: { value: 900 }, uFocus: { value: 2 }, uRange: { value: 1.2 }, uMaxPx: { value: 20 },
      },
    });
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
    return { quad: s, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mat: m };
  }, []);

  useFrame(({ gl, scene, camera }) => {
    const pc = camera as THREE.PerspectiveCamera;
    const u = mat.uniforms;
    u.tColor.value = rt.texture;
    u.tDepth.value = rt.depthTexture;
    u.uTexel.value.set(1 / w, 1 / h);
    u.uNear.value = pc.near;
    u.uFar.value = pc.far;
    u.uFocus.value = pc.position.distanceTo(target);
    u.uRange.value = o.range ?? 1.2;
    u.uMaxPx.value = (o.bokeh ?? 5) * 4 * (h / 1080);
    gl.setRenderTarget(rt);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(quad, cam);
  }, 1);

  return null;
};
