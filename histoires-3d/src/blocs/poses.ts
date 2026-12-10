import { Easing, interpolate } from "remotion";

// Poses des personnages en blocs (angles en radians).
// Le perso regarde vers +z ; sa gauche est en +x. Épaule : rotation [x, y, z] (x < 0 = bras vers l'avant,
// z > 0 = bras gauche écarté). Coude : [plié (x < 0 = avant-bras vers l'avant), lacet, roulis].
// Hanche : x < 0 = cuisse vers l'avant ; genou : > 0 = jambe pliée vers l'arrière.

export type V3 = readonly [number, number, number];

export type Pose = {
  readonly bg: V3;
  readonly cg: V3;
  readonly bd: V3;
  readonly cd: V3;
  readonly hg: number;
  readonly kg: number;
  readonly hd: number;
  readonly kd: number;
  readonly tete: V3;
  readonly buste: V3;
  readonly dy: number; // décalage vertical du bassin (assis, sauts)
};

const BASE: Pose = {
  bg: [0, 0, 0.1],
  cg: [-0.18, 0, 0],
  bd: [0, 0, -0.1],
  cd: [-0.18, 0, 0],
  hg: 0,
  kg: 0,
  hd: 0,
  kd: 0,
  tete: [0, 0, 0],
  buste: [0, 0, 0],
  dy: 0,
};

const P = (p: Partial<Pose>): Pose => ({ ...BASE, ...p });

export const POSES_BLOCS = {
  repos: BASE,
  croise: P({ bg: [-0.32, 0, -0.1], cg: [-1.8, -1.25, 0], bd: [-0.32, 0, 0.1], cd: [-1.8, 1.25, 0], tete: [-0.05, 0, 0] }),
  hanches: P({ bg: [0.05, 0, 0.62], cg: [0, 0, -1.55], bd: [0.05, 0, -0.62], cd: [0, 0, 1.55], buste: [-0.04, 0, 0], tete: [-0.08, 0, 0] }),
  pointe: P({ bd: [-1.5, 0.15, -0.12], cd: [-0.05, 0, 0], buste: [0.05, -0.12, 0] }),
  pointeG: P({ bg: [-1.5, -0.15, 0.12], cg: [-0.05, 0, 0], buste: [0.05, 0.12, 0] }),
  telephone: P({ bd: [-0.75, 0, -0.3], cd: [-1.6, 0.5, 0], tete: [0.22, 0, 0] }),
  choc: P({ bg: [-0.6, 0, 0.5], cg: [-2.2, -0.5, 0], bd: [-0.6, 0, -0.5], cd: [-2.2, 0.5, 0], buste: [-0.08, 0, 0], tete: [-0.1, 0, 0] }),
  joie: P({ bg: [0, 0, 2.6], cg: [0, 0, 0.2], bd: [0, 0, -2.6], cd: [0, 0, -0.2], tete: [-0.12, 0, 0] }),
  haussement: P({ bg: [-0.2, 0, 0.42], cg: [-1.35, -0.6, 0], bd: [-0.2, 0, -0.42], cd: [-1.35, 0.6, 0], tete: [0, 0, 0.14] }),
  salut: P({ bd: [0, 0, -2.5], cd: [0, 0, -0.5] }),
  main_coeur: P({ bg: [-0.5, 0, -0.05], cg: [-1.9, -1.0, 0], tete: [-0.1, 0, 0.1] }),
  tete_basse: P({ bg: [0, 0, 0.04], bd: [0, 0, -0.04], cg: [-0.05, 0, 0], cd: [-0.05, 0, 0], tete: [0.38, 0, 0], buste: [0.12, 0, 0] }),
  fier: P({ bg: [0.05, 0, 0.62], cg: [0, 0, -1.55], bd: [0.05, 0, -0.62], cd: [0, 0, 1.55], buste: [-0.1, 0, 0], tete: [-0.2, 0, 0] }),
  montre: P({ bg: [-1.15, 0, -0.25], cg: [-1.2, -0.9, 0], tete: [0.3, 0.25, 0] }),
  billet: P({ bd: [-1.25, 0.1, -0.1], cd: [-0.35, 0, 0], buste: [0.06, -0.1, 0] }),
  calin_dos: P({ bg: [-1.2, 0, -0.38], cg: [-0.55, -0.9, 0], bd: [-1.2, 0, 0.38], cd: [-0.55, 0.9, 0], tete: [0.25, 0, 0.12], buste: [0.12, 0, 0] }),
  couteau_haut: P({ bd: [-0.95, 0, -0.25], cd: [-0.7, 0.5, 0], bg: [-0.7, 0, 0.15], cg: [-0.9, -0.5, 0], tete: [0.35, 0, 0], buste: [0.15, 0, 0] }),
  couteau_bas: P({ bd: [-0.7, 0, -0.25], cd: [-0.55, 0.5, 0], bg: [-0.7, 0, 0.15], cg: [-0.9, -0.5, 0], tete: [0.35, 0, 0], buste: [0.15, 0, 0] }),
  penche: P({ buste: [0.5, 0, 0], tete: [0.3, 0, 0], bg: [-0.5, 0, 0.15], cg: [-0.3, 0, 0], bd: [-0.5, 0, -0.15], cd: [-0.3, 0, 0] }),
  menton: P({ bg: [-0.9, 0, -0.3], cg: [-1.7, -0.7, 0], bd: [-0.9, 0, 0.3], cd: [-1.7, 0.7, 0], tete: [0.15, 0, 0] }),
  envol: P({ bg: [0, 0, 1.2], cg: [-0.4, 0, 0.3], bd: [0, 0, -1.2], cd: [-0.4, 0, -0.3], hg: 0.25, kg: 0.5, hd: -0.15, kd: 0.3, tete: [-0.15, 0, 0] }),
  tend_main: P({ bd: [-2.5, 0.1, -0.15], cd: [-0.1, 0, 0], tete: [-0.3, 0, 0] }),
  trinque: P({ bd: [-1.95, 0.15, -0.2], cd: [-0.7, 0, 0], tete: [-0.15, 0, 0] }),
  boit: P({ bd: [-0.9, 0, -0.35], cd: [-1.9, 0.4, 0], tete: [-0.25, 0, 0] }),
  pointe_rire: P({ bd: [-1.45, 0.15, -0.12], cd: [-0.05, 0, 0], bg: [-0.5, 0, 0.1], cg: [-1.6, -0.9, 0], buste: [0.1, -0.1, 0] }),
  allonge: P({ bg: [0, 0, 0.5], bd: [0, 0, -0.5], cg: [0, 0, 0], cd: [0, 0, 0] }),
  assis: P({ hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45, bg: [-0.35, 0, 0.06], cg: [-1.0, 0, 0], bd: [-0.35, 0, -0.06], cd: [-1.0, 0, 0] }),
  assis_croise: P({ hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45, bg: [-0.32, 0, -0.1], cg: [-1.8, -1.25, 0], bd: [-0.32, 0, 0.1], cd: [-1.8, 1.25, 0] }),
  assis_pointe: P({ hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45, bg: [-0.35, 0, 0.06], cg: [-1.0, 0, 0], bd: [-1.45, 0.1, -0.12], cd: [-0.05, 0, 0] }),
  assis_telephone: P({ hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45, bg: [-0.35, 0, 0.06], cg: [-1.0, 0, 0], bd: [-0.75, 0, -0.3], cd: [-1.6, 0.5, 0], tete: [0.22, 0, 0] }),
  assis_choc: P({ hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45, bg: [-0.6, 0, 0.5], cg: [-2.2, -0.5, 0], bd: [-0.6, 0, -0.5], cd: [-2.2, 0.5, 0], tete: [-0.1, 0, 0] }),
  assis_triste: P({ hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45, bg: [-0.35, 0, 0.06], cg: [-1.0, 0, 0], bd: [-0.35, 0, -0.06], cd: [-1.0, 0, 0], tete: [0.35, 0, 0], buste: [0.1, 0, 0] }),
} satisfies Record<string, Pose>;

export type NomPose = keyof typeof POSES_BLOCS;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export const melange = (a: Pose, b: Pose, t: number): Pose => ({
  bg: mix3(a.bg, b.bg, t),
  cg: mix3(a.cg, b.cg, t),
  bd: mix3(a.bd, b.bd, t),
  cd: mix3(a.cd, b.cd, t),
  hg: mix(a.hg, b.hg, t),
  kg: mix(a.kg, b.kg, t),
  hd: mix(a.hd, b.hd, t),
  kd: mix(a.kd, b.kd, t),
  tete: mix3(a.tete, b.tete, t),
  buste: mix3(a.buste, b.buste, t),
  dy: mix(a.dy, b.dy, t),
});

const vers = (p: NomPose | Pose): Pose => (typeof p === "string" ? POSES_BLOCS[p] : p);

// Pose à l'image `f` à partir de clés [image, pose] : transition rapide avec léger dépassement.
export const poseA = (cles: readonly (readonly [number, NomPose | Pose])[], f: number, duree = 7): Pose => {
  let courante = vers(cles[0][1]);
  for (let i = 1; i < cles.length; i++) {
    const [a, p] = cles[i];
    if (f < a) {
      break;
    }
    const t = interpolate(f - a, [0, duree], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.back(1.6)),
    });
    courante = melange(courante, vers(p), t);
  }
  return courante;
};

// Valeur discrète (expression, texte…) à l'image `f`.
export const valeurA = <T,>(cles: readonly (readonly [number, T])[], f: number): T => {
  let v = cles[0][1];
  for (const [a, x] of cles) {
    if (f >= a) {
      v = x;
    }
  }
  return v;
};

// Nombre ou vecteur interpolé en douceur entre des clés.
export const numA = (cles: readonly (readonly [number, number])[], f: number) =>
  cles.length === 1
    ? cles[0][1]
    : interpolate(
        f,
        cles.map((c) => c[0]),
        cles.map((c) => c[1]),
        { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) },
      );

export const vecA = (cles: readonly (readonly [number, V3])[], f: number): V3 => [
  numA(cles.map((c) => [c[0], c[1][0]] as const), f),
  numA(cles.map((c) => [c[0], c[1][1]] as const), f),
  numA(cles.map((c) => [c[0], c[1][2]] as const), f),
];

// N'importe quelle pose du haut du corps, en position assise.
export const assise = (p: NomPose | Pose): Pose => ({ ...vers(p), hg: -1.57, kg: 1.57, hd: -1.57, kd: 1.57, dy: -0.45 });
