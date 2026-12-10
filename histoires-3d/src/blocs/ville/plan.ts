// Plan commun de la ville du Géant (version « ultra détaillée », 8 déc 2026).
// Tous les modules de src/blocs/ville/ lisent ces mesures : ne pas les changer sans tout revérifier.
//
// Repère : le Géant est au centre (0, 0, 0), y vers le haut, 1 unité = 1 mètre (un perso fait ~2,7).
// Le poste de sécurité (Noé, Papa) est au sud, vers z ≈ +8 à +14 ; les caméras sont surtout au sud.
//
//   0 → 19,5     la place dallée (piétonne), bordure surélevée au bord
//   19,5 → 21    trottoir intérieur (lampadaires à boule, bancs, arbres)
//   21 → 25,5    la chaussée en anneau (2 voies, ligne centrale, passages piétons)
//   25,5 → 27    trottoir extérieur (voitures garées sur la chaussée côté 25)
//   27           les façades des immeubles (face avant), profondeur ~10, hauteur 16 à 42
//   ≥ 45         la ville lointaine (tours), jusqu'à ~120
//   4 avenues partent de la place entre les immeubles (angles AVENUES, largeur AVENUE_L).

import type { V3 } from "../poses";

export const PI = Math.PI;

export const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const R_PLACE = 19.5; // bord de la place dallée
export const R_TROTTOIR_IN = 21; // fin du trottoir intérieur
export const R_CHAUSSEE = 25.5; // fin de la chaussée
export const R_FACADE = 27; // face avant des immeubles
export const PROF_IMMEUBLE = 10;
export const R_LOINTAIN = 45; // début de la ville lointaine

// Les avenues (angle a mesuré depuis +z vers +x : position = [sin a · R, 0, cos a · R]).
// L'avenue sud (a = 0) est celle derrière le poste de sécurité.
export const AVENUES = [0, PI / 2, PI, (3 * PI) / 2] as const;
export const AVENUE_L = 12; // largeur totale d'une avenue entre les façades (chaussée 7 + 2 trottoirs)

// Angle normalisé dans [-PI, PI].
export const angleNorm = (a: number) => {
  const x = (((a + PI) % (2 * PI)) + 2 * PI) % (2 * PI);
  return x - PI;
};
// Demi-ouverture angulaire d'une avenue vue à un rayon R.
export const demiAvenue = (R: number) => Math.asin(Math.min(0.99, AVENUE_L / 2 / R));
// Vrai si l'angle a (au rayon R) tombe dans une avenue.
export const dansAvenue = (a: number, R: number) => AVENUES.some((v) => Math.abs(angleNorm(a - v)) < demiAvenue(R));

export const polaire = (a: number, R: number, y = 0): V3 => [Math.sin(a) * R, y, Math.cos(a) * R];

// ───────────── L'extinction de la ville (« Puis toute la ville s'est éteinte ») ─────────────
// La scène fait monter `extinction` de 0 à 1. Chaque lumière de la ville meurt quand extinction dépasse
// son seuil : la vague part du lointain (seuil bas) et arrive jusqu'à la place (seuil haut).
// Les lumières de sécurité (projecteurs, lampes des gardes, phares) ne s'éteignent JAMAIS avec la ville.
export const seuilExtinction = (p: V3, graine = 0) => {
  const d = Math.hypot(p[0], p[2]);
  const base = 1 - Math.min(1, Math.max(0, (d - 20) / 95)); // 20 m → 1, 115 m → 0
  return Math.min(0.97, Math.max(0.03, 0.06 + base * 0.86 + (hasard(graine * 13.7 + d) - 0.5) * 0.08));
};
export const allumee = (p: V3, extinction: number, graine = 0) => extinction < seuilExtinction(p, graine);

// Couleurs de fenêtres allumées, comme l'original (jaune chaud surtout, quelques roses, violets, blancs).
export const COULEURS_FENETRES = ["#ffd27a", "#ffe3a0", "#ffc46a", "#fff1cc", "#ffb8d8", "#d8c4ff", "#cfe4ff", "#ffd9a0"];
// Couleurs pastel des façades (rose, vert d'eau, crème, lavande, gris-bleu, saumon…).
export const COULEURS_FACADES = ["#e9b7c4", "#b9d9b0", "#efe2c2", "#c9bfe6", "#aebfd6", "#e8b49a", "#d9d2c4", "#f0cfa0", "#9fc4c0", "#d6a9a0"];
