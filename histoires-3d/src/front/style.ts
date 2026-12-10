import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { policeMono } from "../theme";

// Format « sur ton front » en 16:9 : polices, couleurs néon et taille de l'image.
export const { fontFamily: policeTitre } = loadMontserrat("normal", {
  weights: ["800", "900"],
  subsets: ["latin", "latin-ext"],
});
export const policeChiffres = policeMono;

export const L = 1920;
export const H = 1080;

export const NEON = {
  vert: "#3ddc97",
  rouge: "#ff4d5e",
  jaune: "#ffd23f",
  cyan: "#7fe3ff",
  rose: "#ff5fa2",
};

export const SOMBRE = "#2a2433";

// Nombre affiché à la française : 21900 → « 21 900 ».
export const nombre = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/ | /g, " ");
