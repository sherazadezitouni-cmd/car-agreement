import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../poses";

// ═══════════════════════════════════════════════════════════════════════════════════════════
// Outils communs des lieux (src/blocs/lieux/) : le « Lot », une boîte à blocs FUSIONNÉS.
//
// Pourquoi : un décor riche, c'est des milliers de petits blocs (tuiles, fenêtres, clôtures, fleurs).
// Un <Bloc> par pièce = un appel de dessin chacun → rendu très lent. Le Lot empile toutes les pièces
// dans UNE seule géométrie à couleurs de sommets : un seul appel de dessin pour tout un quartier.
//
//   const lot = new Lot();   const lum = new Lot(); lot.lier(lum);   (lum = pièces lumineuses, mêmes repères)
//   lot.boite([2, 3, 2], [0, 1.5, 0], "#e9b7c4");          // taille, position (centre), couleur
//   lot.dans([10, 0, 4], 0.5, () => { ...pièces d'une maison, en coordonnées locales... });
//   <Maillage geo={lot.geometrie()} />                     // matière mate, ombres
//   <Maillage geo={lumieres.geometrie()} lumineux />       // fenêtres allumées, ampoules (halo du bloom)
//
// Règle : on fabrique le Lot dans un useMemo (une seule fois), jamais à chaque image.
// ═══════════════════════════════════════════════════════════════════════════════════════════

// Hasard déterministe (même décor à chaque rendu) : renvoie un nombre entre 0 et 1.
export const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// Choisit un élément d'une liste avec une graine.
export const choix = <T,>(liste: readonly T[], n: number): T => liste[Math.floor(hasard(n) * liste.length) % liste.length];

const BOITE = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
const CYL6 = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
const CONE = new THREE.ConeGeometry(0.5, 1, 4); // pyramide à 4 faces (toits, sapins en blocs)
const BOULE = new THREE.IcosahedronGeometry(0.5, 1); // boule facettée (feuillages, nuages)
const couleurs = new Map<string, THREE.Color>();
const coul = (h: string) => {
  let c = couleurs.get(h);
  if (!c) {
    c = new THREE.Color(h);
    couleurs.set(h, c);
  }
  return c;
};

export class Lot {
  // Filtre de couleur facultatif appliqué à toutes les pièces ajoutées (ex. moitié « nuit » ou « grise » de MondeCoupe).
  filtre?: (c: THREE.Color) => THREE.Color;
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private idx: number[] = [];
  private nv = 0;
  private pile: THREE.Matrix4[] = [new THREE.Matrix4()];
  private v = new THREE.Vector3();
  private nm = new THREE.Matrix3();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();

  private get repere() {
    return this.pile[this.pile.length - 1];
  }

  // Lots « liés » : ils suivent les mêmes repères `dans` que ce lot. Indispensable pour le lot des pièces
  // lumineuses (fenêtres allumées, lampes) : const lot = new Lot(); const lum = new Lot(); lot.lier(lum);
  // Sans ça, une lampe posée dans lot.dans(...) atterrit à l'origine du monde.
  private liens: Lot[] = [];
  lier(...autres: Lot[]) {
    this.liens.push(...autres);
    return this;
  }

  // Travaille dans un repère local : origine `p`, tourné de `ry` autour de la verticale, à l'échelle `k`.
  dans(p: V3, ry: number, f: () => void, k = 1) {
    const local = new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(k, k, k));
    const tous: Lot[] = [this, ...this.liens];
    for (const l of tous) l.pile.push(l.repere.clone().multiply(local));
    f();
    for (const l of tous) l.pile.pop();
  }

  private ajoute(g: THREE.BufferGeometry, t: V3, p: V3, c: string, r?: V3) {
    this.e.set(r?.[0] ?? 0, r?.[1] ?? 0, r?.[2] ?? 0);
    this.q.setFromEuler(this.e);
    this.m.compose(this.v.set(p[0], p[1], p[2]).clone(), this.q, new THREE.Vector3(t[0], t[1], t[2]));
    this.m.premultiply(this.repere);
    this.nm.getNormalMatrix(this.m);
    const couleur = this.filtre ? this.filtre(coul(c).clone()) : coul(c);
    const base = this.nv;
    const ap = g.getAttribute("position");
    const an = g.getAttribute("normal");
    for (let i = 0; i < ap.count; i++) {
      this.v.fromBufferAttribute(ap, i).applyMatrix4(this.m);
      this.pos.push(this.v.x, this.v.y, this.v.z);
      this.v.fromBufferAttribute(an, i).applyMatrix3(this.nm).normalize();
      this.nor.push(this.v.x, this.v.y, this.v.z);
      this.col.push(couleur.r, couleur.g, couleur.b);
    }
    const ix = g.getIndex();
    if (ix) {
      for (let i = 0; i < ix.count; i++) this.idx.push(base + ix.getX(i));
    } else {
      for (let i = 0; i < ap.count; i++) this.idx.push(base + i);
    }
    this.nv += ap.count;
  }

  // Un pavé : taille t = [largeur x, hauteur y, profondeur z], centre p, rotation r (radians).
  boite(t: V3, p: V3, c: string, r?: V3) {
    this.ajoute(BOITE, t, p, c, r);
  }
  // Un pavé posé au sol : p = point au sol (bas du pavé).
  pose(t: V3, p: V3, c: string, ry = 0) {
    this.ajoute(BOITE, t, [p[0], p[1] + t[1] / 2, p[2]], c, [0, ry, 0]);
  }
  // Cylindre vertical (rayon, hauteur), centre p. `six` = cylindre à 6 pans (plus « bloc »).
  cylindre(rayon: number, h: number, p: V3, c: string, r?: V3, six = false) {
    this.ajoute(six ? CYL6 : CYL, [rayon * 2, h, rayon * 2], p, c, r);
  }
  // Pyramide à 4 faces (toit pointu, sapin), base de largeur l et profondeur pr, hauteur h, centre p.
  pyramide(l: number, h: number, pr: number, p: V3, c: string, ry = Math.PI / 4) {
    this.ajoute(CONE, [l * 1.414, h, pr * 1.414], p, c, [0, ry, 0]);
  }
  // Boule facettée (feuillage, nuage, fleur) : tailles [x, y, z], centre p.
  boule(t: V3, p: V3, c: string) {
    this.ajoute(BOULE, t, p, c);
  }
  // Toit à deux pans en blocs le long de x : largeur l (x), profondeur pr (z), hauteur h, bas du toit en y.
  // Fait de 2 dalles inclinées + un faîtage : simple, lisible de loin, style « jeu de blocs ».
  toit(l: number, pr: number, h: number, y: number, c: string, faitage = "#ffffff") {
    const a = Math.atan2(h, pr / 2);
    const long = Math.hypot(h, pr / 2) + 0.25;
    for (const s of [-1, 1]) {
      this.boite([l + 0.5, 0.22, long], [0, y + h / 2, (s * pr) / 4], c, [s * a, 0, 0]);
    }
    this.boite([l + 0.6, 0.26, 0.34], [0, y + h + 0.02, 0], faitage);
    // pignons (triangles en marches)
    for (const sx of [-1, 1]) {
      const n = 4;
      for (let k = 0; k < n; k++) {
        const hh = h / n;
        const w = pr * (1 - (k + 0.5) / n);
        this.boite([0.12, hh, w], [(sx * l) / 2, y + hh * (k + 0.5), 0], c);
      }
    }
  }
  vide() {
    return this.nv === 0;
  }
  geometrie() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(new THREE.Uint32BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    return g;
  }
}

// Affiche la géométrie d'un Lot. `lumineux` = matière qui brille (fenêtres allumées, ampoules, lune) :
// pas éclairée, pas d'ombre, couleurs > 1 possibles (`force`) pour le halo du bloom.
export const Maillage: React.FC<{ readonly geo: THREE.BufferGeometry; readonly lumineux?: boolean; readonly force?: number; readonly rugosite?: number; readonly ombre?: boolean; readonly transparent?: number }> = ({
  geo,
  lumineux = false,
  force = 1,
  rugosite = 0.85,
  ombre = true,
  transparent,
}) => {
  const mat = useMemo(() => {
    if (lumineux) {
      const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      m.color.setScalar(force);
      return m;
    }
    return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rugosite, metalness: 0, transparent: transparent !== undefined, opacity: transparent ?? 1 });
  }, [lumineux, force, rugosite, transparent]);
  return <mesh geometry={geo} material={mat} castShadow={ombre && !lumineux} receiveShadow={!lumineux} />;
};

// Petits habitants en blocs (figurants très simples, fusionnés) : corps, tête, jambes.
// Pour la foule lointaine seulement ; les héros sont de vrais persos (<A> / Perso).
export const figurant = (lot: Lot, p: V3, ry: number, n: number, k = 0.55) => {
  const peaux = ["#f1c7a5", "#d9a07a", "#a8714f", "#f6d3b9", "#7a4e33"];
  const hauts = ["#e2453c", "#2d6fd1", "#f2c230", "#2f8f5b", "#9b59d0", "#ff8fb1", "#ffffff", "#ff9a3a"];
  const bas = ["#2a3550", "#3a3f4a", "#5a4030", "#1e2433"];
  lot.dans(
    p,
    ry,
    () => {
      lot.boite([0.38, 0.8, 0.3], [-0.11, 0.4, 0], choix(bas, n + 1));
      lot.boite([0.38, 0.8, 0.3], [0.11, 0.4, 0], choix(bas, n + 1));
      lot.boite([0.66, 0.9, 0.36], [0, 1.25, 0], choix(hauts, n + 2));
      lot.boite([0.18, 0.8, 0.22], [-0.43, 1.25, 0], choix(hauts, n + 2));
      lot.boite([0.18, 0.8, 0.22], [0.43, 1.25, 0], choix(hauts, n + 2));
      lot.boite([0.62, 0.6, 0.56], [0, 2.0, 0], choix(peaux, n + 3));
      lot.boite([0.66, 0.18, 0.6], [0, 2.33, -0.02], choix(["#2a1c18", "#6a4020", "#e0b860", "#1a1410", "#a05a2a"], n + 4));
    },
    k,
  );
};

// ───────────── Ciel et lumière des grands extérieurs ─────────────
// Comme <Lumieres> (Decors.tsx) mais pour les grands lieux vus de haut : brouillard bien plus lointain
// (sinon le plan aérien est délavé), soleil réglable, ombres sur une grande zone.
export type Ciel = "jour" | "couchant" | "nuit";
export const CIELS: Record<Ciel, { haut: string; bas: string; brume: string; soleil: string; iSoleil: number; hemiHaut: string; hemiBas: string; iHemi: number }> = {
  jour: { haut: "#3f8fff", bas: "#cfeaff", brume: "#cfe6f8", soleil: "#fff1d6", iSoleil: 2.6, hemiHaut: "#d6efff", hemiBas: "#8a8a70", iHemi: 1.2 },
  couchant: { haut: "#3b3a8f", bas: "#ffb27a", brume: "#f0a888", soleil: "#ffb46b", iSoleil: 2.4, hemiHaut: "#ffd2b0", hemiBas: "#6a4a50", iHemi: 1.0 },
  nuit: { haut: "#070b24", bas: "#223065", brume: "#18224a", soleil: "#a8b8ff", iSoleil: 0.7, hemiHaut: "#5a6ab0", hemiBas: "#1a1a2a", iHemi: 0.55 },
};

const texDegrade = (haut: string, bas: string) => {
  const cv = document.createElement("canvas");
  cv.width = 4;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  const d = g.createLinearGradient(0, 0, 0, 256);
  d.addColorStop(0, haut);
  d.addColorStop(1, bas);
  g.fillStyle = d;
  g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Dôme de ciel en dégradé (rayon 350 : la caméra voit jusqu'à 400, voir Cam dans Decors.tsx), plus le brouillard et les lumières.
export const AmbianceLieu: React.FC<{ readonly ciel?: Ciel; readonly soleil?: V3; readonly zone?: number; readonly brume?: readonly [number, number] }> = ({ ciel = "jour", soleil = [40, 60, 30], zone = 30, brume = [90, 420] }) => {
  const s = CIELS[ciel];
  const dome = useMemo(() => texDegrade(s.haut, s.bas), [s.haut, s.bas]);
  return (
    <>
      <fog attach="fog" args={[s.brume, brume[0], brume[1]]} />
      <color attach="background" args={[s.bas]} />
      <mesh scale={350} renderOrder={-1}>
        <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
        <meshBasicMaterial map={dome} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
      </mesh>
      <hemisphereLight args={[s.hemiHaut, s.hemiBas, s.iHemi]} />
      <ambientLight intensity={0.18} />
      <directionalLight
        position={soleil as [number, number, number]}
        intensity={s.iSoleil}
        color={s.soleil}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-zone}
        shadow-camera-right={zone}
        shadow-camera-top={zone}
        shadow-camera-bottom={-zone}
        shadow-camera-near={1}
        shadow-camera-far={260}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
      />
    </>
  );
};

// Nuages en boules facettées (fusionnés), répartis en couronne autour du lieu.
export const NuagesBlocs: React.FC<{ readonly n?: number; readonly rayon?: readonly [number, number]; readonly y?: readonly [number, number]; readonly couleur?: string; readonly graine?: number }> = ({
  n = 14,
  rayon = [90, 220],
  y = [40, 80],
  couleur = "#ffffff",
  graine = 1,
}) => {
  const geo = useMemo(() => {
    const lot = new Lot();
    for (let k = 0; k < n; k++) {
      const a = hasard(graine * 31 + k * 7.3) * Math.PI * 2;
      const r = rayon[0] + hasard(graine * 17 + k * 3.1) * (rayon[1] - rayon[0]);
      const yy = y[0] + hasard(graine * 5 + k * 9.7) * (y[1] - y[0]);
      const t = 6 + hasard(k * 2.2 + graine) * 8;
      lot.dans([Math.sin(a) * r, yy, Math.cos(a) * r], a, () => {
        for (let b = 0; b < 6; b++) {
          const s = t * (0.55 + hasard(k * 13 + b) * 0.5);
          lot.boule([s * 1.4, s * 0.8, s], [(b - 2.5) * t * 0.45, hasard(k + b * 3) * t * 0.3, hasard(k * 2 + b) * t * 0.4], couleur);
        }
      });
    }
    return lot.geometrie();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, rayon[0], rayon[1], y[0], y[1], couleur, graine]);
  return <Maillage geo={geo} rugosite={1} ombre={false} />;
};
