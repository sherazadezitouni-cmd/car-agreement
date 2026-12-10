import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { useScene } from "../../front/Fx";
import { dureeEpisode, Episode, type ListeScenes } from "../../front/Scene";
import { SERRE } from "../../theme";
import { voix } from "../../voix/geant";
import { A, type Acteur, add, type Cadre, cadre, type Plan3D, SceneBlocs, T } from "../../blocs/Montage3D";
import { Scene3D, usePoliceBlocs } from "../../blocs/Scene3D";
import { Cam } from "../../blocs/Decors";
import { RenduForce, RenduPhase } from "../../blocs/Rendu";
import type { V3 } from "../../blocs/poses";
import { policeAnton } from "../../troupe/Kit";
import { type DefPerso, GREG, JULIEN, LUCAS, NOE } from "../../blocs/troupe";
import { Bloc } from "../../blocs/Perso";
import * as THREE from "three";
import { FENETRES_ORIGINE } from "../../blocs/ville/Immeubles";
import {
  CIBLE_GEANT,
  Eclair,
  Aube,
  Etincelles,
  Faisceau,
  ForceFaisceaux,
  Fumee,
  Geant,
  Lampe,
  mainGeant,
  Metre,
  Patrouille,
  Place,
  Pluie,
  type PoseGeant,
  Projecteur,
  projPos,
  Spot,
  TableauHeure,
  Voisins,
  yeuxGeant,
} from "../../blocs/Place";

// « Dans ma ville, il y a un géant qui ne bouge que dans le noir » (Short 9:16, partie 1, fin en suspens).
// Script : SCRIPT-short-geant-noir.md (8 déc 2026). Voix : scripts/episodes/geant.mjs, accélérées ×1,2.

const MUSIQUE = "musique/fond.mp3"; // ta musique de fond (à mettre toi-même : public/musique/LISEZMOI.txt ; sans elle, pas de musique)
const MUSIQUE_VOLUME = 0.1; // réglé pour une musique à ≈ -16,5 LUFS ; autre force → references/06-voix-musique.md §8
const PI = Math.PI;
const NUIT = 0.16; // force de l'éclairage « studio » la nuit

// ───────────── Montage (comme La Tour ép. 6 : plans cadrés à la main, jump cuts sur les plans longs) ─────────────
type PlanD = Plan3D & { readonly brut?: boolean; readonly exact?: boolean };
const rapproche = (c: Cadre, k: number): Cadre => ({ ...c, pos: [c.cible[0] + (c.pos[0] - c.cible[0]) * k, c.cible[1] + (c.pos[1] - c.cible[1]) * k, c.cible[2] + (c.pos[2] - c.cible[2]) * k] });
const amplifie = (de: Cadre, vers: Cadre, k: number): Cadre => ({
  ...vers,
  pos: [de.pos[0] + (vers.pos[0] - de.pos[0]) * k, de.pos[1] + (vers.pos[1] - de.pos[1]) * k, de.pos[2] + (vers.pos[2] - de.pos[2]) * k],
  cible: [de.cible[0] + (vers.cible[0] - de.cible[0]) * k, de.cible[1] + (vers.cible[1] - de.cible[1]) * k, de.cible[2] + (vers.cible[2] - de.cible[2]) * k],
});
const SAUT = 36;
const SAUT_MIN = 50;
const dyn = (plans: PlanD[], total: number): Plan3D[] => {
  const tri = [...plans].sort((x, y) => x.a - y.a);
  const out: Plan3D[] = [];
  tri.forEach((p, k) => {
    const fin = k + 1 < tri.length ? tri[k + 1].a : total;
    const fouet = k === 0 ? ("non" as const) : p.fouet;
    if (p.exact) {
      out.push({ ...p, fouet });
      return;
    }
    const b: Plan3D = { ...p, fin: p.fin ? amplifie(p.cadre, p.fin, 1.5) : undefined, fouet };
    const long = fin - p.a;
    if (long >= SAUT_MIN && !p.secousse) {
      const n = Math.max(2, Math.round(long / SAUT));
      const de = b.cadre;
      const vers = b.fin ?? rapproche(b.cadre, 0.92);
      for (let s = 0; s < n; s++) {
        const a0 = Math.round(p.a + (long * s) / n);
        const a1 = Math.round(p.a + (long * (s + 1)) / n);
        const punchs = (p.punchs ?? []).filter((t) => t >= a0 && t < a1);
        const z = s % 2 === 1 ? 0.95 : 1;
        const c0 = rapproche(amplifie(de, vers, s / n), z);
        const c1 = rapproche(amplifie(de, vers, (s + 1) / n), z);
        out.push(s === 0 ? { ...b, cadre: c0, fin: c1, punchs } : { ...b, a: a0, cadre: c0, fin: c1, fouet: "non", punchs: [a0, ...punchs] });
      }
      return;
    }
    out.push(b);
  });
  return out;
};
const duree = (v: { readonly durationInSeconds: number }, extra = 0.1) => Math.ceil((v.durationInSeconds + 0.15 + extra) * 30);
const vif = (de: Cadre, vers: Cadre) => ({ cadre: de, fin: vers });
const SOUS = { sousTaille: 64, sousY: 1360, coupesNettes: true } as const;
const k01 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], SERRE);
const avant = (r: number): V3 => [Math.sin(r), 0, Math.cos(r)];
const vue = (c: V3, az: number, d: number, h: number, fov: number, vise = 0): Cadre => cadre([c[0] + Math.sin(az) * d, c[1] + h, c[2] + Math.cos(az) * d], [c[0], c[1] + vise, c[2]], fov);
const mains = (a: Acteur, loin = 0.8, h = -1.0): V3 => add(add(T(a), avant(a.r), loin * a.d.echelle), [0, h * a.d.echelle, 0]);
const Son: React.FC<{ readonly nom: string; readonly a: number; readonly volume?: number }> = ({ nom, a, volume = 0.5 }) =>
  a >= 0 ? <Audio name={nom} src={staticFile(`sons/${nom}.mp3`)} from={a} volume={volume} /> : null;

// ───────────── Personnages ─────────────
const NOE_CIRE: DefPerso = { ...NOE, id: "noe-cire", largeurTorse: 1.06, haut: "#f2c230", manche: "#f2c230", avantBras: "#f2c230", torse: "sweat", pantalon: "#3a4f7a" };
const PAPA_D: DefPerso = { ...GREG, id: "papa-secu", haut: "#1f2a44", manche: "#1f2a44", avantBras: "#1f2a44", pantalon: "#1a2236", revers: undefined, chaussure: "#141414", torse: "polo" };
const GARDE_A: DefPerso = { ...JULIEN, id: "garde-a", haut: "#1f2a44", manche: "#1f2a44", avantBras: "#1f2a44", pantalon: "#1a2236", chaussure: "#141414", torse: "polo" };
const GARDE_B: DefPerso = { ...LUCAS, id: "garde-b", haut: "#1f2a44", manche: "#1f2a44", avantBras: "#1f2a44", pantalon: "#1a2236", chaussure: "#141414", torse: "polo" };

// Le poste de sécurité, au sud de la place : Noé et Papa regardent le Géant (vers -z).
const NOE_P: Acteur = { d: NOE_CIRE, p: [1.0, 0, 11.6], r: PI };
const PAPA_P: Acteur = { d: PAPA_D, p: [-0.45, 0, 11.9], r: PI - 0.12 };
// Les gardes, en cercle autour du Géant, tournés vers lui.
const ANGLES_GARDES = [0.95, 1.6, 2.3, 3.0, 3.7, 4.4, 5.1, 5.75];
const garde = (k: number, rayon = 6.2): Acteur => {
  const a = ANGLES_GARDES[k];
  return { d: k % 2 === 0 ? GARDE_A : GARDE_B, p: [Math.sin(a) * rayon, 0, Math.cos(a) * rayon], r: a + PI, pose: "pointe", expr: "froid" };
};
const VISE: V3 = [0, 4.2, 0];
const Gardes: React.FC<{ readonly lampes?: number; readonly leve?: number; readonly sauf?: number }> = ({ lampes = 1, leve = 1, sauf = -1 }) => (
  <>
    {ANGLES_GARDES.map((_, k) => {
      if (k === sauf) {
        return null;
      }
      const g = garde(k);
      const main = mains(g, 0.75, leve > 0.5 ? -0.55 : -1.05);
      const vers: V3 = leve > 0.5 ? VISE : add(g.p, avant(g.r), 2.5);
      return (
        <React.Fragment key={k}>
          <A a={{ ...g, pose: leve > 0.5 ? "pointe" : "repos" }} />
          <Lampe p={main} vers={vers} on={lampes} long={leve > 0.5 ? 0.85 : 1} rayon={0.7} />
        </React.Fragment>
      );
    })}
  </>
);
// Les quatre voitures de patrouille, garées en cercle (elles arrivent pendant « En deux minutes »).
const VOITURES = [0.7, 2.1, 3.9, 5.3];
const Voitures: React.FC<{ readonly f: number; readonly arrivee?: number; readonly phares?: (k: number) => number }> = ({ f, arrivee = 1, phares = () => 1 }) => (
  <>
    {VOITURES.map((a, k) => {
      const R = 10.5 + (1 - arrivee) * 9;
      const aa = a - (1 - arrivee) * 0.5;
      const p: V3 = [Math.sin(aa) * R, 0, Math.cos(aa) * R];
      // le nez de la voiture (+x local) pointe vers le centre
      const r = Math.atan2(p[2], -p[0]);
      return <Patrouille key={k} p={p} r={r} f={f + k * 3} phares={phares(k)} />;
    })}
  </>
);

// Le monde commun : place, Géant, projecteurs. `on` règle les projecteurs (1 = tous allumés), `casse` les projecteurs détruits.
type Monde = {
  readonly f: number;
  readonly on?: number;
  readonly casse?: readonly number[];
  readonly geant?: { readonly p?: V3; readonly r?: number; readonly pose?: PoseGeant; readonly frisson?: number } | null;
  readonly eteint?: boolean;
  readonly pluie?: number;
  readonly centre?: V3;
  readonly faisceaux?: boolean;
  readonly extinction?: number;
  readonly children?: React.ReactNode;
};
const Monde: React.FC<Monde> = ({ f, on = 1, casse = [], geant = {}, eteint = false, pluie = 0, centre = [0, 2, 8], faisceaux = true, extinction = 0, children }) => (
  <>
    <Place eteint={eteint} extinction={extinction} mouille={pluie > 0 ? 1 : 0} brise={!!geant?.p} />
    {geant ? <Geant p={geant.p} r={geant.r} pose={geant.pose} frisson={geant.frisson} /> : null}
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <Projecteur key={k} k={k} on={on} casse={casse.includes(k)} faisceau={faisceaux} />
    ))}
    {pluie > 0 ? <Pluie centre={centre} f={f} force={pluie} /> : null}
    {children}
  </>
);

// ───────────── Textes à l'écran (2D) ─────────────
const GROS: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: policeAnton, color: "#fff", WebkitTextStroke: "14px #0a0a14", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(0,0,0,0.5)" };
const Compteur: React.FC<{ readonly n: number; readonly t?: number; readonly rouge?: boolean }> = ({ n, t = 1, rouge = false }) =>
  t > 0 ? (
    <div style={{ ...GROS, top: 150, fontSize: 120, opacity: Math.min(1, t) }}>
      <span style={{ color: rouge ? "#ff3a4a" : "#ffe066" }}>{n}</span> <span style={{ fontSize: 80 }}>{n > 1 ? "PROJECTEURS" : "PROJECTEUR"}</span>
    </div>
  ) : null;
const Batterie: React.FC<{ readonly t: number; readonly clignote: boolean }> = ({ t, clignote }) =>
  t > 0 ? (
    <div style={{ ...GROS, top: 330, fontSize: 170, color: clignote ? "#ff3a4a" : "#ffffff", opacity: Math.min(1, t), display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
      <div style={{ position: "relative", width: 210, height: 110, border: "14px solid #fff", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,0.5), 0 0 0 6px #0a0a14" }}>
        <div style={{ position: "absolute", left: 8, top: 8, bottom: 8, width: 18, background: "#ff3a4a", opacity: clignote ? 0.3 : 1 }} />
        <div style={{ position: "absolute", right: -34, top: 26, width: 18, height: 34, background: "#fff", borderRadius: 4 }} />
      </div>
      <span>3 %</span>
    </div>
  ) : null;

// ═════════════ 1. La loi ═════════════
const Loi: React.FC = () => {
  const { frame, b } = useScene(voix.loi);
  const seconde = 165;
  const coupe = frame >= seconde && frame < seconde + 6;
  return (
    <RenduForce.Provider value={NUIT}>
      <SceneBlocs
        v={voix.loi}
        {...SOUS}
        plans={dyn(
          [
            // la place de nuit : on monte lentement jusqu'aux petits yeux du Géant
            { a: 0, exact: true, ...vif(cadre([0.6, 1.2, 16], [0, 3.6, 0], 52), cadre([0.3, 3.2, 11.5], [0, 7.2, 0], 42)) },
            // « Et si la lumière s'éteint… » : ses yeux, en gros plan ; à « seconde », tout coupe, il frémit
            { a: b[1], brut: true, ...vif(cadre([0.9, 7.2, 5.6], [0, 7.55, 0.6], 40), cadre([0.7, 7.35, 4.9], [0, 7.6, 0.6], 38)), punchs: [seconde] },
          ],
          duree(voix.loi, 0.25),
        )}
        monde={() => (
          <Monde f={frame} on={coupe ? 0 : 1} geant={{ pose: { tete: coupe ? 0.02 : 0.12 }, frisson: coupe ? 1 : 0 }}>
            <Gardes lampes={coupe ? 0 : 1} />
            {frame >= b[1] && !coupe ? <Spot de={[0.8, 9.6, 6.2]} vers={[0, 7.6, 0.6]} force={0.7} angle={0.3} distance={12} /> : null}
          </Monde>
        )}
      >
        <Son nom="grondement" a={seconde} volume={0.6} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// Sept fenêtres allumées sur la façade nord, derrière lui (« sept personnes ont disparu ») : de vraies fenêtres
// des immeubles (FENETRES_ORIGINE), qui s'éteignent une à une.
const ORIGINE_VISE: V3 = FENETRES_ORIGINE.length
  ? ([0, 1, 2].map((i) => FENETRES_ORIGINE.reduce((s, w) => s + w.p[i], 0) / FENETRES_ORIGINE.length) as unknown as V3)
  : [-1.5, 7.0, -27];
const Fenetres: React.FC<{ readonly f: number }> = ({ f }) => (
  <>
    {FENETRES_ORIGINE.map(({ p, a }, k) => {
      if (f >= 116 + k * 7) {
        return null;
      }
      return (
        <group key={k} position={[p[0] - Math.sin(a) * 0.04, p[1], p[2] - Math.cos(a) * 0.04]} rotation={[0, a + PI, 0]}>
          <mesh>
            <planeGeometry args={[0.95, 1.25]} />
            <meshBasicMaterial color="#ffd27a" toneMapped={false} />
          </mesh>
          <mesh scale={2.2}>
            <planeGeometry args={[0.95, 1.25]} />
            <meshBasicMaterial color="#ffb050" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        </group>
      );
    })}
  </>
);

// ═════════════ 2. D'où il vient ═════════════
const Origine: React.FC = () => {
  const { frame, b } = useScene(voix.origine);
  const soleil = k01(frame, b[1], b[1] + 30);
  const yeux = frame < b[1] ? 1 : 1 - soleil;
  return (
    <RenduForce.Provider value={NUIT + soleil * 0.7}>
      <SceneBlocs
        v={voix.origine}
        {...SOUS}
        plans={dyn(
          [
            // il y a trois ans : la place vide, une silhouette dans le noir, les yeux qui brillent
            { a: 0, brut: true, ...vif(cadre([3, 1.6, 14], [0, 4.2, 0], 50), cadre([2.4, 1.8, 11], [0, 4.8, 0], 48)) },
            // « Cette nuit-là, sept personnes ont disparu » : sa silhouette, et sept fenêtres qui s'éteignent une à une
            { a: 102, brut: true, ...vif(cadre([3.4, 2.0, 15.0], ORIGINE_VISE, 58), cadre([3.1, 2.1, 14.2], add(ORIGINE_VISE, [0, 0.2, 0]), 56)), punchs: [127] },
            // « Au lever du soleil, il s'est figé » : profil, le ciel devient orange
            { a: b[1], brut: true, ...vif(cadre([14, 3.0, 9], [0, 4.6, 0], 48), cadre([13, 3.2, 8.2], [0, 4.8, 0], 46)), punchs: [266] },
          ],
          duree(voix.origine),
        )}
        monde={() => (
          <>
            <Place ciel={0.3} eteint securite={false} />
            <Aube t={soleil} />
            {soleil > 0 ? (
              <group position={[-126, 16 + soleil * 10, -81]}>
                <mesh>
                  <sphereGeometry args={[9, 32, 24]} />
                  <meshBasicMaterial color="#ffd27a" fog={false} toneMapped={false} />
                </mesh>
                <mesh>
                  <sphereGeometry args={[22, 32, 24]} />
                  <meshBasicMaterial color="#ffb070" fog={false} transparent opacity={0.25 * soleil} depthWrite={false} />
                </mesh>
              </group>
            ) : null}
            <Geant pose={{ yeux, tete: 0.1 }} />
            {frame < b[1] ? <Fenetres f={frame} /> : null}
            <directionalLight position={[-6, 12, -18]} intensity={1.4 * (1 - soleil)} color="#6f8cff" />
            {soleil > 0 ? <directionalLight position={[-30, 4, 10]} intensity={2.6 * soleil} color="#ffd6b0" castShadow shadow-mapSize={[2048, 2048]} /> : null}
            {soleil > 0 ? <hemisphereLight args={["#ffe2c8", "#30343e", 0.8 * soleil]} /> : null}
          </>
        )}
      >
        <Son nom="grondement" a={102} volume={0.5} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 3. Les défenses ═════════════
const Defenses: React.FC = () => {
  const { frame, b } = useScene(voix.defenses);
  const allumes = (k: number) => k01(frame, 12 + k * 4, 14 + k * 4);
  const nb = [0, 1, 2, 3, 4, 5].filter((k) => allumes(k) > 0.5).length;
  return (
    <RenduForce.Provider value={NUIT}>
      <SceneBlocs
        v={voix.defenses}
        {...SOUS}
        plans={dyn(
          [
            // vue d'en haut : les six projecteurs s'allument un par un
            { a: 0, exact: true, ...vif(cadre([0, 17, 18], [0, 1.5, 0], 50), cadre([0, 15.5, 16], [0, 1.8, 0], 50)) },
            // « Chacun a son générateur de secours »
            { a: b[0] + 82, brut: true, ...vif(cadre(add(GEN0, [-0.7, 1.3, 3.0]), add(GEN0, [0.1, 0.5, 0]), 46), cadre(add(GEN0, [-0.6, 1.2, 2.6]), add(GEN0, [0.1, 0.5, 0]), 44)) },
            // « Et chaque nuit, douze gardes le surveillent »
            { a: b[1], brut: true, ...vif(cadre([-2.4, 13.5, 14.5], [0, 0.6, 0.5], 50), cadre([-2.2, 12.8, 13.6], [0, 0.8, 0.5], 48)) },
            // « En trois ans, il n'a pas bougé d'un centimètre » : son pied et le mètre ruban
            { a: b[2], brut: true, ...vif(cadre([4.2, 1.9, 6.4], [1.1, 0.6, 1.6], 46), cadre([3.8, 1.7, 5.8], [1.1, 0.6, 1.6], 44)), punchs: [285] },
          ],
          duree(voix.defenses),
        )}
        monde={() => (
          <>
            <Place />
            <Geant />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <Projecteur key={k} k={k} on={frame < b[1] ? allumes(k) : 1} />
            ))}
            {frame >= b[1] - 10 ? <Gardes /> : null}
            {frame >= b[2] - 4 ? <Metre p={[1.5, 0.35, 2.1]} r={-0.4} /> : null}
            {frame >= b[2] ? <pointLight position={[3.2, 2.2, 4.6]} intensity={6} distance={6} color="#e8ecff" /> : null}
            {frame >= b[0] + 82 && frame < b[1] ? <pointLight position={add(GEN0, [-0.4, 1.4, 1.6]) as [number, number, number]} intensity={5} distance={5} color="#e8ecff" /> : null}
          </>
        )}
      >
        {frame < b[0] + 82 ? <Compteur n={Math.max(1, nb)} t={nb > 0 ? 1 : 0} /> : null}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Son key={k} nom="lampe" a={12 + k * 4} volume={0.3} />
        ))}
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 4. Et ce soir ═════════════
const NOE_FACE: Acteur = { ...NOE_P, r: 0.25 };
const PAPA_FACE: Acteur = { ...PAPA_P, r: 0.55 };
const CeSoir: React.FC = () => {
  const { frame, parle } = useScene(voix.cesoir);
  return (
    <RenduForce.Provider value={NUIT * 1.6}>
      <SceneBlocs
        v={voix.cesoir}
        {...SOUS}
        plans={dyn(
          [
            // Noé, en ciré trop grand, lampe à la main, à côté de Papa en uniforme ; le Géant dans leur dos
            { a: 0, brut: true, ...vif(cadre([0.2, 2.3, 18.2], [0.15, 2.15, 11.7], 46), cadre([0.2, 2.25, 17.5], [0.15, 2.15, 11.7], 45)) },
            { a: 72, exact: true, ...vif(vue(T(NOE_FACE), 0.25, 3.3, 0.15, 46, -0.3), vue(T(NOE_FACE), 0.25, 3.1, 0.15, 46, -0.3)) },
          ],
          duree(voix.cesoir),
        )}
        monde={() => (
          <Monde f={frame}>
            <Gardes />
            <A a={{ ...NOE_FACE, pose: "fier", expr: "joie", parle: parle(0) }} />
            <A a={{ ...PAPA_FACE, pose: frame > 60 ? "tend_main" : "croise", expr: "joie", regard: [0.5, -0.4] }} />
            <Lampe p={mains(NOE_FACE, 0.55, -1.05)} vers={add(NOE_FACE.p, avant(NOE_FACE.r), 3)} on={0.6} rayon={0.5} />
            <pointLight position={[0.6, 3.2, 14]} intensity={10} distance={8} color="#ffe2b8" />
          </Monde>
        )}
      />
    </RenduForce.Provider>
  );
};

// ═════════════ 5. 2 h 13 : boum ═════════════
const HEURE_P: V3 = [-4.5, 0, 13.2];
const Boum: React.FC = () => {
  const { frame, b, parle } = useScene(voix.boum);
  const boum = 77;
  const p0 = projPos(0);
  return (
    <RenduForce.Provider value={NUIT}>
      <SceneBlocs
        v={voix.boum}
        {...SOUS}
        plans={dyn(
          [
            // tout est calme : Noé et Papa, de dos, face au Géant
            { a: 0, brut: true, ...vif(cadre([1.6, 9.0, 21.5], [0, 4.6, 0], 44), cadre([1.5, 8.7, 20.7], [0, 4.7, 0], 43)) },
            // « Jusqu'à deux heures treize » : le tableau lumineux de la place
            { a: 36, exact: true, ...vif(cadre([-3.7, 2.2, 18.6], [-4.4, 3.9, 13.2], 42), cadre([-3.8, 2.3, 17.9], [-4.4, 3.85, 13.2], 42)) },
            // BOUM : le projecteur n°1 explose, vu de face (depuis le pied du Géant)
            { a: 74, cadre: cadre([0.6, 4.2, 2.6], add(projPos(0), [0, -0.3, 0]), 50), secousse: true, punchs: [boum] },
            { a: boum + 22, brut: true, ...vif(cadre([0.9, 4.4, 3.4], add(projPos(0), [0, -0.4, 0]), 46), cadre([0.6, 4.2, 2.6], add(projPos(0), [0, -0.3, 0]), 50)) },
            // « T'inquiète. Il en reste cinq. »
            { a: b[1] - 3, brut: true, ...vif(vue(T(PAPA_P), PI - 0.45, 3.7, 0.2, 46, -0.35), vue(T(PAPA_P), PI - 0.45, 3.5, 0.2, 46, -0.35)) },
          ],
          duree(voix.boum),
        )}
        monde={() => (
          <Monde f={frame} casse={frame >= boum ? [0] : []}>
            <Gardes />
            <A a={{ ...NOE_P, pose: "repos", expr: frame >= boum ? "choc" : "neutre" }} />
            <A a={{ ...PAPA_P, pose: "repos", objet: "verre", expr: frame >= b[1] ? "malin" : "neutre", parle: parle(1) }} />
            <TableauHeure p={HEURE_P} texte={frame < 50 ? "02:12" : "02:13"} />
            <Etincelles p={p0} f={frame - boum} />
            {frame >= boum ? <Fumee p={p0} f={frame - boum} n={8} /> : null}
            {frame >= 74 && frame < b[1] - 3 ? <pointLight position={[1.4, 5.0, 4.6]} intensity={frame >= boum ? 4 : 2} distance={7} color="#e8ecff" /> : null}
            {frame >= b[1] - 3 ? <pointLight position={add(T(PAPA_P), [0.9, 0.3, -1.6]) as [number, number, number]} intensity={7} distance={5} color="#e6ecff" /> : null}
          </Monde>
        )}
      >
        {frame >= boum && frame < boum + 5 ? <AbsoluteFill style={{ backgroundColor: "#fff3d8", opacity: 0.6 * (1 - (frame - boum) / 5) }} /> : null}
        {frame >= 62 && frame < b[1] - 3 ? <Compteur n={frame >= boum ? 5 : 6} rouge={frame >= boum} /> : null}
        <Son nom="projecteur" a={boum} volume={0.8} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 6. La panne ═════════════
// La radio de Papa, accrochée à son épaule : elle grésille (petite lampe qui clignote, étincelles d'électricité statique).
const RADIO: V3 = add(T(PAPA_P), [0.32, -0.95, -0.42]);
const Radio: React.FC<{ readonly p: V3; readonly f: number }> = ({ p, f }) => {
  const gres = f >= 19 && Math.floor(f / 3) % 2 === 0;
  return (
    <group position={p as [number, number, number]} rotation={[0, PI - 0.12, 0]}>
      <Bloc t={[0.24, 0.38, 0.12]} c="#23252c" p={[0, 0, 0]} arrondi={0.03} ombre={false} />
      <Bloc t={[0.035, 0.22, 0.035]} c="#0c0c0e" p={[0.06, 0.26, 0]} arrondi={0.01} ombre={false} />
      <mesh position={[-0.05, 0.11, 0.055]}>
        <boxGeometry args={[0.09, 0.06, 0.01]} />
        <meshBasicMaterial color={gres ? "#ff3a2a" : "#3a1010"} toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3].map((k) => (
        <Bloc key={k} t={[0.14, 0.012, 0.01]} c="#2c2e34" p={[0, -0.03 - k * 0.03, 0.052]} arrondi={0.002} ombre={false} />
      ))}
      {gres ? <pointLight position={[0, 0.1, 0.3]} intensity={2.4} distance={1.4} color="#ff5a3a" /> : null}
      <pointLight position={[0.15, 0.25, 0.5]} intensity={1.6} distance={1.6} color="#dfe6ff" />
    </group>
  );
};
const GEN0: V3 = [1.93, 0.45, 7.92];
const Panne: React.FC = () => {
  const { frame, b, parle } = useScene(voix.panne);
  const alerte = Math.floor(frame / 6) % 2 === 0;
  return (
    <RenduForce.Provider value={NUIT}>
      <SceneBlocs
        v={voix.panne}
        {...SOUS}
        plans={dyn(
          [
            // « Puis la radio a grésillé » : Papa porte la radio à son oreille
            { a: 0, exact: true, ...vif(cadre(add(T(PAPA_P), [0.8, -0.45, -1.9]), add(T(PAPA_P), [0.28, -0.8, -0.4]), 40), cadre(add(T(PAPA_P), [0.72, -0.5, -1.65]), add(T(PAPA_P), [0.3, -0.85, -0.4]), 38)), punchs: [19] },
            // « Chef ! Le câble principal a lâché ! » : le générateur fume, une lampe rouge clignote
            { a: b[1], brut: true, ...vif(cadre(add(GEN0, [0.5, 0.95, 3.4]), add(GEN0, [0.15, 1.05, 0]), 38), cadre(add(GEN0, [0.48, 0.92, 3.1]), add(GEN0, [0.15, 1.05, 0]), 36)) },
            // « Papa a pris la radio »
            { a: b[2], brut: true, ...vif(vue(T(PAPA_P), PI - 0.3, 3.9, 0.3, 50, -0.4), vue(T(PAPA_P), PI - 0.3, 3.6, 0.3, 50, -0.4)) },
            // « Tout le monde en position ! » : contre-plongée
            { a: b[3], cadre: vue(T(PAPA_P), PI - 0.2, 3.7, -0.7, 50, -0.2), secousse: true, punchs: [223] },
          ],
          duree(voix.panne),
        )}
        monde={() => (
          <Monde f={frame} casse={[0]}>
            <Gardes />
            <A a={{ ...NOE_P, pose: "repos", expr: "panique" }} />
            <A a={{ ...PAPA_P, pose: frame >= 178 ? "telephone" : "repos", objet: frame >= 178 ? "radio" : null, expr: frame >= b[2] ? "colere" : "froid", parle: parle(3) }} />
            {frame < 178 ? <Radio p={RADIO} f={frame} /> : null}
            <pointLight position={add(T(PAPA_P), [0.9, 0.3, -1.6]) as [number, number, number]} intensity={6} distance={5} color="#e6ecff" />
            <Fumee p={add(GEN0, [0, 0.4, 0])} f={frame} />
            <mesh position={add(GEN0, [0.2, 0.55, 0.42]) as [number, number, number]}>
              <boxGeometry args={[0.18, 0.18, 0.06]} />
              <meshBasicMaterial color={alerte ? "#ff3030" : "#401010"} toneMapped={false} />
            </mesh>
            {alerte ? <pointLight position={add(GEN0, [0.3, 0.7, 0.6]) as [number, number, number]} intensity={2.5} distance={2.5} color="#ff3030" /> : null}
            <pointLight position={add(GEN0, [-0.6, 2.0, 1.8]) as [number, number, number]} intensity={4} distance={6} color="#e6ecff" />
          </Monde>
        )}
      >
        <Son nom="radio" a={19} volume={0.6} />
        <Son nom="radio" a={b[1]} volume={0.4} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 7. Toute la ville l'éclaire ═════════════
const Ville: React.FC = () => {
  const { frame } = useScene(voix.ville);
  const arrivee = k01(frame, 0, 70);
  const voisins = k01(frame, 145, 172);
  // « Puis toute la ville s'est éteinte » (Puis = 209, éteinte = 237) : la vague part du lointain et arrive à la place
  const extinction = Math.pow(k01(frame, 207, 234), 0.7); // plus rapide au début : on voit la vague tout de suite
  const noir = extinction >= 1;
  return (
    <RenduForce.Provider value={noir ? NUIT * 0.4 : NUIT}>
      <SceneBlocs
        v={voix.ville}
        {...SOUS}
        plans={dyn(
          [
            // vue aérienne 3/4, comme l'original : les voitures de patrouille encerclent la place
            { a: 0, exact: true, ...vif(cadre([11, 20, 20], [0, 1.0, 0], 58), cadre([10, 18.5, 18.5], [0, 1.4, 0], 56)) },
            // « Les gardes ont levé leurs lampes »
            { a: 105, brut: true, ...vif(cadre([-2.2, 2.4, 9.8], [0, 4.0, 0], 56), cadre([-2.1, 2.4, 9.3], [0, 4.3, 0], 54)), punchs: [123] },
            // « Même les voisins l'éclairaient depuis leurs fenêtres »
            { a: 145, brut: true, ...vif(cadre([3.6, 3.0, -2.6], [27, 9, -6], 70), cadre([4.0, 3.1, -2.8], [27, 9.3, -6], 66)) },
            // « Puis toute la ville s'est éteinte » : plan large sur la ville, les fenêtres s'éteignent en vague
            { a: 205, exact: true, ...vif(cadre([-3, 11, 20], [0, 10.6, -40], 60), cadre([-2.7, 10.6, 18.8], [0, 10.7, -40], 58)) },
            // « Sauf lui. » : de haut, la ville noire et le Géant seul dans la lumière
            { a: 258, exact: true, ...vif(cadre([5, 46, 36], [0, 1, 0], 48), cadre([4.6, 43, 33.5], [0, 1.2, 0], 47)), punchs: [261] },
            // « Des centaines de lumières, rien que sur lui » : contre-plongée, toutes les lampes sur lui
            { a: 285, exact: true, ...vif(cadre([-2.6, 1.6, 17], [0, 5, 0], 44), cadre([-2.4, 1.6, 16.2], [0, 5.2, 0], 43)) },
            // « Il ne pouvait pas bouger » : son visage, figé dans la lumière crue ; il frémit
            { a: 355, brut: true, ...vif(cadre([1.4, 7.1, 6.2], [0, 7.6, 0.6], 34), cadre([1.2, 7.2, 5.5], [0, 7.65, 0.6], 32)) },
          ],
          duree(voix.ville),
        )}
        monde={() => (
          <ForceFaisceaux.Provider value={frame >= 285 && frame < 355 ? 0.4 : frame >= 205 && frame < 355 ? 0.3 : 0.6}>
          <Monde f={frame} casse={[0]} eteint={noir} extinction={extinction} geant={frame >= 355 ? { frisson: 0.25 + 0.25 * Math.sin(frame * 0.4) } : {}}>
            <Gardes leve={frame >= 120 ? 1 : 0} />
            {/* gyrophares baissés dans le noir : un seul point blanc, le Géant */}
            <Voitures f={frame} arrivee={arrivee} phares={() => (frame >= 236 && frame < 285 ? 0.3 : 1)} />
            {/* les voisins éteignent avec la vague : à la fin, seule la sécurité éclaire le Géant */}
            <Voisins on={voisins * (1 - k01(frame, 226, 236))} />
            {frame >= 120 ? <Spot de={[0, 2, 9]} vers={CIBLE_GEANT} force={0.4 * k01(frame, 120, 130)} angle={0.5} /> : null}
            {frame >= 250 && frame < 355 ? <Spot de={[0, 30, 5]} vers={[0, 0, 0]} force={9} angle={0.16} distance={60} /> : null}
            {frame >= 355 ? <Spot de={[2.4, 6.4, 7.5]} vers={[0, 7.8, 0.4]} force={1.6} angle={0.3} distance={11} /> : null}
            {frame >= 355 ? <Spot de={[-2.6, 5.8, 7.0]} vers={[0, 7.8, 0.4]} force={1.0} angle={0.3} distance={11} /> : null}
          </Monde>
          </ForceFaisceaux.Provider>
        )}
      />
    </RenduForce.Provider>
  );
};

// ═════════════ 8. L'orage ═════════════
const GARDE_GLISSE = 6; // le garde n°6 glisse
const Orage: React.FC = () => {
  const { frame, b, parle } = useScene(voix.orage);
  const eclair = 61;
  const pluie = k01(frame, eclair, eclair + 20);
  const g = garde(GARDE_GLISSE);
  const tombe = k01(frame, 111, 124);
  const lampeSol: V3 = add(g.p, [-0.7, 0.06, 1.1]);
  const lampeMain = mains(g, 0.75, -0.55);
  const lampeP: V3 = [lampeMain[0] + (lampeSol[0] - lampeMain[0]) * tombe, lampeMain[1] + (lampeSol[1] - lampeMain[1]) * tombe, lampeMain[2] + (lampeSol[2] - lampeMain[2]) * tombe];
  // phares de la voiture n°0 : clignotent puis s'éteignent
  const phares0 = frame < 174 ? 1 : frame < 209 ? (Math.floor(frame / 4) % 2 === 0 ? 1 : 0.1) : 0;
  return (
    <RenduForce.Provider value={NUIT * 0.6}>
      <SceneBlocs
        v={voix.orage}
        {...SOUS}
        plans={dyn(
          [
            // « J'ai cru qu'on était sauvés » : Noé, soulagé
            { a: 0, brut: true, ...vif(vue(T(NOE_P), PI - 0.3, 3.0, 0.15, 46, -0.3), vue(T(NOE_P), PI - 0.3, 2.8, 0.15, 46, -0.3)) },
            // « Et là, l'orage a éclaté »
            { a: 45, brut: true, ...vif(cadre([-2.8, 8.8, 20.0], [0, 5.4, 0], 48), cadre([-2.6, 8.6, 19.2], [0, 5.6, 0], 46)), punchs: [eclair] },
            // « Un garde a glissé, sa lampe est tombée »
            { a: b[1], exact: true, ...vif(cadre([-2.2, 3.6, 0.9], add(g.p, [0, 0.8, 0]), 54), cadre([-2.5, 3.4, 1.0], add(g.p, [0, 0.7, 0]), 54)) },
            // la lampe roule dans une flaque
            { a: 127, exact: true, ...vif(cadre(add(lampeSol, [-1.1, 0.5, 0.9]), add(lampeSol, [0.1, 0.05, -0.1]), 44), cadre(add(lampeSol, [-0.95, 0.42, 0.78]), add(lampeSol, [0.1, 0.05, -0.1]), 42)) },
            // « Les phares d'une voiture ont clignoté… et se sont éteints »
            { a: 150, exact: true, ...vif(cadre([4.0, 1.3, 4.5], [6.1, 0.8, 7.3], 52), cadre([4.15, 1.28, 4.7], [6.1, 0.8, 7.3], 50)) },
            // « Gardez-le dans la lumière ! »
            { a: b[2] - 2, cadre: vue(T(PAPA_P), PI - 0.35, 3.5, -0.2, 46, -0.25), secousse: true, punchs: [b[2]] },
          ],
          duree(voix.orage),
        )}
        monde={() => (
          <Monde f={frame} casse={[0]} eteint pluie={pluie} centre={frame >= b[1] && frame < 150 ? g.p : [0, 2, 8]}>
            <Gardes sauf={GARDE_GLISSE} />
            <A a={{ ...g, pose: frame >= 118 ? "assis_choc" : frame >= 111 ? "envol" : "pointe", expr: frame >= 111 ? "panique" : "froid", p: frame >= 118 ? add(g.p, [0, -0.5, 0]) : frame >= 111 ? add(g.p, [0, -0.2 * k01(frame, 111, 118), 0]) : g.p }} />
            <Lampe p={lampeP} vers={tombe > 0.5 ? add(lampeP, [Math.cos(frame * 0.16) * 1.6, 0.02, Math.sin(frame * 0.16) * 1.6]) : VISE} on={1} long={tombe > 0.5 ? 1 : 0.85} rayon={0.7} />
            <mesh rotation={[-PI / 2, 0, 0]} position={[lampeSol[0], 0.012, lampeSol[2]]}>
              <circleGeometry args={[0.8, 32]} />
              <meshStandardMaterial color="#0c1018" roughness={0.05} metalness={0.85} />
            </mesh>
            {frame >= 127 && frame < 150 ? <pointLight position={add(lampeSol, [0.8, 0.8, 0.9]) as [number, number, number]} intensity={2.5} distance={3} color="#dfe6ff" /> : null}
            <Voitures f={frame} phares={(k) => (k === 0 ? phares0 : 1)} />
            <A a={{ ...NOE_P, pose: "repos", expr: frame < 45 ? "joie" : "panique" }} />
            <A a={{ ...PAPA_P, pose: frame >= b[2] ? "telephone" : "repos", objet: frame >= b[2] ? "radio" : null, expr: frame >= b[2] ? "colere" : "panique", parle: parle(2) }} />
            <Eclair f={frame - eclair} />
            {frame >= b[2] - 2 ? <pointLight position={add(T(PAPA_P), [0.8, 0.4, -1.5]) as [number, number, number]} intensity={6} distance={5} color="#e6ecff" /> : null}
          </Monde>
        )}
      >
        <Son nom="tonnerre" a={eclair} volume={0.7} />
        <Son nom="pluie" a={eclair + 4} volume={0.35} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 9. La seconde de noir ═════════════
const NOE_COURT = (f: number): Acteur => ({ ...NOE_P, p: [1.0, 0, 11.6 - 1.9 * k01(f, 4, 40)], marche: f < 42, vitesseMarche: 2.2 });
const CABLE_Z = 9.7;
// Après la chute, le Géant s'est avancé juste devant eux (position du retournement).
export const G2: V3 = [0.6, 0.2, 5.4];
const POSE_G2: PoseGeant = { penche: 0.65, brasD: -1.2, brasG: 0.15, tete: 0.35 };
const Noir: React.FC = () => {
  const { frame, b } = useScene(voix.noir);
  const noirDe = 150;
  const cri = 200;
  const revient = 247;
  const vol = k01(frame, 69, 110);
  const n = NOE_COURT(frame);
  const lampeP: V3 = [1.0 + 0.4 * vol, 0.9 + Math.sin(vol * PI) * 2.6, CABLE_Z - 0.2 - 2.4 * vol];
  const angle = vol * 9;
  const lampeVers: V3 = add(lampeP, [Math.sin(angle) * 3, Math.cos(angle) * 3, -1]);
  return (
    <RenduForce.Provider value={frame >= 150 && frame < 247 ? 0 : NUIT * 0.6}>
      <SceneBlocs
        v={voix.noir}
        {...SOUS}
        plans={dyn(
          [
            // « J'ai couru aider » : Noé court sous la pluie
            { a: 0, exact: true, ...vif(cadre([-0.9, 1.5, 7.2], [1.0, 1.1, 11.2], 50), cadre([-0.7, 1.4, 7.0], [1.0, 1.0, 10.2], 52)) },
            // « Mon pied s'est pris dans un câble » : au ras du sol
            { a: 29, exact: true, ...vif(cadre([0.0, 1.5, CABLE_Z - 2.8], [1.0, 0.9, CABLE_Z + 0.5], 56), cadre([0.05, 1.45, CABLE_Z - 2.6], [1.0, 0.85, CABLE_Z + 0.3], 56)), punchs: [53] },
            // « Ma lampe s'est envolée » : la lampe tourne en l'air, au ralenti
            { a: 69, exact: true, ...vif(cadre([-1.6, 2.2, 6.4], [1.2, 2.4, 8.8], 54), cadre([-1.5, 2.4, 6.1], [1.3, 3.0, 7.9], 54)) },
            // « Et pendant une seconde… » : les dernières lumières sur lui faiblissent
            { a: b[1], brut: true, ...vif(cadre([1.6, 3.4, 13.5], [0, 4.8, 0], 48), cadre([1.5, 3.6, 12.6], [0, 5.0, 0], 46)) },
            // les lumières reviennent : il est figé (mais plus au même endroit)
            { a: revient, brut: true, ...vif(vue(yeuxGeant(G2, 0, POSE_G2), 0.35, 7.4, -1.6, 46, -1.0), vue(yeuxGeant(G2, 0, POSE_G2), 0.35, 6.8, -1.5, 46, -1.0)), punchs: [revient] },
          ],
          duree(voix.noir),
        )}
        monde={() => {
          const lumieres = frame < b[1] ? 1 : frame < noirDe ? 1 - k01(frame, b[1] + 10, noirDe) : frame < revient ? 0 : 1;
          const apres = frame >= revient;
          return (
            <>
              <Monde f={frame} casse={[0]} eteint pluie={1} centre={apres ? G2 : [1, 2, 10]} on={frame >= noirDe && frame < revient ? 0 : 1} geant={apres ? { p: G2, pose: POSE_G2 } : {}} faisceaux={!apres}>
                <Gardes lampes={lumieres} />
                <Voitures f={frame} phares={(k) => (k === 0 ? 0 : lumieres)} />
                {frame < b[1] ? <A a={{ ...n, pose: frame >= 60 ? "assis_choc" : frame >= 53 ? "envol" : "repos", expr: frame >= 53 ? "panique" : "colere", p: frame >= 60 ? [1.0, -0.5, n.p[2] - 0.5] : frame >= 53 ? [1.0, -0.25 * k01(frame, 53, 60), n.p[2] - 0.5 * k01(frame, 53, 60)] : n.p }} /> : null}
                <Bloc t={[3.2, 0.09, 0.1]} c="#ff8a1a" p={[1.0, 0.05, CABLE_Z]} arrondi={0.02} ombre={false} />
                {frame >= 29 && frame < 69 ? <pointLight position={[2.4, 1.6, CABLE_Z + 0.9]} intensity={5} distance={5} color="#e8ecff" /> : null}
                {frame >= 69 && frame < b[1] ? <Lampe p={lampeP} vers={lampeVers} on={1} rayon={0.8} /> : null}
                {apres ? <Spot de={[0.6, 2, 11]} vers={yeuxGeant(G2, 0, POSE_G2)} force={1.4} angle={0.4} /> : null}
                {apres
                  ? ([[-3.5, 1.6, 11.5], [4.2, 1.6, 11.0], [0.6, 2.2, 12.5], [-5.5, 1.6, 7.5], [6.5, 1.6, 7.0]] as V3[]).map((de, k) => (
                      <Faisceau key={k} de={de} vers={add(yeuxGeant(G2, 0, POSE_G2), [0, -1.5, 0])} rayon={1.3} force={0.35} depart={0.15} couleur="#fff2c8" />
                    ))
                  : null}
              </Monde>
            </>
          );
        }}
      >
        {frame >= noirDe && frame < revient ? (
          <AbsoluteFill style={{ backgroundColor: "#000" }}>
            {frame >= cri ? (
              <>
                {[-1, 1].map((s) => {
                  const u = k01(frame, cri, revient);
                  const e = 0.4 + u * 1.6;
                  return <div key={s} style={{ position: "absolute", left: 540 + s * 70 * e - 22 * e, top: 760 - u * 60, width: 44 * e, height: 30 * e, backgroundColor: "#fff", boxShadow: "0 0 40px #fff" }} />;
                })}
              </>
            ) : null}
          </AbsoluteFill>
        ) : null}
        {frame >= revient && frame < revient + 4 ? <AbsoluteFill style={{ backgroundColor: "#ffffff", opacity: 0.55 * (1 - (frame - revient) / 4) }} /> : null}
        <Son nom="cri" a={cri} volume={0.55} />
        <Son nom="lampe" a={revient - 2} volume={0.5} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 10. Abonne-toi ═════════════
const NOE2: Acteur = { d: NOE_CIRE, p: [1.15, 0, 10.4], r: PI - 0.08 };
const Abonne: React.FC = () => {
  const { frame } = useScene(voix.abonne);
  return (
    <RenduForce.Provider value={NUIT * 0.8}>
      <SceneBlocs
        v={voix.abonne}
        {...SOUS}
        plans={dyn([{ a: 0, brut: true, ...vif(vue(T(NOE2), PI - 0.1, 3.0, 0.05, 46, -0.3), vue(T(NOE2), PI - 0.1, 2.8, 0.05, 46, -0.3)) }], duree(voix.abonne, 0.1))}
        monde={() => (
          <Monde f={frame} casse={[0]} eteint pluie={1} centre={NOE2.p} geant={{ p: G2, pose: POSE_G2 }} faisceaux={false}>
            <A a={{ ...NOE2, pose: "repos", expr: "panique", larmes: false }} />
            <pointLight position={add(T(NOE2), [0.4, 0.6, -1.8]) as [number, number, number]} intensity={12} distance={6} color="#dfe8ff" />
          </Monde>
        )}
      />
    </RenduForce.Provider>
  );
};

// ═════════════ 11. Il était juste devant nous ═════════════
const PAPA_TENU = (f: number): Acteur => {
  const m = mainGeant(G2, 0, POSE_G2);
  return { d: PAPA_D, p: add(m, [0, -1.05, 0.3]), r: 0.15 + Math.sin(f * 0.35) * 0.18, pose: Math.floor(f / 9) % 2 === 0 ? "choc" : "envol", expr: "panique", objet: "radio" };
};
// Les doigts de pierre du Géant refermés autour de la taille de Papa (sinon sa main est cachée dans le corps de Papa).
const Poigne: React.FC = () => {
  const m = mainGeant(G2, 0, POSE_G2);
  const c: V3 = add(m, [0, 0, 0.3]);
  const pierre = "#4a4e58";
  return (
    <group position={c as [number, number, number]} rotation={[0, 0.15, 0]}>
      {[-0.12, 0.2, 0.52].map((dy, k) => (
        <React.Fragment key={k}>
          <Bloc t={[1.3, 0.28, 0.3]} c={pierre} p={[0, dy, 0.44]} arrondi={0.09} />
          <Bloc t={[0.3, 0.28, 0.95]} c={pierre} p={[0.68, dy, 0.05]} arrondi={0.09} />
        </React.Fragment>
      ))}
      {/* le pouce, de l'autre côté */}
      <Bloc t={[0.3, 0.3, 0.9]} c={pierre} p={[-0.68, 0.2, 0.05]} arrondi={0.09} />
      <Bloc t={[1.1, 0.95, 0.5]} c="#3a3d46" p={[0.15, 0.2, -0.55]} arrondi={0.14} />
      <pointLight position={[0.9, 0.6, 1.4]} intensity={3} distance={3} color="#e8ecff" />
    </group>
  );
};
const Devant: React.FC = () => {
  const { frame, b } = useScene(voix.devant);
  const main = mainGeant(G2, 0, POSE_G2);
  const yeux = yeuxGeant(G2, 0, POSE_G2);
  const mid: V3 = [(main[0] + yeux[0]) / 2, (main[1] + yeux[1]) / 2 - 0.6, (main[2] + yeux[2]) / 2];
  // Papa reste debout à côté de Noé jusqu'à « dans sa main » ; ensuite il est dans la main du Géant
  const papa: Acteur = frame < b[1] ? { d: PAPA_D, p: [-0.3, 0, 10.7], r: PI - 0.1, pose: "repos", expr: "panique", objet: "radio" } : PAPA_TENU(frame);
  return (
    <RenduForce.Provider value={NUIT * 0.8}>
      <SceneBlocs
        v={voix.devant}
        {...SOUS}
        plans={dyn(
          [
            // « Il n'était plus au milieu de la place » : le socle vide, les projecteurs éclairent le vide
            { a: 0, brut: true, ...vif(cadre([5.8, 3.4, 6.4], [0.4, 0.4, 0.4], 48), cadre([5.4, 3.2, 6.0], [0.4, 0.4, 0.4], 46)) },
            // « Il était juste devant nous » : derrière Noé, le Géant penché au-dessus de lui
            { a: 55, exact: true, ...vif(cadre([4.5, 4.2, 19], [0.4, 3.6, 7], 52), cadre([4.2, 4.1, 18.3], [0.4, 3.8, 7], 50)), punchs: [77] },
            // « Et dans sa main… il tenait mon papa. Vivant. »
            { a: b[1], brut: true, ...vif(cadre(add(mid, [7.6, -0.3, 4.9]), add(mid, [-0.5, -0.1, 0]), 60), cadre(add(mid, [7.1, -0.3, 4.6]), add(mid, [-0.5, -0.1, 0]), 58)), punchs: [151, 173] },
          ],
          duree(voix.devant),
        )}
        monde={() => (
          <Monde f={frame} casse={[0]} eteint pluie={1} centre={frame < 55 ? [0, 2, 0] : [0.8, 2, 9]} geant={{ p: frame < 55 ? [0, -60, 0] : G2, pose: POSE_G2 }} faisceaux={false}>
            {/* (plan du socle vide : le Géant, juste à côté, sortirait en masse noire floue au premier plan) */}
            <A a={{ ...NOE2, pose: "repos", expr: "panique" }} />
            <A a={papa} />
            {frame >= b[1] ? <Poigne /> : null}
            <Voitures f={frame} phares={(k) => (k === 0 ? 0 : 1)} />
            <Spot de={[0.8, 1.5, 12.5]} vers={add(main, [0, -1, 0])} force={0.8} angle={0.45} />
            <Spot de={[2.5, 1.2, 13]} vers={yeuxGeant(G2, 0, POSE_G2)} force={1.2} angle={0.35} />
            {frame >= b[1] ? <Spot de={add(main, [3.5, -1.5, 4])} vers={main} force={1.1} angle={0.3} /> : null}
            {frame >= b[1] ? <pointLight position={add(main, [1.4, 0.4, 1.8]) as [number, number, number]} intensity={9} distance={5} color="#e8ecff" /> : null}
            {frame < 55 ? <Metre p={[1.5, 0.35, 2.1]} r={-0.4} /> : null}
            {frame >= 55 && frame < b[1] ? <Spot de={[4.2, 1.4, 8.6]} vers={[0.6, 4.8, 6.2]} force={1.6} angle={0.6} distance={14} /> : null}
            <Lampe p={mains(NOE2, 0.55, -1.0)} vers={add(yeuxGeant(G2, 0, POSE_G2), [0, -2.0, 0])} on={frame >= 55 && frame < b[1] ? 0.5 : 1} rayon={0.8} />
          </Monde>
        )}
      >
        <Son nom="grondement" a={55} volume={0.55} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

// ═════════════ 12. Ta lampe. Ne la baisse surtout pas. ═════════════
const NOE3: Acteur = { ...NOE2, p: [1.0, 0, 10.0] };
const LampeFin: React.FC = () => {
  const { frame, b, parle } = useScene(voix.lampe);
  const papa = PAPA_TENU(frame);
  const clignote = b[2];
  const lampeOn = frame < clignote ? 1 : [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1][Math.floor((frame - clignote) / 4)] ?? 0;
  const fin = Math.round((voix.lampe.durationInSeconds + 0.35) * 30);
  const INSERT_FIN = clignote + 46;
  const lampe = mains(NOE3, 0.65, -0.65);
  const vise = add(yeuxGeant(G2, 0, POSE_G2), [0, -1.6, 0]);
  // vecteur unitaire ×1,3 de la lampe vers sa cible : pour filmer la lentille de face
  const dl: V3 = [vise[0] - lampe[0], vise[1] - lampe[1], vise[2] - lampe[2]];
  const nl = Math.hypot(dl[0], dl[1], dl[2]);
  const versLampe: V3 = [(dl[0] / nl) * 1.3, (dl[1] / nl) * 1.3, (dl[2] / nl) * 1.3];
  return (
    <RenduForce.Provider value={NUIT * 0.8}>
      <SceneBlocs
        v={voix.lampe}
        {...SOUS}
        plans={dyn(
          [
            // « J'ai voulu le tirer de là »
            { a: 0, brut: true, ...vif(cadre([3.6, 1.7, 15.2], [-0.3, 3.4, 9.6], 56), cadre([3.4, 1.7, 14.6], [-0.3, 3.4, 9.6], 54)) },
            // Papa, dans la main du Géant, calme : « Noé. Ta lampe. Ne la baisse surtout pas. »
            { a: 47, brut: true, ...vif(vue(T(papa), 0.15, 3.8, -0.5, 48, -0.5), vue(T(papa), 0.15, 3.5, -0.5, 48, -0.5)), punchs: [92] },
            // Noé tient sa lampe à deux mains, droit sur le Géant
            { a: 130, brut: true, ...vif(vue(T(NOE3), PI - 0.35, 3.2, -0.4, 52, -0.55), vue(T(NOE3), PI - 0.35, 2.9, -0.4, 52, -0.55)) },
            // « … Et la mienne a commencé à clignoter » : la lampe en très gros plan
            { a: clignote - 2, exact: true, ...vif(cadre(add(lampe, add(versLampe, [0.55, 0.15, 0])), add(lampe, [-0.05, 0.3, 0.1]), 44), cadre(add(lampe, add(versLampe, [0.5, 0.12, 0])), add(lampe, [-0.05, 0.3, 0.1]), 42)) },
            // puis le Géant, dans le faisceau qui clignote
            { a: INSERT_FIN, exact: true, ...vif(vue(yeuxGeant(G2, 0, POSE_G2), 0.3, 5.2, -1.4, 46, -0.7), vue(yeuxGeant(G2, 0, POSE_G2), 0.3, 4.6, -1.3, 46, -0.7)) },
          ],
          duree(voix.lampe, 0.35),
        )}
        monde={() => (
          <Monde f={frame} casse={[0]} eteint pluie={1} centre={frame >= clignote - 2 && frame < INSERT_FIN ? [0.8, 2, -3] : [0.8, 2, 9]} geant={{ p: G2, pose: POSE_G2 }} faisceaux={false}>
            <A a={{ ...NOE3, pose: frame >= 130 ? "pointe" : "tend_main", expr: frame >= clignote ? "panique" : "colere" }} />
            <A a={{ ...papa, expr: frame >= 92 && frame < clignote ? "froid" : "panique", parle: parle(1) }} />
            <Poigne />
            <Voitures f={frame} phares={(k) => (k === 0 ? 0 : 1)} />
            <Spot de={[0.8, 1.5, 12.5]} vers={vise} force={0.7 * lampeOn} angle={0.45} />
            <Spot de={[2.5, 1.2, 13]} vers={yeuxGeant(G2, 0, POSE_G2)} force={1.0 * lampeOn} angle={0.35} />
            <pointLight position={add(T(NOE3), [0.6, 0.4, -1.6]) as [number, number, number]} intensity={8} distance={5} color="#dfe8ff" />
            <pointLight position={add(T(papa), [0.6, 0.3, 1.6]) as [number, number, number]} intensity={7} distance={4} color="#e8ecff" />
            <Lampe p={lampe} vers={vise} on={lampeOn} rayon={0.9} lumiere />
          </Monde>
        )}
      >
        {frame >= clignote + 6 && frame < INSERT_FIN ? <Batterie t={k01(frame, clignote + 6, clignote + 10)} clignote={lampeOn < 0.5} /> : null}
        {frame >= fin ? <AbsoluteFill style={{ backgroundColor: "#000" }} /> : null}
        <Son nom="lampe" a={clignote + 6} volume={0.5} />
        <Son nom="lampe" a={clignote + 30} volume={0.5} />
      </SceneBlocs>
    </RenduForce.Provider>
  );
};

const SCENES: ListeScenes = [
  { id: "loi", C: Loi, extra: 0.25 },
  { id: "origine", C: Origine, extra: 0.1 },
  { id: "defenses", C: Defenses, extra: 0.1 },
  { id: "cesoir", C: CeSoir, extra: 0.1 },
  { id: "boum", C: Boum, extra: 0.1 },
  { id: "panne", C: Panne, extra: 0.1 },
  { id: "ville", C: Ville, extra: 0.1 },
  { id: "orage", C: Orage, extra: 0.1 },
  { id: "noir", C: Noir, extra: 0.1 },
  { id: "abonne", C: Abonne, extra: 0.1 },
  { id: "devant", C: Devant, extra: 0.1 },
  { id: "lampe", C: LampeFin, extra: 0.9 },
];

export const GeantNoir: React.FC = () => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
  }
  return (
    <RenduPhase.Provider value={4}>
      <Episode scenes={SCENES} voix={voix} musique={MUSIQUE} volume={MUSIQUE_VOLUME} />
    </RenduPhase.Provider>
  );
};
export const dureeGeantNoir = (fps: number) => dureeEpisode(SCENES, voix, fps);

// ───────────── Couverture (1re image) ─────────────
const TITRE_G: React.CSSProperties = { position: "absolute", left: 50, right: 50, top: 380, textAlign: "center", fontFamily: policeAnton, lineHeight: 0.98, color: "#fff", WebkitTextStroke: "18px #0a0a14", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.5)" };
export const CouvertureGeant: React.FC = () => {
  const pret = usePoliceBlocs();
  if (!pret) {
    return <AbsoluteFill style={{ backgroundColor: "#111" }} />;
  }
  const noe: Acteur = { ...NOE_P, p: [1.2, 0, 12.4], r: Math.PI + 0.08 };
  const lampe = mains(noe, 0.65, -0.6);
  const yeux = yeuxGeant([0, 0.35, 0], 0, { tete: 0.15 });
  const cam = cadre([3.0, 1.3, 19.0], [0.0, 7.4, 0], 46);
  return (
    <AbsoluteFill>
      <RenduPhase.Provider value={4}>
        <RenduForce.Provider value={NUIT * 0.8}>
          <Scene3D cible={cam.cible}>
            <Cam pos={cam.pos} cible={cam.cible} fov={cam.fov} />
            <Monde f={0} casse={[0]} eteint pluie={1} centre={[0.5, 2, 11]} geant={{ pose: { tete: 0.15, yeux: 1.4 } }}>
              <A a={{ ...noe, pose: "pointe", expr: "panique" }} />
              <Lampe p={lampe} vers={yeux} on={1} rayon={0.9} lumiere />
              <Spot de={[2.5, 1.2, 13]} vers={yeux} force={1.0} angle={0.3} />
            </Monde>
          </Scene3D>
        </RenduForce.Provider>
      </RenduPhase.Provider>
      <div style={TITRE_G}>
        <div style={{ fontSize: 96, color: "#ffe066", rotate: "-3deg" }}>DANS MA VILLE</div>
        <div style={{ fontSize: 132, marginTop: 8 }}>IL NE BOUGE QUE</div>
        <div style={{ fontSize: 150, color: "#ff3a4a" }}>DANS LE NOIR</div>
      </div>
    </AbsoluteFill>
  );
};
